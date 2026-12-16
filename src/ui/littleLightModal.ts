import { MAP_DEFINITIONS } from '../data/mapCityCrossing';
import { MapId, SaveData } from '../types';
import {
  getUnlockedLittleLightRewards,
  LITTLE_LIGHT_EVENT_INFO,
  LITTLE_LIGHT_QUESTS,
} from '../data/littleLightEvent';

export interface LittleLightModalCallbacks {
  onSelectLightbearer: () => void;
  onSelectGlowingValley: () => void;
  onSaveUpdated: (updated: SaveData) => void;
}

/**
 * THE LITTLE LIGHT — Original Commemorative Event & Quest Modal.
 * Tracks quests achievable in solo/CPU/team/duel/sandbox play and unlocks titles,
 * starry lantern skin, Star Treat accessory, and commemorative profile icon.
 */
export class LittleLightModal {
  private overlay: HTMLElement;
  private save: SaveData;
  private cb: LittleLightModalCallbacks;

  constructor(parent: HTMLElement, save: SaveData, cb: LittleLightModalCallbacks) {
    this.save = save;
    this.cb = cb;

    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay little-light-modal';
    this.overlay.style.display = 'none';
    this.overlay.innerHTML = `<div class="modal-card little-light-card"></div>`;
    parent.appendChild(this.overlay);

    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.close();
      }
    });
  }

  public syncSave(save: SaveData): void {
    this.save = save;
    if (this.overlay.style.display !== 'none') {
      this.render();
    }
  }

  public open(): void {
    this.render();
    this.overlay.style.display = 'flex';
  }

  public close(): void {
    this.overlay.style.display = 'none';
  }

  private render(): void {
    const card = this.overlay.querySelector('.little-light-card') as HTMLElement;
    const ll = this.save.littleLight;
    const rewards = getUnlockedLittleLightRewards(ll);

    const questRows = LITTLE_LIGHT_QUESTS.map((q) => {
      const cur = Math.min(q.target, ll.quests[q.id] ?? 0);
      const done = cur >= q.target;
      const pct = Math.min(100, Math.round((cur / Math.max(1, q.target)) * 100));
      return `
        <div class="ll-quest-row ${done ? 'done' : ''}">
          <div class="ll-quest-top">
            <span class="ll-quest-title">${done ? '✦ ' : '○ '}${q.title}</span>
            <span class="ll-quest-count">${cur} / ${q.target}</span>
          </div>
          <div class="ll-quest-desc">${q.desc}</div>
          <div class="ll-quest-bar"><div class="ll-quest-fill" style="width:${pct}%"></div></div>
          <div class="ll-quest-reward">報酬：${q.rewardLabel}${done ? '（獲得済）' : ''}</div>
        </div>
      `;
    }).join('');

    const titleBtn = (titleVal: '' | '世界を照らす者' | '小さな太陽', label: string, unlocked: boolean) => {
      const active = ll.equippedTitle === titleVal;
      return `<button type="button" class="ll-reward-btn ${active ? 'active' : ''}" data-ll-title="${titleVal}" ${unlocked ? '' : 'disabled'}>
        ${active ? '★ 装備中: ' : ''}${label}${unlocked ? '' : '（未解放）'}
      </button>`;
    };

    card.innerHTML = `
      <div class="ll-header">
        <div>
          <div class="ll-badge">★ SPECIAL EVENT — ${LITTLE_LIGHT_EVENT_INFO.subtitle}</div>
          <h2 class="ll-title">${LITTLE_LIGHT_EVENT_INFO.title}</h2>
          <p class="ll-period">${LITTLE_LIGHT_EVENT_INFO.periodLabel}</p>
        </div>
        <button type="button" class="ll-close-btn" data-ll-close="1" aria-label="閉じる">✕</button>
      </div>

      <div class="ll-hero-strip">
        <div class="ll-hero-text">
          <strong>LIGHTBEARER（ライトベアラー）無料解放中！</strong>
          <span>大きな黄色い電球と道しるべの魂「ソル」と共に、夜の渓谷を照らそう。</span>
          <small>${LITTLE_LIGHT_EVENT_INFO.note}</small>
        </div>
        <div class="ll-hero-actions">
          <button type="button" class="ll-cta-btn" data-ll-pick-char="1">✦ LIGHTBEARERを選択</button>
          <button type="button" class="ll-cta-btn secondary" data-ll-pick-map="1">🌌 WORLD WITHOUT SUNへ</button>
        </div>
      </div>

      <div class="ll-section-title">記念クエスト（達成 ${rewards.completedCount} / ${LITTLE_LIGHT_QUESTS.length}）</div>
      <div class="ll-quest-grid">${questRows}</div>

      <div class="ll-section-title">イベント報酬・カスタマイズ</div>
      <div class="ll-rewards-row">
        ${titleBtn('', '称号なし', true)}
        ${titleBtn('世界を照らす者', '称号「世界を照らす者」', rewards.titleWorldIlluminator)}
        ${titleBtn('小さな太陽', '称号「小さな太陽」', rewards.titleLittleSun)}
        <button type="button" class="ll-reward-btn ${ll.starryLanternSkin ? 'active' : ''}" data-ll-toggle-skin="1" ${rewards.starryLanternSkin ? '' : 'disabled'}>
          ${ll.starryLanternSkin ? '★ ' : ''}星空模様の電球スキン${rewards.starryLanternSkin ? '' : '（未解放）'}
        </button>
        <button type="button" class="ll-reward-btn ${ll.starTreatAccessory ? 'active' : ''}" data-ll-toggle-treat="1" ${rewards.starTreatAccessory ? '' : 'disabled'}>
          ${ll.starTreatAccessory ? '★ ' : ''}星のお菓子アクセサリー${rewards.starTreatAccessory ? '' : '（未解放）'}
        </button>
        <span class="ll-icon-status">${rewards.profileIcon ? '✦ 記念プロフィールアイコン獲得済！' : '○ 記念プロフィールアイコン（3試合で獲得）'}</span>
      </div>
    `;

    card.querySelector('[data-ll-close]')?.addEventListener('click', () => this.close());
    card.querySelector('[data-ll-pick-char]')?.addEventListener('click', () => {
      this.cb.onSelectLightbearer();
      this.close();
    });
    card.querySelector('[data-ll-pick-map]')?.addEventListener('click', () => {
      this.cb.onSelectGlowingValley();
      this.close();
    });
    card.querySelectorAll<HTMLButtonElement>('[data-ll-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = (btn.dataset.llTitle ?? '') as '' | '世界を照らす者' | '小さな太陽';
        this.save.littleLight.equippedTitle = val;
        this.cb.onSaveUpdated(this.save);
        this.render();
      });
    });
    card.querySelector('[data-ll-toggle-skin]')?.addEventListener('click', () => {
      this.save.littleLight.starryLanternSkin = !this.save.littleLight.starryLanternSkin;
      this.cb.onSaveUpdated(this.save);
      this.render();
    });
    card.querySelector('[data-ll-toggle-treat]')?.addEventListener('click', () => {
      this.save.littleLight.starTreatAccessory = !this.save.littleLight.starTreatAccessory;
      this.cb.onSaveUpdated(this.save);
      this.render();
    });
  }
}

export function getMapShortLabel(mapId: MapId): string {
  return MAP_DEFINITIONS[mapId]?.name ?? 'CITY CROSSING';
}
