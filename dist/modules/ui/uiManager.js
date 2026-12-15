import { CATEGORY_LABELS_JA, getMasteryTitle, getUnlockedSkins, MASTERY_MILESTONES, SKIN_NAMES_JA, WEAPON_LIST, WEAPONS, } from '../data/weapons.js';
import { MAP_LIST, MAPS } from '../data/maps.js';
import { MODE_LIST, MODES } from '../data/modes.js';
import { xpForLevel } from '../platform.js';
export class UiManager {
    root;
    cb;
    transport;
    activeModal = 'none';
    weaponFilter = 'all';
    codexFilter = 'all';
    screen = 'title';
    lastResult = null;
    save;
    // Dynamic HUD element refs & differential cache (zero redundant DOM writes)
    hudLayer = null;
    worldOverlay = null;
    touchLayer = null;
    touchBound = false;
    hudRefs = null;
    hudCache = {
        modeKey: '',
        scoreHtml: '',
        bannerVisible: false,
        bannerText: '',
        killFeedKey: '',
        weaponHtml: '',
        trVisible: false,
        statusHtml: '',
        hpHtml: '',
        hpPct: -1,
        ammoMax: 0,
        superPct: -1,
        resPct: -1,
        resTxt: '',
        qCd: '',
        superReady: false,
        resReady: false,
    };
    // Pooled DOM nodes for world HP plates & damage popups
    platePool = [];
    popPool = [];
    scratchProj = { x: 0, y: 0, visible: false };
    // Persistent overlays outside root.innerHTML
    perfEl = null;
    loadingEl = null;
    // Room create draft state
    roomDraft = {
        modeId: 'crystal_hunt',
        mapId: 'ancient_arena',
        difficulty: 'normal',
        maxPlayers: 6,
        cpuFill: true,
        isPrivate: false,
    };
    constructor(root, transport, cb) {
        this.root = root;
        this.transport = transport;
        this.cb = cb;
        this.transport.onLobby = () => { if (this.screen === "title") {
            this.activeModal = "room_lobby";
            this.renderModal();
        } };
        this.transport.onConnection = (message) => { const el = document.getElementById("ma-online-status"); if (el)
            el.textContent = message; };
    }
    setSave(save) {
        this.save = save;
        this.roomDraft.modeId = save.selectedMode;
        this.roomDraft.mapId = save.selectedMap;
        this.roomDraft.difficulty = save.settings.difficulty;
        this.syncPerfMonitorVisibility();
    }
    isWeaponUnlocked(id) {
        return this.save.unlockedWeapons.includes(id);
    }
    showLoading(pct, labelJa) {
        if (!this.loadingEl) {
            this.loadingEl = document.createElement('div');
            this.loadingEl.className = 'ma-loading-overlay';
            this.loadingEl.innerHTML = `
        <div class="ma-loading-title">MYTHIC ARMS v1.3.0</div>
        <div class="ma-loading-sub" id="ma-load-label"></div>
        <div class="ma-loading-bar"><div class="ma-loading-fill" id="ma-load-fill"></div></div>
        <div class="ma-loading-pct" id="ma-load-pct">0%</div>
      `;
            document.body.appendChild(this.loadingEl);
        }
        this.loadingEl.style.display = 'flex';
        const lbl = this.loadingEl.querySelector('#ma-load-label');
        const fill = this.loadingEl.querySelector('#ma-load-fill');
        const pctEl = this.loadingEl.querySelector('#ma-load-pct');
        const clamped = Math.max(0, Math.min(100, Math.round(pct)));
        if (lbl)
            lbl.textContent = labelJa;
        if (fill)
            fill.style.width = `${clamped}%`;
        if (pctEl)
            pctEl.textContent = `${clamped}%`;
    }
    hideLoading() {
        if (this.loadingEl) {
            this.loadingEl.style.display = 'none';
        }
    }
    syncPerfMonitorVisibility() {
        const show = Boolean(this.save?.settings?.showPerfMonitor);
        if (show && !this.perfEl) {
            this.perfEl = document.createElement('div');
            this.perfEl.className = 'ma-perf-mon';
            document.body.appendChild(this.perfEl);
        }
        if (this.perfEl) {
            this.perfEl.style.display = show ? 'block' : 'none';
        }
    }
    updatePerfMonitor(p) {
        if (!this.save?.settings?.showPerfMonitor)
            return;
        if (!this.perfEl)
            this.syncPerfMonitorVisibility();
        if (!this.perfEl)
            return;
        this.perfEl.textContent = `FPS: ${Math.round(p.fps)} (avg ${Math.round(p.avgFps)}) | ${p.quality.toUpperCase()}`;
    }
    showTitle(save) {
        this.setSave(save);
        this.screen = 'title';
        this.activeModal = 'none';
        this.hudRefs = null;
        this.platePool.length = 0;
        this.popPool.length = 0;
        this.renderTitle();
    }
    showPlaying(save, input) {
        this.setSave(save);
        this.screen = 'playing';
        this.activeModal = 'none';
        this.renderMatchShell(input);
    }
    showPaused() {
        this.screen = 'paused';
        const pauseEl = document.getElementById('ma-pause-overlay');
        if (pauseEl)
            pauseEl.style.display = 'flex';
    }
    hidePaused() {
        this.screen = 'playing';
        const pauseEl = document.getElementById('ma-pause-overlay');
        if (pauseEl)
            pauseEl.style.display = 'none';
    }
    showResult(result, save) {
        this.setSave(save);
        this.lastResult = result;
        this.screen = 'gameover';
        this.hudRefs = null;
        this.platePool.length = 0;
        this.popPool.length = 0;
        this.renderResult();
    }
    renderTitle() {
        const w = WEAPONS[this.save.selectedWeapon];
        const mode = MODES[this.save.selectedMode];
        const map = MAPS[this.save.selectedMap];
        const m = this.save.mastery[this.save.selectedWeapon];
        this.root.innerHTML = `
      <div class="ma-title-wrap">
        <div class="ma-topbar">
          <div class="ma-brand-pill">
            <span class="ma-version">MYTHIC ARMS v1.3.0 — URBAN LEGENDS ONLINE</span>
          </div>
          <div class="ma-shard-pill" title="神獣の欠片">
            <span class="ma-gem-icon">◆</span>
            <span>神獣の欠片: <b>${this.save.shards}</b></span>
          </div>
        </div>

        <div class="ma-title-hero">
          <div class="ma-title-sub">より軽く、より速く、より快適な神獣対戦。</div>
          <h1 class="ma-title-logo">MYTHIC ARMS</h1>
          <div class="ma-loadout-strip">
            <div class="ma-loadout-chip" style="border-color:${w.color}">
              <span class="ma-chip-k">装備武器</span>
              <span class="ma-chip-v" style="color:${w.color}">${w.nameJa} <small>Lv.${m.level}</small></span>
            </div>
            <div class="ma-loadout-chip">
              <span class="ma-chip-k">モード</span>
              <span class="ma-chip-v">${mode.nameJa}</span>
            </div>
            <div class="ma-loadout-chip">
              <span class="ma-chip-k">マップ</span>
              <span class="ma-chip-v">${map.nameJa}</span>
            </div>
          </div>

          <button class="ma-cta-start" id="btn-start-match">
            <span>対戦開始</span>
            <small>BATTLE START</small>
          </button>

          <div class="ma-menu-grid">
            <button class="ma-nav-btn" data-modal="weapons">武器選択 (${WEAPON_LIST.length})</button>
            <button class="ma-nav-btn" data-modal="mode_map">モード・マップ</button>
            <button class="ma-nav-btn" data-modal="codex">武器図鑑</button>
            <button class="ma-nav-btn" id="btn-training-go">練習場</button>
            <button class="ma-nav-btn" data-modal="room_create">ルーム作成</button>
            <button class="ma-nav-btn" data-modal="room_join">ルーム参加</button>
            <button class="ma-nav-btn" data-modal="mastery">マスタリー</button>
            <button class="ma-nav-btn" data-modal="settings">設定</button>
          </div>
        </div>

        <div class="ma-controls-footer">
          <span>PC: WASD移動 / マウス照準 / 左クリック攻撃 / 右クリック必殺技 / Q特殊スキル / E神獣解放</span>
          <span>戦績: ${this.save.records.wins}勝 / ${this.save.records.matches}戦 (累計KO: ${this.save.records.totalKOs})</span>
        </div>
        <div id="ma-modal-host"></div>
      </div>
    `;
        this.root.querySelector('#btn-start-match')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onStartMatch({
                modeId: this.save.selectedMode,
                mapId: this.save.selectedMap,
                playerWeapon: this.save.selectedWeapon,
                difficulty: this.save.settings.difficulty,
                playerCount: MODES[this.save.selectedMode].teamCount === 0 ? 10 : MODES[this.save.selectedMode].playersPerTeam * 2,
                cpuFill: true,
            });
        });
        this.root.querySelector('#btn-training-go')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onStartMatch({
                modeId: 'training',
                mapId: this.save.selectedMap,
                playerWeapon: this.save.selectedWeapon,
                difficulty: this.save.settings.difficulty,
                playerCount: 3,
                cpuFill: false,
            });
        });
        this.root.querySelectorAll('.ma-nav-btn[data-modal]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.cb.onUiClick();
                this.activeModal = btn.dataset.modal;
                this.renderModal();
            });
        });
        if (this.activeModal !== 'none') {
            this.renderModal();
        }
    }
    renderModal() {
        const host = document.getElementById('ma-modal-host');
        if (!host)
            return;
        if (this.activeModal === 'none') {
            host.innerHTML = '';
            return;
        }
        let title = '';
        let body = '';
        const FILTER_CATS = ['all', 'melee', 'ranged', 'thrower', 'tank', 'support', 'assassin', 'controller'];
        const renderFilterBar = (kind, active) => `<div class="ma-filter-bar">${FILTER_CATS.map((cat) => `<button class="ma-filter-btn ${active === cat ? 'active' : ''}" data-filter-${kind}="${cat}">${CATEGORY_LABELS_JA[cat]}</button>`).join('')}</div>`;
        if (this.activeModal === 'weapons') {
            title = `武器選択 — 全${WEAPON_LIST.length}武装`;
            const filtered = WEAPON_LIST.filter((id) => this.weaponFilter === 'all' || WEAPONS[id].categories.includes(this.weaponFilter));
            const cards = filtered.map((id) => {
                const w = WEAPONS[id];
                const unlocked = this.isWeaponUnlocked(id);
                const selected = this.save.selectedWeapon === id;
                const canBuy = this.save.shards >= w.unlockCost;
                const m = this.save.mastery[id];
                return `
          <div class="ma-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}" style="--accent:${w.color}">
            <div class="ma-card-head">
              <span class="ma-card-code">${w.code} <small>${w.version}</small></span>
              <span class="ma-card-role">${w.roleJa}</span>
            </div>
            <div class="ma-card-title">${w.nameJa}</div>
            <div class="ma-card-stats">HP ${w.maxHp} / 攻撃 ${w.normalDamageLabel} / 弾数 ${w.maxAmmo} / 射程 ${w.normalRangeTiles}マス / リロード ${w.reloadTime.toFixed(1)}s / Lv.${m.level}</div>
            <div class="ma-card-desc">${w.prosJa}</div>
            <div class="ma-card-actions">
              ${unlocked
                    ? `<button class="ma-btn-sm ${selected ? 'active' : ''}" data-select-weapon="${id}">${selected ? '装備中' : '装備する'}</button>`
                    : `<button class="ma-btn-sm buy ${canBuy ? '' : 'disabled'}" data-unlock-weapon="${id}">◆${w.unlockCost} で解放</button>`}
              <button class="ma-btn-sm" data-try-weapon="${id}">練習場で試す</button>
            </div>
          </div>
        `;
            }).join('');
            body = `
        <div class="ma-modal-subbar">
          <span>所持 神獣の欠片: <b>◆${this.save.shards}</b></span>
          <span>表示: ${filtered.length} / ${WEAPON_LIST.length} 武器</span>
        </div>
        ${renderFilterBar('weapon', this.weaponFilter)}
        <div class="ma-card-grid">${cards}</div>
      `;
        }
        else if (this.activeModal === 'mode_map') {
            title = '対戦モード・マップ選択';
            const modeBtns = MODE_LIST.map((id) => {
                const md = MODES[id];
                const sel = this.save.selectedMode === id;
                return `
          <button class="ma-pick-card ${sel ? 'selected' : ''}" data-pick-mode="${id}">
            <div class="ma-pick-title">${md.nameJa} <small>${md.code}</small></div>
            <div class="ma-pick-sub">${md.subtitleJa}</div>
            <div class="ma-pick-desc">${md.rulesJa}</div>
          </button>
        `;
            }).join('');
            const mapBtns = MAP_LIST.map((id) => {
                const mp = MAPS[id];
                const sel = this.save.selectedMap === id;
                return `
          <button class="ma-pick-card ${sel ? 'selected' : ''}" data-pick-map="${id}">
            <div class="ma-pick-title">${mp.nameJa} <small>${mp.code}</small></div>
            <div class="ma-pick-sub">${mp.subtitleJa}</div>
            <div class="ma-pick-desc">${mp.gimmickJa}</div>
          </button>
        `;
            }).join('');
            body = `
        <div class="ma-sec-h">対戦モード（全8種）</div>
        <div class="ma-pick-grid">${modeBtns}</div>
        <div class="ma-sec-h">戦場マップ（全5種）</div>
        <div class="ma-pick-grid">${mapBtns}</div>
      `;
        }
        else if (this.activeModal === 'codex') {
            title = `武器図鑑 — 全${WEAPON_LIST.length}武装`;
            const filtered = WEAPON_LIST.filter((id) => this.codexFilter === 'all' || WEAPONS[id].categories.includes(this.codexFilter));
            body = `${renderFilterBar('codex', this.codexFilter)}<div class="ma-codex-list">` + filtered.map((id) => {
                const w = WEAPONS[id];
                return `
          <div class="ma-codex-row" style="border-left:4px solid ${w.color}">
            <div class="ma-codex-top">
              <b>${w.nameJa}</b> <span>(${w.code} / ${w.version} / 神獣: ${w.beastJa})</span>
              <span class="ma-tag">${w.roleJa}</span>
              <span class="ma-tag">HP ${w.maxHp}</span>
              <span class="ma-tag">攻撃 ${w.normalDamageLabel}</span>
              <span class="ma-tag">弾数 ${w.maxAmmo}</span>
              <span class="ma-tag">射程 ${w.normalRangeTiles}マス</span>
              <span class="ma-tag">リロード ${w.reloadTime.toFixed(1)}s</span>
            </div>
            <div class="ma-codex-grid">
              <div><b>必殺技【${w.superNameJa}】</b>: ${w.superDescJa}</div>
              <div><b>特殊スキル【${w.specialNameJa}】</b>: ${w.specialDescJa}</div>
              <div><b>パッシブ【${w.passiveNameJa}】</b>: ${w.passiveDescJa}</div>
              <div><b>神獣解放 (15秒)</b>: ${w.releaseDescJa}</div>
              ${w.unlockConditionJa ? `<div><b>解放条件</b>: ${w.unlockConditionJa}</div>` : ''}
              <div class="ma-procon">長所: ${w.prosJa} ／ 短所: ${w.consJa}</div>
            </div>
          </div>
        `;
            }).join('') + `</div>`;
        }
        else if (this.activeModal === 'room_create') {
            title = 'ルーム作成';
            body = `
        <div class="ma-notice">
          オンライン対戦ルームを作成します。参加者が2人以上になったらホストが開始できます。
        </div>
        <div class="ma-form">
          <label>モード
            <select id="rc-mode">${MODE_LIST.filter(id => id !== "training").map((id) => `<option value="${id}" ${this.roomDraft.modeId === id ? 'selected' : ''}>${MODES[id].nameJa}</option>`).join('')}</select>
          </label>
          <label>マップ
            <select id="rc-map">${MAP_LIST.map((id) => `<option value="${id}" ${this.roomDraft.mapId === id ? 'selected' : ''}>${MAPS[id].nameJa}</option>`).join('')}</select>
          </label>
          <label>CPU難易度
            <select id="rc-diff">
              <option value="easy" ${this.roomDraft.difficulty === 'easy' ? 'selected' : ''}>EASY</option>
              <option value="normal" ${this.roomDraft.difficulty === 'normal' ? 'selected' : ''}>NORMAL</option>
              <option value="hard" ${this.roomDraft.difficulty === 'hard' ? 'selected' : ''}>HARD</option>
            </select>
          </label>
          <label class="ma-toggle">
            <input type="checkbox" id="rc-cpu" ${this.roomDraft.cpuFill ? 'checked' : ''}>
            <span>人数不足時にCPUを自動補充する</span>
          </label>
          <label class="ma-toggle">
            <input type="checkbox" id="rc-priv" ${this.roomDraft.isPrivate ? 'checked' : ''}>
            <span>非公開ルーム（ルームID限定）</span>
          </label>
          <button class="ma-cta-sm" id="btn-create-room-go">オンラインルームを作成</button>
        </div>
      `;
        }
        else if (this.activeModal === 'room_join') {
            title = 'ルーム参加';
            body = `
        <div class="ma-notice">
          ホストと同じサイトを開いて、共有されたルームIDを入力してください。
        </div>
        <div class="ma-form">
          <label>ルームIDを入力
            <input type="text" id="rj-id" placeholder="例: MA-7A9B12" value="" maxlength="12">
          </label>
          <button class="ma-cta-sm" id="btn-join-room-go">オンラインルームに参加</button>
        </div>
      `;
        }
        else if (this.activeModal === 'room_lobby') {
            title = 'オンライン待機室';
            const r = this.transport.room;
            if (r)
                body = `<div class="ma-form"><div class="ma-notice" id="ma-online-status">待機室</div><h2>ルームID：${r.roomId}</h2><button id="ma-copy-room" class="ma-cta-sm">IDをコピー</button><p>参加者 ${r.count} / ${r.maxPlayers}</p><p>CPU補充：${r.cpuFill ? 'ON（空き枠 ' + (r.maxPlayers - r.count) + '人）' : 'OFF（実際の参加者のみ）'}</p>${r.host ? `<label class="ma-toggle"><input type="checkbox" id="ma-lobby-cpu" ${r.cpuFill ? 'checked' : ''}><span>空き枠をCPUで補充する</span></label>` : ''}<p>${MODES[r.modeId].nameJa} / ${MAPS[r.mapId].nameJa}</p>${r.players.map(p => `<p>${p.name} — ${WEAPONS[p.weaponId].nameJa}</p>`).join('')} ${r.host ? `<button class="ma-cta-sm" id="ma-start-online" ${r.count < 2 ? 'disabled' : ''}>${r.count < 2 ? '2人以上で開始可能' : '対戦開始'}</button>` : '<p>ホストの開始を待っています。</p>'}<div id="ma-room-error" role="alert"></div></div>`;
        }
        else if (this.activeModal === 'mastery') {
            title = 'マスタリー — 武器熟練度 (Lv.1〜100)';
            const selId = this.save.selectedWeapon;
            const w = WEAPONS[selId];
            const m = this.save.mastery[selId];
            const need = xpForLevel(m.level);
            const pct = m.level >= 100 ? 100 : Math.min(100, Math.round((m.xp / need) * 100));
            const skins = getUnlockedSkins(m.level);
            body = `
        <div class="ma-notice">※マスタリーはスキン・称号・解放演出のみ解放されます（公平性のためHP・攻撃力の上昇はありません）。</div>
        <div class="ma-mastery-head" style="border-color:${w.color}">
          <div>
            <div class="ma-card-title">${w.nameJa} — Lv.${m.level}</div>
            <div>現在の称号: <b>「${getMasteryTitle(m.level)}」</b></div>
          </div>
          <div class="ma-xp-bar-wrap">
            <div class="ma-xp-bar"><div style="width:${pct}%;background:${w.color}"></div></div>
            <small>${m.level >= 100 ? 'MAX LEVEL' : `XP ${m.xp} / ${need}`}</small>
          </div>
        </div>
        <div class="ma-sec-h">スキン選択</div>
        <div class="ma-skin-row">
          ${['default', 'silver', 'gold', 'awakened'].map((sk) => {
                const ok = skins.includes(sk);
                return `<button class="ma-btn-sm ${m.selectedSkin === sk ? 'active' : ''} ${ok ? '' : 'disabled'}" data-skin="${sk}" ${ok ? '' : 'disabled'}>${SKIN_NAMES_JA[sk]}</button>`;
            }).join('')}
        </div>
        <div class="ma-sec-h">解放マイルストーン</div>
        <div class="ma-milestone-list">
          ${MASTERY_MILESTONES.map((ms) => `
            <div class="ma-ms-item ${m.level >= ms.level ? 'done' : ''}">
              <span>Lv.${ms.level}</span>
              <b>${ms.titleJa}</b>
              <small>${ms.rewardJa}</small>
            </div>
          `).join('')}
        </div>
      `;
        }
        else if (this.activeModal === 'settings') {
            title = '設定 — MYTHIC ARMS v1.3.0';
            const s = this.save.settings;
            body = `
        <div class="ma-form">
          <label>CPU難易度
            <select id="st-diff">
              <option value="easy" ${s.difficulty === 'easy' ? 'selected' : ''}>EASY</option>
              <option value="normal" ${s.difficulty === 'normal' ? 'selected' : ''}>NORMAL</option>
              <option value="hard" ${s.difficulty === 'hard' ? 'selected' : ''}>HARD</option>
            </select>
          </label>
          <label>グラフィック品質
            <select id="st-qual">
              <option value="low" ${s.quality === 'low' ? 'selected' : ''}>LOW（軽量・影OFF）</option>
              <option value="medium" ${s.quality === 'medium' ? 'selected' : ''}>MEDIUM（標準）</option>
              <option value="high" ${s.quality === 'high' ? 'selected' : ''}>HIGH（高品質）</option>
            </select>
          </label>
          <label class="ma-toggle">
            <input type="checkbox" id="st-fps30" ${s.fps30Mode ? 'checked' : ''}>
            <span>省電力 30FPS モード（通常は60FPS目標）</span>
          </label>
          <label class="ma-toggle">
            <input type="checkbox" id="st-perf" ${s.showPerfMonitor ? 'checked' : ''}>
            <span>FPS表示（現在のFPSを画面左上に表示）</span>
          </label>
          <label>タッチ操作表示
            <select id="st-touch">
              <option value="auto" ${s.touchMode === 'auto' ? 'selected' : ''}>自動判定</option>
              <option value="on" ${s.touchMode === 'on' ? 'selected' : ''}>常に表示</option>
              <option value="off" ${s.touchMode === 'off' ? 'selected' : ''}>非表示 (PC)</option>
            </select>
          </label>
          <label>タッチボタンサイズ (${Math.round(s.touchScale * 100)}%)
            <input type="range" id="st-tscale" min="0.8" max="1.3" step="0.05" value="${s.touchScale}">
          </label>
          <label>BGM音量 (${Math.round(s.bgmVolume * 100)}%)
            <input type="range" id="st-bgm" min="0" max="1" step="0.05" value="${s.bgmVolume}">
          </label>
          <label>効果音音量 (${Math.round(s.sfxVolume * 100)}%)
            <input type="range" id="st-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}">
          </label>
          <label class="ma-toggle">
            <input type="checkbox" id="st-mute" ${s.muted ? 'checked' : ''}>
            <span>ミュート</span>
          </label>
        </div>
      `;
        }
        host.innerHTML = `
      <div class="ma-modal-backdrop" id="ma-modal-bg">
        <div class="ma-modal-box">
          <div class="ma-modal-header">
            <h2>${title}</h2>
            <button class="ma-close-btn" id="ma-modal-close">✕</button>
          </div>
          <div class="ma-modal-body">${body}</div>
        </div>
      </div>
    `;
        document.getElementById('ma-modal-close')?.addEventListener('click', () => {
            this.cb.onUiClick();
            if (this.activeModal === 'room_lobby')
                void this.transport.leave();
            this.activeModal = 'none';
            this.renderTitle();
        });
        document.getElementById('ma-modal-bg')?.addEventListener('click', (e) => {
            if (e.target.id === 'ma-modal-bg') {
                if (this.activeModal === 'room_lobby')
                    void this.transport.leave();
                this.activeModal = 'none';
                this.renderTitle();
            }
        });
        // Bind modal-specific actions
        host.querySelectorAll('[data-select-weapon]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.cb.onSelectWeapon(el.dataset.selectWeapon);
                this.renderModal();
            });
        });
        host.querySelectorAll('[data-unlock-weapon]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.cb.onUnlockWeapon(el.dataset.unlockWeapon);
                this.renderModal();
            });
        });
        host.querySelectorAll('[data-try-weapon]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                const wid = el.dataset.tryWeapon;
                this.cb.onStartMatch({
                    modeId: 'training',
                    mapId: this.save.selectedMap,
                    playerWeapon: wid,
                    difficulty: this.save.settings.difficulty,
                    playerCount: 3,
                    cpuFill: false,
                });
            });
        });
        host.querySelectorAll('[data-filter-weapon]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.weaponFilter = el.dataset.filterWeapon;
                this.renderModal();
            });
        });
        host.querySelectorAll('[data-filter-codex]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.codexFilter = el.dataset.filterCodex;
                this.renderModal();
            });
        });
        host.querySelectorAll('[data-pick-mode]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.cb.onSelectMode(el.dataset.pickMode);
                this.renderModal();
            });
        });
        host.querySelectorAll('[data-pick-map]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.cb.onSelectMap(el.dataset.pickMap);
                this.renderModal();
            });
        });
        host.querySelector('#btn-create-room-go')?.addEventListener('click', async (e) => {
            this.cb.onUiClick();
            this.roomDraft.modeId = document.getElementById('rc-mode').value;
            this.roomDraft.mapId = document.getElementById('rc-map').value;
            this.roomDraft.difficulty = document.getElementById('rc-diff').value;
            this.roomDraft.cpuFill = document.getElementById('rc-cpu').checked;
            this.roomDraft.isPrivate = document.getElementById('rc-priv').checked;
            this.roomDraft.maxPlayers = MODES[this.roomDraft.modeId].teamCount === 0 ? 10 : MODES[this.roomDraft.modeId].playersPerTeam * 2;
            const btn = e.currentTarget;
            btn.disabled = true;
            try {
                await this.transport.createRoom(this.roomDraft, this.save.selectedWeapon);
            }
            catch (err) {
                alert(err.message);
                btn.disabled = false;
            }
        });
        host.querySelector('#btn-join-room-go')?.addEventListener('click', async (e) => {
            this.cb.onUiClick();
            const btn = e.currentTarget;
            btn.disabled = true;
            const id = document.getElementById('rj-id').value;
            try {
                await this.transport.joinRoom(id, this.save.selectedWeapon);
            }
            catch (err) {
                alert(err.message);
                btn.disabled = false;
            }
        });
        host.querySelector('#ma-lobby-cpu')?.addEventListener('change', async (e) => { const el = e.currentTarget; el.disabled = true; try {
            await this.transport.setCpuFill(el.checked);
        }
        catch (err) {
            alert(err.message);
            el.checked = !el.checked;
            el.disabled = false;
        } });
        host.querySelector('#ma-copy-room')?.addEventListener('click', () => { const id = this.transport.room?.roomId; if (id)
            navigator.clipboard?.writeText(id).catch(() => { }); });
        host.querySelector('#ma-start-online')?.addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; try {
            await this.transport.start();
        }
        catch (err) {
            const el = document.getElementById('ma-room-error');
            if (el)
                el.textContent = err.message;
            b.disabled = false;
        } });
        host.querySelectorAll('[data-skin]').forEach((el) => {
            el.addEventListener('click', () => {
                this.cb.onUiClick();
                this.cb.onSelectSkin(this.save.selectedWeapon, el.dataset.skin);
                this.renderModal();
            });
        });
        // Settings bindings
        const bindSetting = (id, fn) => {
            host.querySelector(id)?.addEventListener('change', (e) => {
                this.cb.onUpdateSettings(fn(e.target));
                this.renderModal();
            });
        };
        bindSetting('#st-diff', (el) => ({ difficulty: el.value }));
        bindSetting('#st-qual', (el) => ({ quality: el.value }));
        bindSetting('#st-fps30', (el) => ({ fps30Mode: el.checked }));
        bindSetting('#st-touch', (el) => ({ touchMode: el.value }));
        bindSetting('#st-tscale', (el) => ({ touchScale: Number(el.value) }));
        bindSetting('#st-bgm', (el) => ({ bgmVolume: Number(el.value) }));
        bindSetting('#st-sfx', (el) => ({ sfxVolume: Number(el.value) }));
        bindSetting('#st-mute', (el) => ({ muted: el.checked }));
        bindSetting('#st-perf', (el) => ({ showPerfMonitor: el.checked }));
        host.querySelector('#btn-run-stress')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.activeModal = 'none';
            this.cb.onStartStressTest();
        });
    }
    renderMatchShell(input) {
        const showTouch = this.save.settings.touchMode === 'on' ||
            (this.save.settings.touchMode === 'auto' && input.isCoarsePointer);
        const ts = this.save.settings.touchScale;
        this.root.innerHTML = `
      <div id="ma-world-overlay" class="ma-world-overlay"></div>
      <div id="hud-dmg-vignette" class="ma-dmg-vignette"></div>
      <div id="hud-hit-dir" class="ma-hit-dir" style="display:none"><div class="ma-hit-arrow"></div></div>
      <div id="hud-ko-banner" class="ma-ko-banner" style="display:none"></div>
      <div id="ma-hud-layer" class="ma-hud-layer">
        <div class="ma-hud-top">
          <div class="ma-hud-topleft" id="hud-mode-badge"></div>${this.transport.room ? '<span id="ma-online-status" style="color:#fff;font-size:12px">ONLINE</span>' : ''}
          <div class="ma-hud-scorebar" id="hud-scorebar"></div>
          <div class="ma-hud-topright">
            <button class="ma-pause-btn" id="btn-hud-pause">メニュー</button>
            <div class="ma-killfeed" id="hud-killfeed"></div>
          </div>
        </div>
        <div class="ma-training-bar" id="hud-training-bar" style="display:none">
          <select id="tr-weapon-select">
            ${WEAPON_LIST.map((id) => `<option value="${id}">${WEAPONS[id].code} — ${WEAPONS[id].nameJa}</option>`).join('')}
          </select>
          <button id="tr-charge-btn">ゲージMAX</button>
        </div>
        <div class="ma-banner" id="hud-banner" style="display:none"></div>
        <div class="ma-hud-bottom" id="hud-bottom">
          <div class="ma-player-panel">
            <div class="ma-hp-row">
              <span id="hud-weapon-name" class="ma-wname"></span>
              <span id="hud-status-tags" class="ma-stags"></span>
              <span id="hud-hp-num" class="ma-hpnum"></span>
            </div>
            <div class="ma-hp-bar"><div id="hud-hp-fill"></div></div>
            <div class="ma-ammo-row" id="hud-ammo-row"></div>
            <div class="ma-gauge-row">
              <div class="ma-gauge-box">
                <div class="ma-gauge-lbl"><span>${showTouch ? '必殺技' : '必殺技 (右)'}</span><b id="hud-super-pct">0%</b></div>
                <div class="ma-gauge-track"><div id="hud-super-fill" class="super"></div></div>
              </div>
              <div class="ma-gauge-box">
                <div class="ma-gauge-lbl"><span>${showTouch ? '神獣共鳴' : '神獣共鳴 (E)'}</span><b id="hud-res-pct">0%</b></div>
                <div class="ma-gauge-track"><div id="hud-res-fill" class="res"></div></div>
              </div>
              <div class="ma-skill-cd" id="hud-q-box">
                <span>${showTouch ? '特殊' : 'Q 特殊'}</span>
                <b id="hud-q-cd">OK</b>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="ma-touch-layer" class="ma-touch-layer" style="display:${showTouch ? 'block' : 'none'};--tscale:${ts}">
        <div class="ma-joy-pad left" id="touch-move-pad">
          <div class="ma-joy-knob" id="touch-move-knob"></div>
          <span class="ma-joy-lbl">移動</span>
        </div>
        <div class="ma-touch-right">
          <button class="ma-tbtn release" id="touch-btn-release">神獣解放</button>
          <button class="ma-tbtn special" id="touch-btn-special">特殊Q</button>
          <div class="ma-joy-pad super" id="touch-super-pad">
            <div class="ma-joy-knob" id="touch-super-knob"></div>
            <span class="ma-joy-lbl">必殺技</span>
          </div>
          <div class="ma-joy-pad attack" id="touch-attack-pad">
            <div class="ma-joy-knob" id="touch-attack-knob"></div>
            <span class="ma-joy-lbl">攻撃</span>
          </div>
        </div>
      </div>

      <div id="ma-pause-overlay" class="ma-modal-backdrop" style="display:none">
        <div class="ma-modal-box narrow">
          <div class="ma-modal-header"><h2>${this.transport.room ? 'オンラインメニュー（試合は継続）' : '一時停止'}</h2></div>
          <div class="ma-modal-body ma-pause-actions">
            <button class="ma-cta-sm" id="btn-resume">対戦に戻る</button>
            ${this.transport.room ? '' : '<button class="ma-nav-btn" id="btn-pause-rematch">最初からやり直す</button>'}
            <button class="ma-nav-btn" id="btn-pause-title">メインメニューへ</button>
          </div>
        </div>
      </div>
    `;
        this.hudLayer = document.getElementById('ma-hud-layer');
        this.worldOverlay = document.getElementById('ma-world-overlay');
        this.touchLayer = document.getElementById('ma-touch-layer');
        this.touchBound = false;
        // Cache all HUD DOM refs once on match mount
        this.hudRefs = {
            modeBadge: document.getElementById('hud-mode-badge'),
            scoreBar: document.getElementById('hud-scorebar'),
            banner: document.getElementById('hud-banner'),
            killFeed: document.getElementById('hud-killfeed'),
            weaponName: document.getElementById('hud-weapon-name'),
            trBar: document.getElementById('hud-training-bar'),
            trSelect: document.getElementById('tr-weapon-select'),
            statusTags: document.getElementById('hud-status-tags'),
            hpNum: document.getElementById('hud-hp-num'),
            hpFill: document.getElementById('hud-hp-fill'),
            ammoRow: document.getElementById('hud-ammo-row'),
            ammoFills: [],
            superFill: document.getElementById('hud-super-fill'),
            superTxt: document.getElementById('hud-super-pct'),
            resFill: document.getElementById('hud-res-fill'),
            resTxt: document.getElementById('hud-res-pct'),
            qCd: document.getElementById('hud-q-cd'),
            touchSuperPad: document.getElementById('touch-super-pad'),
            touchReleaseBtn: document.getElementById('touch-btn-release'),
            dmgVignette: document.getElementById('hud-dmg-vignette'),
            hitDir: document.getElementById('hud-hit-dir'),
            koBanner: document.getElementById('hud-ko-banner'),
        };
        // Reset differential cache
        this.hudCache.modeKey = '';
        this.hudCache.scoreHtml = '';
        this.hudCache.bannerVisible = false;
        this.hudCache.bannerText = '';
        this.hudCache.killFeedKey = '';
        this.hudCache.weaponHtml = '';
        this.hudCache.trVisible = false;
        this.hudCache.statusHtml = '';
        this.hudCache.hpHtml = '';
        this.hudCache.hpPct = -1;
        this.hudCache.ammoMax = 0;
        this.hudCache.superPct = -1;
        this.hudCache.resPct = -1;
        this.hudCache.resTxt = '';
        this.hudCache.qCd = '';
        this.hudCache.superReady = false;
        this.hudCache.resReady = false;
        this.platePool.length = 0;
        this.popPool.length = 0;
        document.getElementById('btn-hud-pause')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onPauseToggle();
        });
        document.getElementById('btn-resume')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onPauseToggle();
        });
        document.getElementById('btn-pause-rematch')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onRematch();
        });
        document.getElementById('btn-pause-title')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onReturnTitle();
        });
        document.getElementById('tr-weapon-select')?.addEventListener('change', (e) => {
            this.cb.onUiClick();
            this.cb.onSwitchTrainingWeapon(e.target.value);
        });
        document.getElementById('tr-charge-btn')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onChargeTrainingGauges();
        });
        this.bindTouchControls(input);
    }
    bindTouchControls(input) {
        if (this.touchBound)
            return;
        this.touchBound = true;
        const resetCallbacks = [];
        const bindJoy = (padId, knobId, onMove, onEnd) => {
            const pad = document.getElementById(padId);
            const knob = document.getElementById(knobId);
            if (!pad || !knob)
                return;
            let activeId = null;
            let startX = 0;
            let startY = 0;
            let lastNx = 1;
            let lastNz = 0;
            let lastRatio = 0;
            let maxMoved = 0;
            const forceReset = () => {
                activeId = null;
                knob.style.transform = 'translate3d(0px, 0px, 0)';
            };
            resetCallbacks.push(forceReset);
            pad.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                if (activeId !== null)
                    return;
                activeId = e.pointerId;
                try {
                    pad.setPointerCapture(e.pointerId);
                }
                catch {
                    // ignore if capture unavailable
                }
                const rect = pad.getBoundingClientRect();
                startX = rect.left + rect.width / 2;
                startY = rect.top + rect.height / 2;
                maxMoved = 0;
                lastRatio = 0;
            });
            pad.addEventListener('pointermove', (e) => {
                if (e.pointerId !== activeId)
                    return;
                e.preventDefault();
                const maxR = Math.max(24, pad.clientWidth * 0.42);
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                const dist = Math.hypot(dx, dy);
                maxMoved = Math.max(maxMoved, dist);
                const clamped = Math.min(maxR, dist);
                const ang = Math.atan2(dy, dx);
                const kx = Math.cos(ang) * clamped;
                const ky = Math.sin(ang) * clamped;
                knob.style.transform = `translate3d(${kx}px, ${ky}px, 0)`;
                if (dist > 6) {
                    lastNx = dx / dist;
                    lastNz = dy / dist;
                    lastRatio = clamped / maxR;
                    onMove(lastNx, lastNz, lastRatio);
                }
            });
            const finish = (e, cancelled) => {
                if (e.pointerId !== activeId)
                    return;
                activeId = null;
                knob.style.transform = 'translate3d(0px, 0px, 0)';
                onEnd(maxMoved < 14, lastNx, lastNz, lastRatio, cancelled);
            };
            pad.addEventListener('pointerup', (e) => finish(e, false));
            pad.addEventListener('pointercancel', (e) => finish(e, true));
            pad.addEventListener('lostpointercapture', (e) => finish(e, true));
        };
        // Left movement joystick
        bindJoy('touch-move-pad', 'touch-move-knob', (nx, nz, ratio) => {
            input.touch.moveX = nx * ratio;
            input.touch.moveZ = nz * ratio;
        }, () => {
            input.touch.moveX = 0;
            input.touch.moveZ = 0;
        });
        // Right Normal Attack joystick (drag = aim with telegraph, short tap = auto-aim!)
        bindJoy('touch-attack-pad', 'touch-attack-knob', (nx, nz, ratio) => {
            input.touch.normalAiming = true;
            input.touch.normalDx = nx;
            input.touch.normalDz = nz;
            input.touch.normalDistRatio = ratio;
        }, (wasTap, nx, nz, ratio, cancelled) => {
            input.touch.normalAiming = false;
            if (cancelled)
                return;
            input.touch.normalDx = nx;
            input.touch.normalDz = nz;
            input.touch.normalDistRatio = ratio;
            input.touch.normalAutoAim = wasTap;
            input.touch.normalFireQueued = true;
        });
        // Right Super joystick
        bindJoy('touch-super-pad', 'touch-super-knob', (nx, nz, ratio) => {
            input.touch.superAiming = true;
            input.touch.superDx = nx;
            input.touch.superDz = nz;
            input.touch.superDistRatio = ratio;
        }, (wasTap, nx, nz, ratio, cancelled) => {
            input.touch.superAiming = false;
            if (cancelled)
                return;
            input.touch.superDx = nx;
            input.touch.superDz = nz;
            input.touch.superDistRatio = ratio;
            input.touch.superAutoAim = wasTap;
            input.touch.superFireQueued = true;
        });
        document.getElementById('touch-btn-special')?.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            input.touch.specialQueued = true;
        });
        document.getElementById('touch-btn-release')?.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            input.touch.releaseQueued = true;
        });
        input.setResetTouchHandler(() => {
            for (let i = 0; i < resetCallbacks.length; i++)
                resetCallbacks[i]();
        });
    }
    getPooledPlate(idx) {
        let entry = this.platePool[idx];
        if (!entry && this.worldOverlay) {
            const el = document.createElement('div');
            el.className = 'wf-plate';
            const nameEl = document.createElement('div');
            nameEl.className = 'wf-name';
            const hpWrap = document.createElement('div');
            hpWrap.className = 'wf-hp';
            const fillEl = document.createElement('div');
            hpWrap.appendChild(fillEl);
            el.appendChild(nameEl);
            el.appendChild(hpWrap);
            this.worldOverlay.appendChild(el);
            entry = { el, nameEl, fillEl, lastCls: '', lastName: '', lastPct: -1, visible: true };
            this.platePool[idx] = entry;
        }
        return entry;
    }
    getPooledPop(idx) {
        let entry = this.popPool[idx];
        if (!entry && this.worldOverlay) {
            const el = document.createElement('div');
            el.className = 'wf-pop';
            this.worldOverlay.appendChild(el);
            entry = { el, lastText: '', lastColor: '', lastBig: false, visible: true };
            this.popPool[idx] = entry;
        }
        return entry;
    }
    updateHud(sim, renderer) {
        if (this.screen !== 'playing' || !this.hudLayer || !this.hudRefs)
            return;
        const refs = this.hudRefs;
        const c = this.hudCache;
        const p = sim.getPlayer();
        const w = WEAPONS[p.weaponId];
        // 1. Top-left mode badge (only written once per match)
        const modeKey = `${sim.mode.nameJa}|${sim.map.nameJa}`;
        if (refs.modeBadge && modeKey !== c.modeKey) {
            c.modeKey = modeKey;
            refs.modeBadge.innerHTML = `<b>${sim.mode.nameJa}</b><span>${sim.map.nameJa}</span>`;
        }
        // 2. Center scoreboard + timer (differential update)
        const mins = Math.floor(sim.timeRemaining / 60);
        const secs = Math.floor(sim.timeRemaining % 60).toString().padStart(2, '0');
        if (refs.scoreBar) {
            let mid = '';
            if (sim.modeId === 'crystal_hunt') {
                const hold = sim.crystalHoldTeam !== -1 ? `<span class="ma-hold-warn">防衛 ${Math.ceil(sim.crystalHoldTimer)}秒</span>` : '';
                mid = `<span class="ma-blue">味方 ◆${sim.teamScore[p.team === 1 ? 1 : 0]}</span><span class="ma-timer">${mins}:${secs}</span><span class="ma-red">敵 ◆${sim.teamScore[p.team === 1 ? 0 : 1]}</span>${hold}`;
            }
            else if (sim.modeId === 'soul_break' && sim.cores.length === 2) {
                const p0 = Math.round((sim.cores[p.team === 1 ? 1 : 0].hp / sim.cores[p.team === 1 ? 1 : 0].maxHp) * 100);
                const p1 = Math.round((sim.cores[p.team === 1 ? 0 : 1].hp / sim.cores[p.team === 1 ? 0 : 1].maxHp) * 100);
                mid = `<span class="ma-blue">味方核 ${p0}%</span><span class="ma-timer">${mins}:${secs}</span><span class="ma-red">敵核 ${p1}%</span>`;
            }
            else if (sim.modeId === 'last_legend') {
                let alive = 0;
                for (let i = 0; i < sim.fighters.length; i++)
                    if (sim.fighters[i].alive)
                        alive++;
                mid = `<span class="ma-blue">生存 ${alive}人</span><span class="ma-timer">${mins}:${secs}</span><span class="ma-gold">KO ${p.kills}</span>`;
            }
            else {
                mid = `<span class="ma-blue">味方 ${sim.teamScore[p.team === 1 ? 1 : 0]}</span><span class="ma-timer">${mins}:${secs}</span><span class="ma-red">敵 ${sim.teamScore[p.team === 1 ? 0 : 1]}</span>`;
            }
            if (mid !== c.scoreHtml) {
                c.scoreHtml = mid;
                refs.scoreBar.innerHTML = mid;
            }
        }
        // 3. Banner (differential)
        if (refs.banner) {
            const vis = sim.bannerTimer > 0;
            if (vis !== c.bannerVisible) {
                c.bannerVisible = vis;
                refs.banner.style.display = vis ? 'block' : 'none';
            }
            if (vis && sim.bannerText !== c.bannerText) {
                c.bannerText = sim.bannerText;
                refs.banner.textContent = sim.bannerText;
            }
        }
        // 4. Kill feed (differential)
        if (refs.killFeed) {
            const kfKey = sim.killFeed.map((k) => k.id).join(',');
            if (kfKey !== c.killFeedKey) {
                c.killFeedKey = kfKey;
                refs.killFeed.innerHTML = sim.killFeed.map((k) => `<div style="color:${k.color}">${k.text}</div>`).join('');
            }
        }
        // 5. Weapon name & Release countdown
        if (refs.weaponName) {
            const wHtml = `<b style="color:${w.color}">${w.nameJa}</b> ${p.releaseTimer > 0 ? `<span class="ma-rel-tag">神獣解放 ${p.releaseTimer.toFixed(1)}s</span>` : ''}`;
            if (wHtml !== c.weaponHtml) {
                c.weaponHtml = wHtml;
                refs.weaponName.innerHTML = wHtml;
            }
        }
        // 6. Training bar
        if (refs.trBar) {
            const isTr = sim.modeId === 'training';
            if (isTr !== c.trVisible) {
                c.trVisible = isTr;
                refs.trBar.style.display = isTr ? 'flex' : 'none';
            }
            if (isTr && refs.trSelect && refs.trSelect.value !== p.weaponId) {
                refs.trSelect.value = p.weaponId;
            }
        }
        // 7. Status tags (differential)
        if (refs.statusTags) {
            const tags = [];
            if (p.inBush)
                tags.push('<span class="st-bush">潜伏中</span>');
            if (p.disguiseTimer > 0)
                tags.push('<span class="st-bush">透過/擬態</span>');
            if (p.copiedWeaponId && p.copyTimer && p.copyTimer > 0) {
                tags.push(`<span class="st-chg">変化:${WEAPONS[p.copiedWeaponId].code}</span>`);
            }
            if (p.weaponId === 'nue')
                tags.push(`<span class="st-chg">${p.formState === 1 ? '虎蛇形態' : '雷獣形態'}</span>`);
            // URBAN LEGENDS HUD indicators (月 / 観察 / 認識 / 扉・壁透過)
            if (p.weaponId === 'clock_1999') {
                const m = p.releaseTimer > 0 ? 7 : p.prophecyMonth;
                tags.push(`<span class="st-urban">予言: ${m}月${m >= 7 ? ' MAX' : ''}</span>`);
                if (p.fastProphecyReady)
                    tags.push('<span class="st-chg">爆発半減</span>');
            }
            else if (p.weaponId === 'white_eyes') {
                if (p.watcherReady) {
                    tags.push('<span class="st-urban">観察 MAX (3200)</span>');
                }
                else if (p.watcherTimer > 0.05) {
                    tags.push(`<span class="st-chg">観察 ${Math.round((p.watcherTimer / 2.0) * 100)}%</span>`);
                }
            }
            else if (p.weaponId === 'observer_zero') {
                const maxM = p.releaseTimer > 0 ? 5 : 3;
                let peak = 0;
                for (let ei = 0; ei < sim.fighters.length; ei++) {
                    const o = sim.fighters[ei];
                    if (o.alive && o.recognitionOwnerId === p.id && o.recognitionMarks > peak) {
                        peak = o.recognitionMarks;
                    }
                }
                tags.push(`<span class="st-urban">認識 ${peak}/${maxM}</span>`);
            }
            else if (p.weaponId === 'no_exit') {
                if (p.releaseTimer > 0) {
                    tags.push('<span class="st-urban">壁透過 自由</span>');
                }
                else if (p.wallPassReady) {
                    tags.push('<span class="st-urban">壁透過 READY</span>');
                }
                else {
                    tags.push(`<span class="st-chg">壁透過 ${p.noExitHits}/4</span>`);
                }
                let doorCount = 0;
                for (let ci = 0; ci < sim.clones.length; ci++) {
                    if (sim.clones[ci].ownerId === p.id && sim.clones[ci].kind === 'maze_door')
                        doorCount++;
                }
                if (doorCount > 0)
                    tags.push(`<span class="st-urban">扉 ${doorCount} (Q転移)</span>`);
            }
            else if (p.weaponId === 'dead_frequency') {
                const need = p.releaseTimer > 0 ? 3 : 6;
                if (p.dangerSignalReady) {
                    tags.push('<span class="st-urban">信号 MAX (2940/120°)</span>');
                }
                else {
                    tags.push(`<span class="st-chg">信号 ${p.dangerSignalHits}/${need}</span>`);
                }
            }
            else if (p.weaponId === 'red_room') {
                const maxC = p.releaseTimer > 0 ? 3 : 4;
                let peakC = 0;
                for (let ei = 0; ei < sim.fighters.length; ei++) {
                    const o = sim.fighters[ei];
                    if (o.alive && o.curseOwnerId === p.id && o.curseStage > peakC)
                        peakC = o.curseStage;
                }
                tags.push(`<span class="st-urban">呪い ${peakC}/${maxC}</span>`);
                if (p.cannotCloseReady)
                    tags.push('<span class="st-fear">CANNOT CLOSE</span>');
            }
            else if (p.weaponId === 'moai') {
                if (p.moaiStatueTimer > 0) {
                    tags.push(`<span class="st-urban">🗿石像擬態 ${p.moaiStatueTimer.toFixed(1)}s (-60%)</span>`);
                }
                else if (p.stillTimer >= 5.0) {
                    tags.push('<span class="st-urban">🗿完全石像 (-50% / 4200)</span>');
                }
                else if (p.stillTimer >= 1.0) {
                    tags.push(`<span class="st-chg">🗿静止 -${Math.floor(p.stillTimer) * 10}%</span>`);
                }
                else {
                    tags.push(`<span class="st-chg">🗿静止累計 ${Math.floor(p.totalStillSec)}s</span>`);
                }
            }
            if (p.specialSealTimer > 0)
                tags.push('<span class="st-fear">特殊封印</span>');
            if (p.noRegenTimer > 0)
                tags.push('<span class="st-fear">回復停止</span>');
            if (p.fearTimer > 0)
                tags.push('<span class="st-fear">恐怖</span>');
            if (p.petrifyTimer > 0)
                tags.push('<span class="st-pet">石化</span>');
            if (p.slowTimer > 0)
                tags.push('<span class="st-slow">減速</span>');
            if (p.poisonTimer > 0)
                tags.push('<span class="st-pet">毒</span>');
            if (p.burnTimer > 0)
                tags.push('<span class="st-heat">燃焼</span>');
            if (p.heatStacks > 0)
                tags.push(`<span class="st-heat">熱量+${Math.floor(p.heatStacks) * 4}%</span>`);
            if (p.chargeMeters >= 100)
                tags.push('<span class="st-chg">帯電MAX</span>');
            if (!p.alive && p.respawnTimer > 0)
                tags.push(`<span class="st-ko">復活まで ${p.respawnTimer.toFixed(1)}s</span>`);
            const sHtml = tags.join('');
            if (sHtml !== c.statusHtml) {
                c.statusHtml = sHtml;
                refs.statusTags.innerHTML = sHtml;
            }
        }
        // 8. HP & Shield (differential)
        const shieldStr = p.shield > 0 ? `<span class="ma-shield-tag">+${Math.ceil(p.shield)}</span>` : '';
        const hpHtml = `${Math.ceil(p.hp)} / ${p.maxHp}${shieldStr}`;
        if (refs.hpNum && hpHtml !== c.hpHtml) {
            c.hpHtml = hpHtml;
            refs.hpNum.innerHTML = hpHtml;
        }
        const hpPct = Math.round(Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100)) * 2) / 2;
        if (refs.hpFill && hpPct !== c.hpPct) {
            c.hpPct = hpPct;
            refs.hpFill.style.width = `${hpPct}%`;
        }
        // 9. Ammo slots (reused DOM nodes — zero innerHTML per frame!)
        if (refs.ammoRow) {
            if (c.ammoMax !== p.maxAmmo) {
                c.ammoMax = p.maxAmmo;
                refs.ammoRow.innerHTML = '';
                refs.ammoFills.length = 0;
                for (let i = 0; i < p.maxAmmo; i++) {
                    const slot = document.createElement('div');
                    slot.className = 'ma-ammo-slot';
                    const fill = document.createElement('div');
                    slot.appendChild(fill);
                    refs.ammoRow.appendChild(slot);
                    refs.ammoFills.push(fill);
                }
            }
            for (let i = 0; i < refs.ammoFills.length; i++) {
                let pct = 0;
                if (i < p.ammo)
                    pct = 100;
                else if (i === p.ammo)
                    pct = Math.min(100, Math.round((p.reloadTimer / w.reloadTime) * 100));
                const fill = refs.ammoFills[i];
                const wStr = `${pct}%`;
                if (fill.style.width !== wStr)
                    fill.style.width = wStr;
            }
        }
        // 10. Super & Resonance Gauges + Special CD (differential)
        const sPct = Math.floor(p.superGauge);
        if (sPct !== c.superPct) {
            c.superPct = sPct;
            if (refs.superFill)
                refs.superFill.style.width = `${sPct}%`;
            if (refs.superTxt)
                refs.superTxt.textContent = sPct >= 100 ? 'READY!' : `${sPct}%`;
        }
        const rPct = p.releaseTimer > 0 ? Math.round((p.releaseTimer / 15) * 100) : Math.floor(p.resonanceGauge);
        const rTxt = p.releaseTimer > 0 ? '解放中' : rPct >= 100 ? 'READY!' : `${rPct}%`;
        if (rPct !== c.resPct) {
            c.resPct = rPct;
            if (refs.resFill)
                refs.resFill.style.width = `${rPct}%`;
        }
        if (rTxt !== c.resTxt) {
            c.resTxt = rTxt;
            if (refs.resTxt)
                refs.resTxt.textContent = rTxt;
        }
        const qStr = p.specialSealTimer > 0 ? '封印' : p.specialCooldown > 0 ? `${p.specialCooldown.toFixed(1)}s` : 'OK';
        if (qStr !== c.qCd) {
            c.qCd = qStr;
            if (refs.qCd)
                refs.qCd.textContent = qStr;
        }
        const sReady = sPct >= 100;
        if (sReady !== c.superReady) {
            c.superReady = sReady;
            refs.touchSuperPad?.classList.toggle('ready', sReady);
        }
        const rReady = rPct >= 100 || p.releaseTimer > 0;
        if (rReady !== c.resReady) {
            c.resReady = rReady;
            refs.touchReleaseBtn?.classList.toggle('ready', rReady);
        }
        // 11. Pooled Floating World HP Plates & Damage Popups (GPU translate3d, ZERO innerHTML!)
        if (this.worldOverlay) {
            const minY = 56;
            const maxY = window.innerHeight - 118;
            let usedPlates = 0;
            const curseLines = ['', '「あなたは　好きですか？」', '「あなたは赤い　好きですか？」', '「あなたは赤い部屋　好きですか？」', '「あなたは赤い部屋が好きですか？」'];
            for (let i = 0; i < sim.fighters.length; i++) {
                const f = sim.fighters[i];
                if (!f.alive || !sim.canSeeFighter(p, f))
                    continue;
                // MOAI 「ただの石像です」 hides name & HP bar from enemy team
                if (f.moaiStatueTimer > 0 && !sim.isSameTeam(p, f))
                    continue;
                const pt = renderer.projectToScreen(f.x, 2.55, f.z, this.scratchProj);
                if (!pt.visible || pt.y < minY || pt.y > maxY)
                    continue;
                const plate = this.getPooledPlate(usedPlates++);
                if (!plate.visible) {
                    plate.el.style.display = 'block';
                    plate.visible = true;
                }
                plate.el.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -100%)`;
                const teamCls = f.isPlayer ? 'wf-plate self' : sim.isSameTeam(p, f) ? 'wf-plate ally' : 'wf-plate enemy';
                if (plate.lastCls !== teamCls) {
                    plate.lastCls = teamCls;
                    plate.el.className = teamCls;
                }
                let badge = sim.modeId === 'crystal_hunt' && f.crystals > 0
                    ? ` ◆${f.crystals}`
                    : sim.modeId === 'last_legend' && f.powerShards > 0
                        ? ` ★${f.powerShards}`
                        : '';
                if (f.recognitionMarks > 0 && f.recognitionOwnerId === p.id)
                    badge += ` 👁${f.recognitionMarks}`;
                if (f.prophecyMarkTimer > 0 && f.prophecyMarkOwnerId === p.id)
                    badge += ' ⏰';
                if (f.mazeMarkTimer > 0 && f.mazeMarkOwnerId === p.id)
                    badge += ' 🗝';
                if (f.curseStage > 0)
                    badge += ` ${curseLines[Math.min(4, f.curseStage)]}`;
                if (f.fearTimer > 0)
                    badge += ' [恐怖]';
                const nameStr = f.name + badge;
                if (plate.lastName !== nameStr) {
                    plate.lastName = nameStr;
                    plate.nameEl.textContent = nameStr;
                }
                const hpPctI = Math.round(Math.max(0, Math.min(100, (f.hp / f.maxHp) * 100)));
                if (plate.lastPct !== hpPctI) {
                    plate.lastPct = hpPctI;
                    plate.fillEl.style.width = `${hpPctI}%`;
                }
            }
            for (let i = usedPlates; i < this.platePool.length; i++) {
                if (this.platePool[i].visible) {
                    this.platePool[i].el.style.display = 'none';
                    this.platePool[i].visible = false;
                }
            }
            let usedPops = 0;
            for (let i = 0; i < sim.popups.length; i++) {
                const pop = sim.popups[i];
                const pt = renderer.projectToScreen(pop.x, pop.y, pop.z, this.scratchProj);
                if (!pt.visible || pt.y < minY || pt.y > maxY)
                    continue;
                const entry = this.getPooledPop(usedPops++);
                if (!entry.visible) {
                    entry.el.style.display = 'block';
                    entry.visible = true;
                }
                entry.el.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -50%)`;
                entry.el.style.opacity = String(Math.max(0, pop.life / pop.maxLife).toFixed(2));
                if (entry.lastText !== pop.text) {
                    entry.lastText = pop.text;
                    entry.el.textContent = pop.text;
                }
                if (entry.lastColor !== pop.color) {
                    entry.lastColor = pop.color;
                    entry.el.style.color = pop.color;
                }
                const isBig = Boolean(pop.big);
                if (entry.lastBig !== isBig) {
                    entry.lastBig = isBig;
                    entry.el.className = isBig ? 'wf-pop big' : 'wf-pop';
                }
            }
            for (let i = usedPops; i < this.popPool.length; i++) {
                if (this.popPool[i].visible) {
                    this.popPool[i].el.style.display = 'none';
                    this.popPool[i].visible = false;
                }
            }
        }
        // 12. Damage screen-edge flash, hit direction arrow, and KO cause banner
        if (refs.dmgVignette) {
            const op = p.damageFlashTimer > 0 ? Math.min(0.85, p.damageFlashTimer * 2.1).toFixed(2) : '0';
            if (refs.dmgVignette.style.opacity !== op) {
                refs.dmgVignette.style.opacity = op;
            }
        }
        if (refs.hitDir) {
            if (p.lastHitDirTimer > 0 && p.alive) {
                const dx = p.lastHitFromX - p.x;
                const dz = p.lastHitFromZ - p.z;
                const deg = Math.round(Math.atan2(dx, -dz) * (180 / Math.PI));
                refs.hitDir.style.display = 'block';
                refs.hitDir.style.opacity = Math.min(1, p.lastHitDirTimer * 1.4).toFixed(2);
                refs.hitDir.style.transform = `rotate(${deg}deg)`;
            }
            else if (refs.hitDir.style.display !== 'none') {
                refs.hitDir.style.display = 'none';
            }
        }
        if (refs.koBanner) {
            if (!p.alive && p.koBannerTimer > 0) {
                const attacker = p.lastHitAttackerName || '環境ダメージ';
                const src = p.lastHitSourceJa || '攻撃';
                const dmgTxt = p.lastHitDmg > 0 ? `（-${p.lastHitDmg} DMG）` : '';
                const respTxt = sim.mode.respawnSec > 0 && p.respawnTimer > 0
                    ? `リスポーンまで ${p.respawnTimer.toFixed(1)} 秒`
                    : '戦闘不能';
                const html = `<div class="ma-ko-title">KOされた！</div><div class="ma-ko-detail">${attacker} の ${src} で撃破${dmgTxt}</div><div class="ma-ko-timer">${respTxt}</div>`;
                if (refs.koBanner.style.display !== 'block')
                    refs.koBanner.style.display = 'block';
                if (refs.koBanner.innerHTML !== html)
                    refs.koBanner.innerHTML = html;
            }
            else if (refs.koBanner.style.display !== 'none') {
                refs.koBanner.style.display = 'none';
            }
        }
    }
    renderResult() {
        const r = this.lastResult;
        if (!r)
            return;
        const heading = r.draw ? 'DRAW — 引き分け' : r.victory ? 'VICTORY — 勝利！' : 'DEFEAT — 敗北';
        const cls = r.draw ? 'draw' : r.victory ? 'win' : 'lose';
        const w = WEAPONS[r.playerWeapon];
        const shardText = r.shardEligible
            ? `+◆${r.shardsEarned}（${r.playerRank}位入賞）`
            : `0（${r.playerRank}位：5位以上で獲得）`;
        this.root.innerHTML = `
      <div class="ma-modal-backdrop">
        <div class="ma-modal-box result">
          <div class="ma-res-banner ${cls}">
            <h2>${heading}</h2>
            <p>${r.reasonJa}${r.unlockedMoaiAchievement ? ' ／ 実績「動かざる者」達成！🗿MOAI解放！' : ''}</p>
          </div>
          <div class="ma-res-rewards">
            <div class="ma-rw-card ${r.shardEligible ? '' : 'no-shards'}"><span>獲得 神獣の欠片（5位以上）</span><b>${shardText}</b></div>
            <div class="ma-rw-card"><span>${w.nameJa} マスタリーXP</span><b>+${r.masteryXpEarned} (Lv.${r.newMasteryLevel})</b></div>
            <div class="ma-rw-card"><span>あなたの戦績（#${r.playerRank}）</span><b>${r.kills} KO / ${r.damageDealt} DMG</b></div>
          </div>
          <div class="ma-rank-list">
            ${r.ranking.slice(0, 10).map((row, idx) => `
              <div class="ma-rank-row ${row.isPlayer ? 'me' : ''}">
                <span>#${idx + 1}</span>
                <b>${row.name}</b>
                <small>${WEAPONS[row.weaponId].nameJa}</small>
                <span>${row.kills} KO</span>
                <span>${row.damage} DMG</span>
              </div>
            `).join('')}
          </div>
          <div class="ma-res-actions">
            <button class="ma-cta-sm" id="btn-res-rematch">${this.transport.room ? '新しいルームへ' : 'もう一度対戦'}</button>
            <button class="ma-nav-btn" id="btn-res-title">メインメニューへ</button>
          </div>
        </div>
      </div>
    `;
        document.getElementById('btn-res-rematch')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onRematch();
        });
        document.getElementById('btn-res-title')?.addEventListener('click', () => {
            this.cb.onUiClick();
            this.cb.onReturnTitle();
        });
    }
}
