import { masteryMask, recordMasteryMatch, sanitizeMasteryProfile } from './data/mastery';
import { sanitizeSoulSelection, battleScore } from './data/soulCustomize';
import { PVOnline } from './online';
import { BattleSimulation, FIXED_DT, getAnimFrameTier, getCommonFatigueMultiplier, getEditorPitchMultiplier, getProgBalanceMode } from './sim/simulation';
import { CpuController } from './ai/cpuController';
import { InputManager } from './input/inputManager';
import { BattleRenderer3D, WeaponPreview3D } from './render/renderer3d';
import { AudioManager } from './audio/audioManager';
import { UIManager } from './ui/uiManager';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { CharacterId, CpuBehavior, FighterInput, GameMode, GameSettings, MapId, SandboxSettings, SaveData, ScreenState, WeaponId } from './types';
import { WEAPONS } from './data/weapons';
import { LIGHTBEARER_META_LINES } from './data/littleLightEvent';

class PhantomVesselApp {
  private sim = new BattleSimulation();
  private cpu = new CpuController();
  private renderer3d: BattleRenderer3D;
  private weaponPreview: WeaponPreview3D;
  private input: InputManager;
  private audio: AudioManager;
  private ui: UIManager;
  private online: PVOnline;
  private hudAccum = 0;
  private masteryOnlineBattle=false;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: ScreenState = 'title';
  private paused = false;
  private lastFrameMs = 0;
  private accumulator = 0;
  private renderAccum = 0;
  private renderBudget=0;
  private touchHardware=/iPad|iPhone|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  private offlineScale=1;
  private scaleFrames=0;
  private scaleDuration=0;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const uiRoot = document.getElementById('ui-root') as HTMLElement;

    this.audio = new AudioManager(this.save.settings);
    this.renderer3d = new BattleRenderer3D(canvas, this.save.settings);
    this.input = new InputManager(
      canvas,
      (ndcX, ndcY) => this.renderer3d.raycastGround(ndcX, ndcY),
      () => this.togglePause(),
      () => this.audio.unlock(),
      (action) => {
        const player = this.sim.getPlayer();
        return player ? this.sim.findAutoAimTarget(player, action) : null;
      }
    );
    this.input.setPcAutoAim(this.save.settings.pcAutoAim);
    this.input.setLightbearerCallbacks(
      () => {
        const p = this.sim.getPlayer();
        return Boolean(p && p.characterId === 'lightbearer' && this.sim.canUseSkill2(p));
      },
      (sx, sz, pts, maxLen, ownerId) => this.sim.clipLightbearerPathPreview(sx, sz, pts, maxLen, ownerId)
    );

    this.ui = new UIManager(uiRoot, this.save, {
      onStartMatch: (mode) => this.startMatch(mode),
      onOpenCharacterSelect: () => {
        this.audio.playClick();
        this.screen = 'loadout';
        this.ui.setScreen('loadout');
      },
      onCloseCharacterSelect: () => {
        this.audio.playClick();
        this.screen = 'title';
        this.ui.setScreen('title');
      },
      onSelectCharacter: (charId) => {
        this.audio.playClick();
        this.save.selectedCharacter = charId;
        void persistSaveData(this.save);
      },
      onPreviewCharacter: (charId) => {
        this.weaponPreview.setCharacterGroup(this.renderer3d.createCharacterPreviewGroup(charId));
      },
      onUpdateSettings: (settings) => this.applySettings(settings),
      onPauseToggle: () => this.togglePause(),
      onReturnToTitle: () => this.returnToTitle(),
      onSwitchWeaponSlot: (slot) => this.input.triggerSwitch(slot),
      onSelectClickMenu: (choice) => this.input.triggerClickMenuChoice(choice),
      onSelectClickTask: (choice) => this.input.triggerClickTaskChoice(choice),
      onSelectClickClipboard: (slot) => this.input.triggerClickClipboardSelect(slot),
      onLaunchClickApp: (app) => this.input.triggerClickDesktopApp(app),
      onSelectAquariumCreature: (creature) => this.input.triggerAquariumCreature(creature),
      onSelectConstBuild: (choice) => this.input.triggerConstBuildChoice(choice),
      onSelectChemReagent: (reagent) => this.input.triggerChemMixChoice(reagent),
      onSelectMousetrapTrap: (trap) => this.input.triggerMousetrapTrap(trap),
      onSelectMousetrapGimmick: (gimmick) => this.input.triggerMousetrapGimmick(gimmick),
      onSelectSwitchDevice: (device) => this.input.triggerSwitchDevice(device),
      onSelectSwitchLogicGate: (gate) => this.input.triggerSwitchLogicGate(gate),
      onWireSwitchDevices: (fromId, toId) => this.input.triggerSwitchWirePair(fromId, toId),
      onCycleCardField: (field) => this.input.triggerCardCycleField(field),
      onPatchCardDraft: (patch) => this.input.triggerCardDraftPatch(patch),
      onCraftCardNow: () => {
        this.audio.playClick();
        this.input.triggerCardCraftNow();
      },
      onSaveCraftedCard: (card) => {
        this.audio.playPickup();
        if (!this.save.savedCards.some((c) => c.id === card.id)) {
          if (this.save.savedCards.length >= 20) this.save.savedCards.pop();
          this.save.savedCards.unshift(card);
          this.syncSimLoadoutConfig();
          this.ui.syncSave(this.save);
          void persistSaveData(this.save);
        }
      },
      onLoadSavedCard: (card) => {
        this.audio.playClick();
        this.input.triggerCardLoadSaved(card);
      },
      onSelectCardSlot: (idx) => this.input.triggerCardSelectIdx(idx),
      onSelectDuelistHand: (idx) => this.input.triggerDuelistHandSelect(idx),
      onDuelistFuse: () => {
        this.audio.playPickup();
        this.input.triggerDuelistFuse();
      },
      onDuelistEvolve: () => {
        this.audio.playPickup();
        this.input.triggerDuelistEvolve();
      },
      onSelectDrinkerDrink: (drink) => {
        this.audio.playDrinkFizz();
        this.input.triggerDrinkerSelectDrink(drink);
      },
      onSelectDrinkerMix: (drinkA, drinkB) => {
        this.audio.playDrinkFizz();
        this.input.triggerDrinkerSelectMix(drinkA, drinkB);
      },
      onClearDrinkerMix: () => {
        this.audio.playClick();
        this.input.triggerDrinkerClearMix();
      },
      onChalkCommitLine: (pts) => {
        this.audio.playChalkDraw();
        this.input.triggerChalkCommitLine(pts);
      },
      onChalkCommitShape: (spec) => {
        this.audio.playChalkDraw();
        this.input.triggerChalkCommitShape(spec);
      },
      onChalkSelectSlot: (idx) => {
        this.audio.playClick();
        const p = this.sim.getPlayer();
        if (p && p.characterId === 'chalk' && p.chalkActiveSlot === idx) {
          this.audio.playChalkDraw();
          this.input.triggerChalkInstantSlot(idx);
        } else {
          this.input.triggerChalkSelectSlot(idx);
        }
      },
      onChalkInstantSlot: (idx) => {
        this.audio.playChalkDraw();
        this.input.triggerChalkInstantSlot(idx);
      },
      onChalkUltCommit: (shapes) => {
        this.audio.playChalkDraw();
        this.input.triggerChalkUltCommit(shapes);
      },
      onChalkCancelDraw: () => {
        this.audio.playClick();
        this.input.triggerChalkCancelDraw();
      },
      onRenSelectTarget: (targetId) => {
        this.audio.playClick();
        this.input.triggerRenSelectTarget(targetId);
      },
      onRenSend: (targetId) => {
        this.audio.playRenMailSend();
        this.input.triggerRenSend(targetId);
      },
      onRenCrosstalk: (targetIds) => {
        this.audio.playRenCrosstalk();
        this.input.triggerRenCrosstalk(targetIds);
      },
      onReiSelectApp: (app) => {
        this.audio.playSwitch();
        this.input.triggerReiSelectApp(app);
      },
      onReiSelectSubApp: (app) => {
        this.audio.playSwitch();
        this.input.triggerReiSelectSubApp(app);
      },
      onReiSelectItemSlot: (slot) => {
        this.audio.playClick();
        this.input.triggerReiSelectItemSlot(slot);
      },
      onReiUseItemSlot: (slot) => {
        this.audio.playPickup();
        this.input.triggerReiUseItemSlot(slot);
      },
      onReiDiscardItemSlot: (slot) => {
        this.audio.playClick();
        this.input.triggerReiDiscardItemSlot(slot);
      },
      onReiPuzzleSwap: (idxA, idxB) => {
        this.audio.playClick();
        this.input.triggerReiPuzzleSwap(idxA, idxB);
      },
      onReiToggleAppMenu: () => {
        this.audio.playClick();
        this.input.triggerReiToggleAppMenu();
      },
      onReiToggleInvMenu: () => {
        this.audio.playClick();
        this.input.triggerReiToggleInvMenu();
      },
      onReiCloseMenus: () => {
        this.audio.playClick();
        this.input.triggerReiCloseMenus();
      },
      onRaycastGround: (ndcX, ndcY) => this.renderer3d.raycastGround(ndcX, ndcY),
      onSaveDataUpdated: (updated) => {
        this.audio.playClick();
        this.save = updated;
        this.syncSimLoadoutConfig();
        void persistSaveData(this.save);
      },
      onSpawnSandboxCpu: (behavior, charChoice) => {
        this.audio.playClick();
        this.sim.spawnSandboxCpu(behavior, charChoice);
        this.updateHandleState();
      },
      onRemoveSandboxCpu: (id) => {
        this.audio.playClick();
        this.sim.removeSandboxCpu(id);
        this.updateHandleState();
      },
      onClearSandboxCpus: () => {
        this.audio.playClick();
        this.sim.clearSandboxCpus();
        this.updateHandleState();
      },
      onUpdateSandboxSettings: (partial) => {
        this.audio.playClick();
        this.sim.setSandboxSettings(partial);
        this.updateHandleState();
      },
      onFillSandboxUlt: () => {
        this.audio.playPickup();
        this.sim.fillSandboxUlt();
        this.updateHandleState();
      },
      onSelectMap: (mapId) => {
        this.audio.playClick();
        this.selectMap(mapId);
      },
      onSelectLightbearerUltChoice: (choice) => {
        this.audio.playLanternChime();
        this.input.triggerLightbearerUltChoice(choice);
      },
    });

    // Prevent iPad/mobile long-press context menu and accidental double-tap zoom inside game view
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    uiRoot.addEventListener('contextmenu', (e) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') e.preventDefault();
    });

    this.weaponPreview = new WeaponPreview3D(this.ui.previewCanvas);
    this.online = new PVOnline(this);
    this.wireSimEvents();
    this.exposeWindowGame();

    // Start live demo background on selected map immediately
    this.syncSimLoadoutConfig();
    this.sim.reset('soul_battle', this.save.selectedCharacter, this.save.selectedMap);

    // Load 3D GLB assets and persisted save asynchronously without blocking boot
    void this.renderer3d.loadAssets().then(() => {
      this.renderer3d.resetVisuals();
      this.weaponPreview.setCharacterGroup(
        this.renderer3d.createCharacterPreviewGroup(this.save.selectedCharacter)
      );
    });

    void loadSaveData().then((loaded) => {
      this.save = loaded;
      this.syncSimLoadoutConfig();
      this.applySettings(this.save.settings, false);
      this.sim.mapId = this.save.selectedMap;
      this.renderer3d.setMap(this.save.selectedMap);
      this.ui.syncSave(this.save);
      this.weaponPreview.setCharacterGroup(
        this.renderer3d.createCharacterPreviewGroup(this.save.selectedCharacter)
      );
      registerAutoSave(() => this.save);
    });

    this.lastFrameMs = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private syncSimLoadoutConfig(): void {
    this.sim.playerMasteryMask=masteryMask(this.save.mastery,this.save.selectedCharacter);
    this.sim.playerSoulSelection = sanitizeSoulSelection(this.save.soulLoadouts?.[this.save.selectedCharacter]);
    this.sim.soulCustomizeEnabled = true;
    const activeDeck =
      this.save.duelistDecks.find((d) => d.id === this.save.activeDuelistDeckId) ?? this.save.duelistDecks[0];
    if (activeDeck) {
      this.sim.setPlayerLoadoutConfig(activeDeck, this.save.savedCards, this.save.chalkNotebook);
    }
  }

  private wireSimEvents(): void {
    this.sim.on('hit', (ev) => {
      const attacker = this.sim.fighters.find((f) => f.id === ev.attackerId);
      this.renderer3d.spawnBurst(
        ev.x,
        ev.y,
        ev.z,
        ev.color,
        ev.isHeavy ? 16 : 8,
        ev.isHeavy ? 10 : 6.5,
        attacker?.weaponId,
        ev.isHeavy ? 'heavy' : 'light'
      );
      if (this.screen === 'playing' && (ev.targetId === this.sim.getPlayer()?.id || ev.attackerId === this.sim.getPlayer()?.id)) {
        this.audio.playHit(ev.isHeavy);
      }
    });

    this.sim.on('slash', (ev) => {
      this.renderer3d.spawnSlash(ev);
    });

    this.sim.on('dash', (ev) => {
      const fighter = this.sim.fighters.find((f) => f.id === ev.fighterId);
      this.renderer3d.spawnBurst(ev.x, 0.7, ev.z, ev.color, 8, 6, fighter?.weaponId, 'light');
      if (this.screen === 'playing' && ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.playDash();
      }
    });

    this.sim.on('skill', (ev) => {
      this.renderer3d.spawnBurst(ev.x, 1.0, ev.z, ev.color, 14, 8.5, ev.weaponId, 'heavy');
      if (this.screen === 'playing' && ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.playSkill(ev.weaponId);
      }
    });

    this.sim.on('ult', (ev) => {
      const fighter = this.sim.fighters.find((f) => f.name === ev.fighterName);
      this.renderer3d.spawnBurst(ev.x, 1.2, ev.z, WEAPONS[fighter?.weaponId ?? 'phone'].colorHex, 26, 13.5, fighter?.weaponId, 'ult');
      if (this.screen === 'playing') {
        this.ui.showCutIn(ev);
        this.audio.playUlt();
      }
    });

    this.sim.on('reflect', (ev) => {
      this.renderer3d.spawnBurst(ev.x, 1.1, ev.z, ev.color, 14, 10, 'umbrella', 'heavy');
      if (this.screen === 'playing') this.audio.playReflect();
    });

    this.sim.on('deflect', (ev) => {
      this.renderer3d.spawnBurst(ev.x, 1.05, ev.z, 0x38bdf8, 12, 9.5, undefined, 'light');
      if (this.screen === 'playing' && ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.playReflect();
      }
    });

    this.sim.on('parry_success', (ev) => {
      this.renderer3d.spawnBurst(ev.x, 1.15, ev.z, 0xe0f2fe, 18, 11.5, undefined, 'heavy');
      if (this.screen === 'playing' && ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.playParrySuccess();
      }
    });

    this.sim.on('parry_fail', (ev) => {
      this.renderer3d.spawnBurst(ev.x, 1.0, ev.z, 0x94a3b8, 12, 7.5, undefined, 'light');
      if (this.screen === 'playing' && ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.playParryFail();
      }
    });

    this.sim.on('release', (ev) => {
      this.renderer3d.spawnBurst(
        ev.x,
        1.1,
        ev.z,
        ev.active ? ev.color : 0xe2e8f0,
        ev.active ? 22 : 14,
        ev.active ? 11.5 : 7.0,
        ev.weaponId,
        ev.active ? 'ult' : 'light'
      );
      if (ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.setReleaseLayer(ev.active);
        if (this.screen === 'playing') {
          if (ev.active) this.audio.playReleaseActivate();
          else this.audio.playReleaseEnd();
        }
      }
    });

    this.sim.on('pickup', (ev) => {
      const col = ev.effect === 'heal' ? 0x34d399 : ev.effect === 'speed' ? 0x38bdf8 : 0xf97316;
      this.renderer3d.spawnBurst(ev.x, 1.0, ev.z, col, 12, 8, 'phone', 'light');
      if (this.screen === 'playing') this.audio.playPickup();
    });

    this.sim.on('ko', (ev) => {
      this.renderer3d.spawnBurst(ev.victim.x, 1.2, ev.victim.z, WEAPONS[ev.weaponId].colorHex, 24, 12, ev.weaponId, 'ult');
      if (this.screen === 'playing') this.audio.playKO();
    });

    this.sim.on('switch', (ev) => {
      if (this.screen === 'playing' && ev.fighterId === this.sim.getPlayer()?.id) {
        this.audio.playSwitch();
      }
    });

    this.sim.on('quote', (ev) => {
      if (this.screen === 'playing') {
        this.ui.showQuote(ev);
      }
    });

    this.sim.on('prog_update_toast', (ev) => {
      if (this.screen === 'playing' && ev.isPlayer) {
        this.ui.showUpdateToast();
        this.audio.playUpdateToast();
      }
    });

    this.sim.on('prog_game_banner', (ev) => {
      if (this.screen === 'playing') {
        this.ui.showProgGameBanner(ev.kind, ev.fighterName);
        if (ev.kind === 'start') this.audio.playGameStart();
        else this.audio.playGameOver();
      }
    });

    this.sim.on('editor_pitch_slash', (ev) => {
      if (this.screen === 'playing') {
        this.audio.playPitchSlash(ev.pitchMult);
      }
    });

    this.sim.on('editor_upload_card', (ev) => {
      if (this.screen === 'playing') {
        this.ui.showUploadCard(ev.title, ev.likes, ev.comments, ev.fighterName);
        this.audio.playUploadSfx();
      }
    });

    this.sim.on('cattia_sfx', (ev) => {
      if (this.screen !== 'playing') return;
      if (ev.kind === 'meow') this.audio.playCatMeow(ev.pitch ?? 1.0);
      else if (ev.kind === 'purr') this.audio.playCatPurr();
      else this.audio.playCatScratch(ev.step ?? 0);
    });

    this.sim.on('lets_play_resonance', (ev) => {
      if (this.screen !== 'playing') return;
      if (ev.phase === 'start') {
        this.ui.showResonanceBanner(ev.progName, ev.editorName);
        this.audio.playResonanceStart();
      } else if (ev.phase === 'edit') {
        this.audio.playResonanceEdit();
      } else if (ev.phase === 'upload') {
        this.ui.showUploadCard(
          ev.title ?? '【神ゲー検証】新作ベータ版のバグ集まとめwww',
          ev.likes ?? 4,
          ev.comments ?? 3,
          `${ev.progName} × ${ev.editorName}`
        );
        this.audio.playUploadSfx();
      }
    });

    this.sim.on('creative_sfx', (ev) => {
      if (this.screen !== 'playing' || !ev.isPlayer) return;
      if (ev.kind === 'anim_flip') this.audio.playAnimFlip();
      else if (ev.kind === 'anim_word') this.audio.playAnimWord();
      else if (ev.kind === 'music_note') this.audio.playMusicNote(ev.rating ?? 'NORMAL');
      else if (ev.kind === 'bass_boost') this.audio.playBassBoost();
      else if (ev.kind === 'bpm_switch') this.audio.playBpmSwitch(ev.bpm ?? 120);
      else if (ev.kind === 'block_place') this.audio.playBlockPlace();
      else if (ev.kind === 'block_build') this.audio.playBlockBuild();
    });

    this.sim.on('soul_resonance',(ev)=>{
      if(this.screen!=='playing'||!ev.fighterIds.includes(this.sim.getPlayer()?.id??''))return;
      this.ui.showSpecialResonanceBanner(ev.title,ev.trigger==='counter'?'能力干渉':ev.trigger==='ally'?'協力共鳴':'対戦共鳴',ev.quote.color,'SOUL RESONANCE');
      this.ui.showQuote(ev.quote);this.audio.playResonanceStart();
      this.renderer3d.spawnBurst(ev.x,1,ev.z,ev.color,12,7,undefined,'light');
    });
    this.sim.on('special_resonance', (ev) => {
      if (this.screen !== 'playing') return;
      this.ui.showSpecialResonanceBanner(ev.title, ev.subtitle, ev.color);
      this.audio.playResonanceStart();
    });

    this.sim.on('time_strike_sfx', (ev) => {
      if (this.screen !== 'playing' || !ev.isPlayer) return;
      if (ev.kind === 'bowling_roll') this.audio.playBowlingRoll();
      else if (ev.kind === 'pin_crash') this.audio.playPinCrash(ev.count ?? 1);
      else if (ev.kind === 'strike') this.audio.playStrikeFanfare(false);
      else if (ev.kind === 'turkey') this.audio.playStrikeFanfare(true);
      else if (ev.kind === 'clock_tick') this.audio.playClockTick(ev.handStep ?? 0);
      else if (ev.kind === 'time_stop') this.audio.playTimeStop();
      else if (ev.kind === 'rewind') this.audio.playRewind();
      else if (ev.kind === 'midnight_bell') this.audio.playMidnightBell();
    });

    this.sim.on('bowler_banner', (ev) => {
      if (this.screen !== 'playing' || !ev.isPlayer) return;
      this.ui.showSpecialResonanceBanner(ev.text, ev.sub, ev.color, 'BOWLER');
    });

    this.sim.on('lb_sfx', (ev) => {
      if (this.screen !== 'playing' || !ev.isPlayer) return;
      if (ev.kind === 'door') this.audio.playLanternDoor();
      else if (ev.kind === 'break') this.audio.playLanternBreak();
      else this.audio.playLanternChime();
    });

    this.sim.on('little_light_quest', (ev) => {
      if (this.screen !== 'playing' || (this.online.active && ev.fighterId !== this.sim.getPlayer()?.id)) return;
      const q = this.save.littleLight.quests;
      q[ev.quest] = (q[ev.quest] ?? 0) + ev.amount;
      this.ui.syncSave(this.save);
      void persistSaveData(this.save);
    });

    this.sim.on('gameover', (ev) => {
      this.screen = 'gameover';
      this.audio.setReleaseLayer(false);
      this.input.setTouchVisibility(false, this.save.settings.touchMode);
      const player = this.sim.getPlayer();
      const playerRank = ev.rankings.findIndex((f) => f.isPlayer) + 1;
      if (player) {
        if(!this.masteryOnlineBattle)this.save.mastery=recordMasteryMatch(this.save.mastery,player,this.sim.mode,true);
        this.save.records.matchesPlayed++;
        if (playerRank === 1) this.save.records.wins++;
        this.save.records.totalKOs += player.kos;
        this.save.records.bestKOs = Math.max(this.save.records.bestKOs, player.kos);
        if (player.characterId === 'lightbearer') {
          this.save.littleLight.quests.play3Matches = (this.save.littleLight.quests.play3Matches ?? 0) + 1;
          if (this.save.littleLight.quests.play3Matches >= 3) {
            this.save.littleLight.profileIconUnlocked = true;
          }
          if (playerRank === 1) {
            this.ui.showQuote({
              fighterId: player.id,
              dreamerName: 'LIGHTBEARER',
              dreamerLine: LIGHTBEARER_META_LINES.victory,
              soulName: 'ソル',
              soulLine: '「きっと帰れるよ。よく頑張ったね！」',
              text: LIGHTBEARER_META_LINES.victory,
              color: '#ffd84d',
            });
          }
        }
        this.ui.syncSave(this.save);
        void persistSaveData(this.save);
      }
      this.ui.showResults(ev.rankings, this.sim.mode);
      this.updateHandleState();
    });
  }

  public markOnlineMasteryBattle():void{this.masteryOnlineBattle=true;}
  public acceptOnlineMastery(profile:unknown,token:unknown):void{
    if(typeof token!=='string'||token.length>12000)return;
    this.save.onlineMastery=sanitizeMasteryProfile(profile);this.save.onlineMasteryToken=token;
    this.ui.syncSave(this.save);void persistSaveData(this.save);
  }
  public startMatch(mode: GameMode = this.save.mode, roomMap?: MapId): void {
    this.masteryOnlineBattle=false;
    this.audio.unlock();
    this.audio.playClick();
    this.audio.startBGM();
    this.audio.setReleaseLayer(false);
    this.save.mode = mode;
    void persistSaveData(this.save);

    this.paused = false;
    this.screen = 'playing';
    this.cpu.difficulty = this.save.settings.difficulty;
    this.cpu.reset();
    this.syncSimLoadoutConfig();
    this.sim.reset(mode, this.save.selectedCharacter, roomMap ?? this.save.selectedMap);
    this.renderer3d.setMap(roomMap ?? this.save.selectedMap);
    this.renderer3d.resetVisuals();
    this.input.clearState();
    this.ui.setScreen('playing');
    this.ui.updateHUD(this.sim);
    this.input.setTouchVisibility(true, this.save.settings.touchMode);
    this.updateHandleState();
  }

  public selectCharacter(charId: CharacterId): void {
    this.save.selectedCharacter = charId;
    void persistSaveData(this.save);
    this.ui.syncSave(this.save);
    this.weaponPreview.setCharacterGroup(this.renderer3d.createCharacterPreviewGroup(charId));
    if (this.screen === 'playing') {
      this.startMatch(this.sim.mode);
    } else {
      this.sim.reset('soul_battle', this.save.selectedCharacter, this.save.selectedMap);
      this.renderer3d.resetVisuals();
    }
    this.updateHandleState();
  }

  public selectMap(mapId: MapId): void {
    this.save.selectedMap = mapId;
    this.sim.mapId = mapId;
    this.renderer3d.setMap(mapId);
    void persistSaveData(this.save);
    this.ui.syncSave(this.save);
    if (this.screen === 'playing') {
      this.startMatch(this.sim.mode);
    } else {
      this.sim.reset('soul_battle', this.save.selectedCharacter, this.save.selectedMap);
      this.renderer3d.resetVisuals();
    }
    this.updateHandleState();
  }

  private returnToTitle(): void {
    this.online.leave();
    this.audio.playClick();
    this.audio.setReleaseLayer(false);
    this.paused = false;
    this.screen = 'title';
    this.input.setTouchVisibility(false, this.save.settings.touchMode);
    this.sim.reset('soul_battle', this.save.selectedCharacter, this.save.selectedMap);
    this.renderer3d.resetVisuals();
    this.ui.setScreen('title');
    this.updateHandleState();
  }

  private togglePause(): void {
    if (this.screen !== 'playing') return;
    this.paused = !this.paused;
    if (this.online.active) this.input.clearState();
    this.ui.setPaused(this.paused);
    this.input.setTouchVisibility(!this.paused, this.save.settings.touchMode);
  }

  private applySettings(settings: GameSettings, persist = true): void {
    this.save.settings = { ...settings };
    this.cpu.difficulty = settings.difficulty;
    this.audio.updateSettings(settings);
    this.renderer3d.applySettings(settings);
    if(!this.online?.active){this.offlineScale=1;this.renderer3d.setOnlineScale(1);}
    this.input.setPcAutoAim(Boolean(settings.pcAutoAim));
    this.input.setTouchVisibility(this.screen === 'playing' && !this.paused, settings.touchMode);
    if (persist) void persistSaveData(this.save);
    this.updateHandleState();
  }

  private stepSimulationOnce(): void {
    if (this.online.active) { this.online.step(); return; }
    const inputs = new Map<string, FighterInput>();
    for (const f of this.sim.fighters) {
      if (f.isPlayer && this.screen === 'playing') {
        inputs.set(f.id, this.input.sampleInput(f.x, f.z, f.facingX, f.facingZ, f));
      } else {
        inputs.set(f.id, this.cpu.computeInput(this.sim, f, FIXED_DT));
      }
    }
    this.sim.step(FIXED_DT, inputs);
  }

  private loop(_rafTime: number): void {
    requestAnimationFrame((t) => this.loop(t));

    // Decoupled fixed 60Hz simulation & 30/60FPS rendering via performance.now()
    const now = performance.now();
    const rawDt = Math.max(0, (now - this.lastFrameMs) / 1000);
    this.lastFrameMs = now;
    // Clamp large elapsed times (e.g. background tab return) so objects never teleport
    const dt = Math.min(rawDt, 0.1);
    // The online server advances independently; an offline tab pauses rather than
    // burning CPU or attempting a six-step catch-up after returning.
    if(document.hidden){this.accumulator=0;this.renderAccum=0;this.renderBudget=0;return;}
    if(this.touchHardware&&!this.online.active&&this.screen==='playing'&&!this.paused&&!this.save.settings.fps30Mode&&this.save.settings.qualityPreset!=='low'){
      this.scaleFrames++;this.scaleDuration+=rawDt;
      if(this.scaleDuration>=2.5){
        const fps=this.scaleFrames/this.scaleDuration;
        const next=fps<44?Math.max(.55,this.offlineScale-.1):fps>57?Math.min(1,this.offlineScale+.05):this.offlineScale;
        if(next!==this.offlineScale){this.offlineScale=next;this.renderer3d.setOnlineScale(next);}
        this.scaleFrames=0;this.scaleDuration=0;
      }
    }else{this.scaleFrames=0;this.scaleDuration=0;}

    // 1. ALWAYS run fixed 60Hz simulation accumulator regardless of 30FPS/60FPS render cap!
    if (this.online.active) { this.online.step(); this.accumulator = 0; }
    else if (!this.paused && (this.screen === 'playing' || this.screen === 'title')) {
      this.accumulator += dt;
      let steps = 0;
      const maxSteps = 6;
      while (this.accumulator >= FIXED_DT && steps < maxSteps) {
        this.stepSimulationOnce();
        this.accumulator -= FIXED_DT;
        steps++;
      }
      if (steps >= maxSteps) {
        this.accumulator = 0;
      }
    }

    // 2. Render throttling for 30FPS lightweight mode / LOW preset (simulation already ran above!)
    const cap30 = this.screen!=='playing' || !this.online.active && (this.save.settings.fps30Mode || this.save.settings.qualityPreset === 'low') || this.online.active && (this.save.settings.fps30Mode || this.online.lowFpsCap);
    this.renderAccum += dt;
    const frameInterval=cap30?1/30:1/60;
    this.renderBudget=Math.min(frameInterval*2,this.renderBudget+dt);
    if(this.renderBudget<frameInterval-.0015)return;
    this.renderBudget=Math.max(0,Math.min(frameInterval,this.renderBudget-frameInterval));
    const renderDt = Math.min(this.renderAccum, 0.067);
    this.renderAccum = 0;

    const player = this.sim.getPlayer();
    const aimPreview = this.screen === 'playing' && !this.paused ? this.input.getAimPreview(player) : undefined;
    this.online.render(renderDt, () => this.renderer3d.syncAndRender(this.sim, renderDt, this.screen !== 'playing', aimPreview));

    if (this.screen === 'playing') {
      this.hudAccum += renderDt;
      if (this.hudAccum >= (this.online.active?0.1:0.067)) { this.hudAccum = 0; this.ui.updateHUD(this.sim, this.input.getLightbearerDrawHudState()); this.input.updateTouchHUD(player, this.sim); this.updateHandleState(); }
    } else if (this.screen === 'loadout') {
      this.weaponPreview.render(renderDt);
    }
  }

  private exposeWindowGame(): void {
    const handle = {
      state: {
        screen: this.screen,
        mode: this.sim.mode,
        mapId: this.sim.mapId,
        score: 0,
        lives: 1,
        timeRemaining: this.sim.timeRemaining,
        qualityPreset: this.save.settings.qualityPreset,
        autoAimEnabled: this.save.settings.pcAutoAim,
        player: {
          characterId: this.save.selectedCharacter as CharacterId,
          x: 0,
          y: 0,
          z: 0,
          hp: 120,
          maxHp: 120,
          imagination: 100,
          ultGauge: 0,
          weaponId: 'phone' as WeaponId,
          imaginationReleased: false,
          releaseTimer: 0,
          releaseCooldown: 0,
          universalParryTimer: 0,
          universalParryCooldown: 0,
          attackCooldown: 0,
          normalFatigueMult: 1.0,
          deflectCooldown: 0,
          passiveActive: false,
          hitStopTimer: 0,
          unknownState: 'NORMAL' as const,
          unknownSeparatedTimer: 0,
          unknownPossessedTimer: 0,
          skill1Cooldown: 0,
          skill2Cooldown: 0,
          ultCooldown: 0,
          skill1Active: false,
          skill2Active: false,
          ultActive: false,
          unknownSoulHp: null as number | null,
          nullForm: 'blade' as const,
          clickMenuTimer: 0,
          clickTaskTimer: 0,
          clickClipboardCount: 0,
          progChaos: 50,
          progMode: 'BALANCED' as const,
          progOptimizeTimer: 0,
          editorLikes: 0,
          editorComments: 0,
          editorPitchMult: 1.0,
          editorGlassesLost: false,
          editorInStudio: false,
          animFrameTier: 24 as const,
          animOverdriveTimer: 0,
          musicBpm: 120 as const,
          musicLastRating: '',
          musicClimaxTimer: 0,
          constBlockCount: 0,
          constMenuTimer: 0,
          constTitanTimer: 0,
          constTitanHp: 0,
          bowlerPinsStanding: 0,
          bowlerFrameThrow: 0,
          bowlerStrikeStreak: 0,
          bowlerNextBonus: 'none' as const,
          bowlerUltScore: 0,
          bowlerInMyLane: false,
          bowlerCurveSpin: 0.45,
          chronosHandStep: 0 as const,
          chronosClockHours: 0,
          chronosTimeStopTimer: 0,
          chronosInTimeDominion: false,
          cattiaBondGauge: 0,
          cattiaFeintRecastTimer: 0,
          cattiaComboStep: 0,
          aquariumFishStacks: 0,
          aquariumCreature: 'goldfish' as const,
          crusherAnalysisPct: 0,
          crusherInFactory: false,
          constTitanBrokenParts: 0,
          chemFormula: [] as ('red' | 'blue' | 'green')[],
          chemMenuTimer: 0,
          chemInLab: false,
          drinkerActiveDrink: 'cola' as const,
          drinkerActiveMix: null as [import('./types').DrinkKind, import('./types').DrinkKind] | null,
          drinkerStock: 3,
          drinkerMaxStock: 3,
          drinkerRefillTimer: 8,
          drinkerBuffLabel: '',
          drinkerBuffTimer: 0,
          drinkerRocketTimer: 0,
          drinkerInFactory: false,
          chalkAmount: 100,
          chalkDrawMode: 'none' as const,
          chalkActiveSlot: 0,
          chalkStealthActive: false,
          chalkInBlackboardWorld: false,
          chalkUltOpenTimer: 0,
          renAddressBookCount: 0,
          renSelectedTargetId: null as string | null,
          renConnectionTargetId: null as string | null,
          renConnectionTimer: 0,
          renGroupCallCount: 0,
          renGroupCallTimer: 0,
          renInConnectedWorld: false,
          reiActiveApp: 'action' as const,
          reiSubApp: null as import('./types').ReiGameApp | null,
          reiComboCount: 0,
          reiComboTimer: 0,
          reiInventory: [] as import('./types').ReiInventoryItemKind[],
          reiShieldHp: 0,
          reiGameWorldApp: null as import('./types').ReiGameApp | null,
          reiGameWorldTimer: 0,
          reiAppMenuOpen: false,
          reiInvMenuOpen: false,
          reiPuzzleUiOpen: false,
          reiRhythmLastRating: '',
          reiBattery: 100,
          lbLanternHp: 60,
          lbLanternMaxHp: 60,
          lbLuminance: 100,
          lbLanternBroken: false,
          lbLanternRestoreTimer: 0,
          lbLanternDeployed: false,
          lbUltChoiceOpen: false,
          lbInLastSun: false,
          lbShardsCollected: 0,
          team: 0,
          resonanceGauge: 0,
          resonanceActive: false,
          resonanceKind: null,
          resonanceLikes: 0,
          resonanceComments: 0,
          resonanceGimmickSpeed: 1.0,
          kos: 0,
          deaths: 0,
          alive: true,
        },
        fighterCount: 8,
        activeProjectiles: 0,
        activeZones: 0,
        sandbox: {
          infiniteImagination: true,
          noCooldowns: false,
          playerInvincible: false,
          autoRespawnCpu: true,
        },
        cpus: [] as Array<{
          id: string;
          name: string;
          characterId: CharacterId;
          cpuBehavior: CpuBehavior;
          x: number;
          z: number;
          hp: number;
          alive: boolean;
        }>,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / FIXED_DT));
        for (let i = 0; i < steps; i++) {
          this.stepSimulationOnce();
        }
      },
      pause: () => {
        this.paused = true;
        this.ui.setPaused(true);
      },
      resume: () => {
        this.paused = false;
        this.ui.setPaused(false);
      },
      startMatch: (mode?: GameMode) => this.startMatch(mode),
      selectCharacter: (charId: CharacterId) => this.selectCharacter(charId),
      selectMap: (mapId: MapId) => this.selectMap(mapId),
      selectWeapon: (slot: number) => this.input.triggerSwitch(slot),
      setTouchMode: (mode: 'auto' | 'on' | 'off') => {
        this.save.settings.touchMode = mode;
        this.input.setTouchVisibility(this.screen === 'playing' && !this.paused, mode);
      },
      setAutoAim: (enabled: boolean) => {
        this.applySettings({
          ...this.save.settings,
          pcAutoAim: Boolean(enabled),
        });
        this.ui.syncSave(this.save);
      },
      setQualityPreset: (preset: GameSettings['qualityPreset']) => {
        this.applySettings({
          ...this.save.settings,
          qualityPreset: preset,
          fps30Mode: preset === 'low',
          highQuality: preset === 'high',
        });
      },
      toggleRelease: () => this.input.triggerReleaseToggle(),
      triggerParry: () => this.input.triggerParry(),
      spawnSandboxCpu: (behavior: CpuBehavior, charId: CharacterId | 'random' = 'random') => {
        const created = this.sim.spawnSandboxCpu(behavior, charId);
        this.updateHandleState();
        return created !== null;
      },
      removeSandboxCpu: (id: string) => {
        const ok = this.sim.removeSandboxCpu(id);
        this.updateHandleState();
        return ok;
      },
      clearSandboxCpus: () => {
        this.sim.clearSandboxCpus();
        this.updateHandleState();
      },
      setSandboxSettings: (partial: Partial<SandboxSettings>) => {
        this.sim.setSandboxSettings(partial);
        this.updateHandleState();
      },
      fillSandboxUlt: () => {
        this.sim.fillSandboxUlt();
        this.updateHandleState();
      },
    };
    window.game = handle;
  }

  private updateHandleState(): void {
    const h = window.game;
    const p = this.sim.getPlayer();
    if (!h || !p) return;
    h.state.screen = this.screen;
    h.state.mode = this.sim.mode;
    h.state.mapId = this.sim.mapId;
    h.state.score = battleScore(p);
    h.state.lives = p.alive ? 1 : 0;
    h.state.timeRemaining = Math.round(this.sim.timeRemaining * 10) / 10;
    h.state.qualityPreset = this.save.settings.qualityPreset;
    h.state.autoAimEnabled = this.save.settings.pcAutoAim;
    h.state.player.characterId = p.characterId;
    h.state.player.x = Math.round(p.x * 100) / 100;
    h.state.player.y = Math.round(p.y * 100) / 100;
    h.state.player.z = Math.round(p.z * 100) / 100;
    h.state.player.hp = Math.round(p.hp);
    h.state.player.maxHp = p.maxHp;
    h.state.player.imagination = Math.round(p.imagination);
    h.state.player.ultGauge = Math.round(p.ultGauge);
    h.state.player.weaponId = p.weaponId;
    h.state.player.imaginationReleased = p.imaginationReleased;
    h.state.player.releaseTimer = Math.round(p.releaseTimer * 10) / 10;
    h.state.player.releaseCooldown = Math.round(p.releaseCooldown * 10) / 10;
    h.state.player.universalParryTimer = Math.round(p.universalParryTimer * 100) / 100;
    h.state.player.universalParryCooldown = Math.round(p.universalParryCooldown * 10) / 10;
    h.state.player.attackCooldown = Math.round(p.attackCooldown * 100) / 100;
    h.state.player.normalFatigueMult =
      p.characterId === 'null' || (p.characterId === 'unknown' && p.unknownPossessedTimer <= 0)
        ? 1.0
        : getCommonFatigueMultiplier(p.normalFatigueStacks);
    h.state.player.deflectCooldown = Math.round(p.deflectCooldown * 100) / 100;
    h.state.player.passiveActive = p.passiveReady || p.passiveBuffTimer > 0;
    h.state.player.hitStopTimer = Math.round(p.hitStopTimer * 1000) / 1000;
    h.state.player.unknownState = p.unknownState;
    h.state.player.unknownSeparatedTimer = Math.round(p.unknownSeparatedTimer * 10) / 10;
    h.state.player.unknownPossessedTimer = Math.round(p.unknownPossessedTimer * 10) / 10;
    h.state.player.skill1Cooldown = Math.round(p.skill1Cooldown * 10) / 10;
    h.state.player.skill2Cooldown = Math.round(p.skill2Cooldown * 10) / 10;
    h.state.player.ultCooldown = Math.round(p.ultCooldown * 10) / 10;
    h.state.player.skill1Active = this.sim.isSkill1Active(p) || p.skill1PendingCd;
    h.state.player.skill2Active = this.sim.isSkill2Active(p) || p.skill2PendingCd;
    h.state.player.ultActive = this.sim.isUltActive(p) || p.ultPendingCd;
    const playerSoul = this.sim.summons.find((s) => s.ownerId === p.id && s.kind === 'unknown_soul');
    h.state.player.unknownSoulHp = playerSoul ? Math.max(0, Math.round(playerSoul.hp)) : null;
    h.state.player.nullForm = p.nullForm;
    h.state.player.clickMenuTimer = Math.round(p.clickMenuTimer * 10) / 10;
    h.state.player.clickTaskTimer = Math.round(p.clickTaskTimer * 10) / 10;
    h.state.player.clickClipboardCount = p.clickClipboard.length;
    h.state.player.progChaos = Math.round(p.progChaos);
    h.state.player.progMode = getProgBalanceMode(p.progChaos);
    h.state.player.progOptimizeTimer = Math.round(p.progOptimizeTimer * 10) / 10;
    h.state.player.editorLikes = Math.floor(p.editorLikes);
    h.state.player.editorComments = Math.floor(p.editorComments);
    h.state.player.editorPitchMult = getEditorPitchMultiplier(p.editorPitchStep);
    h.state.player.editorGlassesLost = p.editorGlassesLostTimer > 0;
    h.state.player.editorInStudio = p.editorInStudio;
    h.state.player.animFrameTier = getAnimFrameTier(p.animFrameGauge);
    h.state.player.animOverdriveTimer = Math.round(p.animOverdriveTimer * 10) / 10;
    h.state.player.musicBpm = p.musicBpm;
    h.state.player.musicLastRating = p.musicLastRating;
    h.state.player.musicClimaxTimer = Math.round(p.musicClimaxTimer * 10) / 10;
    h.state.player.constBlockCount = this.sim.getConstBlockCount(p.id);
    h.state.player.constMenuTimer = Math.round(p.constMenuTimer * 10) / 10;
    h.state.player.constTitanTimer = Math.round(p.constTitanTimer * 10) / 10;
    h.state.player.constTitanHp = Math.round(p.constTitanHp);
    h.state.player.bowlerPinsStanding = this.sim.getBowlerPinCount(p.id);
    h.state.player.bowlerFrameThrow = p.bowlerFrameThrow;
    h.state.player.bowlerStrikeStreak = p.bowlerStrikeStreak;
    h.state.player.bowlerNextBonus = p.bowlerNextBonus;
    h.state.player.bowlerUltScore = p.bowlerUltScore;
    h.state.player.bowlerInMyLane = p.bowlerInMyLane;
    h.state.player.bowlerCurveSpin = Math.round(p.bowlerCurveSpin * 100) / 100;
    h.state.player.chronosHandStep = p.chronosHandStep;
    h.state.player.chronosClockHours = p.chronosClockHours;
    h.state.player.chronosTimeStopTimer = Math.round(p.chronosTimeStopTimer * 10) / 10;
    h.state.player.chronosInTimeDominion = p.chronosInTimeDominion;
    h.state.player.cattiaBondGauge = Math.round(p.cattiaBondGauge);
    h.state.player.cattiaFeintRecastTimer = Math.round(p.cattiaFeintRecastTimer * 10) / 10;
    h.state.player.cattiaComboStep = p.cattiaComboStep;
    h.state.player.aquariumFishStacks = p.aquariumFishStacks;
    h.state.player.aquariumCreature = p.aquariumCreature;
    h.state.player.crusherAnalysisPct = Math.min(100, p.crusherAnalysisStacks * 25);
    h.state.player.crusherInFactory = p.crusherInFactory;
    h.state.player.constTitanBrokenParts = Object.values(p.constTitanParts).filter((pt) => pt.broken).length;
    h.state.player.chemFormula = [...p.chemFormula];
    h.state.player.chemMenuTimer = Math.round(p.chemMenuTimer * 10) / 10;
    h.state.player.chemInLab = p.chemInLab;
    h.state.player.drinkerActiveDrink = p.drinkerActiveDrink;
    h.state.player.drinkerActiveMix = p.drinkerActiveMix ? [p.drinkerActiveMix[0], p.drinkerActiveMix[1]] : null;
    h.state.player.drinkerStock = p.drinkerStock;
    h.state.player.drinkerMaxStock = p.drinkerMaxStock;
    h.state.player.drinkerRefillTimer = Math.round(p.drinkerRefillTimer * 10) / 10;
    h.state.player.drinkerBuffLabel = p.drinkerBuffLabel;
    h.state.player.drinkerBuffTimer = Math.round(p.drinkerBuffTimer * 10) / 10;
    h.state.player.drinkerRocketTimer = Math.round(p.drinkerRocketTimer * 10) / 10;
    h.state.player.drinkerInFactory = p.drinkerInFactory;
    h.state.player.chalkAmount = Math.round(p.chalkAmount);
    h.state.player.chalkDrawMode = p.chalkDrawMode;
    h.state.player.chalkActiveSlot = p.chalkActiveSlot;
    h.state.player.chalkStealthActive = p.chalkStealthTimer > 0;
    h.state.player.chalkInBlackboardWorld = p.chalkInBlackboardWorld;
    h.state.player.chalkUltOpenTimer = Math.round(p.chalkUltOpenTimer * 10) / 10;
    h.state.player.renAddressBookCount = p.renAddressBook.length;
    h.state.player.renSelectedTargetId = p.renSelectedTargetId;
    h.state.player.renConnectionTargetId = p.renConnectionTargetId;
    h.state.player.renConnectionTimer = Math.round(p.renConnectionTimer * 10) / 10;
    h.state.player.renGroupCallCount = p.renGroupCallTargetIds.length;
    h.state.player.renGroupCallTimer = Math.round(p.renGroupCallTimer * 10) / 10;
    h.state.player.renInConnectedWorld = p.renInConnectedWorld;
    h.state.player.reiActiveApp = p.reiActiveApp;
    h.state.player.reiSubApp = p.reiSubApp;
    h.state.player.reiComboCount = p.reiComboCount;
    h.state.player.reiComboTimer = Math.round(p.reiComboTimer * 10) / 10;
    h.state.player.reiInventory = [...p.reiInventory];
    h.state.player.reiShieldHp = Math.round(p.reiShieldHp);
    h.state.player.reiGameWorldApp = p.reiGameWorldApp;
    h.state.player.reiGameWorldTimer = Math.round(p.reiGameWorldTimer * 10) / 10;
    h.state.player.reiAppMenuOpen = p.reiAppMenuOpen;
    h.state.player.reiInvMenuOpen = p.reiInvMenuOpen;
    h.state.player.reiPuzzleUiOpen = p.reiPuzzleUiOpen;
    h.state.player.reiRhythmLastRating = p.reiRhythmLastRating;
    h.state.player.reiBattery = Math.round(p.reiBattery);
    h.state.player.lbLanternHp = Math.ceil(p.lbLanternHp);
    h.state.player.lbLanternMaxHp = p.lbLanternMaxHp;
    h.state.player.lbLuminance = Math.round(p.lbLuminance);
    h.state.player.lbLanternBroken = p.lbLanternBroken;
    h.state.player.lbLanternRestoreTimer = Math.round(p.lbLanternRestoreTimer * 10) / 10;
    h.state.player.lbLanternDeployed = p.lbLanternDeployed;
    h.state.player.lbUltChoiceOpen = p.lbUltChoiceOpen;
    h.state.player.lbInLastSun = p.lbInLastSun;
    h.state.player.lbShardsCollected = p.lbShardsCollected;
    h.state.player.team = p.team;
    h.state.player.resonanceGauge = Math.round(p.resonanceGauge);
    const resZone = this.sim.getActiveResonanceForTeam(p.team);
    h.state.player.resonanceActive = resZone !== null || p.resonanceBuffTimer > 0;
    h.state.player.resonanceKind = p.resonanceKind ?? (resZone ? 'lets_play' : null);
    h.state.player.resonanceLikes = resZone ? Math.round(resZone.resLikes ?? 0) : 0;
    h.state.player.resonanceComments = resZone ? Math.round(resZone.resComments ?? 0) : 0;
    h.state.player.resonanceGimmickSpeed = resZone ? (resZone.resGimmickSpeedMult ?? 1.0) : 1.0;
    h.state.player.kos = p.kos;
    h.state.player.deaths = p.deaths;
    h.state.player.alive = p.alive;
    h.state.fighterCount = this.sim.fighters.length;
    h.state.activeProjectiles = this.sim.projectiles.length;
    h.state.activeZones = this.sim.zones.length;
    h.state.sandbox = { ...this.sim.sandboxSettings };
    h.state.cpus = this.sim.fighters
      .filter((f) => !f.isPlayer)
      .map((f) => ({
        id: f.id,
        name: f.name,
        characterId: f.characterId,
        cpuBehavior: f.cpuBehavior,
        x: Math.round(f.x * 100) / 100,
        z: Math.round(f.z * 100) / 100,
        hp: Math.round(f.hp),
        alive: f.alive,
      }));
  }
}

new PhantomVesselApp();
