import { LittleLightEventProgress } from '../types';

export interface LittleLightQuestDef {
  id: keyof LittleLightEventProgress['quests'];
  title: string;
  desc: string;
  target: number;
  rewardLabel: string;
}

export const LITTLE_LIGHT_EVENT_INFO = {
  title: 'THE LITTLE LIGHT',
  subtitle: '星灯りの記念イベント',
  periodLabel: '開催中（期間限定イベント・獲得報酬は終了後も使用可能）',
  note: 'オリジナル記念イベント：ソロプレイ・CPU対戦・サンドボックス（実戦）でクエストを達成できます。',
};

export const LITTLE_LIGHT_QUESTS: LittleLightQuestDef[] = [
  {
    id: 'play3Matches',
    title: '小さな旅のはじまり',
    desc: 'LIGHTBEARERで3試合遊ぶ',
    target: 3,
    rewardLabel: '記念プロフィールアイコン',
  },
  {
    id: 'auraHeal100',
    title: 'あたたかな灯火',
    desc: '光の領域で味方・自分を合計100HP回復する',
    target: 100,
    rewardLabel: '限定称号「世界を照らす者」',
  },
  {
    id: 'revealTraps10',
    title: '星導のまなざし',
    desc: '世界の案内人・光の領域で敵の罠や設置物を10個発見する',
    target: 10,
    rewardLabel: '星のお菓子アクセサリー',
  },
  {
    id: 'useSaveWorld',
    title: '世界を照らす選択',
    desc: '必殺技「世界を照らす — SAVE THE WORLD」を使用する',
    target: 1,
    rewardLabel: '星空模様の電球スキン',
  },
  {
    id: 'useReturnHome',
    title: 'あたたかな扉',
    desc: '必殺技「家に帰る — RETURN HOME」を使用する',
    target: 1,
    rewardLabel: '限定称号「小さな太陽」',
  },
  {
    id: 'restoreLantern',
    title: '消えない光',
    desc: '大きな黄色い電球が破壊された後に復元する',
    target: 1,
    rewardLabel: 'イベントコンプリート証',
  },
];

export const LIGHTBEARER_META_LINES = {
  select: '「あなたが、僕を導いてくれるの？」',
  matchStart: '「一緒に行こう。きっと大丈夫だから。」',
  idle: '「……まだ、そこにいる？」',
  lowHp: '「もう少しだけ、頑張れるよ。」',
  lanternBroken: '「光が……消えちゃった……。」',
  lanternRestored: '「よかった。また明るくなったね。」',
  respawn: '「また会えたね！」',
  ultChoice: '「あなたなら、どっちを選ぶ？」',
  saveWorld: '「この光を、みんなに届けるんだ。」',
  returnHome: '「もう一度、お家に帰りたいな。」',
  release: '「あなたとなら、きっと大丈夫。」',
  victory: '「これで、お家に帰れるかな？」',
} as const;

export function createDefaultLittleLightProgress(): LittleLightEventProgress {
  return {
    quests: {
      play3Matches: 0,
      auraHeal100: 0,
      revealTraps10: 0,
      useSaveWorld: 0,
      useReturnHome: 0,
      restoreLantern: 0,
    },
    equippedTitle: '',
    starryLanternSkin: false,
    starTreatAccessory: false,
    profileIconUnlocked: false,
  };
}

export function sanitizeLittleLightProgress(raw: unknown): LittleLightEventProgress {
  const def = createDefaultLittleLightProgress();
  if (!raw || typeof raw !== 'object') return def;
  const obj = raw as Partial<LittleLightEventProgress>;
  const q = (obj.quests && typeof obj.quests === 'object' ? obj.quests : {}) as Partial<LittleLightEventProgress['quests']>;
  const clampNum = (v: unknown, max: number) =>
    Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(Number(v)))) : 0;

  const quests: LittleLightEventProgress['quests'] = {
    play3Matches: clampNum(q.play3Matches, 999),
    auraHeal100: clampNum(q.auraHeal100, 99999),
    revealTraps10: clampNum(q.revealTraps10, 9999),
    useSaveWorld: clampNum(q.useSaveWorld, 999),
    useReturnHome: clampNum(q.useReturnHome, 999),
    restoreLantern: clampNum(q.restoreLantern, 999),
  };

  const validTitles = ['', '世界を照らす者', '小さな太陽'];
  const equippedTitle = validTitles.includes(String(obj.equippedTitle ?? ''))
    ? (String(obj.equippedTitle) as LittleLightEventProgress['equippedTitle'])
    : '';

  return {
    quests,
    equippedTitle,
    starryLanternSkin: Boolean(obj.starryLanternSkin),
    starTreatAccessory: Boolean(obj.starTreatAccessory),
    profileIconUnlocked: Boolean(obj.profileIconUnlocked) || quests.play3Matches >= 3,
  };
}

export function getUnlockedLittleLightRewards(progress: LittleLightEventProgress): {
  titleWorldIlluminator: boolean;
  titleLittleSun: boolean;
  starryLanternSkin: boolean;
  starTreatAccessory: boolean;
  profileIcon: boolean;
  completedCount: number;
} {
  let completedCount = 0;
  for (const q of LITTLE_LIGHT_QUESTS) {
    if (progress.quests[q.id] >= q.target) completedCount++;
  }
  return {
    titleWorldIlluminator: progress.quests.auraHeal100 >= 100 || completedCount >= 2,
    titleLittleSun: progress.quests.useReturnHome >= 1 || completedCount >= 4,
    starryLanternSkin: progress.quests.useSaveWorld >= 1,
    starTreatAccessory: progress.quests.revealTraps10 >= 10,
    profileIcon: progress.quests.play3Matches >= 3 || progress.profileIconUnlocked,
    completedCount,
  };
}
