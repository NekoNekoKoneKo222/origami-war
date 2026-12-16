import {
  CardEffectKind,
  CardElementKind,
  CardMethodKind,
  CardTriggerKind,
  CraftedCardDef,
  DuelistCardKind,
  DuelistDeckCardEntry,
  DuelistLegendKind,
  SaveData,
  SavedDuelistDeck,
} from '../types';
import {
  calculateCardBalance,
  CARD_EFFECT_LABELS,
  CARD_EFFECTS,
  CARD_ELEMENT_CSS,
  CARD_ELEMENT_LABELS,
  CARD_ELEMENTS,
  CARD_METHOD_LABELS,
  CARD_METHODS,
  CARD_TRIGGER_LABELS,
  CARD_TRIGGERS,
  createDefaultDuelistDeck,
  decodeCardCode,
  defaultCardName,
  DUELIST_FUSION_RECIPES,
  DUELIST_LEGEND_LIST,
  DUELIST_LEGEND_META,
  DUELIST_MONSTER_LIST,
  DUELIST_MONSTER_META,
  encodeCardCode,
  getCardArtIcon,
  getDeckEntryCost,
  getDeckEntryKey,
  getDeckEntryName,
  sanitizeDuelistDeck,
  validateAndNormalizeCard,
} from '../data/cardAndDeckSystem';

export interface CardDeckModalCallbacks {
  onSaveChanged: (save: SaveData) => void;
}

/**
 * Pre-match Card Studio (Save & Share via Card Code) and Duelist 16-Card Deck Builder modals.
 * All data is structured and passed through balance validation (no dynamic code execution).
 */
export class CardDeckModals {
  private overlay: HTMLDivElement;
  private save: SaveData;
  private callbacks: CardDeckModalCallbacks;
  private activeModal: 'none' | 'card_studio' | 'deck_builder' = 'none';

  // Card Studio draft state
  private draftName = '';
  private draftAuthor = 'PLAYER';
  private draftMethod: CardMethodKind = 'line';
  private draftElement: CardElementKind = 'fire';
  private draftEffect: CardEffectKind = 'knockback';
  private draftTrigger: CardTriggerKind = 'instant';
  private statusMsg = '';

  // Deck Builder working copy
  private editingDeckId = '';

  constructor(root: HTMLElement, save: SaveData, callbacks: CardDeckModalCallbacks) {
    this.save = save;
    this.callbacks = callbacks;

    this.overlay = document.createElement('div');
    this.overlay.className = 'pv-modal-backdrop';
    this.overlay.style.display = 'none';
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
    root.appendChild(this.overlay);
  }

  public syncSave(save: SaveData): void {
    this.save = save;
    if (this.activeModal !== 'none') this.render();
  }

  public openCardStudio(): void {
    this.activeModal = 'card_studio';
    this.statusMsg = '';
    this.overlay.style.display = 'flex';
    this.render();
  }

  public openDeckBuilder(): void {
    this.activeModal = 'deck_builder';
    this.statusMsg = '';
    this.editingDeckId = this.save.activeDuelistDeckId || this.save.duelistDecks[0]?.id || '';
    this.overlay.style.display = 'flex';
    this.render();
  }

  public close(): void {
    this.activeModal = 'none';
    this.overlay.style.display = 'none';
    this.overlay.innerHTML = '';
  }

  private render(): void {
    if (this.activeModal === 'card_studio') {
      this.renderCardStudio();
    } else if (this.activeModal === 'deck_builder') {
      this.renderDeckBuilder();
    }
  }

  private renderCardStudio(): void {
    const bal = calculateCardBalance(this.draftMethod, this.draftElement, this.draftEffect, this.draftTrigger, null, 40, false);
    const previewName = this.draftName.trim() || defaultCardName(this.draftMethod, this.draftElement, this.draftEffect);
    const previewIcon = getCardArtIcon(this.draftMethod, this.draftElement);
    const accent = CARD_ELEMENT_CSS[this.draftElement];

    const savedListHtml =
      this.save.savedCards.length > 0
        ? this.save.savedCards
            .map((c) => {
              const col = CARD_ELEMENT_CSS[c.element];
              const code = c.cardCode ?? encodeCardCode(c);
              return `
                <div class="pv-saved-card-item" style="border-color:${col}">
                  <div class="pv-saved-card-head">
                    <span class="pv-saved-card-icon">${c.artIcon ?? getCardArtIcon(c.method, c.element)}</span>
                    <strong>${this.esc(c.name)}</strong>
                    <span class="pv-badge" style="background:${col}33;color:${col}">コスト${c.cost} / 威力${c.power}</span>
                  </div>
                  <div class="pv-saved-card-meta">
                    ${CARD_METHOD_LABELS[c.method]}・${CARD_ELEMENT_LABELS[c.element]}・${CARD_EFFECT_LABELS[c.effect]}${c.secondaryEffect ? `＋${CARD_EFFECT_LABELS[c.secondaryEffect]}` : ''}・${CARD_TRIGGER_LABELS[c.trigger]} ／ 制作:${this.esc(c.author ?? 'PLAYER')}
                  </div>
                  <div class="pv-saved-card-actions">
                    <input type="text" readonly class="pv-code-mini" value="${this.esc(code)}" />
                    <button type="button" class="pv-btn-sm" data-copy-code="${this.esc(code)}">コードコピー</button>
                    <button type="button" class="pv-btn-sm danger" data-del-card="${this.esc(c.id)}">削除</button>
                  </div>
                </div>
              `;
            })
            .join('')
        : '<div class="pv-empty-note">まだ保存されたカードはありません。上でオリジナルカードを作成して保存しましょう！</div>';

    this.overlay.innerHTML = `
      <div class="pv-modal-card pv-studio-modal">
        <div class="pv-modal-header">
          <div>
            <h2>🃏 CARD MAKER — カード工房＆共有</h2>
            <p class="pv-modal-sub">試合後も保存され、カードコード共有やDUELISTのスペルカード登録に使えます</p>
          </div>
          <button type="button" class="pv-close-btn" data-modal-close>✕ 閉じる</button>
        </div>

        <div class="pv-studio-grid">
          <div class="pv-studio-form">
            <div class="pv-field-row">
              <label>カード名</label>
              <input type="text" id="pv-card-name" maxlength="18" placeholder="${this.esc(previewName)}" value="${this.esc(this.draftName)}" />
            </div>
            <div class="pv-field-row">
              <label>制作者名</label>
              <input type="text" id="pv-card-author" maxlength="14" value="${this.esc(this.draftAuthor)}" />
            </div>
            <div class="pv-pill-group">
              <span class="pv-pill-label">攻撃方法</span>
              <div class="pv-pills">
                ${CARD_METHODS.map((m) => `<button type="button" class="pv-pill ${this.draftMethod === m ? 'active' : ''}" data-set-method="${m}">${CARD_METHOD_LABELS[m]}</button>`).join('')}
              </div>
            </div>
            <div class="pv-pill-group">
              <span class="pv-pill-label">属性</span>
              <div class="pv-pills">
                ${CARD_ELEMENTS.map((e) => `<button type="button" class="pv-pill ${this.draftElement === e ? 'active' : ''}" style="--pill-col:${CARD_ELEMENT_CSS[e]}" data-set-elem="${e}">${CARD_ELEMENT_LABELS[e]}</button>`).join('')}
              </div>
            </div>
            <div class="pv-pill-group">
              <span class="pv-pill-label">追加効果</span>
              <div class="pv-pills">
                ${CARD_EFFECTS.map((f) => `<button type="button" class="pv-pill ${this.draftEffect === f ? 'active' : ''}" data-set-eff="${f}">${CARD_EFFECT_LABELS[f]}</button>`).join('')}
              </div>
            </div>
            <div class="pv-pill-group">
              <span class="pv-pill-label">発動条件</span>
              <div class="pv-pills">
                ${CARD_TRIGGERS.map((t) => `<button type="button" class="pv-pill ${this.draftTrigger === t ? 'active' : ''}" data-set-trig="${t}">${CARD_TRIGGER_LABELS[t]}</button>`).join('')}
              </div>
            </div>
          </div>

          <div class="pv-studio-preview" style="border-color:${accent}">
            <div class="pv-card-art" style="background:radial-gradient(circle, ${accent}44, rgba(15,23,42,0.95))">${previewIcon}</div>
            <div class="pv-card-title">${this.esc(previewName)}</div>
            <div class="pv-card-stats">
              <span>⚡ 威力 <b>${bal.power}</b></span>
              <span>💎 コスト <b>${bal.cost}</b></span>
              <span>🛠 制作Pt <b>${bal.craftPoints}</b></span>
            </div>
            <div class="pv-card-tags">
              ${CARD_METHOD_LABELS[this.draftMethod]} ／ ${CARD_ELEMENT_LABELS[this.draftElement]} ／ ${CARD_EFFECT_LABELS[this.draftEffect]} ／ ${CARD_TRIGGER_LABELS[this.draftTrigger]}
            </div>
            <div class="pv-balance-ok">✅ ${bal.note}（即死・無限効果なし）</div>
            <button type="button" class="pv-primary-btn" id="pv-save-new-card">💾 このカードを保存庫へ追加</button>
          </div>
        </div>

        <div class="pv-import-bar">
          <input type="text" id="pv-import-code-input" placeholder="共有カードコード (PV4-...) を貼り付けてインポート" />
          <button type="button" class="pv-btn-sm accent" id="pv-import-code-btn">📥 コード読込</button>
        </div>
        ${this.statusMsg ? `<div class="pv-status-toast">${this.esc(this.statusMsg)}</div>` : ''}

        <div class="pv-section-title">保存済みカード一覧（${this.save.savedCards.length} / 20）</div>
        <div class="pv-saved-cards-list">${savedListHtml}</div>
      </div>
    `;

    this.overlay.querySelector('[data-modal-close]')?.addEventListener('click', () => this.close());
    this.overlay.querySelector('#pv-card-name')?.addEventListener('input', (e) => {
      this.draftName = (e.target as HTMLInputElement).value;
    });
    this.overlay.querySelector('#pv-card-author')?.addEventListener('input', (e) => {
      this.draftAuthor = (e.target as HTMLInputElement).value;
    });
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-set-method]').forEach((b) =>
      b.addEventListener('click', () => {
        this.draftMethod = b.dataset.setMethod as CardMethodKind;
        this.render();
      })
    );
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-set-elem]').forEach((b) =>
      b.addEventListener('click', () => {
        this.draftElement = b.dataset.setElem as CardElementKind;
        this.render();
      })
    );
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-set-eff]').forEach((b) =>
      b.addEventListener('click', () => {
        this.draftEffect = b.dataset.setEff as CardEffectKind;
        this.render();
      })
    );
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-set-trig]').forEach((b) =>
      b.addEventListener('click', () => {
        this.draftTrigger = b.dataset.setTrig as CardTriggerKind;
        this.render();
      })
    );
    this.overlay.querySelector('#pv-save-new-card')?.addEventListener('click', () => {
      if (this.save.savedCards.length >= 20) {
        this.statusMsg = '保存上限（20枚）に達しています。不要なカードを削除してください。';
        this.render();
        return;
      }
      const created = validateAndNormalizeCard(
        {
          name: this.draftName,
          author: this.draftAuthor,
          method: this.draftMethod,
          element: this.draftElement,
          effect: this.draftEffect,
          trigger: this.draftTrigger,
        },
        40
      );
      this.save.savedCards.unshift(created);
      this.draftName = '';
      this.statusMsg = `「${created.name}」を保存しました！（カードコード生成済）`;
      this.callbacks.onSaveChanged(this.save);
      this.render();
    });
    this.overlay.querySelector('#pv-import-code-btn')?.addEventListener('click', () => {
      const inp = this.overlay.querySelector('#pv-import-code-input') as HTMLInputElement | null;
      const decoded = decodeCardCode(inp?.value ?? '');
      if (!decoded) {
        this.statusMsg = '⚠️ カードコードが無効です。PV4-から始まる正しいコードを入力してください。';
        this.render();
        return;
      }
      if (this.save.savedCards.length >= 20) this.save.savedCards.pop();
      this.save.savedCards.unshift(decoded);
      this.statusMsg = `✅ 「${decoded.name}」をバランス検証のうえインポートしました！`;
      this.callbacks.onSaveChanged(this.save);
      this.render();
    });
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-copy-code]').forEach((b) =>
      b.addEventListener('click', () => {
        const code = b.dataset.copyCode ?? '';
        void navigator.clipboard?.writeText(code).catch(() => {});
        this.statusMsg = '📋 カードコードをクリップボードにコピーしました！';
        this.render();
      })
    );
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-del-card]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.delCard;
        this.save.savedCards = this.save.savedCards.filter((c) => c.id !== id);
        this.statusMsg = 'カードを削除しました。';
        this.callbacks.onSaveChanged(this.save);
        this.render();
      })
    );
  }

  private getCurrentEditingDeck(): SavedDuelistDeck {
    let deck = this.save.duelistDecks.find((d) => d.id === this.editingDeckId);
    if (!deck) {
      if (this.save.duelistDecks.length === 0) {
        this.save.duelistDecks.push(createDefaultDuelistDeck());
      }
      deck = this.save.duelistDecks[0];
      this.editingDeckId = deck.id;
    }
    return deck;
  }

  private renderDeckBuilder(): void {
    const deck = this.getCurrentEditingDeck();
    const counts = new Map<string, number>();
    let totalCost = 0;
    for (const c of deck.cards) {
      const k = getDeckEntryKey(c);
      counts.set(k, (counts.get(k) ?? 0) + 1);
      totalCost += getDeckEntryCost(c);
    }
    const avgCost = deck.cards.length > 0 ? (totalCost / deck.cards.length).toFixed(1) : '0.0';

    const deckTabsHtml = this.save.duelistDecks
      .map(
        (d) =>
          `<button type="button" class="pv-pill ${d.id === deck.id ? 'active' : ''}" data-select-deck="${this.esc(d.id)}">${this.esc(d.name)}${d.id === this.save.activeDuelistDeckId ? ' ★使用中' : ''}</button>`
      )
      .join('');

    const legendHtml = DUELIST_LEGEND_LIST.map((lk) => {
      const m = DUELIST_LEGEND_META[lk];
      return `<button type="button" class="pv-legend-btn ${deck.legend === lk ? 'active' : ''}" style="border-color:${m.cssColor}" data-set-legend="${lk}">
        <div class="pv-legend-title">${m.icon} ${m.name}</div>
        <div class="pv-legend-desc">${m.desc}</div>
      </button>`;
    }).join('');

    const monsterPoolHtml = DUELIST_MONSTER_LIST.map((mk) => {
      const m = DUELIST_MONSTER_META[mk];
      const cnt = counts.get(`m:${mk}`) ?? 0;
      return `
        <div class="pv-pool-card" style="border-color:${m.cssColor}">
          <div class="pv-pool-head">
            <span>${m.icon} <b>${m.name}</b></span>
            <span class="pv-badge" style="background:${m.cssColor}33;color:${m.cssColor}">マナ${m.cost}</span>
          </div>
          <div class="pv-pool-role">${m.role}</div>
          <div class="pv-pool-ctrl">
            <button type="button" class="pv-btn-xs" data-deck-rem="m:${mk}" ${cnt <= 0 ? 'disabled' : ''}>−</button>
            <span class="pv-cnt">${cnt} / 2</span>
            <button type="button" class="pv-btn-xs" data-deck-add-mon="${mk}" ${cnt >= 2 || deck.cards.length >= 16 ? 'disabled' : ''}>＋</button>
          </div>
        </div>
      `;
    }).join('');

    const spellPoolHtml =
      this.save.savedCards.length > 0
        ? this.save.savedCards
            .map((c) => {
              const cnt = counts.get(`s:${c.id}`) ?? 0;
              const col = CARD_ELEMENT_CSS[c.element];
              return `
                <div class="pv-pool-card spell" style="border-color:${col}">
                  <div class="pv-pool-head">
                    <span>✦ <b>${this.esc(c.name)}</b></span>
                    <span class="pv-badge" style="background:${col}33;color:${col}">スペル ${c.cost}</span>
                  </div>
                  <div class="pv-pool-role">${CARD_METHOD_LABELS[c.method]}・${CARD_ELEMENT_LABELS[c.element]}・${CARD_EFFECT_LABELS[c.effect]}</div>
                  <div class="pv-pool-ctrl">
                    <button type="button" class="pv-btn-xs" data-deck-rem="s:${this.esc(c.id)}" ${cnt <= 0 ? 'disabled' : ''}>−</button>
                    <span class="pv-cnt">${cnt} / 2</span>
                    <button type="button" class="pv-btn-xs" data-deck-add-spell="${this.esc(c.id)}" ${cnt >= 2 || deck.cards.length >= 16 ? 'disabled' : ''}>＋</button>
                  </div>
                </div>
              `;
            })
            .join('')
        : '<div class="pv-empty-note">CARD MAKERの「カード工房」でカードを作成・保存すると、ここにスペルカードとして登録できます！</div>';

    const fusionHintHtml = DUELIST_FUSION_RECIPES.map(
      (r) =>
        `<span class="pv-fusion-chip">${DUELIST_MONSTER_META[r.ingredients[0]].name}＋${DUELIST_MONSTER_META[r.ingredients[1]].name}＝<b>${r.name}</b></span>`
    ).join('');

    this.overlay.innerHTML = `
      <div class="pv-modal-card pv-deck-modal">
        <div class="pv-modal-header">
          <div>
            <h2>⚔️ DUELIST — 16枚デッキ構築</h2>
            <p class="pv-modal-sub">同じカードは最大2枚まで ／ 合計16枚 ／ CARD MAKERの自作カードもスペルカードとして編成可能！</p>
          </div>
          <button type="button" class="pv-close-btn" data-modal-close>✕ 閉じる</button>
        </div>

        <div class="pv-deck-tabs-row">
          ${deckTabsHtml}
          ${this.save.duelistDecks.length < 5 ? '<button type="button" class="pv-btn-sm accent" id="pv-new-deck-btn">＋ 新規デッキ</button>' : ''}
        </div>

        <div class="pv-deck-meta-bar">
          <input type="text" id="pv-deck-name-input" maxlength="20" value="${this.esc(deck.name)}" />
          <span class="pv-deck-count ${deck.cards.length === 16 ? 'ok' : 'warn'}">枚数: ${deck.cards.length} / 16（平均マナ ${avgCost}）</span>
          <button type="button" class="pv-btn-sm accent" id="pv-use-deck-btn">★ このデッキを使用</button>
          ${this.save.duelistDecks.length > 1 ? '<button type="button" class="pv-btn-sm danger" id="pv-del-deck-btn">削除</button>' : ''}
        </div>

        ${this.statusMsg ? `<div class="pv-status-toast">${this.esc(this.statusMsg)}</div>` : ''}

        <div class="pv-section-title">必殺技「切り札召喚」伝説級モンスター選択</div>
        <div class="pv-legend-row">${legendHtml}</div>

        <div class="pv-section-title">モンスターカード（各最大2枚）</div>
        <div class="pv-pool-grid">${monsterPoolHtml}</div>

        <div class="pv-section-title">CARD MAKER 連携スペルカード（バランス検証済・各最大2枚）</div>
        <div class="pv-pool-grid">${spellPoolHtml}</div>

        <div class="pv-fusion-guide">
          <span>✨ DUEL FIELD 融合レシピ：</span>${fusionHintHtml}
        </div>
      </div>
    `;

    this.overlay.querySelector('[data-modal-close]')?.addEventListener('click', () => {
      // Auto-pad to 16 cards if incomplete on close so match deck is always valid
      const cur = this.getCurrentEditingDeck();
      if (cur.cards.length !== 16) {
        const clean = sanitizeDuelistDeck(cur);
        cur.cards = clean.cards;
        this.callbacks.onSaveChanged(this.save);
      }
      this.close();
    });

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-select-deck]').forEach((b) =>
      b.addEventListener('click', () => {
        this.editingDeckId = b.dataset.selectDeck ?? '';
        this.statusMsg = '';
        this.render();
      })
    );

    this.overlay.querySelector('#pv-new-deck-btn')?.addEventListener('click', () => {
      if (this.save.duelistDecks.length >= 5) return;
      const fresh = createDefaultDuelistDeck();
      fresh.id = `deck_${Date.now().toString(36)}`;
      fresh.name = `マイデッキ ${this.save.duelistDecks.length + 1}`;
      this.save.duelistDecks.push(fresh);
      this.editingDeckId = fresh.id;
      this.callbacks.onSaveChanged(this.save);
      this.render();
    });

    this.overlay.querySelector('#pv-deck-name-input')?.addEventListener('change', (e) => {
      deck.name = ((e.target as HTMLInputElement).value.trim() || 'マイデッキ').slice(0, 20);
      this.callbacks.onSaveChanged(this.save);
      this.render();
    });

    this.overlay.querySelector('#pv-use-deck-btn')?.addEventListener('click', () => {
      if (deck.cards.length !== 16) {
        this.statusMsg = '⚠️ デッキはちょうど16枚にしてください！';
        this.render();
        return;
      }
      this.save.activeDuelistDeckId = deck.id;
      this.statusMsg = `✅ 「${deck.name}」を試合用デッキに設定しました！`;
      this.callbacks.onSaveChanged(this.save);
      this.render();
    });

    this.overlay.querySelector('#pv-del-deck-btn')?.addEventListener('click', () => {
      if (this.save.duelistDecks.length <= 1) return;
      this.save.duelistDecks = this.save.duelistDecks.filter((d) => d.id !== deck.id);
      if (this.save.activeDuelistDeckId === deck.id) {
        this.save.activeDuelistDeckId = this.save.duelistDecks[0].id;
      }
      this.editingDeckId = this.save.duelistDecks[0].id;
      this.callbacks.onSaveChanged(this.save);
      this.render();
    });

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-set-legend]').forEach((b) =>
      b.addEventListener('click', () => {
        deck.legend = b.dataset.setLegend as DuelistLegendKind;
        this.callbacks.onSaveChanged(this.save);
        this.render();
      })
    );

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-deck-add-mon]').forEach((b) =>
      b.addEventListener('click', () => {
        const mk = b.dataset.deckAddMon as DuelistCardKind;
        const cnt = deck.cards.filter((c) => c.kind === 'monster' && c.monster === mk).length;
        if (cnt < 2 && deck.cards.length < 16) {
          deck.cards.push({ kind: 'monster', monster: mk });
          this.callbacks.onSaveChanged(this.save);
          this.render();
        }
      })
    );

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-deck-add-spell]').forEach((b) =>
      b.addEventListener('click', () => {
        const cid = b.dataset.deckAddSpell ?? '';
        const found = this.save.savedCards.find((c) => c.id === cid);
        if (!found) return;
        const cnt = deck.cards.filter((c) => c.kind === 'spell' && c.cardId === cid).length;
        if (cnt < 2 && deck.cards.length < 16) {
          const clean = validateAndNormalizeCard(found);
          deck.cards.push({ kind: 'spell', cardId: clean.id, card: clean });
          this.callbacks.onSaveChanged(this.save);
          this.render();
        }
      })
    );

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-deck-rem]').forEach((b) =>
      b.addEventListener('click', () => {
        const key = b.dataset.deckRem ?? '';
        const idx = deck.cards.findIndex((c) => getDeckEntryKey(c) === key);
        if (idx >= 0) {
          deck.cards.splice(idx, 1);
          this.callbacks.onSaveChanged(this.save);
          this.render();
        }
      })
    );
  }

  private esc(s: string): string {
    return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch));
  }
}
