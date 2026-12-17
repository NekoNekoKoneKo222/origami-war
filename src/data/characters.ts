import {SOULVERSE_PROFILES} from './soulverseRoster';
import { CharacterDef, CharacterId, WeaponId } from '../types';

export const CHARACTER_LIST: CharacterId[] = ['rei', 'shigure', 'signal', 'iroha', 'rail', 'unknown', 'null', 'mirror', 'click', 'programmer', 'editor', 'cattia', 'animation', 'musician', 'construction', 'bowler', 'chronos', 'aquarium', 'crusher', 'chemist', 'mousetrap', 'switch', 'slime', 'card_maker', 'duelist', 'strider', 'drinker', 'chalk', 'ren', 'lightbearer', 'volt', 'bug', 'patch', 'broom', 'collector', 'aster'];

export const WEAPON_TO_CHARACTER: Record<WeaponId, CharacterId> = {
  phone: 'rei',
  umbrella: 'shigure',
  stopsign: 'signal',
  paintbrush: 'iroha',
  railway: 'rail',
  enigma: 'unknown',
  eraser: 'null',
  handmirror: 'mirror',
  mouse: 'click',
  laptop: 'programmer',
  glasses: 'editor',
  catheadband: 'cattia',
  flipbook: 'animation',
  headphones: 'musician',
  blocks: 'construction',
  bowling: 'bowler',
  pocketwatch: 'chronos',
  fishbowl: 'aquarium',
  toolbox: 'crusher',
  chemkit: 'chemist',
  toymousetrap: 'mousetrap',
  redbutton: 'switch',
  slimejar: 'slime',
  blankcards: 'card_maker',
  deckcase: 'duelist',
  kineticsneaker: 'strider',
  drinkbottle: 'drinker',
  chalk: 'chalk',
  flipphone: 'ren',
  stellarlantern: 'lightbearer',
  powerbank: 'volt',
  glitchcart: 'bug',
  usbdrive:'patch', broomstick:'broom', capcase:'collector', starchart:'aster',
};

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  rei: {
    id: 'rei',
    name: 'REI',
    jpName: 'レイ',
    codename: 'DREAMER-01',
    role: 'ゲーム切替・コンボ・万能型',
    summary: 'クールで合理的な都市のゲーマー。スマートフォンから6種類のゲームアプリを起動し、戦闘スタイルを自在に切り替えて戦う万能型。',
    personality: '冷静沈着で効率主義。無駄な動きを嫌うが、熱い読み合いでは内心楽しんでいる。',
    affinityNote: 'ゲーム好きのクローン魂「ピコ」とはプレイスタイルの波長が抜群。クールなREIとハイテンションなピコの温度差が名コンビ。',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    accentHex: 0x0ea5e9,
    weapons: ['phone'],
    passive: {
      name: 'COMBO CLOCK 2.0',
      shortTag: 'コンボ加速',
      desc: '連続命中でコンボ増加（5秒継続・アプリ切替維持）。5:移動+10% / 10:空想回復+20% / 15:S1CD-2s / 20:次チャージ+25% / 30:アイテム獲得。',
    },
    normalDesc: '起動中のゲームアプリに応じて変化（ACTION光剣3連撃8・8・14 / SHOOTING高速弾4 / RPG魔法弾7 / PUZZLE4色ブロック5 / PLATFORMERエネルギー弾4 / RHYTHM音符判定弾2・6・10）。',
    chargeDesc: 'アプリ専用チャージ攻撃（POWER SLASH / LASER SHOT / AREA MAGIC / BLOCK DROP / GROUND POUND / RHYTHM BURST）。',
    releaseDesc: '【DEBUG MODE — LIMIT BREAK】2種類のゲームアプリを同時起動！メインアプリの攻撃にサブアプリの連携効果（全15通り）が発動する。',
    appearance: {
      coatColor: 0x162038,
      accentColor: 0x38bdf8,
      secondaryColor: 0x0f172a,
      hairColor: 0x1e293b,
      scaleX: 1.0,
      scaleY: 1.0,
      scaleZ: 1.0,
      outfitStyle: 'tech_hoodie',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「最小手数で終わらせる。起動するアプリは決めたか、ピコ。」',
          soulLine: '「おっ、6タイトル全部入ってるぜ！ 状況に合わせて切り替えていこうぜ！」',
        },
        {
          dreamerLine: '「相手の動きはパターン化できる。最適なジャンルで攻略する。」',
          soulLine: '「了解っ！ コンボ稼いでアイテムボックスもガンガン開けようぜ！」',
        },
        {
          dreamerLine: '「スマホの充電は満タン。ゲームシステム2.0、安定稼働中。」',
          soulLine: '「よしっ、この街ステージ、俺たちでハイスコア更新だ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「戦闘ログ開始。最適アプリで最短攻略する。」',
          soulLine: '「ロード完了！ コンボクロック繋いでいこうぜ、REI！」',
        },
        {
          dreamerLine: '「周囲の地形確認よし。ゲームを起動する。」',
          soulLine: '「開幕から飛ばすぜ！ 6ジャンル全部見せてやろうぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「計算通り。アプリ固有コマンドを実行する。」',
          soulLine: '「ナイスチョイス！ このジャンルなら有利取れるぜ！」',
        },
        {
          dreamerLine: '「インベントリから展開。リソース管理は万全だ。」',
          soulLine: '「アイテム発動！ さすがレイ、使いどころが完璧だな！」',
        },
      ],
      release: [
        {
          dreamerLine: '「全アプリ起動。限界を解除する。」',
          soulLine: '「DEBUG MODE！ 全ゲーム攻略開始だ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「空間を上書きする——GAME WORLD 2.0。」',
          soulLine: '「ルールは俺たちが決める！ ステージ展開だ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「ターゲット撃破。次へ移る。」',
          soulLine: '「ナイスKO！ コンボクロック加速中だぜ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「……読みを外したか。ビルドを見直す。」',
          soulLine: '「どんまいREI！ 5秒後にコンティニューだ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「再起動完了。敵の癖は把握した。」',
          soulLine: '「リベンジマッチ開始！ 次はノーミスで行くぜ！」',
        },
      ],
    },
  },

  shigure: {
    id: 'shigure',
    name: 'SHIGURE',
    jpName: 'シグレ',
    codename: 'DREAMER-02',
    role: '防御・カウンターファイター',
    summary: '落ち着いた雨好きの守護者。傘の反射防御と水流突進で敵の攻勢を受け流し、的確な反撃で戦線を支える。',
    personality: '穏やかで思慮深く、仲間や街の静けさを守ることに誇りを持つ。雨音を聞くと集中力が高まる。',
    affinityNote: '雨好きのクローン魂「アメ」とは言葉少なに分かり合える静かな信頼関係。二人が揃うと乾いた街にも雨の気配が満ちる。',
    color: '#60a5fa',
    colorHex: 0x60a5fa,
    accentHex: 0x2563eb,
    weapons: ['umbrella'],
    passive: {
      name: '雨宿りの返礼',
      shortTag: '反撃回復',
      desc: 'パリィまたは傘防御の成功時、HPを14回復し周囲へ小ダメージ＆ノックバックの水波紋を放つ。',
    },
    normalDesc: '傘による鋭い近接連撃。空想解放時は貫通する高圧水流の斬撃波を追加。',
    chargeDesc: '周囲360度をなぎ払う大回転水流スラッシュ（解放時は水流波も発射）。',
    releaseDesc: '雨雲と水流を纏い、通常攻撃に水流波追加・防御成功時に大衝撃波を発生。',
    appearance: {
      coatColor: 0x1c3152,
      accentColor: 0x60a5fa,
      secondaryColor: 0x334155,
      hairColor: 0x94a3b8,
      scaleX: 0.98,
      scaleY: 1.04,
      scaleZ: 0.98,
      outfitStyle: 'rain_coat',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「雲行きが少し変わってきたね。……落ち着く匂いだ。」',
          soulLine: '「ふふ、シグレと一緒だと、晴れの日でも雨音が聞こえるみたい。」',
        },
        {
          dreamerLine: '「慌てて攻める必要はない。相手の勢いを返せばいい。」',
          soulLine: '「うん。水たまりみたいに、静かに受け止めて跳ね返そう。」',
        },
        {
          dreamerLine: '「傘の調子はどうだい、アメ。」',
          soulLine: '「ばっちりだよ。いつでも開ける準備はできてる。」',
        },
      ],
      start: [
        {
          dreamerLine: '「静かに始めよう。傘はもう開いている。」',
          soulLine: '「雨が降れば、ここは私たちの領域だね。」',
        },
        {
          dreamerLine: '「無理はしない。流れを読んで返すだけだ。」',
          soulLine: '「うん、シグレの背中と正面、どっちも守るよ。」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここからは通さない。」',
          soulLine: '「傘、全開！そのまま跳ね返してあげる。」',
        },
        {
          dreamerLine: '「水流に乗る——一気に詰めるよ。」',
          soulLine: '「しぶきを上げて、一気に駆け抜けよう！」',
        },
      ],
      release: [
        {
          dreamerLine: '「空想解放。……雨雲を呼ぶよ、アメ。」',
          soulLine: '「静かな豪雨、みんなに見せてあげようね。」',
        },
      ],
      ult: [
        {
          dreamerLine: '「空を覆い、洗い流す——局地的な豪雨。」',
          soulLine: '「傘のない人には、ちょっと冷たい雨になるよ。」',
        },
      ],
      ko: [
        {
          dreamerLine: '「良い流れだった。少し休むといい。」',
          soulLine: '「きれいな反撃だったね、シグレ。」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「……傘が押し切られたか。見事だ。」',
          soulLine: '「大丈夫、すぐ乾くよ。5秒後にまた開こうね。」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「雨足が戻ってきた。仕切り直そう。」',
          soulLine: '「おかえりシグレ。次は全部、弾き返そう。」',
        },
      ],
    },
  },

  signal: {
    id: 'signal',
    name: 'SIGNAL',
    jpName: 'シグナル',
    codename: 'DREAMER-03',
    role: '妨害・エリアコントロール',
    summary: '几帳面でルール重視の交通監視役。重い標識の一撃・一時停止スタン・空想車両の突進で戦場の流れを完全に制御する。',
    personality: '実直で責任感が強く、街の秩序と安全確認を何より重んじる。違反行動を見ると黙っていられない。',
    affinityNote: '交通標識好きのクローン魂「トマル」とは価値観が完全一致。二人で真面目に安全確認を始めてしまうこともしばしば。',
    color: '#f43f5e',
    colorHex: 0xf43f5e,
    accentHex: 0xe11d48,
    weapons: ['stopsign'],
    passive: {
      name: '安全規制プロトコル',
      shortTag: '規制強化',
      desc: '敵をスローまたはスタンにするたび、3.5秒間被ダメージを20%軽減しスキルCDを0.8秒短縮。',
    },
    normalDesc: '重い一時停止標識で敵を殴りつけ鈍足を付与。解放時は広範囲化＆一時停止領域を同時展開。',
    chargeDesc: '周囲を吹き飛ばし強い鈍足を与える重撃スマッシュ。',
    releaseDesc: '周囲に規制標識を展開し、通常・チャージの範囲拡大＆攻撃ごとに一時停止ゾーンを生成。',
    appearance: {
      coatColor: 0x3b1724,
      accentColor: 0xf43f5e,
      secondaryColor: 0xfacc15,
      hairColor: 0x334155,
      scaleX: 1.08,
      scaleY: 1.04,
      scaleZ: 1.08,
      outfitStyle: 'traffic_vest',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「左右確認、標識の角度確認——異常なし。行くぞ、トマル。」',
          soulLine: '「安全確認ヨシ！今日の交差点も完璧に規制してみせるぜ！」',
        },
        {
          dreamerLine: '「無秩序な乱戦は危険だ。まずは速度を落とさせる。」',
          soulLine: '「その通り！一時停止を守らない奴には厳正に対処だ！」',
        },
        {
          dreamerLine: '「反射ベストの視認性も良好。秩序を保つのが私の務めだ。」',
          soulLine: '「さすがシグナル！俺の魂も赤信号なみに燃えてきたぜ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「交通規制を開始する。違反者は停止せよ。」',
          soulLine: '「止まれと言ったら止まるんだ！出撃だシグナル！」',
        },
        {
          dreamerLine: '「交差点の安全は私が確保する。」',
          soulLine: '「標識よし、信号よし！全力で取り締まるぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「そこ、一時停止だ。」',
          soulLine: '「停止線オーバー確認！強制ストップ発動だ！」',
        },
        {
          dreamerLine: '「臨時車線を展開。車両に注意しろ。」',
          soulLine: '「空想車両、発進！横断歩道の飛び出し厳禁だぜ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「これより全区域、緊急交通規制モードへ移行する。」',
          soulLine: '「空想解放！周囲の標識よ集え、完全封鎖だ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「全方向赤信号——巨大交差点、具現化！」',
          soulLine: '「交通ルールの重み、しっかり味わってもらうぜ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「違反行為を確認、制圧完了。」',
          soulLine: '「違反切符、切らせてもらったぜ！完璧な取り締まりだ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「くっ……死角の確認が甘かったか……！」',
          soulLine: '「シグナル、無理すんな！5秒後に再配置して取り返すぜ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「パトロール再開。次は見落とさない。」',
          soulLine: '「安全確認よし！今度こそ全員止めてみせる！」',
        },
      ],
    },
  },

  iroha: {
    id: 'iroha',
    name: 'IROHA',
    jpName: 'イロハ',
    codename: 'DREAMER-04',
    role: '創造・地形操作テクニシャン',
    summary: '自由奔放なストリートペインター。実体化するペイント壁と追跡する空想生物を描き出し、戦場そのものをキャンバスへ変える。',
    personality: '好奇心旺盛で直感派。退屈な灰色の景色を鮮やかな色で塗り替えるのが大好き。',
    affinityNote: '絵を描くことが好きなクローン魂「パレット」とは感性が共鳴。二人で勝手に街の壁へ落書きを始めてSIGNALに怒られがち。',
    color: '#c084fc',
    colorHex: 0xc084fc,
    accentHex: 0x9333ea,
    weapons: ['paintbrush'],
    passive: {
      name: '彩りのアトリエ',
      shortTag: '領域回復',
      desc: '自身のペイント領域・ペイント壁・空想生物の近くにいる間、空想力自然回復が+55%上昇しHPも微回復。',
    },
    normalDesc: '鮮やかなインク弾を発射。空想解放時は着弾先付近に鈍足＆継続ダメージのペイント領域を生成。',
    chargeDesc: '5色の拡散インクスプラッシュを放つ（解放時は大きなペイント領域を生成）。',
    releaseDesc: '虹色のインスピレーションを展開し、攻撃でペイント領域生成・ペイントマーク特効強化・爆発範囲拡大・空想生物を2体同時召喚。',
    appearance: {
      coatColor: 0x2e154c,
      accentColor: 0xc084fc,
      secondaryColor: 0xf472b6,
      hairColor: 0x4c1d95,
      scaleX: 0.94,
      scaleY: 0.94,
      scaleZ: 0.94,
      outfitStyle: 'painter_smock',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「今日の交差点、ちょっとグレーすぎない？派手に塗っちゃおっか！」',
          soulLine: '「賛成〜♪ まずは紫と水色でアクセント入れたいなっ。」',
        },
        {
          dreamerLine: '「壁もモンスターも、描いたそばから動き出すのが最高だよね！」',
          soulLine: '「イロハの筆さばき、ほんと自由で気持ちいいよ〜。」',
        },
        {
          dreamerLine: '「パレット、絵の具の補充はオッケー？」',
          soulLine: '「虹色フルセット準備完了！さあ、街ごとキャンバスにしちゃお！」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、最高の一枚を描き上げるよっ！」',
          soulLine: '「どんな色から始めよっか？わくわくするね♪」',
        },
        {
          dreamerLine: '「さあて、退屈なアスファルトを塗り替えよう！」',
          soulLine: '「イロハ、思いっきり描いちゃっていいからね！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここに壁を描いちゃおっと！」',
          soulLine: '「ぷるんと実体化！いい感じの構図だね♪」',
        },
        {
          dreamerLine: '「いけっ、ペイントちゃん！あの子を追いかけな！」',
          soulLine: '「元気いっぱいに飛び出したよ〜！カラフルにドカンとね！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ひらめき全開！空想解放、いっくよー！」',
          soulLine: '「虹色のインスピレーション爆発っ！街じゅう塗っちゃお♪」',
        },
      ],
      ult: [
        {
          dreamerLine: '「世界を私の色で染めるよ——PAINT WORLD！」',
          soulLine: '「真っ白なキャンバスなんていらない！全部アートにしちゃお！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「はい完成！色鮮やかにフィニッシュ！」',
          soulLine: '「すっごくいい構図だったよ、イロハ♪」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「あーっ、せっかく描いたのにこぼれちゃった……！」',
          soulLine: '「だいじょうぶ、上から塗り直せば傑作になるよ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「よし、第2稿スタート！もっと派手に行くよ！」',
          soulLine: '「筆はもう洗ったよ〜！次のキャンバスへ行こう！」',
        },
      ],
    },
  },

  rail: {
    id: 'rail',
    name: 'RAIL',
    jpName: 'レイル',
    codename: 'DREAMER-05',
    role: '設置・高機動スカウト',
    summary: '時刻表に厳しい鉄道マニアの青年。自ら線路を敷設して高速移動し、小型列車と超巨大特急で戦場を縦断する。',
    personality: '時間厳守・秒単位で行動する生真面目な青年。列車の話になると早口で熱くなる一面も。',
    affinityNote: '鉄道好きのクローン魂「ダイヤ」とは秒単位で息が合う。二人で「定刻通り」を連呼しながら戦場を爆走する。',
    color: '#fbbf24',
    colorHex: 0xfbbf24,
    accentHex: 0xd97706,
    weapons: ['railway'],
    passive: {
      name: '定刻オーバーラン',
      shortTag: '定刻加速',
      desc: '線路上またはダッシュ直後(2.2秒)は移動速度+15%＆次の通常攻撃が高速・高威力の強化弾になる。',
    },
    normalDesc: '小型列車を発射（線路上・パッシブ時は強化）。空想解放時は3両連結編成で連射。',
    chargeDesc: '敵を貫通する高速エクスプレス列車を一直線に発射。',
    releaseDesc: '全線電化＆連結モード起動。通常攻撃が3両連結列車になり、線路長とトレインライド速度が上昇。',
    appearance: {
      coatColor: 0x1e2238,
      accentColor: 0xfbbf24,
      secondaryColor: 0x78350f,
      hairColor: 0x1e1b4b,
      scaleX: 0.98,
      scaleY: 1.02,
      scaleZ: 0.98,
      outfitStyle: 'conductor_jacket',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「出発まで残り3秒。遅延は一切認めないぞ、ダイヤ。」',
          soulLine: '「了解！全車両点検完了、定刻通りに出発進行だ！」',
        },
        {
          dreamerLine: '「線路さえ敷けば、この交差点の主導権はこちらのものだ。」',
          soulLine: '「うおお、直通特急ルート開通だな！最高速で行こうぜレイル！」',
        },
        {
          dreamerLine: '「懐中時計の誤差は0.0秒。完璧な運行計画だ。」',
          soulLine: '「さすがレイル！俺のダイヤグラムも完璧に同期してるぜ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「定刻通り、発車する。遅れるなよ。」',
          soulLine: '「出発進行！一番列車、ノンストップで駆け抜けるぜ！」',
        },
        {
          dreamerLine: '「運行スケジュール開始。全線クリアだ。」',
          soulLine: '「ダイヤ通りに片付けようぜ、レイル！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここに新設路線を敷く。」',
          soulLine: '「線路敷設完了！加速区間に入るぞ！」',
        },
        {
          dreamerLine: '「特急乗車。進路を空けろ！」',
          soulLine: '「トレインライド発進！振り落とされるなよ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「全線電化・空想解放。特急連結モードへ切り替える。」',
          soulLine: '「3両編成フルパワーだ！最高速でぶっちぎるぜ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「白線の内側へお下がりください——超巨大列車通過！」',
          soulLine: '「超巨大特急、定刻通り通過しまーす！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「予定時刻通り。次の区間へ進む。」',
          soulLine: '「定刻通りの勝利だ！次の停車駅はリスポーン地点だぜ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「くっ……運行に乱れが生じた……！」',
          soulLine: '「落ち着けレイル！5秒後に振替輸送で即復帰するぜ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「ダイヤ復旧。これより遅延を取り戻す。」',
          soulLine: '「復帰完了！全力の回復運転、行くぞ！」',
        },
      ],
    },
  },

  unknown: {
    id: 'unknown',
    name: 'UNKNOWN',
    jpName: 'アンノウン',
    codename: 'DREAMER-06',
    role: '近接・妨害・形態変化',
    summary: '普通の少年と、暴れることが大好きな実験体の魂が一つの身体に同居する不安定な特殊存在。状況に応じて魂の分離・支配・漏出を切り替えて戦う。',
    personality: '少年は少し疲れた普通の少年で魂に出ていってほしいと願っているが、魂は破壊衝動のまま居座り続けている。',
    affinityNote: '本来の空想武器の適合条件を満たしていない不適合ペア。少年自身の身体を器とし、青色の空想エネルギーと赤黒い魂エネルギーが常にせめぎ合う。',
    color: '#3b82f6',
    colorHex: 0x3b82f6,
    accentHex: 0x991b1b,
    weapons: ['enigma'],
    passive: {
      name: '不適合',
      shortTag: '形態変化',
      desc: 'NORMAL／SEPARATED／POSSESSED／DREAM LEAKの4状態を切り替えて戦う。強制退去と魂支配は同時発生せず、空想漏出は魂が身体にいる時のみ発動可能。KO時は全特殊状態を解除。',
    },
    normalDesc: '【抵抗】空想を使わない純粋な物理3連撃（右拳→左拳→強打＆ノックバック）。空想消費0・空想無効化の影響を受けない。魂支配時は巨大な空想の拳による連撃へ変化。',
    chargeDesc: '【抵抗・強打】力を込めた物理強打（空想消費0）。魂支配時は巨大な空想の拳で広範囲を粉砕する。',
    releaseDesc: '【空想漏出 — DREAM LEAK】半径4mに赤黒い空想領域を生成し、範囲内の敵の被ダメージ+20%＆移動速度-25%（最大12秒・初回15＆毎秒5消費・魂分離中は使用不可）。',
    appearance: {
      coatColor: 0x334155,
      accentColor: 0x3b82f6,
      secondaryColor: 0x1e293b,
      hairColor: 0x1e293b,
      scaleX: 0.96,
      scaleY: 0.97,
      scaleZ: 0.96,
      outfitStyle: 'boy_hoodie',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「……頼むから、いい加減僕の身体から出ていってよ。」',
          soulLine: '「やーだね！お前の身体、暴れるのにちょうどいいんだよ！」',
        },
        {
          dreamerLine: '「また赤黒いのが漏れてる……普通に過ごしたいだけなのに。」',
          soulLine: '「もっとだ！もっと破壊するんだ！じっとしてられるかよ！」',
        },
        {
          dreamerLine: '「空想武器の適合条件も満たしてないのに、なんで戦う羽目に……」',
          soulLine: '「細かいことはどうでもいい！目の前の奴らを全部ぶっ飛ばそうぜ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「はぁ……なるべく巻き込まれたくないんだけど……」',
          soulLine: '「ヒャッハー！始まったな！もっとだ！もっと破壊するんだ！」',
        },
        {
          dreamerLine: '「勝手に身体を動かさないでくれよ……」',
          soulLine: '「うるせぇ！お前がビビってる間に俺が暴れてやるよ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「これくらいなら……」',
          soulLine: '「そんな威力じゃ足りねぇよ！！」',
        },
        {
          dreamerLine: '「やっと出ていった……」',
          soulLine: '「ヒャッハー！！ 自由だぁ！！」',
        },
      ],
      release: [
        {
          dreamerLine: '「抑えられない……！」',
          soulLine: '「もっとだ！もっと破壊するんだ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「っ……意識が……！」',
          soulLine: '「お前は寝てろ。ここからは俺の時間だ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「……やりすぎだよ、ほんとに。」',
          soulLine: '「まだまだ足りねぇな！次だ次ぃ！！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うっ……だから無理だって言ったのに……」',
          soulLine: '「チッ、調子に乗ったか……5秒後に倍返ししてやる！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「……また始まるのか。気が重いよ。」',
          soulLine: '「待たせたな！こっからが本番だ、全部ぶっ壊すぞ！」',
        },
      ],
    },
  },

  null: {
    id: 'null',
    name: 'NULL',
    jpName: 'ヌル',
    codename: 'DREAMER-07',
    role: '純粋空想・多形態アタッカー',
    summary: 'クローン魂を一切使わず、自分自身の純粋な空想だけで戦う孤高の使い手。剣・弾・拳・盾・翼を状況に応じて具現化するが、同じ空想を繰り返すと疲労する。',
    personality: '合理的でマイペース。魂に頼る戦いを嫌い、飽きっぽく常に違う発想へ切り替えながら戦う。',
    affinityNote: '空想武器・クローン魂は非所持。必要な瞬間にだけ純白の空想武装を生成する。疲労が溜まると生成物にひびが入る。',
    color: '#e2e8f0',
    colorHex: 0xe2e8f0,
    accentHex: 0x94a3b8,
    weapons: ['eraser'],
    passive: {
      name: '空想疲労',
      shortTag: '疲労管理',
      desc: 'BLADE／SHOT／FIST／SHIELD／WINGごとに独立した疲労を管理（100%→85%→65%→40%→20%）。未使用の能力は時間経過で回復（切り替え即回復は不可）。',
    },
    normalDesc: '【空想転換】FキーでBLADE(剣・近接扇形)→SHOT(弾・遠距離直線)→FIST(拳・短射程強打)を切替（CD1秒）。疲労で威力・射程が低下。',
    chargeDesc: '選択中の空想形態に応じた強化攻撃を放つ（疲労の影響を受ける）。',
    releaseDesc: '【空想転換（空想解放置換）】空想解放の代わりにBLADE→SHOT→FISTを切り替える（CD1秒）。未使用の空想を休ませて疲労を回復させる。',
    appearance: {
      coatColor: 0x0f172a,
      accentColor: 0xf8fafc,
      secondaryColor: 0xffffff,
      hairColor: 0xe2e8f0,
      scaleX: 0.96,
      scaleY: 1.02,
      scaleZ: 0.96,
      outfitStyle: 'void_coat',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「空想するのに、魂なんて必要ない。」',
          soulLine: '',
        },
        {
          dreamerLine: '「同じことばっかり考えてられないんだよ。」',
          soulLine: '',
        },
        {
          dreamerLine: '「剣、弾、拳、盾、翼……必要な時に必要な形だけ出せばいい。」',
          soulLine: '',
        },
      ],
      start: [
        {
          dreamerLine: '「空想するのに、魂なんて必要ない。一人で行く。」',
          soulLine: '',
        },
        {
          dreamerLine: '「同じことばっかり考えてられないんだよ。次々切り替える。」',
          soulLine: '',
        },
      ],
      skill: [
        {
          dreamerLine: '「正面に空想盾——防いで返す。」',
          soulLine: '',
        },
        {
          dreamerLine: '「空想翼、展開。障害物ごと越えていく。」',
          soulLine: '',
        },
      ],
      release: [
        {
          dreamerLine: '「空想転換。同じ形は飽きた。」',
          soulLine: '',
        },
      ],
      ult: [
        {
          dreamerLine: '「全部まとめて具現化する——連続空想、IMAGINATION COMBO！」',
          soulLine: '',
        },
      ],
      ko: [
        {
          dreamerLine: '「魂がなくても、これで十分だ。」',
          soulLine: '',
        },
      ],
      defeated: [
        {
          dreamerLine: '「……空想が摩耗したか。少し頭を休める。」',
          soulLine: '',
        },
      ],
      respawn: [
        {
          dreamerLine: '「思考リセット完了。次は別の組み立てで行く。」',
          soulLine: '',
        },
      ],
    },
  },

  mirror: {
    id: 'mirror',
    name: 'MIRROR',
    jpName: 'ミラー',
    codename: 'DREAMER-08',
    role: '鏡像・反射タクティシャン',
    summary: '銀・白・黒の左右対称な装いで手鏡を操る戦術家。本体と同じ姿の鏡像を生成して通常攻撃を模倣・反射させ、瞬時の位置交換で敵を翻弄する。',
    personality: '自信家で策略家。魂と完全に同じ思考回路を持ち、同じタイミングで同じことを言っては言い争う。',
    affinityNote: '手鏡に宿る魂「カガミ」とは完全に同一人格。息が合いすぎて同時に同じ台詞を発しては「真似すんな！」とツッコみ合う。',
    color: '#cbd5e1',
    colorHex: 0xcbd5e1,
    accentHex: 0x38bdf8,
    weapons: ['handmirror'],
    passive: {
      name: '同一人格',
      shortTag: '同期人格',
      desc: '本人と魂が同じタイミングで同じ台詞を発することがある（直接的な攻撃力増加なし）。鏡像との連携と位置交換で戦場を支配する。',
    },
    normalDesc: '【反射光】手鏡から直線状の光線を発射。専用の鏡像で光線を反射できる（通常の壁では反射しない・反射上限あり）。',
    chargeDesc: '【収束反射光】高出力の直線反射光線を放つ（鏡像で反射可能）。',
    releaseDesc: '【多重反射】通常攻撃の光線が鏡像で多重反射し、鏡像が本人の通常攻撃を同期模倣する（再帰複製なし・最大12秒）。',
    appearance: {
      coatColor: 0x1e293b,
      accentColor: 0xe2e8f0,
      secondaryColor: 0xffffff,
      hairColor: 0xf1f5f9,
      scaleX: 0.96,
      scaleY: 1.0,
      scaleZ: 0.96,
      outfitStyle: 'prism_cape',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「俺の作戦は完璧だ！」',
          soulLine: '「俺の作戦は完璧だ！」 ……二人「真似すんな！」',
        },
        {
          dreamerLine: '「左右対称こそ至高の美しさだろ。」',
          soulLine: '「左右対称こそ至高の美しさだろ。」 ……二人「ハモるな！」',
        },
        {
          dreamerLine: '「どっちが本物か、相手には一生見抜けないさ。」',
          soulLine: '「どっちが本物か、相手には一生見抜けないさ。」 ……二人「だから真似すんな！」',
        },
      ],
      start: [
        {
          dreamerLine: '「俺の作戦は完璧だ！」',
          soulLine: '「俺の作戦は完璧だ！」 ……二人「真似すんな！」',
        },
        {
          dreamerLine: '「鏡像を置いて、一気に翻弄してやる。」',
          soulLine: '「鏡像を置いて、一気に翻弄してやる。」 ……二人「被せるなよ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「鏡像生成——そっちが本物に見えるだろ？」',
          soulLine: '「鏡像生成——そっちが本物に見えるだろ？」 ……二人「真似すんな！」',
        },
        {
          dreamerLine: '「反転！位置を入れ替える！」',
          soulLine: '「反転！位置を入れ替える！」 ……二人「タイミングまで一緒かよ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「空想解放——多重反射、展開！」',
          soulLine: '「空想解放——多重反射、展開！」 ……二人「真似すんな！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「鏡の世界 — MIRROR WORLD！」',
          soulLine: '「鏡の世界 — MIRROR WORLD！」 ……二人「ここだけは揃ってもいいか！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「鏡の向こう側まで計算通りだ。」',
          soulLine: '「鏡の向こう側まで計算通りだ。」 ……二人「真似すんな！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「くそっ、鏡が割れたか……！」',
          soulLine: '「くそっ、鏡が割れたか……！」 ……二人「今くらい黙ってろ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「鏡を貼り直した。仕切り直しだ。」',
          soulLine: '「鏡を貼り直した。仕切り直しだ。」 ……二人「だから真似すんな！」',
        },
      ],
    },
  },

  click: {
    id: 'click',
    name: 'CLICK',
    jpName: 'クリック',
    codename: 'DREAMER-09',
    role: '中距離・コピー・位置操作・戦場制御',
    summary: 'ワイヤレスマウスで戦場そのものをUIのように操るテクニシャン。クリップボードによる攻撃・障害物コピー＆ペースト、右クリックメニュー、デスクトップ世界2.0、タスクマネージャーで盤面を完全制圧する。',
    personality: '手先が器用で合理的な操作オタク。魂が勝手にカーソルを動かすたびに言い合いになる。',
    affinityNote: 'ワイヤレスマウスに宿る魂「ポインタ」とは操作権を巡っていつも口喧嘩。とはいえ盤面制御のコンビネーションは抜群。',
    color: '#22d3ee',
    colorHex: 0x22d3ee,
    accentHex: 0xa3e635,
    weapons: ['mouse'],
    passive: {
      name: 'CLIPBOARD ＆ DOUBLE CLICK',
      shortTag: 'クリップボード',
      desc: '【CLIPBOARD】コピーした通常攻撃(60%威力)や障害物を最大3枠（解放中5枠）保存しCtrl+Vで再現。【DOUBLE CLICK】0.8秒以内に同敵へ2回命中で+6ダメ＆30%スロー(0.5秒・対象別CD3秒)。',
    },
    normalDesc: '【LEFT CLICK】射程8.5m・13ダメ・0.32秒間隔のクリック衝撃波。0.8秒以内に連続命中でDOUBLE CLICK発動！',
    chargeDesc: '【SELECT AREA】0.45秒チャージで最大6m×6mの選択範囲を展開し22ダメ＋最大3体を5秒間「選択中」にする。',
    releaseDesc: '【DESKTOP WORLD 2.0】15秒間クリップボード5枠拡張・最大4枚のウィンドウ＆タスクバー6種アプリ（FIREWALL/ERROR.EXE/TERMINAL/RECOVERY/PORTAL/RECYCLE BIN）を展開！',
    appearance: {
      coatColor: 0x0f172a,
      accentColor: 0x22d3ee,
      secondaryColor: 0xa3e635,
      hairColor: 0x1e293b,
      scaleX: 0.97,
      scaleY: 1.0,
      scaleZ: 0.97,
      outfitStyle: 'cursor_jacket',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「勝手に操作すんな！」',
          soulLine: '「じゃあ自分でクリックしろよ！ダブルクリックじゃないって！」',
        },
        {
          dreamerLine: '「カーソル位置は俺が合わせる。勝手にドラッグするなよ。」',
          soulLine: '「ほらほら、そこ引っ張れば一発だろ？ダブルクリックじゃないって！」',
        },
        {
          dreamerLine: '「ウィンドウ配置も右クリックも、全部ショートカット通りに行く。」',
          soulLine: '「了解っ！戦場まるごとデスクトップ化してやろうぜ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「勝手に操作すんな！……よし、カーソル接続完了。」',
          soulLine: '「じゃあ自分でクリックしろよ！盤面コントロール開始だ！」',
        },
        {
          dreamerLine: '「位置取りがすべてだ。敵の配置を崩す。」',
          soulLine: '「ダブルクリックじゃないって！的確にドラッグしてやるぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「そこ、ドラッグで動かす！」',
          soulLine: '「はい選択完了！こっちへ引っ張るぜ！」',
        },
        {
          dreamerLine: '「右クリックメニュー展開——即座に選ぶ！」',
          soulLine: '「MOVEかPROTECTかATTACKか、早く決めろよ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「空想解放——デスクトップ展開！」',
          soulLine: '「DESKTOP WORLD起動！ウィンドウ並べて封鎖するぜ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「まとめて選択する——範囲選択、SELECT ALL！」',
          soulLine: '「ダブルクリックじゃないって！一気にドラッグ移動だ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「タスク完了。配置通りだ。」',
          soulLine: '「ナイス操作！ほら、俺の言った通りだろ？」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「くっ、誤クリックしたか……！」',
          soulLine: '「だからダブルクリックじゃないって！5秒後にやり直しだ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「カーソル再接続。次はミスらない。」',
          soulLine: '「勝手に操作すんなって言うなよ、ちゃんと合わせるから！」',
        },
      ],
    },
  },

  programmer: {
    id: 'programmer',
    name: 'NORMAL PROGRAMMER',
    jpName: 'ノーマルプログラマー',
    codename: 'DREAMER-10',
    role: '設置・妨害・召喚・支援',
    summary: '混沌としたゲーム作りが大好きな中学生と、品質と軽量化を愛するクローン魂のコンビ。浮遊するノートPCでコード弾・バグ領域・最適化・自作ゲーム世界を現実で実行する。',
    personality: '自由奔放で楽しそうな中学生。面白さや新機能優先で突っ走るが、ゲーム作りへの情熱では厳格な魂と完全に意気投合している。',
    affinityNote: 'ノートPCに宿るメガネのクローン魂「リント」は品質・バランス・バグ修正重視。方向性は真逆でも「ゲームを作るのが大好き」という一点で最強のタッグ。',
    color: '#a3e635',
    colorHex: 0xa3e635,
    accentHex: 0x38bdf8,
    weapons: ['laptop'],
    passive: {
      name: 'CHAOS & QUALITY',
      shortTag: '品質均衡',
      desc: '合計100%の専用ゲージ（初期50:50）。スキル1でCHAOS+20、スキル2でQUALITY+20。CHAOS 80%以上でバグ強化＆空想消費増、QUALITY 80%以上で攻撃安定＆空想消費減＆バグ弱化。',
    },
    normalDesc: '【HELLO WORLD】ノートPCからコード弾を3連射（1,2発目は通常、3発目は敵を貫通）。命中時に文字・記号の断片が飛び散る。',
    chargeDesc: '【COMPILATION BURST】貫通する3WAYコード弾を一斉送信する。',
    releaseDesc: '【アップデート — VERSION UPDATE】v2.0.0通知を表示し12秒間強化。通常弾が命中時分裂（再分裂なし）・バグ領域が敵へ追尾移動・最適化を周囲の味方にも半分付与・必殺技に専用ギミック追加。',
    appearance: {
      coatColor: 0x111827,
      accentColor: 0xa3e635,
      secondaryColor: 0x38bdf8,
      hairColor: 0x1e293b,
      scaleX: 0.96,
      scaleY: 0.96,
      scaleZ: 0.96,
      outfitStyle: 'coder_hoodie',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「カオスなゲーム作ろうぜ！」',
          soulLine: '「まず仕様書を書け」',
        },
        {
          dreamerLine: '「とりあえず動いた！」',
          soulLine: '「動けばいいってもんじゃない！」',
        },
        {
          dreamerLine: '「新機能10個くらいぶち込んでもいい？」',
          soulLine: '「フレームレートとバランスを考えろ。……だが、面白い案なら通す」',
        },
      ],
      start: [
        {
          dreamerLine: '「カオスなゲーム作ろうぜ！」',
          soulLine: '「まず仕様書を書け」',
        },
        {
          dreamerLine: '「ビルド通った！実戦テスト開始だ！」',
          soulLine: '「テストなしで本番に出すなと言ったはずだ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「仕様ってことにしよう！」',
          soulLine: '「バグを仕様にするな！！」',
        },
        {
          dreamerLine: '「えっ、面白いところまで消してない？」',
          soulLine: '「無駄な処理を全部消したぞ」',
        },
      ],
      release: [
        {
          dreamerLine: '「v2.0.0アップデート公開！新機能追加したよ！」',
          soulLine: '「既知のバグが3件残ってるんだが……まあ、今だけ許可する」',
        },
      ],
      ult: [
        {
          dreamerLine: '「新作公開！！ 俺の新作ゲーム、プレイしてくれ！」',
          soulLine: '「まだ完成してない！まだベータ版なんだけど！？」',
        },
      ],
      ko: [
        {
          dreamerLine: '「神ゲー完成！」',
          soulLine: '「まだ改善点がある」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「クラッシュした……」',
          soulLine: '「エラーログを確認しろ」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「再起動完了！ホットフィックス当てたよ！」',
          soulLine: '「今度こそ再現手順を潰して戦うぞ」',
        },
      ],
    },
  },

  editor: {
    id: 'editor',
    name: 'EDITOR',
    jpName: 'エディター',
    codename: 'DREAMER-11',
    role: '高機動・近接攻撃・地形操作',
    summary: '黒縁メガネが本体の動画投稿者と、動画編集の達人クローン魂のコンビ。倍速の空想剣・地形カット・1024倍速突進・動画投稿弾幕で現実世界を編集して戦う。',
    personality: '明るくノリの良い動画投稿者。面白い企画と撮れ高が大好きだが、メガネが落ちると極端に目が悪くなる。',
    affinityNote: 'メガネに宿る紫の魂「テロップ」は構成と分かりやすさ重視。ボケる使用者へ「ここのネタわかりにくいんじゃない？」と冷静にツッコみつつ完璧に編集を仕上げる。',
    color: '#a855f7',
    colorHex: 0xa855f7,
    accentHex: 0xef4444,
    weapons: ['glasses'],
    passive: {
      name: 'メガネが本体',
      shortTag: '本体管理',
      desc: '大きなノックバックを受けるとメガネが地面に落ちることがある（内部CD20秒）。紛失中は通常射程低下・一部能力不可・照準精度低下。近づいて回収、または5秒後に魂が呼び戻す。',
    },
    normalDesc: '【ピッチ変更 — PITCH UP】空想剣で3連続近接斬撃。連続攻撃するほど速度＆攻撃音ピッチが上昇（1.0→1.15→1.3→1.5→最大2.0倍）。コンボ命中でいいね+1。',
    chargeDesc: '【タイムラインスラッシュ】広範囲の空想剣一閃を放つ。',
    releaseDesc: '【編集部屋 — MY STUDIO】半径5m・最大12秒の編集部屋を設置。領域内で空想力回復+5/s・通常攻撃速度+30%・CD進行+25%・いいね/コメント獲得1.5倍（敵も侵入可）。',
    appearance: {
      coatColor: 0x3b1254,
      accentColor: 0xef4444,
      secondaryColor: 0xf8fafc,
      hairColor: 0x1e293b,
      scaleX: 0.97,
      scaleY: 1.0,
      scaleZ: 0.97,
      outfitStyle: 'creator_casual',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「はいどうも皆さんこんにちは！今日も撮れ高いくよー！」',
          soulLine: '「挨拶長いからカットね。ここのネタわかりにくいんじゃない？」',
        },
        {
          dreamerLine: '「メガネのレンズにタイムライン映るの、めっちゃ便利じゃない？」',
          soulLine: '「落とすなよ。お前、本当にメガネが本体なんだからな」',
        },
        {
          dreamerLine: '「1024倍速で駆け抜けたら神動画になるって！」',
          soulLine: '「視聴者が追いつけないだろ……まあ、テロップでフォローしてやる」',
        },
      ],
      start: [
        {
          dreamerLine: '「はいどうも皆さんこんにちは！」',
          soulLine: '「挨拶長いからカットね」',
        },
        {
          dreamerLine: '「カメラよし、編集ソフトよし！撮影スタート！」',
          soulLine: '「ここのネタわかりにくいんじゃない？……ま、行き当たりばったりで行くか」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここ尺長いからカットで！」',
          soulLine: '「地形までカットするなよ！」',
        },
        {
          dreamerLine: '「尺の都合で1024倍速です！」',
          soulLine: '「何も見えないんだけど！」',
        },
      ],
      release: [
        {
          dreamerLine: '「編集部屋、オープン！ここから本気編集いくよ！」',
          soulLine: '「タイムライン同期完了。効率1.5倍で素材を稼ぐぞ」',
        },
      ],
      ult: [
        {
          dreamerLine: '「投稿完了！ 高評価とコメントよろしく！」',
          soulLine: '「サムネ作ってないぞ！ ここのネタわかりにくいんじゃない？」',
        },
      ],
      ko: [
        {
          dreamerLine: '「チャンネル登録よろしく！」',
          soulLine: '「最後まで見てくれてありがとう」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「今回はここまでです」',
          soulLine: '「エンディング早すぎるだろ」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「Take 2 いきまーす！次はノーカットで決めるよ！」',
          soulLine: '「さっきのミスは綺麗にカットしておいたぞ」',
        },
      ],
    },
  },

  cattia: {
    id: 'cattia',
    name: 'CATTIA',
    jpName: 'キャティア',
    codename: 'DREAMER-12',
    role: '近接スピード・回復支援・霊猫召喚',
    summary: '白と淡い青の装いに猫耳カチューシャを纏う少女と、小さな半透明の猫のクローン魂「ルナ」。猫爪3連撃・しっぽフェイント・ごろごろ安心領域・巨大霊猫ナインライブスで戦う。',
    personality: '優しくて少しおっとりしているが、猫魂のルナと息を合わせた瞬間の身のこなしはとても軽やか。',
    affinityNote: '半透明の猫魂「ルナ」は気まぐれに甘えたり警戒したりしながら、ピンチでもKO時でも必ずキャティアのそばに寄り添い続ける。',
    color: '#93c5fd',
    colorHex: 0x93c5fd,
    accentHex: 0xfef3c7,
    weapons: ['catheadband'],
    passive: {
      name: '猫との絆 ＆ ねこはきまぐれ',
      shortTag: '絆ゲージ',
      desc: '【猫との絆】3連撃成功・回避成功・スキル命中でルナとの絆ゲージが上昇。100%到達後の次の3連撃目でルナが合流する強力な連携攻撃を発動！【気まぐれ】背後警戒・非戦闘時空想回復・ダッシュ後飛びつき補助も健在。',
    },
    normalDesc: '「キャットラッシュ」空想の猫爪で3連続ひっかき（右→左→飛びかかり＋軽ノックバック）。コンボ途中でも回避可。',
    chargeDesc: '大きく踏み込んで両手の猫爪で交差斬りし、淡い青い猫爪波を飛ばす。',
    releaseDesc: '「第二の飼いねこ」半径5m・最大12秒の猫の心地いい領域（クッション・毛糸玉・鈴・キャットタワー・肉球床）を設置！敵移動-25%、自分移動+20%、通常攻撃に猫爪追加＆猫魂追撃強化。',
    appearance: {
      coatColor: 0xf8fafc,
      accentColor: 0x93c5fd,
      secondaryColor: 0xfef3c7,
      hairColor: 0xfef3c7,
      scaleX: 0.94,
      scaleY: 0.96,
      scaleZ: 0.94,
      outfitStyle: 'cat_casual',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ルナ、今日もいっしょに遊ぼうね。カチューシャ、ずれてないかな？」',
          soulLine: '「にゃっ♪（まだあそぶ）」',
        },
        {
          dreamerLine: '「無理しすぎちゃだめだよ。疲れたら、ごろごろタイムにしようね。」',
          soulLine: '「ごろごろ……（あんしん）」',
        },
        {
          dreamerLine: '「ふふ、しっぽがぴーんって立ってる。やる気満々だね！」',
          soulLine: '「みゃっ！（いっしょ）」',
        },
      ],
      start: [
        {
          dreamerLine: '「それじゃあ行こうね、ルナ！ 爪はちゃんとしまわずにねっ。」',
          soulLine: '「にゃっ！（まだあそぶ）」',
        },
        {
          dreamerLine: '「軽やかにいくよ！ 後ろはルナが見ててくれるから安心だね。」',
          soulLine: '「みゃ〜（まかせて）」',
        },
      ],
      skill: [
        {
          dreamerLine: '「こっちだよ〜！ しっぽフェイント！」',
          soulLine: '「にゃんっ！（ひっかかった）」',
        },
        {
          dreamerLine: '「ちょっとひと休み……ごろごろタイムだよ♪」',
          soulLine: '「ごろごろ……（なでて）」',
        },
      ],
      release: [
        {
          dreamerLine: '「ここが私たちの特等席——第二の飼いねこ、オープン♪」',
          soulLine: '「にゃっ♪（ここ、すき）」',
        },
      ],
      ult: [
        {
          dreamerLine: '「お願いルナ、大きな姿を見せて！ ナインライブス！！」',
          soulLine: '「にゃああっ！！（まもる！）」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったねルナ！ よしよし、よくがんばったね♪」',
          soulLine: '「ごろごろ♪（なでて）」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うぅ……ちょっと転んじゃった……ルナ、ありがとう、そばにいてくれて……」',
          soulLine: '「みゅぅ……（そばにいるよ）」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「もう大丈夫！ ルナもずっと寄り添ってくれたから、また行けるよ！」',
          soulLine: '「にゃっ！（まだあそぶ）」',
        },
      ],
    },
  },

  animation: {
    id: 'animation',
    name: 'ANIMATION',
    jpName: 'アニメーション',
    codename: 'DREAMER-13',
    role: '近接・動作編集・コンボ',
    summary: '落書きが好きな中学生と、アニメーション制作が大好きなクローン魂「コマ」のペア。誇張表現の巨大腕連撃・中割り省略の瞬間接近・ループ再生残像で手描きアクションを繰り広げる。',
    personality: '面白い動きや奇抜なポーズを考えるのが大好きな自由人。コマに「もっと丁寧に描こうよ」と注意されつつも息はぴったり。',
    affinityNote: '黄色と黒のカジュアル衣装のポケットに鉛筆とパラパラ漫画を常備。攻撃時に集中線やコマ番号・手描き残像が空間へ実体化する。',
    color: '#facc15',
    colorHex: 0xfacc15,
    accentHex: 0x18181b,
    weapons: ['flipbook'],
    passive: {
      name: '作画枚数',
      shortTag: '12/24/60コマ',
      desc: '攻撃命中で作画ゲージが上昇し、12コマ(低消費・低速)→24コマ(標準)→60コマ(高消費・攻撃速度＆移動上昇)の3段階が変化。非戦闘時に緩やかに減少（実FPSやシム速度は不変）。',
    },
    normalDesc: '【誇張表現】腕を漫画のように巨大化させ伸縮アニメーション付き3連続近接攻撃。3段目は踏み込み＋軽いノックバック。',
    chargeDesc: '【原画フルパワー】大きく腕を振りかぶる誇張強打で広範囲を吹き飛ばす。',
    releaseDesc: '【アニメの世界】最大12秒間、周囲を手描きアニメ空間へ変化。攻撃時に「ドン！」「バキッ！」等の文字が小型空想攻撃として実体化（内部CDあり・解除後CD25秒）。',
    appearance: {
      coatColor: 0x18181b,
      accentColor: 0xfacc15,
      secondaryColor: 0xfef08a,
      hairColor: 0x1e293b,
      scaleX: 0.96,
      scaleY: 0.97,
      scaleZ: 0.96,
      outfitStyle: 'animator_casual',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえコマ、次は腕を3倍くらいビヨーンって伸ばして殴ろうよ！」',
          soulLine: '「そこはもう少し丁寧に描こうよ！ ……でも面白そうだから原画切っとくね。」',
        },
        {
          dreamerLine: '「移動の中割りは全部カット！ 一瞬で詰めればカッコいいでしょ！」',
          soulLine: '「アニメーター泣かせだなぁ……せめて残像くらいは綺麗に描かせてよ！」',
        },
        {
          dreamerLine: '「パラパラ漫画のページ、まだまだ余ってるよ。描きまくろう！」',
          soulLine: '「よしっ、60コマの神作画を目指して仕上げよう！」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、今日のバトルは派手なアクション回にしよう！」',
          soulLine: '「そこはもう少し丁寧に描こうよ！ ……第1カット、スタート！」',
        },
        {
          dreamerLine: '「鉛筆よし、パラパラ漫画よし！ 描いた通りに動くよ！」',
          soulLine: '「作画枚数しっかり上げていこうね！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「途中のコマは全部省略っ！ 瞬間接近！」',
          soulLine: '「中割り省略！？ まあカッコいいからヨシ！」',
        },
        {
          dreamerLine: '「今の動き良かったでしょ？ 3回ループ再生しよ！」',
          soulLine: '「残像のタイミング、きっちり合わせておくよ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ここからは手描き空間！ 効果音も全部飛ばすよ！」',
          soulLine: '「アニメの世界、展開！ ドンッもバキッも実体化だ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「本気出すよコマ！ 作画解放 — ANIMATION OVERDRIVE！！」',
          soulLine: '「リミッター解除！ 全力の手描きエフェクトで行くよ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やった！ 今のキメポーズ最高だったでしょ！」',
          soulLine: '「完璧なフィニッシュカットだったね！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわっ、線がぐちゃぐちゃになっちゃった……！」',
          soulLine: '「そこはもう少し丁寧に描こうよ！ 5秒で描き直すからね！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「リテイク完了！ 今度はもっと面白い動きで決めるよ！」',
          soulLine: '「よし、第2テイク開始！ 作画は万全だよ！」',
        },
      ],
    },
  },

  musician: {
    id: 'musician',
    name: 'MUSICIAN',
    jpName: 'ミュージシャン',
    codename: 'DREAMER-14',
    role: '中距離・リズム・範囲攻撃',
    summary: '音楽を聴くことが大好きな少女と、作曲家だったクローン魂「ビート」のペア。リズム判定「JUST BEAT」で強化される音符弾と低音衝撃波、BPM切替、サビ突入で戦場をライブ会場へ変える。',
    personality: '音楽を聴くと自然に身体が揺れる明るい少女。好きなジャンルはビートと違うが、音楽そのものへの愛で深く通じ合っている。',
    affinityNote: '紫・水色・黒のストリート衣装と大型ヘッドホンがトレードマーク。攻撃時に音符・音声波形・イコライザーが空間へ浮かび上がる。',
    color: '#a855f7',
    colorHex: 0xa855f7,
    accentHex: 0x22d3ee,
    weapons: ['headphones'],
    passive: {
      name: 'JUST BEAT',
      shortTag: 'リズム判定',
      desc: '拍に合わせて通常・チャージ攻撃でコンボ蓄積。5/10/15コンボ強化、20で6秒間FEVER。外しても通常威力は維持。PERFECT125%。',
    },
    normalDesc: '【NOTE】音符弾18ダメ・基礎間隔0.6秒。',
    chargeDesc: '【SOUND BURST】大型貫通音波32ダメ、射程18m。PERFECTで40。',
    releaseDesc: '【LIVE STAGE】リズム判定緩和・通常強化・2秒ごとに音波・Q/EのCT25%短縮。',
    appearance: {
      coatColor: 0x1e1b4b,
      accentColor: 0xa855f7,
      secondaryColor: 0x22d3ee,
      hairColor: 0x312e81,
      scaleX: 0.94,
      scaleY: 0.96,
      scaleZ: 0.94,
      outfitStyle: 'musician_street',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえビート、今日はこのプレイリストで行こうよ！ 絶対ノれるって！」',
          soulLine: '「趣味は合わないけど良いビートだね。ほら、そこリズムずれてるよ！」',
        },
        {
          dreamerLine: '「重低音マックスにして、敵の弾ごと吹き飛ばしちゃおう♪」',
          soulLine: '「イコライザー調整は任せて。音割れしないギリギリまで上げるよ！」',
        },
        {
          dreamerLine: '「ヘッドホンの音量オッケー！ さあライブ始めよっか！」',
          soulLine: '「カウント入れるよ。ワン、ツー、スリー、フォー！」',
        },
      ],
      start: [
        {
          dreamerLine: '「再生ボタン、オン♪ 最高のビートを聴かせてあげる！」',
          soulLine: '「チューニング完了！ そこ、リズムずれてるよ！」',
        },
        {
          dreamerLine: '「この交差点、今日だけのライブ会場にしちゃおう！」',
          soulLine: '「拍を外さないでね。まずは120BPMから！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「重低音、ぶち上げるよ！ BASS BOOST！」',
          soulLine: '「低音衝撃波、発射！ 小さい弾なら消せるよ！」',
        },
        {
          dreamerLine: '「テンポ変えちゃおっか！ BPM CHANGE！」',
          soulLine: '「リズム切り替え完了！ ちゃんとついてきてね！」',
        },
      ],
      release: [
        {
          dreamerLine: '「照明オン！ スピーカー全開！ LIVE STAGE！！」',
          soulLine: '「最高のステージだね！ PERFECT狙いやすいよ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「ここからが一番盛り上がるよ——サビ突入、CLIMAX！！」',
          soulLine: '「全パート最大出力！ リズムに合わせて衝撃波連打だ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「イエーイ♪ 完璧なフィナーレだったね！」',
          soulLine: '「今のタイミング、文句なしのPERFECTだよ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「あぅっ、ヘッドホンずれちゃった……！」',
          soulLine: '「そこ、リズムずれてるよ！ 5秒後にアンコールで行こう！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「次のトラック再生！ 今度は絶対ミスらないよ♪」',
          soulLine: '「ビート再同期完了！ いくよ！」',
        },
      ],
    },
  },

  construction: {
    id: 'construction',
    name: 'CONSTRUCTION',
    jpName: 'コンストラクション',
    codename: 'DREAMER-15',
    role: '近接・建築・防御',
    summary: '建築ゲームが大好きな中学生と、元建築士のクローン魂「タテル」のペア。巨大ブロックハンマー・ブロック設置・砲台/ジャンプ台/防御シェルターの組み立て・巨大ブロックロボ操縦で戦場を要塞化する。',
    personality: '自由で奇抜な建築を思いつくのが大好きな少年。構造や安全性を重視するタテルと漫才のように言い合いながら最強の拠点を築く。',
    affinityNote: 'オレンジと黄色の作業服風衣装と腰のブロックポーチが特徴。ブロックを隣接させると構造強化で耐久力が最大+30%上昇する。',
    color: '#f97316',
    colorHex: 0xf97316,
    accentHex: 0xfacc15,
    weapons: ['blocks'],
    passive: {
      name: '構造強化',
      shortTag: '隣接強化+30%',
      desc: '隣接するブロックが多いほど建築物の耐久力が上昇（最大+30%・無限重複不可）。リスポーン封鎖・場外建築・完全閉じ込めは自動防止。',
    },
    normalDesc: '【BLOCK HAMMER】ブロックで構成された巨大ハンマーで前方を扇形に叩き潰す（最低間隔0.95秒・小ブロック飛散演出）。ロボ操縦時は巨大なブロックの拳へ変化。',
    chargeDesc: '【HEAVY DEMOLISH】力を込めた巨大ハンマー叩きつけで周囲を吹き飛ばす。',
    releaseDesc: '【クリエイティブモード】最大12秒間、最大ブロック設置数6→12個・建築物耐久+20%・設置速度上昇・空想消費軽減（スキル最低10秒CD維持・解除時超過分は古い順に消去・CD25秒）。',
    appearance: {
      coatColor: 0xea580c,
      accentColor: 0xfacc15,
      secondaryColor: 0x1e293b,
      hairColor: 0x334155,
      scaleX: 1.06,
      scaleY: 1.02,
      scaleZ: 1.06,
      outfitStyle: 'builder_workwear',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえタテル、ここに超巨大な空中タワー建てちゃおうよ！」',
          soulLine: '「耐震性も考えて作れ！ まずは基礎のブロックを並べるぞ！」',
        },
        {
          dreamerLine: '「砲台とジャンプ台を組み合わせたら絶対面白いって！」',
          soulLine: '「ふむ……動線と構造強度を計算すれば、悪くない案だな。」',
        },
        {
          dreamerLine: '「腰のポーチ、ブロック満タン！ どんどん組み立てようぜ！」',
          soulLine: '「よし、安全確認ヨシ！ 現場へ出動だ！」',
        },
        {
          dreamerLine: '「今度のロボットは絶対に壊れないぞ！（CRUSHER：『じゃあ分解して確かめよう！』）」',
          soulLine: '「やめろおおお！！（カイ：『まずは関節の構造から調べるか。』）」',
        },
      ],
      start: [
        {
          dreamerLine: '「建築バトル開始！ 俺のオリジナル要塞、見せてやるぜ！」',
          soulLine: '「耐震性も考えて作れ！ まずは足場を固めるぞ！」',
        },
        {
          dreamerLine: '「ハンマーよし、ブロックよし！ 好きに作り変えてやる！」',
          soulLine: '「構造計算は俺に任せろ。しっかり組むぞ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここへブロックをポンポンッと設置！」',
          soulLine: '「よし、隣接ブロックで構造強化ヨシ！」',
        },
        {
          dreamerLine: '「集めたブロックで一気に組み立てるぜ！」',
          soulLine: '「設計図通りだな！ 耐震基準クリアだ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「材料無制限気分！ クリエイティブモード、オン！！」',
          soulLine: '「最大12個まで展開可能だ！ 構造強化も忘れるなよ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「全部合体だ！ 巨大建築 — BLOCK TITAN、出撃！！」',
          soulLine: '「耐震構造フル稼働！ 行くぞ、巨大ブロックロボ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったぜ！ 俺の建築センスの勝ちだな！」',
          soulLine: '「基礎工事と耐震設計の勝利だ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわーっ、せっかく組んだのに崩れちゃった……！」',
          soulLine: '「だから耐震性も考えて作れと言っただろ！ 5秒で建て直すぞ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「設計図アップデート完了！ 次はもっと頑丈に作るぜ！」',
          soulLine: '「いい心がけだ。さあ現場復帰だ！」',
        },
      ],
    },
  },

  bowler: {
    id: 'bowler',
    name: 'BOWLER',
    jpName: 'ボウラー',
    codename: 'DREAMER-16',
    role: '中距離・重量級・反射攻撃',
    summary: 'ボウリングで高得点を狙う少年とプロボウラーのクローン魂。貫通する重量球、自在なカーブショット、10本ピンの連鎖攻撃、バンパー反射領域「MY LANE」で300点を目指す。',
    personality: '力任せに投げたがる熱血少年と、回転とコントロールを重視するプロ魂。ボウリング愛で意気投合する名コンビ。',
    affinityNote: '空想武器はボウリング球。オレンジ色の半透明の魂がフォームを指導し、ストライク時は一緒に喜び、ガター時は厳しくツッコむ。',
    color: '#ef4444',
    colorHex: 0xef4444,
    accentHex: 0xf97316,
    weapons: ['bowling'],
    passive: {
      name: 'STRIKE & SPARE',
      shortTag: 'スコア連動',
      desc: 'スキル2のピン10本を1投目で全倒し→STRIKE(次通常+30%)、2投目まで→SPARE(空想+15)。3連続ストライクでTURKEY(次通常球が巨大化＆範囲/ノックバック増・発動後リセット)。1フレーム最大2投・必殺技除外。',
    },
    normalDesc: '【ローリングボール】地面を転がる最大3体貫通球（命中ごと威力-20%・攻撃間隔1.2秒）。至近距離では球を直接振り回す近接攻撃へ変化（間隔共通）。',
    chargeDesc: '【パワーロール】回転と重みを乗せた強化ボウリング球を転がす（最大3体貫通・間隔1.2秒）。',
    releaseDesc: '【マイレーン — MY LANE】半径6mにバンパー付きネオンボウリング場を展開（最大12秒・初回15/毎秒5・CD25秒）。球速+30%・球威力+15%・移動+15%・バンパー最大2回反射。',
    appearance: {
      coatColor: 0x18181b,
      accentColor: 0xef4444,
      secondaryColor: 0xf97316,
      hairColor: 0x18181b,
      scaleX: 1.04,
      scaleY: 1.0,
      scaleZ: 1.04,
      outfitStyle: 'bowling_shirt',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「全部まとめてストライクだ！」',
          soulLine: '「ボウリングは力じゃない！ コントロールだ！」',
        },
        {
          dreamerLine: '「思いっきり投げればピンなんて全部吹っ飛ぶって！」',
          soulLine: '「フォームを意識しろよ。回転と軌道が命だ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「全部まとめてストライクだ！」',
          soulLine: '「フォームを意識しろよ」',
        },
        {
          dreamerLine: '「おりゃあ！ 300点叩き出してやるぜ！」',
          soulLine: '「力みすぎだ！ ボウリングは力じゃない！ コントロールだ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「全部倒せばいいんでしょ？」',
          soulLine: '「力じゃない！ 回転だ！」',
        },
        {
          dreamerLine: '「おりゃあ！ カーブかけて曲げてやる！」',
          soulLine: '「ちゃんと狙え！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ここからは俺たちのマイレーンだ！」',
          soulLine: '「バンパー反射まで計算して投げろ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「目指すは300点だ！！」',
          soulLine: '「最後まで集中しろ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「よっしゃあ！！」',
          soulLine: '「今のは完璧だ！」',
        },
        {
          dreamerLine: '「もう1ゲーム！」',
          soulLine: '「付き合ってやるよ」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「ガターだ……」',
          soulLine: '「練習不足だな」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「次のフレームで取り返すぜ！」',
          soulLine: '「落ち着いてアプローチから立て直せ。」',
        },
      ],
    },
  },

  chronos: {
    id: 'chronos',
    name: 'CHRONOS',
    jpName: 'クロノス',
    codename: 'DREAMER-17',
    role: '近接・時間操作',
    summary: '時計集めが好きな少年と時間に厳しい時計職人のクローン魂。時針・分針・秒針の3種空想剣、局所時間停止、3秒前巻き戻し、巨大時計盤「時間崩壊」で戦場の時を操る。',
    personality: '時間にルーズで遅刻しがちだが時計の構造を愛する少年と、秒単位の規律を重んじる落ち着いた時計職人の魂。',
    affinityNote: '空想武器は金色の懐中時計。金色の半透明の魂の周囲に歯車が浮遊し、時間操作時には背後に巨大な時計盤が具現化する。',
    color: '#eab308',
    colorHex: 0xeab308,
    accentHex: 0x14532d,
    weapons: ['pocketwatch'],
    passive: {
      name: '12時の鐘 — MIDNIGHT BELL',
      shortTag: '12時鐘',
      desc: '開始4、通常命中+1、チャージ命中+3、3秒ごと+1、KO+4。4以上で次の攻撃に鐘の追加衝撃波（4消費、12以上は強化鐘）。',
    },
    normalDesc: '【時針・分針・秒針】3種の時計の針を順番に空想剣として具現化。時針(0.95s・高威力強KB)→分針(0.65s・広扇形)→秒針(0.45s・高速突き)。',
    chargeDesc: '【クロノスラスト】現在の針に応じた強化一撃を放つ（12時の鐘と連動）。',
    releaseDesc: '【TIME DOMINION】既存の時間領域を維持。時計上限24・毎秒+1、時計12で致死ダメージを1回だけ回避。',
    appearance: {
      coatColor: 0x14532d,
      accentColor: 0xeab308,
      secondaryColor: 0x18181b,
      hairColor: 0x14291d,
      scaleX: 0.96,
      scaleY: 1.0,
      scaleZ: 0.96,
      outfitStyle: 'clockwork_coat',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「まだ間に合うでしょ？」',
          soulLine: '「既に遅刻している！ 時間は有限なんだからな！」',
        },
        {
          dreamerLine: '「この懐中時計の歯車、ほんと綺麗だよね〜。」',
          soulLine: '「眺めるのもいいが、まず集合時間を守れ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「まだ間に合うでしょ？」',
          soulLine: '「既に遅刻している！」',
        },
        {
          dreamerLine: '「時間の問題だね！」',
          soulLine: '「無駄な動きが多い！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ちょっと待ってて！」',
          soulLine: '「2秒だけだぞ！」',
        },
        {
          dreamerLine: '「やり直し！」',
          soulLine: '「反省も忘れるな！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ここからは僕の時間だ！」',
          soulLine: '「時間は有限なんだからな！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「時間を使いこなす！」',
          soulLine: '「時計の力を見せてやろう！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「まだ時間あるし、もう一戦！」',
          soulLine: '「予定を確認しろ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわっ、ちょっと今の巻き戻せないの……？」',
          soulLine: '「時間は戻らない時もある！ 5秒後に立て直せ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「よし、今度こそオンタイムで行くよ！」',
          soulLine: '「その言葉を信じて待つとしよう。」',
        },
      ],
    },
  },

  aquarium: {
    id: 'aquarium',
    name: 'AQUARIUM',
    jpName: 'アクアリウム',
    codename: 'DREAMER-18',
    role: '中距離・水流操作・魚群召喚',
    summary: '小さな金魚鉢を抱えた水色と白の少女と、宙を泳ぐ半透明の金魚魂「フィン」。金魚鉢に溜めた空想魚を魚群として放ち、水流制御と空中水族館・巨大クジラ召喚で戦場を海の底へ変える。',
    personality: '穏やかで澄んだ心の持ち主。魚たちと泳ぐ時間が大好きで、戦場でも水の流れのようにしなやかに立ち回る。',
    affinityNote: '半透明の小さな金魚魂「フィン」は泡と「ぷくぷく！」の音で気持ちを表現する相棒。金魚鉢の魚が増えるたびに嬉しそうに跳ねる。',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    accentHex: 0xfb923c,
    weapons: ['fishbowl'],
    passive: {
      name: '小さな水族館 — LITTLE AQUARIUM',
      shortTag: '空想魚スタック',
      desc: '開始3匹、攻撃命中+1/チャージ+2（0.5秒制限）。4秒ごと自然増加、最大8匹、解放中12匹。',
    },
    normalDesc: '「アクアショット」中距離の水弾を発射（11ダメ・0.40秒間隔）。命中で水しぶき＆空想魚+1。',
    chargeDesc: '「アクアバースト」0.55秒チャージで着弾時に半径2.2mへ破裂する水球を発射（23ダメ・魚スタック未消費）。',
    releaseDesc: '【SKY AQUARIUM】最大20秒・半径10m、追従水槽。毎秒魚+1、QのCT3秒、6種召喚。',
    appearance: {
      coatColor: 0xe0f2fe,
      accentColor: 0x38bdf8,
      secondaryColor: 0xfb923c,
      hairColor: 0x38bdf8,
      scaleX: 0.94,
      scaleY: 0.96,
      scaleZ: 0.94,
      outfitStyle: 'aquarium_dress',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「フィン、今日もお水きれいだよ。いっぱい泳ごうね。」',
          soulLine: '「ぷくぷく！（わーい！）」',
        },
        {
          dreamerLine: '「金魚鉢の中、まだ余裕があるね。みんなで魚群をつくろう。」',
          soulLine: '「ぷくっ♪（いっしょにいくよ！）」',
        },
        {
          dreamerLine: '「水の流れに乗れば、どんな場所でも私たちの水族館になるよ。」',
          soulLine: '「ぷくぷく〜♪（きらきら！）」',
        },
      ],
      start: [
        {
          dreamerLine: '「さあ、小さな水族館の開館だよ。行くよ、フィン！」',
          soulLine: '「ぷくぷく！（しゅっぱつ！）」',
        },
        {
          dreamerLine: '「優しい水流から始めるね。魚たちも準備オッケーだよ。」',
          soulLine: '「ぷくっ！（まかせて！）」',
        },
      ],
      skill: [
        {
          dreamerLine: '「みんな、いってらっしゃい！ 魚群発進！」',
          soulLine: '「ぷくぷくっ！（すすめー！）」',
        },
        {
          dreamerLine: '「ここに綺麗な水流を敷くね。」',
          soulLine: '「ぷく〜♪（はやいよ！）」',
        },
      ],
      release: [
        {
          dreamerLine: '「空を海に変えるよ——空中水族館、オープン！」',
          soulLine: '「ぷくぷくぷくっ！！（おおきな水槽だー！）」',
        },
      ],
      ult: [
        {
          dreamerLine: '「深海からの訪問者——お願い、クジラさん！」',
          soulLine: '「ぷくぅぅっ！！（おおきいのきたー！！）」',
        },
      ],
      ko: [
        {
          dreamerLine: '「きれいに泳ぎ切れたね、フィン♪」',
          soulLine: '「ぷくぷく♪（やったね！）」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「あわわっ、金魚鉢のお水がこぼれちゃった……！」',
          soulLine: '「ぷく……（だいじょうぶ、5びょうでくみなおそう）」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「お水入れ替え完了！ また一から泳ごうね、フィン。」',
          soulLine: '「ぷくぷく！（げんきいっぱい！）」',
        },
      ],
    },
  },

  crusher: {
    id: 'crusher',
    name: 'CRUSHER',
    jpName: 'クラッシャー',
    codename: 'DREAMER-19',
    role: '近接・重量級・対建築物＆ロボット解体',
    summary: 'ブロックで建物を作るよりも完成した建物やロボットを分解することが大好きな少年と、元重機整備士のクローン魂「カイ」のペア。構造解析で装甲を無効化し、巨大スパナ・ドリル・緊急停止・巨大解体アームで敵機構を完全に解体する。',
    personality: '頑丈な建物やロボットを見ると思わず分解して確かめたくなる元気な少年。元重機整備士のカイに「組み立て直せるんだろうな？」とツッコまれながら、CONSTRUCTIONと建築vs解体のライバル対決を繰り広げる。',
    affinityNote: 'おもちゃの工具箱を携えた工事・整備モチーフのイエロー＆ブラック＆レッド装備。CONSTRUCTIONのBLOCK TITANに対して5部位破壊（右腕・左腕・脚部・装甲・コア）を最も効率よく狙える天敵。',
    color: '#facc15',
    colorHex: 0xfacc15,
    accentHex: 0xef4444,
    weapons: ['toolbox'],
    passive: {
      name: '構造解析',
      shortTag: '装甲無視 最大50%',
      desc: '同じ建築物・ロボット・敵を攻撃するたびに解析が進行（4段階で100%）。解析度に応じて最大50%の装甲（ダメージ軽減効果）を無視する。',
    },
    normalDesc: '【巨大スパナ】空想の巨大スパナで前方を扇形攻撃（間隔0.95秒）。建築物や機械（BLOCK TITAN・砲台・ウィンドウ等）に対して2倍ダメージ！',
    chargeDesc: '【装甲破壊】巨大なドリルで前方を貫通攻撃し、敵のダメージ軽減効果を50%無視（建築物・機械には2倍ダメージ＆部位大損傷）。',
    releaseDesc: '【巨大解体工場】周囲（半径6.5m）を解体工場に変化（初回15・毎秒5・最大12秒・解除後CD25秒）。敵の建築物・ロボットへの攻撃+35%強化＆破壊した部品を吸収してHPと空想力を回復！',
    appearance: {
      coatColor: 0x18181b,
      accentColor: 0xfacc15,
      secondaryColor: 0xef4444,
      hairColor: 0x18181b,
      scaleX: 1.07,
      scaleY: 1.02,
      scaleZ: 1.07,
      outfitStyle: 'demolition_gear',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「CONSTRUCTION：『今度のロボットは絶対に壊れないぞ！』 → じゃあ分解して確かめよう！」',
          soulLine: '「タテル：『やめろおおお！！』 → まずは関節の構造から調べるか。」',
        },
        {
          dreamerLine: '「ねえカイ、あのロボットのネジ全部外したらどうなるかな！？」',
          soulLine: '「おい、組み立て直せるんだろうな？ ……まずは構造解析からだ。」',
        },
        {
          dreamerLine: '「おもちゃの工具箱、フル装備完了！ スパナもドリルもバッチリだぜ！」',
          soulLine: '「重機整備の腕が鳴るな。装甲も関節も綺麗に分解してやるぞ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、分解スタート！ どんな頑丈なメカもバラバラにしてやるぜ！」',
          soulLine: '「まずは関節の構造から調べるか。……組み立て直せるんだろうな？」',
        },
        {
          dreamerLine: '「壊れないなら、分解して確かめよう！」',
          soulLine: '「工具ヨシ、安全確認ヨシ！ 効率よく解体するぞ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここの関節ボルト、外しちゃおっと！」',
          soulLine: '「ピンポイント分解ヨシ！ 組み立て直せるんだろうな？」',
        },
        {
          dreamerLine: '「はいストップ！ 緊急停止スイッチ、ポチッとな！」',
          soulLine: '「制御回路を2秒間シャットダウンしたぞ！ 今がチャンスだ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ここ一帯、俺たちの巨大解体工場にしちゃうぜ！！」',
          soulLine: '「工場ライン稼働！ 破壊した部品を吸収してHPと空想力を回復するぞ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「特大の解体アームで一気にバラすよ！ 完全解体！！」',
          soulLine: '「重機アーム最大出力！ ロボットの耐久ごと丸裸にしてやる！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったー！ 綺麗に分解できたね、カイ！」',
          soulLine: '「見事な分解作業だ……で、組み立て直せるんだろうな？」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわーっ、工具箱ひっくり返っちゃった……！」',
          soulLine: '「無理にこじ開けるからだ！ 5秒で工具を拾い直すぞ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「工具チェック完了！ 次はもっと綺麗に分解するぜ！」',
          soulLine: '「よし、まずは構造解析から仕切り直しだ！」',
        },
      ],
    },
  },

  chemist: {
    id: 'chemist',
    name: 'CHEMIST',
    jpName: 'ケミスト',
    codename: 'DREAMER-20',
    role: '中距離・調合・設置/範囲反応',
    summary: '科学実験が大好きな少女と、慎重すぎる元研究者のクローン魂「ラボ」のペア。色とりどりの薬品弾で薬品痕を残し、赤・青・緑の調合による多彩な化学反応と広範囲の連鎖反応で戦場を実験場に変える。',
    personality: '「混ぜたらどうなるんだろう？」と目を輝かせて試したがる好奇心旺盛な少女。安全マニュアルを離さない慎重派のラボと賑やかに掛け合いながら戦う。',
    affinityNote: '白衣風カジュアルにゴーグルとカラフルな試験管を携えたスタイル。薬品痕を戦場に散らしてから必殺技「連鎖反応」で一気に起爆する戦術が強力。',
    color: '#84cc16',
    colorHex: 0x84cc16,
    accentHex: 0x22d3ee,
    weapons: ['chemkit'],
    passive: {
      name: '薬品痕 — REAGENT TRACE',
      shortTag: '最大6個・Lv3進化',
      desc: '着弾地点に薬品痕（最大6個・20秒持続・超過時は最古を消去）を残す。同じ試薬を重ねるとLv.1→Lv.2→Lv.3に進化（赤:爆発/青:鈍足/緑:回復）し起爆威力が大幅上昇！',
    },
    normalDesc: '【カラーフラスコ】高速・大判定の薬品弾を投擲（間隔0.48秒・14ダメ）。着弾時に小範囲飛沫＆薬品痕を生成・進化。',
    chargeDesc: '【濃縮試薬】高速・大判定の高濃度薬品球（25ダメ）。着弾時に半径3.0mへ破裂し薬品痕を生成・進化。',
    releaseDesc: '【空想研究室 — DREAM LAB】周囲6.5mを空想研究室へ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。3種同時調合・通常攻撃1.3倍・薬品痕拡大・化学反応＆連鎖速度アップ！',
    appearance: {
      coatColor: 0xf8fafc,
      accentColor: 0x84cc16,
      secondaryColor: 0x22d3ee,
      hairColor: 0x1e293b,
      scaleX: 0.95,
      scaleY: 0.96,
      scaleZ: 0.95,
      outfitStyle: 'lab_coat',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえラボ、赤と青と緑を全部いっぺんに混ぜたらどうなると思う！？」',
          soulLine: '「混ぜる前に説明書を読め！ まずは2種類ずつ安全に試すんだ！」',
        },
        {
          dreamerLine: '「実験キットの試験管、ぜんぶキラキラしててきれいだよ〜！」',
          soulLine: '「きれいだからって振るなよ！ ちゃんと蓋が閉まってるか確認しろ！」',
        },
        {
          dreamerLine: '「今日の戦場は広いね！ 薬品痕をいっぱい並べて大実験しよう！」',
          soulLine: '「はぁ……保護メガネだけは絶対にかけてくれよな。」',
        },
      ],
      start: [
        {
          dreamerLine: '「実験開始ーっ！ まずはカラフルな試薬から投げてみよっと！」',
          soulLine: '「混ぜる前に説明書を読め！ 慎重にデータを取るぞ！」',
        },
        {
          dreamerLine: '「どんな化学反応が起きるか、わくわくするね！」',
          soulLine: '「頼むから安全手順を守って戦ってくれ……！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「これとこれを混ぜて……っと！ わあ、泡立ってきたよ！」',
          soulLine: '「混ぜる前に説明書を読め！ ……おっ、意外と安定してるな？」',
        },
        {
          dreamerLine: '「特製ブレンド、いくよー！ 化学反応、ドカンッ！」',
          soulLine: '「反応熱が想定以上だ！ すぐ距離を取れ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「3種類ぜんぶ混ぜちゃうよ！ 空想研究室、オープン！！」',
          soulLine: '「3種同時調合だと！？ せめて分量を測ってからにしてくれ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「並べた薬品痕、いっせいに起爆ーっ！ 連鎖反応！！」',
          soulLine: '「ちょっ、全部まとめて反応させる気か！？ 伏せろおおお！！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったー！ 大実験、大成功だねラボ♪」',
          soulLine: '「結果は完璧だが……頼むから次は説明書を読んでくれ。」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「あわわっ、フラスコ落としちゃった……！」',
          soulLine: '「だから慎重に扱えと言っただろ！ 5秒後に仕切り直しだ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「新しい試験管セット完了！ 第2実験スタートだよ！」',
          soulLine: '「今度こそマニュアル通りに進めるぞ！」',
        },
      ],
    },
  },

  mousetrap: {
    id: 'mousetrap',
    name: 'MOUSETRAP',
    jpName: 'マウストラップ',
    codename: 'DREAMER-21',
    role: '罠設置・心理戦・中距離',
    summary: 'いたずらが大好きで、友達を驚かせるために罠を作り続ける少年と、罠を見破るのが得意なクローン魂「トリック」のペア。拘束罠・爆発するおとり・連鎖トラップ・いたずら屋敷で相手の行動を読み切る心理戦ファイター。',
    personality: 'ニヤリと笑いながら次のいたずらを企む策士な少年。トリックがわざと罠に引っかかってくれるおかげで毎日どんどん改良されている。',
    affinityNote: 'アンバーとダークチャコールにネオンオレンジ＆パープルのアクセント。トリックの毒舌アドバイスと少年の奇抜な発想が噛み合うと誰も抜け出せない罠屋敷が完成する。',
    color: '#f59e0b',
    colorHex: 0xf59e0b,
    accentHex: 0xa855f7,
    weapons: ['toymousetrap'],
    passive: {
      name: 'いたずら成功 — PRANK SUCCESS',
      shortTag: '罠回復＆心理戦',
      desc: '敵が自身の罠・おとり・偽回復に引っかかるたび、空想力+12回復＆2.5秒加速し「心理戦スタック」（最大4・1層ごとに攻撃＆罠威力+6%）を獲得する。',
    },
    normalDesc: '【ミニネズミ捕り投げ】小型のネズミ捕りを投げて攻撃する（間隔0.50秒・13ダメ）。',
    chargeDesc: '【ジャンボバネ捕り】着弾時に半径2.2mへバネが弾け、ダメージ（24）と1.2秒スローを与える。',
    releaseDesc: '【いたずら屋敷 — PRANK HOUSE】周囲7mにいたずら屋敷を展開（初回15・毎秒5・最大12秒・解除後CD25秒）。罠上限10個・設置速度上昇・おとり最大3体・連鎖範囲拡大！',
    appearance: {
      coatColor: 0x1c1917,
      accentColor: 0xf59e0b,
      secondaryColor: 0xa855f7,
      hairColor: 0x292524,
      scaleX: 0.96,
      scaleY: 0.96,
      scaleZ: 0.96,
      outfitStyle: 'prankster_hoodie',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえトリック、新作のネズミ捕り試してみてよ！ 今回は絶対バレない自信あるんだ！」',
          soulLine: '「そんな簡単な罠に引っかかるかよ！ ……ほら、バネの角度が3ミリ甘いんだよな。」',
        },
        {
          dreamerLine: '「おとりの人形、僕にそっくりでしょ？ 殴ったらドカンって弾けるんだよ！」',
          soulLine: '「はは、わざと引っかかってやったぜ。爆発のタイミングは合格点だ！」',
        },
        {
          dreamerLine: '「相手がどっちに逃げるか……先読みして罠を置くのが最高に楽しいんだよね！」',
          soulLine: '「読み合いで勝ってこそ本物のトリックスターだ。行くぞ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、どっきり大作戦スタート！ どこに逃げても罠だらけだよ！」',
          soulLine: '「そんな簡単な罠に引っかかるかよ！ ……って言わせないくらい巧妙に仕掛けろよな！」',
        },
        {
          dreamerLine: '「ほらほら、足元に気をつけないとパチンって挟まれちゃうよ〜？」',
          soulLine: '「相手の癖を見抜くのが先決だ。心理戦、始めようぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「仕掛け完了っと！ 絶対ここを通ると思ったんだよね！」',
          soulLine: '「そんな簡単な罠に引っかかるかよ！ ……いや、意外と死角に置いたな？」',
        },
        {
          dreamerLine: '「はい、おとり設置！ 本物はこっちでーす！」',
          soulLine: '「偽物を殴ったらドカンだぜ！ 引っかかる顔が目に浮かぶな！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ようこそ、僕の『いたずら屋敷』へ！ 落とし穴も偽回復も全部入りだよ！」',
          soulLine: '「おいおい、部屋ごと改造したのか！？ ま、罠だらけでワクワクしてきたぜ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「全部の罠を繋げちゃうよ——『連鎖トラップ』、スイッチオン！！」',
          soulLine: '「1つ踏んだら終わりだぜ！ ドミノ倒しみたいに全部まとめてパチンといこう！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「あははっ！ 見事に引っかかったね、大成功！」',
          soulLine: '「見事な読み勝ちだ！ ……ま、俺なら見破ってたけどな！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわっ、自分の罠より先にやられちゃった……！」',
          soulLine: '「おいおい、警戒が甘すぎるぜ！ 5秒で改良版を組んでやり返そう！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「さっきの反省を活かして、改良トラップいくよー！」',
          soulLine: '「よし、次はもっとひねりの効いた罠で驚かせてやれ！」',
        },
      ],
    },
  },

  switch: {
    id: 'switch',
    name: 'SWITCH',
    jpName: 'スイッチ',
    codename: 'DREAMER-22',
    role: '装置設置・回路構築・条件発動',
    summary: '赤い押しボタンスイッチを愛する少年と、元からくり技師のクローン魂「リレー」のペア。7種の装置を設置して回路エディターで接続し、巨大赤ボタンと論理回路（AND/OR/NOT/DELAY）で戦場を巨大な仕掛け盤に変える。',
    personality: '「押すな」と言われるほど押したくなる好奇心旺盛な少年。リレーが苦労して組んだ精密からくりを笑顔で全起動させては怒られている。',
    affinityNote: 'クリムゾンレッド・白・メタリックシルバーに電撃シアン＆アンバーの回路発光。センサーやタイマーで条件発動する回路構築が持ち味。',
    color: '#ef4444',
    colorHex: 0xef4444,
    accentHex: 0x22d3ee,
    weapons: ['redbutton'],
    passive: {
      name: 'からくり回路網 — RELAY CIRCUIT',
      shortTag: '自動回路接続',
      desc: '設置した装置が近くの装置と自動で回路接続（最大6個／実験室8個・回路エディターで手動編集も可）。回路発動のたび空想力+6回復＆2秒間移動速度+12%。',
    },
    normalDesc: '【スイッチ弾】高速なスイッチ型空想弾を中距離へ発射（間隔0.40秒・16ダメ・自衛ノックバック強化）。',
    chargeDesc: '【オーバーロードパルス】貫通する高電圧パルス（23ダメ）。通過した自分の装置を遠隔起動する！',
    releaseDesc: '【からくり実験室 — CLOCKWORK LAB】周囲7mを論理回路フィールドへ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。AND／OR／NOT／DELAY論理回路を切替可能＆装置上限8個！',
    appearance: {
      coatColor: 0xf8fafc,
      accentColor: 0xef4444,
      secondaryColor: 0x22d3ee,
      hairColor: 0x334155,
      scaleX: 0.97,
      scaleY: 0.98,
      scaleZ: 0.97,
      outfitStyle: 'gadget_vest',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「リレー！ この新しい赤いボタン、押したらどうなるの！？ 押していい！？」',
          soulLine: '「だから押すなって言っただろ！！ まだ安全リレーの調整中なんだよ！」',
        },
        {
          dreamerLine: '「爆発装置とレーザーと電磁拘束、全部ひとつのスイッチに繋いじゃおうよ！」',
          soulLine: '「無茶苦茶な並列回路組みやがって……しゃあない、配線の最適化は俺がやる！」',
        },
        {
          dreamerLine: '「絶対に押すなって書かれたボタンが一番光ってるの、最高だよね！」',
          soulLine: '「敵も味方もお前も、誰も彼も押しやがるから困るんだよ……」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、装置を並べてスイッチオン！ ぜんぶ同時に動かしてみよう！」',
          soulLine: '「まずは回路設計から落ち着いて始めろ！ 勝手に押すなよ！」',
        },
        {
          dreamerLine: '「今日のからくりもピカピカだね！ 早く押したいな〜！」',
          soulLine: '「はぁ……だから押すなって言っただろ！ せめて敵が近づいてからにしろ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここに装置をペタッと設置！ 次はどれにしようかな！」',
          soulLine: '「設置角度よし！ ちゃんと回路を繋いでから起動しろよ！」',
        },
        {
          dreamerLine: '「回路接続完了！ せーのっ、ポチッとな！！」',
          soulLine: '「全装置一斉通電！？ だから押すなって言っただろ！！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ANDもORもNOTもDELAYも全部つなぐよ！ からくり実験室、起動！！」',
          soulLine: '「論理回路フル稼働だ！ 条件が噛み合えば誰も止められんぞ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「特大の赤いボタン、置いちゃった！ ……『絶対に押すな！』だよ！」',
          soulLine: '「おい待て、自分で押す気か！？ だから押すなって言っただろおおお！！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったー！ 大爆発の大成功だね、リレー！」',
          soulLine: '「威力は申し分ないが……少しは計画的に押してくれ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわーん、配線がショートしちゃった……！」',
          soulLine: '「無茶な過負荷をかけるからだ！ 5秒でヒューズを交換して復帰するぞ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「電源復旧！ さあ、次のボタン押しに行こう！」',
          soulLine: '「回路チェック完了だ。今度こそ完璧なタイミングで押せ！」',
        },
      ],
    },
  },

  slime: {
    id: 'slime',
    name: 'SLIME',
    jpName: 'スライム',
    codename: 'DREAMER-23',
    role: '近接・引き寄せ・拘束・トラップ',
    summary: '透明な容器に入ったスライムを大切にする少女と、自由に形を変えられる甘えん坊のクローン魂「メルト」のペア。粘着スタックで敵の足を奪い、最大12mの粘着キャッチとべたべたトラップ、巨大スライム捕食で逃がさない。',
    personality: '穏やかで優しい少女。いつも腕にむにゅっとくっついてくるメルトを可愛がっており、息の合った伸縮コンボで相手を包み込む。',
    affinityNote: '半透明のミント・ライムグリーンにパステルピンク＆シアンと透明ガラスの煌めき。罠を設置してから敵を引きずり込む戦術が極めて強力。',
    color: '#34d399',
    colorHex: 0x34d399,
    accentHex: 0xf472b6,
    weapons: ['slimejar'],
    passive: {
      name: '粘着性 — STICKINESS',
      shortTag: '粘着スロー(最大3)',
      desc: '攻撃命中ごとに敵へスライムが付着（最大3段階・5秒持続）。段階ごとに移動速度低下（-10%/-20%/-32%）。最大段階の敵に「粘着キャッチ」を当てると追加6ダメージ！巨大ロボには移動＆攻撃速度低下を付与。',
    },
    normalDesc: '【スライムスラップ】スライムの腕をびよんと伸ばして前方を叩く近中距離攻撃（間隔0.48秒・9ダメ・粘着+1）。',
    chargeDesc: '【スライムハンマー】巨大なスライムハンマーを形成して地面に叩きつけ、周囲3.2mへ18ダメ＆ノックバック＋粘着+1。',
    releaseDesc: '【スライムプール — SLIME POOL】周囲7.2mを巨大なスライムの沼へ変化（最大12秒・解除後CD25秒）。自身移動+28%・敵移動-28%・粘着キャッチ射程15.5m・スライムの罠を強化！',
    appearance: {
      coatColor: 0xecfdf5,
      accentColor: 0x34d399,
      secondaryColor: 0xf472b6,
      hairColor: 0x34d399,
      scaleX: 0.95,
      scaleY: 0.96,
      scaleZ: 0.95,
      outfitStyle: 'slime_parka',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「メルト、また腕にぴったりくっついてるよ？ ぷにぷにしてて気持ちいいね。」',
          soulLine: '「むにゅ〜！（もっとくっつきたい！） 離れちゃやだよ〜！」',
        },
        {
          dreamerLine: '「今日のスライム、透明感があってすっごくよく伸びそう！」',
          soulLine: '「えへへ、12メートルくらいならびよーんと伸ばせるよ！ 任せて！」',
        },
        {
          dreamerLine: '「べたべたにして動けなくしたら、優しく捕まえちゃおうね。」',
          soulLine: '「むにゅ〜！ ぎゅーって引き寄せて、ハンマーでぽこんっだね！」',
        },
      ],
      start: [
        {
          dreamerLine: '「容器のフタを開けるね。行こう、メルト！」',
          soulLine: '「むにゅ〜！（もっとくっつきたい！） みんなまとめてくっつけちゃうよ〜！」',
        },
        {
          dreamerLine: '「ぷにぷにだけど、逃がさないからね？」',
          soulLine: '「びよーんと伸びる準備、ばっちりだよ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「伸びて、メルト！ 粘着キャッチ！」',
          soulLine: '「むにゅ〜！ つかまえたっ、こっちにおいで〜！」',
        },
        {
          dreamerLine: '「足元にべたべたトラップ、ぺたっと置いておくね。」',
          soulLine: '「踏んだら最後、1.5秒は動けないよ〜♪」',
        },
      ],
      release: [
        {
          dreamerLine: '「あたり一面、メルトの海にしちゃおう——スライムプール！」',
          soulLine: '「わーい！ ぷるぷるの沼だよ！ もっと遠くまで伸ばせちゃう！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「大きく膨らんで、ぜんぶ包み込もう——『スライム捕食』！」',
          soulLine: '「むにゅにゅ〜っ！ 吸い込んで……せーのっ、パチンッ！！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「きれいに捕まえられたね、えらいよメルト♪」',
          soulLine: '「むにゅ〜！（もっとくっつきたい！） なでなでして〜！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「きゃっ、スライムが飛び散っちゃった……！」',
          soulLine: '「うにゅぅ……5秒で元のかたちに集まり直すよぉ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「メルトも容器に戻ったね。もう一回いこう！」',
          soulLine: '「ぷるんと復活！ 今度はもっとぴったりくっつくよ！」',
        },
      ],
    },
  },

  card_maker: {
    id: 'card_maker',
    name: 'CARD MAKER',
    jpName: 'カードメーカー',
    codename: 'DREAMER-24',
    role: '自由な能力制作・カード発動',
    summary: '白紙のカードとペンで自分だけの能力をデザインして戦うクリエイターと、元カードゲーム開発者のクローン魂「ルール」のペア。カード制作エディターでオリジナルカードを設計・保存・共有し、新カードパックで連続コンボを叩き込む。',
    personality: '「こんな最強カード思いついた！」と目を輝かせる自由奔放な発明家。バランス崩壊カードを量産してはルールに即座にナーフ修正されている。',
    affinityNote: 'インディゴ・クリーム・ゴールドインクのクリエイター装束。制作したカードは試合後も保存＆カードコードで共有でき、DUELISTのデッキにもスペルカードとして登録可能！',
    color: '#6366f1',
    colorHex: 0x6366f1,
    accentHex: 0xf59e0b,
    weapons: ['blankcards'],
    passive: {
      name: '制作力 — CRAFT POWER',
      shortTag: '制作Pt→最大+8ダメ',
      desc: '攻撃命中で制作Pt（0〜100）を獲得。制作Ptが高いほど攻撃ダメージが上昇（100Ptで最大+8ダメ）！被弾すると制作Ptが減少するハイリスク型。事前保存5枚＋試合中即席1枠のハイブリッド制作対応。',
    },
    normalDesc: '【白紙カード投げ】高速・大判定の白紙カードを飛ばす（間隔0.42秒・14ダメ・制作Pt+12）。',
    chargeDesc: '【試作品 — PROTOTYPE】追尾軌道＆大判定の不安定カードエネルギー弾（26ダメ＋ランダム属性効果）を放つ。',
    releaseDesc: '【カード開発室 — CARD STUDIO】周囲7mをカード開発室へ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。追加効果を最大2種類まで組み合わせ可能＆制作ポイント獲得効率2倍！',
    appearance: {
      coatColor: 0x312e81,
      accentColor: 0x6366f1,
      secondaryColor: 0xf59e0b,
      hairColor: 0x1e1b4b,
      scaleX: 0.96,
      scaleY: 0.98,
      scaleZ: 0.96,
      outfitStyle: 'designer_apron',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえルール！ コスト1で攻撃力999のオリジナルカード描いたんだけど！」',
          soulLine: '「そのカード、強すぎるから修正しようか。まずはコストとダメージを常識の範囲に収めろ！」',
        },
        {
          dreamerLine: '「炎属性の追尾弾に引き寄せと回復を付けたら最強じゃない！？」',
          soulLine: '「カード開発室なら複数効果も許してやる。……ちゃんとテストプレイしてからな！」',
        },
        {
          dreamerLine: '「白紙のカードとペンさえあれば、どんな戦術だって描けるんだ！」',
          soulLine: '「創造力は満点だ。バランス調整は俺が引き受けてやるよ。」',
        },
      ],
      start: [
        {
          dreamerLine: '「新しいデッキコンセプト、実戦テスト開始だよ！」',
          soulLine: '「そのカード、強すぎるから修正しようか。……まずは制作ポイントを集めろ！」',
        },
        {
          dreamerLine: '「まずは白紙カードで相手を観察して、特効カードを作っちゃおう！」',
          soulLine: '「よし、環境メタに合わせた構築を見せてみろ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「オリジナルカード完成！ これぞ僕だけの最強デザイン！」',
          soulLine: '「そのカード、強すぎるから修正しようか。……まあ、コスト相応に調整しておいたぞ！」',
        },
        {
          dreamerLine: '「自作カード発動！ テキスト通りの効果、食らってみな！」',
          soulLine: '「効果処理確認よし！ 綺麗にコンボが通ったな！」',
        },
      ],
      release: [
        {
          dreamerLine: '「ここからは特別仕様——『カード開発室』オープン！！」',
          soulLine: '「複数能力の特殊カード解禁だ！ ……大会では禁止カードになるぞこれ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「ぜんぶ詰め込んだよ——『新カードパック』、開封スタート！！」',
          soulLine: '「最大5枚連続コンボだと！？ 威力は調整しておいたが……派手でヨシ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったー！ 新作カード、採用決定だねルール！」',
          soulLine: '「強すぎたな……試合後に下方修正パッチを当てておくぞ。」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわーん、テストプレイでボツになっちゃった……！」',
          soulLine: '「弱点が見つかって良かったじゃないか。5秒で上方修正して復帰するぞ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「ver.2.0のカード案できたよ！ さあリベンジ！」',
          soulLine: '「調整完了だ。今度こそ完璧なバランスで押し切れ！」',
        },
      ],
    },
  },

  duelist: {
    id: 'duelist',
    name: 'DUELIST',
    jpName: 'デュエリスト',
    codename: 'DREAMER-25',
    role: 'モンスター召喚・デッキ構築・マナ管理',
    summary: '自分だけの16枚デッキ（最大2枚制限）と最大10のマナを操り、8種のモンスター・CARD MAKERのスペルカード・伝説の切り札を召喚するカードバトラーと、不屈のクローン魂「ドロー」のペア。DUEL FIELDで融合＆進化召喚を繰り出す。',
    personality: 'どんなピンチでも逆転のトップドローを信じ続ける熱いデュエリスト。モンスターたちを仲間として大切に扱う。',
    affinityNote: 'ロイヤルゴールド・ディープネイビー・クリムゾンのデュエリストコート。試合前のデッキ構築でCARD MAKERの自作カードをスペルカードとして組み込める！',
    color: '#eab308',
    colorHex: 0xeab308,
    accentHex: 0xdc2626,
    weapons: ['deckcase'],
    passive: {
      name: 'デッキ＆マナ — DECK & MANA',
      shortTag: 'マナ管理＆5枚手札',
      desc: '最大マナ10（時間経過回復）・最大手札5枚・16枚デッキ。通常時最大4体（DUEL FIELD中6体）までモンスターを召喚でき、スペルカードも発動可能！',
    },
    normalDesc: '【カードエネルギー弾】カードから小さな空想エネルギー弾を発射（間隔0.48秒・13ダメ）。',
    chargeDesc: '【生贄 — SACRIFICE】自分の召喚モンスター1体を消費して超強力な貫通空想弾（36ダメ＋マナ+2）を放つ！召喚物がいない時は通常のチャージ弾を発射。',
    releaseDesc: '【DUEL FIELD】周囲7.5mをカードゲームフィールドへ変化（初回15・毎秒5・最大12秒・解除後CD25秒）。マナ回復速度上昇・召喚上限6体・融合召喚＆進化召喚が解禁！',
    appearance: {
      coatColor: 0x1e1b4b,
      accentColor: 0xeab308,
      secondaryColor: 0xdc2626,
      hairColor: 0x0f172a,
      scaleX: 0.98,
      scaleY: 1.02,
      scaleZ: 0.98,
      outfitStyle: 'duelist_coat',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「16枚のデッキ構築は完璧だ。マナの巡りも最高、行こうドロー！」',
          soulLine: '「おう！ どんな逆境でも、俺たちのデッキは必ず応えてくれるぜ！」',
        },
        {
          dreamerLine: '「スライムで盤面を繋いで、マナが溜まったらドラゴン召喚だ！」',
          soulLine: '「ヒーラーやゴーレムも忘れんなよ！ 状況に応じた手札選びが勝負の鍵だ！」',
        },
        {
          dreamerLine: '「切り札を引いた時の高揚感……これがカードバトルの醍醐味だよな！」',
          soulLine: '「まだ負けてない！ 次のドローがある！ いつだって全力で行くぜ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「デュエル開始！ 手札よし、マナチャージ開始！」',
          soulLine: '「さあ、最高の初手を決めてやろうぜ！」',
        },
        {
          dreamerLine: '「俺のターンだ！ モンスターたち、力を貸してくれ！」',
          soulLine: '「まだ負けてない！ 次のドローがある！ ガンガン展開しようぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「俺のターン——ドロー！！ この1枚に賭ける！」',
          soulLine: '「いい引きだ！ マナも乗ってきたぜ！」',
        },
        {
          dreamerLine: '「マナ消費——モンスター召喚！ 戦場へ出ろ！」',
          soulLine: '「ナイス盤面展開だ！ そのまま押し切れ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「フィールド魔法発動——『DUEL FIELD』展開！！」',
          soulLine: '「マナ回復爆上がりだ！ 融合・進化召喚で一気に決めようぜ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「これが俺のデッキの頂点——『切り札召喚』、降臨せよ！！」',
          soulLine: '「伝説級モンスター降臨だ！！ 逆転の切り札、見せてやれ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「チェックメイト！ 俺たちのデッキの勝利だ！」',
          soulLine: '「完璧なプレイングだったぜ！ 次のマッチも勝とう！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「くっ……ライフが尽きたか……！」',
          soulLine: '「まだ負けてない！ 次のドローがある！ 5秒後に逆転だ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「デッキをシャッフルし直した！ ここから逆転劇の始まりだ！」',
          soulLine: '「まだ負けてない！ 次のドローがある！ 行くぞ！」',
        },
      ],
    },
  },

  strider: {
    id: 'strider',
    name: 'STRIDER',
    jpName: 'ストライダー',
    codename: 'DREAMER-26',
    role: '超高速機動力・突進・壁蹴り・巻き込み',
    summary: '靴底の推進機構で街を駆け抜けるエアロランナーと、加速を愛するクローン魂「スプリント」のペア。走り続けるほど速度と蹴りのノックバックが増すSPEED METER、直線突進OVERBOOST、壁蹴り移動WALL KICK、長押しチャージのFULL THROTTLEで戦場を駆け抜ける。',
    personality: '風を切る感覚とトップスピードの疾走を愛する爽やかなアスリート気質。止まることを嫌い、常に次の一歩へ踏み出す。',
    affinityNote: 'コバルトネイビー＆エレクトリックシアン＆キネティックオレンジのエアロランニングスーツと発光推進シューズ。壁際でWALL KICKボタンが発光し、長押しチャージのFULL THROTTLEで敵をまとめて押し流せる！',
    color: '#06b6d4',
    colorHex: 0x06b6d4,
    accentHex: 0xf97316,
    weapons: ['kineticsneaker'],
    passive: {
      name: 'SPEED METER — スピードメーター',
      shortTag: '連続走行で速度＆威力強化',
      desc: '走り続けると速度ゲージ（0〜100%）が蓄積し、移動速度（最大+20%）と蹴り・突進の威力＆ノックバック力が段階的に上昇（上限あり）。立ち止まると徐々に減少する。',
    },
    normalDesc: '【キネティックキック】推進シューズの勢いを乗せた鋭い蹴り（間隔0.55秒・17〜20ダメ・滑らかノックバック／壁貫通なし）。',
    chargeDesc: '【DROP KICK — ドロップキック】両足飛び蹴りで前方へ踏み込み高威力（26〜32ダメ）＆強ノックバックを叩き込む！着地時に短い硬直あり。',
    releaseDesc: '【OVERDRIVE ROAD — オーバードライブ・ロード】足元に発光走行レーンを展開（初回15・毎秒5・最大12秒・解除後CD25秒）。移動速度1.22倍・加速＆旋回＆ノックバック強化・OVERBOOST延長・WALL KICK短縮・FULL THROTTLE最大7.5秒化！',
    appearance: {
      coatColor: 0x0f172a,
      accentColor: 0x06b6d4,
      secondaryColor: 0xf97316,
      hairColor: 0xe2e8f0,
      scaleX: 0.96,
      scaleY: 1.03,
      scaleZ: 0.96,
      outfitStyle: 'aero_runner',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「推進ソールの出力チェック完了！ 今日はどこまでトップスピードを更新できるかな！」',
          soulLine: '「止まるな、そのまま行け！ スタートラインから全開でぶっ飛ばすぞ！」',
        },
        {
          dreamerLine: '「壁が見えたら蹴って加速、直線が開けたらOVERBOOST……コース取りが大事だね！」',
          soulLine: '「ブレーキなんて最初から積んでない！ 風を切って駆け抜けろ！」',
        },
        {
          dreamerLine: '「FULL THROTTLEのチャージ、溜めるほど長く走れるんだ。旋回ラインを決めよう！」',
          soulLine: '「止まるな、そのまま行け！ 敵ごとまとめてゴールラインまで運んでやれ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「ソール点火、クラウチングよし……スタートダッシュ決めるよ！」',
          soulLine: '「止まるな、そのまま行け！ 最初から最高速まで引き上げろ！」',
        },
        {
          dreamerLine: '「まずは走り続けてSPEED METERを上げるよ！ ついてこれるかな？」',
          soulLine: '「いい風だ！ この街全部が俺たちのトラックだぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「直線ブースト点火——OVERBOOST！！」',
          soulLine: '「そのまま突き抜けろ！ 迷ったら加速だ！」',
        },
        {
          dreamerLine: '「壁を蹴って軽快に跳ねる——WALL KICK！！」',
          soulLine: '「ナイスステップ！ 壁蹴りの移動でポジションを取り直せ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「光の走行レーン展開——『OVERDRIVE ROAD』！！」',
          soulLine: '「最高速リミッター解除だ！ 止まるな、そのまま行け！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「出力マックス、限界突破——『FULL THROTTLE』！！」',
          soulLine: '「全員まとめて押し流せ！！ 止まるな、そのまま行け！！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「フィニッシュライン通過！ タイム更新だね！」',
          soulLine: '「圧倒的なスピード差だ！ 次もノンストップで行くぞ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うっ……コースアウトしちゃった……！」',
          soulLine: '「止まるな、そのまま行け！ 5秒でピットアウトして逆転するぞ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「シューズ再点火完了！ もう一回トップスピードに乗せるよ！」',
          soulLine: '「よし、リスタートだ！ 止まるな、そのまま行け！」',
        },
      ],
    },
  },

  drinker: {
    id: 'drinker',
    name: 'DRINKER',
    jpName: 'ドリンカー',
    codename: 'DREAMER-27',
    role: '自己強化・遠距離攻撃・戦闘スタイル切り替え',
    summary: 'いろいろなジュースの飲み比べが大好きな少年と、元飲料開発者のクローン魂「フィズ」のペア。6種のドリンクを自在に切り替え、通常弾・SHAKEチャージ・DRINK TIMEの自己強化・巨大炭酸ボトル搭乗SODA ROCKET・自動販売機DRINK FACTORYによる全15種ミックスドリンクで戦況を塗り替える。',
    personality: '好奇心旺盛でポップな味覚チャレンジャー。不思議な組み合わせのジュースを作るたびフィズにツッコまれつつも笑顔で飲み干す。',
    affinityNote: 'ポップでカラフルなストリートコーデの腰に6色のドリンクボトルを装着。手元の透明な空想ボトルは選択中のドリンクに応じて液体の色と炭酸泡が変化する！',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    accentHex: 0xf97316,
    weapons: ['drinkbottle'],
    passive: {
      name: 'DRINK STOCK — ドリンクストック',
      shortTag: '最大3本（解放中5本）自動補充',
      desc: '最大3本（DRINK FACTORY中は5本）のドリンクを保持し、8秒（解放中4秒）ごとに1本補充。通常攻撃では消費せず、スキル2「DRINK TIME」で1本（ミックスドリンクは2本）消費して自己強化する。',
    },
    normalDesc: '【圧縮リキッドショット】ボトルから圧縮液体を発射（14ダメ・間隔0.48秒・射程12m・ストック消費なし）。選択中のドリンクやミックスに応じて弾の色・形状・特殊効果（爆発/強ノックバック/1回復/攻撃低下/鈍足/2回跳ね返り）が変化！',
    chargeDesc: '【SHAKE — シェイク】攻撃長押し（最大1.5秒）でボトルを激しく振って炭酸圧を高め、離すと広範囲の高圧液体ブラストを噴射（最大32ダメ・射程＆判定拡大・ドリンク効果適用）。',
    releaseDesc: '【DRINK FACTORY — ドリンクファクトリー】戦場に巨大な空想の自動販売機を設置（15秒）。ストック上限5本・補充間隔4秒になり、6種から2種を混ぜる全15通りの「ミックスドリンク」を作成＆使用可能！',
    appearance: {
      coatColor: 0x0ea5e9,
      accentColor: 0xf97316,
      secondaryColor: 0xfef08a,
      hairColor: 0x1e293b,
      scaleX: 0.96,
      scaleY: 0.96,
      scaleZ: 0.96,
      outfitStyle: 'pop_soda',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「今日はコーラとメロンソーダ混ぜてみようかな！ 絶対おいしいよ！」',
          soulLine: '「その組み合わせ、絶対おいしくないって！」',
        },
        {
          dreamerLine: '「腰のボトル全6種類、炭酸バッチリ冷えてるよ！ 飲み比べスタートだ！」',
          soulLine: '「レシピは忘れちまったけどな、新フレーバー開発なら任せろ！」',
        },
        {
          dreamerLine: '「ピンチになったらオレンジ飲んで、攻める時はコーラだね！」',
          soulLine: '「おう、ストック管理だけは忘れるなよ！ 空っぽじゃ飲めねぇからな！」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、どの味から行こうかな！ 炭酸全開で行くよ、フィズ！」',
          soulLine: '「まずは定番フレーバーで様子見だ！ 変な混ぜ方はあとにしてくれよ！」',
        },
        {
          dreamerLine: '「ボトル振って圧力を高めて……シュワッと決めちゃおう！」',
          soulLine: '「気泡のキレが最高だな！ 戦場じゅうに新味を届けてやろうぜ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「フレーバーチェンジ！ 次はこの味で行くよ！」',
          soulLine: '「おっ、いいチョイスだ！ 弾の特性が変わったぞ！」',
        },
        {
          dreamerLine: '「ごっくん……ぷはーっ！ パワーみなぎってきた！」',
          soulLine: '「飲み干し完了！ 強化が効いてるうちに押し切れ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「空想解放——『DRINK FACTORY』！ 特製ミックス作っちゃおう！」',
          soulLine: '「その組み合わせ、絶対おいしくないって！ ……でも威力は本物だな！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「炭酸MAX発射——『SODA ROCKET』！！ 乗ってけーっ！」',
          soulLine: '「吹き出しすぎだバカヤロー！ そのまま敵陣へぶっ飛ばせ！！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「ごちそうさまでした！ 新レシピ大成功だね！」',
          soulLine: '「スカッと爽快なフィニッシュだ！ もう1本開発するか！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわっ、炭酸が抜けちゃった……！」',
          soulLine: '「おいおい、振る力が足りなかったな！ 5秒後にキンキンに冷やして戻ろうぜ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「冷えたボトル補充完了！ まだまだ飲み比べは終わらないよ！」',
          soulLine: '「よし、再仕込み完了だ！ 今度は絶妙なブレンドで勝つぞ！」',
        },
      ],
    },
  },

  chalk: {
    id: 'chalk',
    name: 'CHALK',
    jpName: 'チョーク',
    codename: 'DREAMER-28',
    role: '図形実体化・トラップ・戦場制御',
    summary: '授業中に黒板へ絵を描くことが大好きな少年と、元教師のクローン魂「ボード」のペア。事前に図形を保存できる「落書きノート」と自由描画（複合図形）を使い分け、立ち止まらずに戦場を支配する。',
    personality: '自由な発想でどこにでも落書きしてしまう無邪気な少年。教え好きなボードからいつも的確なアドバイスとツッコミを受けている。',
    affinityNote: 'チョークの粉が付いた学生服と腰のチョークケースが特徴。手にした白いチョークは残量に応じて短くなり、能力使用時に白い粉が舞う。',
    color: '#1f4d3a',
    colorHex: 0x1f4d3a,
    accentHex: 0xffffff,
    weapons: ['chalk'],
    passive: {
      name: '落書きノート & チョーク残量',
      shortTag: '保存6枠 / 残量0〜100',
      desc: 'チョーク残量（0〜100・毎秒+5回復）を管理しつつ、描いた図形（形・大きさ・向き）を最大6個まで「落書きノート」に保存して試合へ持ち込める。戦闘中は瞬時に選択・実体化が可能！',
    },
    normalDesc: '【チョーク粉の斬撃】白いチョークを振って白い粉の斬撃を飛ばす（15ダメ・間隔0.5秒・射程9m・残量0でも使用可）。命中した敵に5秒間「白いチョークの印」を付け、図形攻撃ダメージ+10%！',
    chargeDesc: '【黒板消し】最大1.2秒チャージで巨大な黒板消しを振り回す（最大32ダメ・敵設置物へ1.5倍）。攻撃地点にチョークの粉が舞い、短時間敵から姿が見えにくくなる隙に新しい図形を描ける！',
    releaseDesc: '【BLACKBOARD WORLD】戦場の地面を巨大な黒板に変化させ、クローン魂「ボード」が実体化して共に戦う（12秒）。チョーク消費0・保存図形の連続発動・自由描画中はボードが周囲を攻撃＆被ダメ25%軽減・複合図形強化・設置上限増加！',
    appearance: {
      coatColor: 0x1f4d3a,
      accentColor: 0xffffff,
      secondaryColor: 0xfef08a,
      hairColor: 0x1e293b,
      scaleX: 0.96,
      scaleY: 0.96,
      scaleZ: 0.96,
      outfitStyle: 'school_chalk',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえボード、このアスファルトにも大きく星を描いちゃっていい？」',
          soulLine: '「そこは黒板じゃないって！ ……まあ、戦場なら実体化してやるがな。」',
        },
        {
          dreamerLine: '「矢印で敵を円の中へ飛ばして、その上から三角形のトゲ！ 完璧な図形コンボだよ！」',
          soulLine: '「ほう、図形の組み合わせ方が上手くなったな！ チョーク残量だけは気を付けろよ。」',
        },
        {
          dreamerLine: '「袖にチョークの粉がいっぱい付いちゃった……えへへ、気合い入ってる証拠！」',
          soulLine: '「こらこら、授業中はちゃんとはたけよ。よし、図形実体化の準備は万端だ！」',
        },
      ],
      start: [
        {
          dreamerLine: '「よーし、戦場ぜんぶに落書きしちゃうぞー！」',
          soulLine: '「そこは黒板じゃないって！ でも描くなら綺麗に描けよ！」',
        },
        {
          dreamerLine: '「白いチョーク満タン！ どんな図形から描こうかな！」',
          soulLine: '「まずは通行禁止の線で敵の進路を絞るのが基本だ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「ここから先は通行禁止ーっ！」',
          soulLine: '「よし、綺麗な線だ！ 敵をきっちり押し戻すぞ！」',
        },
        {
          dreamerLine: '「えいっ、落書き実体化！」',
          soulLine: '「いい形だ！ 続けてコンボに繋げてみろ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「地面ぜんぶが黒板になったよ！ 空想解放——『BLACKBOARD WORLD』！！」',
          soulLine: '「これならいくら描いても叱らんぞ！ チョーク消費ゼロで描きまくれ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「巨大な黒板、出現！ 最大5個まで描き放題——『黒板いっぱいの落書き』！！」',
          soulLine: '「順番にぜんぶ実体化させるぞ！ 授業の総まとめだ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったあ！ 僕の図形コンボ、100点満点でしょ！」',
          soulLine: '「うむ、花丸をあげよう！ 見事な戦場制御だったぞ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うわっ、黒板消しで消されちゃったみたい……！」',
          soulLine: '「そこは黒板じゃないって！ 5秒でチョークを補充して描き直すぞ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「新品の白いチョーク取り出したよ！ 今度はもっと上手く描くからね！」',
          soulLine: '「復習バッチリだな。さあ、次の授業を始めよう！」',
        },
      ],
    },
  },

  ren: {
    id: 'ren',
    name: 'REN',
    jpName: 'レン',
    codename: 'DREAMER-29',
    role: '通信・対象登録・拘束・支援',
    summary: '人と人とのつながりを大切にする明るく少しおせっかいな少女と、連絡好きなクローン魂「コール」のペア。赤色の折りたたみ式ガラケーで相手をアドレス帳に登録し、追尾回線CONNECTION・壁越しSEND・移動拘束CROSSTALK・ダメージ伝達GROUP CALLで戦場をつなぐ。',
    personality: '誰とでもすぐに仲良くなろうとする元気な少女。アドレス帳を新しい友達で埋めるため、少し強引でも積極的に話しかける。',
    affinityNote: 'カラフルなストラップが揺れる赤色の折りたたみ式ガラケーを愛用。REIのスマートフォンとは対になる存在で、戦場でもよく絡んでいる。',
    color: '#e11d48',
    colorHex: 0xe11d48,
    accentHex: 0x84cc16,
    weapons: ['flipphone'],
    passive: {
      name: 'アドレス帳',
      shortTag: '最大7人登録（+3%/人 空想回復）',
      desc: '攻撃命中した相手（チーム戦では味方も）をガラケーのアドレス帳に最大7人登録！1人につき空想力回復速度+3%。撃破されても維持され、登録済みの相手へSEND・CROSSTALK・GROUP CALLを発動可能。',
    },
    normalDesc: '【電気信号ショット】ガラケーを開閉して文字・矢印・ハートの電気信号を発射（14ダメ・間隔0.45秒・射程12m）。命中した敵をアドレス帳に登録。CONNECTION接続中は緩やかに追尾！',
    chargeDesc: '【着信中】最大1.2秒チャージでアンテナから半径4mの電波パルスを放出（最大25ダメ）。命中した敵を外側へ吹き飛ばし、まとめてアドレス帳に登録！',
    releaseDesc: '【CONNECTED WORLD】戦場を赤と黄緑の通信ネットワーク空間へ変化（12秒）。空想回復・追尾性能・SEND威力/回復量・最大接続距離が上昇し、混線が最大3人を同時拘束＆引き寄せる「大混線」へ進化！',
    appearance: {
      coatColor: 0xe11d48,
      accentColor: 0x84cc16,
      secondaryColor: 0xfef08a,
      hairColor: 0x2b1620,
      scaleX: 0.94,
      scaleY: 0.95,
      scaleZ: 0.94,
      outfitStyle: 'retro_flip',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「ねえコール、今日もアドレス帳に新しい友達いっぱい登録しようね！」',
          soulLine: '「離れていても、つながってるよ！ どんどん電波を飛ばしていこう！」',
        },
        {
          dreamerLine: '「赤色のガラケー、開くときのパカッて音が最高なんだよね〜♪」',
          soulLine: '「ストラップも揺れてるし、電波バリ3だよ！ いつでも送信OK！」',
        },
        {
          dreamerLine: '「レイったらまたメール既読スルーしてるんだから！ 次会ったら絶対ツッコむよ！」',
          soulLine: '「あはは、でもちゃんとつながってる証拠かもよ？」',
        },
      ],
      start: [
        {
          dreamerLine: '「よしっ、みんなアドレス帳に登録しちゃうからねー！」',
          soulLine: '「離れていても、つながってるよ！ まずは通常攻撃で連絡先ゲットだ！」',
        },
        {
          dreamerLine: '「ガラケー開いて……通信開始！ ちゃんと返信してよね！」',
          soulLine: '「電波状況良好！ 送信も混線もバッチリ使えるよ！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「えいっ、矢印でCONNECTION！ これで逃げられないよ！」',
          soulLine: '「回線接続完了！ 電気信号が追尾するよ！」',
        },
        {
          dreamerLine: '「メール送信！ 届いたかな〜？」',
          soulLine: '「壁越しでもバッチリ届いたよ！」',
        },
        {
          dreamerLine: '「回線が絡まっちゃった！？ 混線 — CROSSTALK！」',
          soulLine: '「移動とダッシュを封じたよ！ 今がチャンス！」',
        },
      ],
      release: [
        {
          dreamerLine: '「一人じゃできないことだって、みんなとつながればできるんだから！」',
          soulLine: '「全回線接続！ CONNECTED WORLD！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「みんなまとめて通話開始——『GROUP CALL』！！」',
          soulLine: '「ダメージもみんなで共有だよ！ 離れていても、つながってるよ！」',
        },
      ],
      ko: [
        {
          dreamerLine: '「やったね！ また連絡してね〜！」',
          soulLine: '「通話終了！ いいつながりだったよ！」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「あうっ、圏外になっちゃった……！」',
          soulLine: '「大丈夫、アドレス帳は消えてないよ！ 5秒で再接続だ！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「電波復活！ バリ3で戻ってきたよー！」',
          soulLine: '「離れていても、つながってるよ！ さあ仕切り直しだ！」',
        },
      ],
    },
  },

  lightbearer: {
    id: 'lightbearer',
    name: 'LIGHTBEARER',
    jpName: 'ライトベアラー',
    codename: 'DREAMER-30',
    role: '光・支援・設置・選択',
    summary: '暗い世界を照らすことが夢の、星模様のクロークと大きな帽子を被った小さな旅人と、道しるべのクローン魂「ソル」のペア。大切な「大きな黄色い電球」の耐久力と光量を守りながら、光の領域・経路攻撃・2択必殺技ONE CHOICEで戦場を照らす。',
    personality: 'やさしく少し眠そうな雰囲気の小さな旅人。大きな黄色い電球を単なる武器ではなく絶対に失いたくない大切な存在として抱えている。画面の向こうの「あなた」の存在を感じている。',
    affinityNote: '黄色・紺色・紫色の星模様クロークと長いマフラー。大きな黄色い電球の光量に応じて明るさと回復・攻撃性能が変化し、必殺技「ONE CHOICE」では戦場の中で2つの選択を迫られる。',
    color: '#ffd84d',
    colorHex: 0xffd84d,
    accentHex: 0x5c3c92,
    weapons: ['stellarlantern'],
    passive: {
      name: '小さな太陽・光の守護',
      shortTag: '耐久60・光量100%(+3%/s)',
      desc: '大きな黄色い電球は独立した耐久力(60)と光量(100%・毎秒3%回復)を持つ。光量が高いほど攻撃・回復が強くなる。破壊されると通常威力50%＆電球系スキル不可になるが、ソルが光弾で援護し光のかけら回収で10秒復元を短縮できる。電球保持中に近接被弾すると光量10%で半径3.5mの守護波（10ダメージ・吹き飛ばし・CD5秒）。',
    },
    normalDesc: '【LIGHT SHOT】大きな黄色い電球から温かい黄色の光弾を発射（14ダメ・間隔0.5秒・射程13m・光量消費0）。電球保持中、照準方向3m以内に敵がいるとLIGHT SWEEP（基礎18ダメージ・120度・間隔0.6秒・小ノックバック）へ自動変化。電球設置中や破壊時はソルが代わりに光弾を発射する。',
    chargeDesc: '【SUNLIGHT】電球を頭上に掲げ最大1.5秒チャージ（低速移動可）。離すと周囲半径4.5mへ光の衝撃波（最大32ダメ・最大光量15%消費）を放ち、敵を外側へ滑らかに吹き飛ばす！',
    releaseDesc: '【THE LAST SUN】戦場を静かな星空の夜世界へ変化（12秒）。光量回復2倍・攻撃力+20%・光の領域1.5倍・世界の案内人強化（最大22m・幅1.5倍・星最大5個）・一定間隔で光の衝撃波が発生し、電球破壊時は即座に復元！',
    appearance: {
      coatColor: 0x1e2749,
      accentColor: 0xffd84d,
      secondaryColor: 0x5c3c92,
      hairColor: 0x26254a,
      scaleX: 0.86,
      scaleY: 0.84,
      scaleZ: 0.86,
      outfitStyle: 'celestial_cloak',
    },
    banter: {
      lobby: [
        {
          dreamerLine: '「あなたが、僕を導いてくれるの？ ……この電球、絶対に離さないよ。」',
          soulLine: '「僕の声が聞こえる？ なら、きっと大丈夫。一緒に暗い世界を照らそう。」',
        },
        {
          dreamerLine: '「ねえソル、この星のお菓子、あとで一緒に食べようね。」',
          soulLine: '「うん、約束だよ。まずは大切な電球の光を整えておこう。」',
        },
        {
          dreamerLine: '「光の領域を置けば、みんな少しだけ温かくなれるかな……。」',
          soulLine: '「きっと届くよ。危険な罠があったら僕が足跡で教えてあげるからね。」',
        },
      ],
      start: [
        {
          dreamerLine: '「一緒に行こう。きっと大丈夫だから。」',
          soulLine: '「僕の声が聞こえる？ なら、きっと大丈夫。大きな黄色い電球を抱えて進もう！」',
        },
      ],
      skill: [
        {
          dreamerLine: '「この光、みんなに届きますように……！」',
          soulLine: '「光の領域展開！ 味方を癒やしながら周囲の罠も見つけられるよ！」',
        },
        {
          dreamerLine: '「ソル、光の道を描いて！」',
          soulLine: '「任せて！ 描いた経路に沿って、まぶしい光を走らせるよ！」',
        },
      ],
      release: [
        {
          dreamerLine: '「あなたとなら、きっと大丈夫。」',
          soulLine: '「THE LAST SUN展開！ この電球が小さな太陽になって世界を照らすよ！」',
        },
      ],
      ult: [
        {
          dreamerLine: '「あなたなら、どっちを選ぶ？」',
          soulLine: '「世界を照らすか、家に帰るか……あなたの選択を信じるよ。」',
        },
      ],
      ko: [
        {
          dreamerLine: '「少しだけ、明るくなった気がするよ……！」',
          soulLine: '「よくやったね！ 電球の光がしっかり届いたよ。」',
        },
      ],
      defeated: [
        {
          dreamerLine: '「うっ……電球、無事かな……。」',
          soulLine: '「大丈夫、僕がしっかり守ってるよ。5秒でまた戻ろう！」',
        },
      ],
      respawn: [
        {
          dreamerLine: '「また会えたね！」',
          soulLine: '「僕の声が聞こえる？ なら、きっと大丈夫。もう一回歩こう！」',
        },
      ],
    },
  },
  volt: {
    id: 'volt', name: 'VOLT', jpName: 'ボルト', codename: 'DREAMER-31', role: '高速近接・蓄電・給電',
    summary: '電子機器の改造が好きな少年とクローン魂アンペア。モバイルバッテリーに蓄えた電力で攻撃・仲間への給電を選択する。',
    personality: '元気な電子工作少年。アンペアは電力が減ると弱気になる。', affinityNote: 'REI、REN、LIGHTBEARERの相棒として電力を分け合う。',
    color: '#facc15', colorHex: 0xfacc15, accentHex: 0x67e8f9, weapons: ['powerbank'],
    passive: {name:'蓄電 — ENERGY CHARGE', shortTag:'移動+2/s・命中+5',desc:'電力100、移動と通常攻撃命中で蓄電。25ごとに攻撃+5%、満充電で連鎖電撃。'},
    normalDesc:'SPARK PUNCH：3段電撃拳。満充電・過充電で連鎖。', chargeDesc:'VOLT CANNON：1.5秒チャージ、36ダメージ、18m、電力20。',
    releaseDesc:'INFINITE POWER：容量200、毎秒5回復、最大3体給電、充電中も移動可能。',
    appearance:{coatColor:0x20242c, accentColor:0xfacc15, secondaryColor:0x67e8f9,hairColor:0xfacc15,scaleX:1,scaleY:1,scaleZ:1,outfitStyle:'volt_hoodie'},
    banter:{
  "lobby": [
    {
      "dreamerLine": "「アンペア、今日は充電だけじゃなくて配線の取り回しも改善したぞ。」",
      "soulLine": "「おっ、いいね！ でもケーブルを引っ掛けて転ぶのはもう勘弁な！」"
    },
    {
      "dreamerLine": "「REIのスマホもRENのガラケーも、俺が満タンにしてやる。」",
      "soulLine": "「頼もしいけど、自分の分まで配り切るなよ？ 残量ゼロは俺も怖いんだ。」"
    },
    {
      "dreamerLine": "「電球にどれだけ電力を流せば世界を照らせるんだろう。」",
      "soulLine": "「ソルに聞いてみようぜ。まずは壊さないこと、これ基本な！」"
    },
    {
      "dreamerLine": "「アンペア、電力が満タンだと安心する？」",
      "soulLine": "「そりゃあもう！ でも空っぽでもお前が隣にいれば、また充電できるからな。」"
    },
    {
      "dreamerLine": "「新品のバッテリーに替えたら、お前はどうなるんだ？」",
      "soulLine": "「俺は残量表示じゃないぞ。今の器に宿る魂だ。大事に扱ってくれよな！」"
    }
  ],
  "start": [
    {
      "dreamerLine": "「開幕は走って蓄電、接近したら一気に放電だ。」",
      "soulLine": "「了解！ 電力は有限、勢いは無限！ まずは残量を見ていこうぜ。」"
    },
    {
      "dreamerLine": "「今日はひとりで戦うのか。じゃあ全部、自分の拳に回す！」",
      "soulLine": "「それなら気兼ねなく行けるな。でも帰りの充電は残しておけよ！」"
    },
    {
      "dreamerLine": "「先に敵へ突っ込む？ それとも味方を充電する？」",
      "soulLine": "「相手を見て決めようぜ。電力は使い道を選んでこそ価値があるんだ。」"
    }
  ],
  "skill": [
    {
      "dreamerLine": "「アンペア、ケーブルを繋ぐぞ。こっちの電力を分けてやる！」",
      "soulLine": "「接続確認！ 相手が敵なら放電、味方なら給電。流し先は間違えるなよ！」"
    },
    {
      "dreamerLine": "「今は電力不足だ。少し止まって急速充電する。」",
      "soulLine": "「充電回路オン！ ここは俺に任せろ。周りの敵には気をつけてな！」"
    },
    {
      "dreamerLine": "「溜めた電力、移動に回す！ 一気に距離を詰めるぞ。」",
      "soulLine": "「高速放電スタート！ 壁に頭から突っ込むんじゃないぞ！」"
    },
    {
      "dreamerLine": "「敵に接続した！ 給電モードから放電に切り替えるぞ。」",
      "soulLine": "「電流の向き確認！ ケーブルが届く間に攻めろ、無理に追うなよ！」"
    },
    {
      "dreamerLine": "「残りわずかでも、仲間が動けるなら十分だ。」",
      "soulLine": "「ちょっと待て、相棒！ お前が倒れたら次の充電ができないだろ！」"
    }
  ],
  "ult": [
    {
      "dreamerLine": "「安全装置を空想で解除する。8秒だけ、全出力を貸してくれ！」",
      "soulLine": "「OVERCHARGE！ 終わったらすっからかんだぞ。最後の一滴まで使い切れ！」"
    },
    {
      "dreamerLine": "「今しかない。みんなの分もまとめて、この一撃に賭ける！」",
      "soulLine": "「了解、限界を超えるぞ！ 反動は二人で受け止めような。」"
    },
    {
      "dreamerLine": "「お前の力、信じてる。ここで全部使い切ろう！」",
      "soulLine": "「電力200！ 短い時間だけど、俺たちなら全部使いこなせる！」"
    }
  ],
  "release": [
    {
      "dreamerLine": "「一人分じゃ足りないなら、もっと大きな器を空想すればいい。」",
      "soulLine": "「INFINITE POWER！ ケーブルを展開するぞ。今なら三人まとめて繋げる！」"
    },
    {
      "dreamerLine": "「アンペア、俺たちの電力で仲間の道を開こう。」",
      "soulLine": "「任せろ相棒！ 電力を届けることも、立派な戦いだからな！」"
    },
    {
      "dreamerLine": "「この電力、俺一人で独占するなんてもったいないよな。」",
      "soulLine": "「よし、三人分の回線を開くぞ。空想ならもっと遠くまで届けられる！」"
    }
  ],
  "ko": [
    {
      "dreamerLine": "「電撃命中！ よし、次の接続先を探そう。」",
      "soulLine": "「いい放電だったな！ ただし満足して電力確認を忘れるなよ。」"
    },
    {
      "dreamerLine": "「やったぞ、アンペア！ 俺たちの改造は間違ってなかった。」",
      "soulLine": "「実戦テスト成功だ！ 次はもっと効率よく電気を流そうぜ。」"
    },
    {
      "dreamerLine": "「勝ったけど、さっきの配線はもう少し工夫できたな。」",
      "soulLine": "「その調子！ 次の実験でもっと効率を上げようぜ。」"
    }
  ],
  "defeated": [
    {
      "dreamerLine": "「くそっ、使い切るタイミングを間違えたか……。」",
      "soulLine": "「電池切れは終わりじゃない。もう一回充電すれば、また走れるって！」"
    },
    {
      "dreamerLine": "「仲間に電力を分けたかっただけなんだけどな。」",
      "soulLine": "「その気持ちは間違ってないさ。次は自分の分も残しておこう。」"
    },
    {
      "dreamerLine": "「あと少し電力があれば、勝てたかな……。」",
      "soulLine": "「残量より大事なのは使うタイミング。次はそこを変えてみよう！」"
    }
  ],
  "respawn": [
    {
      "dreamerLine": "「回路チェック、接続よし。今度は無駄に電力を使わないぞ。」",
      "soulLine": "「再起動完了！ さっきの失敗も、次の改造のためのデータだ！」"
    },
    {
      "dreamerLine": "「アンペア、まだ一緒に走れるか？」",
      "soulLine": "「もちろん！ 俺たちの回路はまだ切れてないぞ、相棒！」"
    },
    {
      "dreamerLine": "「よし、また50から始めるぞ。」",
      "soulLine": "「半分もあるんだぞ！ 俺たちなら満充電まで持っていける！」"
    }
  ]
},
  },
  bug: {
    id:'bug', name:'BUG', jpName:'バグ', codename:'DREAMER-32', role:'異常判定・壁抜け・複製',
    summary:'壊れたゲームカセットに宿るエラーと共に、空想の不具合を意図的に利用する少年。', personality:'好奇心旺盛で、常識外の攻略を楽しむ。エラーは冷静なツッコミ役。', affinityNote:'バグ研究が好きだった魂エラーと、壊れたカセットの異常を楽しむ少年の名コンビ。REIの正常なゲーム、UNKNOWNの制御不能な異常とは対照的。',
    color:'#a855f7',colorHex:0xa855f7,accentHex:0xa3e635,weapons:['glitchcart'],
    passive:{name:'不具合 — BUG SYSTEM',shortTag:'バグゲージ',desc:'通常命中+5、チャージ+12、KO+20。25以上で残像、50以上で判定拡張、75以上で複製強化。'},
    normalDesc:'GLITCH SHOT：14m、12ダメージ。ゲージ25以上で遅延残像4ダメージ。',chargeDesc:'HITBOX ERROR：16m、28ダメージ、最大判定2.5倍。',releaseDesc:'GLITCH WORLD：最大150、毎秒5回復、壁抜け10m、最大7発複製、ダッシュ再入力で3秒以内に位置復帰。',
    appearance:{coatColor:0x171321,accentColor:0xa855f7,secondaryColor:0xa3e635,hairColor:0x20192b,scaleX:1,scaleY:0.97,scaleZ:1,outfitStyle:'bug_hoodie'},
    banter:{
  "lobby": [
    {
      "dreamerLine": "「このカセット、起動するたびに違う画面が出るんだ。面白いだろ？」",
      "soulLine": "「正常動作を期待したのか？ ここは不具合が正常だ。」"
    },
    {
      "dreamerLine": "「壁の向こうに敵がいるなら、遠回りする必要ないよな。」",
      "soulLine": "「通過先が安全ならな。マップの外に落ちるのは仕様外だぞ。」"
    },
    {
      "dreamerLine": "「REIに見せたら絶対バグだって言われるな。」",
      "soulLine": "「それ、仕様だから。ちゃんと攻撃予告もつけてある。」"
    }
  ],
  "start": [
    {
      "dreamerLine": "「まずは普通に撃って、バグゲージを集めよう。」",
      "soulLine": "「了解。異常を蓄積中……まだカセットを抜くなよ。」"
    },
    {
      "dreamerLine": "「このステージ、どこに抜け道があるかな？」",
      "soulLine": "「壁厚を確認しろ。どこでも抜けられるわけじゃない。」"
    }
  ],
  "skill": [
    {
      "dreamerLine": "「座標の衝突チェックを、ここだけ飛ばしてみる！」",
      "soulLine": "「CLIPPING。出口は確認済みだ。戻れない場所には行かせないぞ。」"
    },
    {
      "dreamerLine": "「この弾、コピーしたらもっと面白くならない？」",
      "soulLine": "「DUPLICATION！ コピーのコピーは禁止。無限増殖は本物の不具合だからな。」"
    }
  ],
  "ult": [
    {
      "dreamerLine": "「正常な空想は一旦停止。ここからは壊れたルールで遊ぼう！」",
      "soulLine": "「FATAL ERROR。攻撃予告を出すぞ。仕様だから避けられる。」"
    },
    {
      "dreamerLine": "「集めた異常データを全部使う。カセット、耐えてくれよ。」",
      "soulLine": "「異常領域を生成。ゲーム本体は正常です。安心して戦え。」"
    }
  ],
  "release": [
    {
      "dreamerLine": "「エラー、今ならもっと自由に座標をいじれるんじゃない？」",
      "soulLine": "「GLITCH WORLD起動。戻る場所は一つだけ、体力は巻き戻さないぞ。」"
    },
    {
      "dreamerLine": "「俺たちの空想、壊れてるんじゃなくて違うだけなんだ。」",
      "soulLine": "「そうだな。修正不要、これが俺たちの仕様だ。」"
    }
  ],
  "ko": [
    {
      "dreamerLine": "「やった！ 今の当たり判定、ちょっと広かったかな？」",
      "soulLine": "「予告通りだ。仕様に勝利判定を追加しておこう。」"
    },
    {
      "dreamerLine": "「攻略成功！ 次は別のルートで試すぞ。」",
      "soulLine": "「ログ保存完了。再現性はばっちりだな。」"
    }
  ],
  "defeated": [
    {
      "dreamerLine": "「あれっ、今のは抜けられると思ったんだけど……。」",
      "soulLine": "「想定外の操作です。次はゲージと出口を確認しよう。」"
    },
    {
      "dreamerLine": "「さすがに負けまでなかったことにはできないか。」",
      "soulLine": "「できたら本物のバグだろ。コンティニューしてやり直せ。」"
    }
  ],
  "respawn": [
    {
      "dreamerLine": "「カセット再起動！ さっきの負けは覚えてるぞ。」",
      "soulLine": "「記録は正常。リベンジの準備完了だ。」"
    },
    {
      "dreamerLine": "「エラー、まだ俺と遊んでくれる？」",
      "soulLine": "「もちろん。俺を修正しない限り、ずっと相棒だ。」"
    }
  ]
},
  },
patch:{"id":"patch","name":"PATCH","jpName":"パッチ","codename":"DREAMER-33","role":"分析・状態異常解除・支援","summary":"不具合を見つけるのが好きな少女。デバッグと一緒に空想の異常を修正する。","personality":"冷静で几帳面。失敗を責めず、原因を探す。","affinityNote":"ソフトの修正が好きだった人物のクローン魂。記憶はないが検証への情熱が残る。BUGとは議論する仲。","color":"#38bdf8","colorHex":3718648,"accentHex":10741301,"weapons":["usbdrive"],"passive":{"name":"エラー検出","shortTag":"エラー検出","desc":"12m以内の敵の特殊効果・スキルを検出して修正ポイント+8（対象ごと3秒）。通常命中+3。最大100。"},"normalDesc":"データブロック：射程14m、11ダメージ。","chargeDesc":"修正データ弾：射程16m、25ダメージ。","releaseDesc":"DEBUGGER：検出範囲18m、修正ポイント毎秒4回復。敵の能力発動位置を表示。","appearance":{"coatColor":2112336,"accentColor":3718648,"secondaryColor":10741301,"hairColor":2640219,"scaleX":1,"scaleY":1,"scaleZ":1,"outfitStyle":"patch_coat"},"banter":{"lobby":[{"dreamerLine":"「BUGの言う仕様って、仕様書に書いてないよね？」","soulLine":"「まず再現手順から確認しよう。決めつけるのは禁物だ。」"},{"dreamerLine":"「デバッグ、エラーを見つけたよ。」","soulLine":"「修正ポイントを記録。何が起こったか、順番に追うぞ。」"},{"dreamerLine":"「あれ、まだ直ってない？」","soulLine":"「失敗のログも大切だ。次の修正に生かそう。」"}],"start":[{"dreamerLine":"「BUGの言う仕様って、仕様書に書いてないよね？」","soulLine":"「まず再現手順から確認しよう。決めつけるのは禁物だ。」"},{"dreamerLine":"「デバッグ、エラーを見つけたよ。」","soulLine":"「修正ポイントを記録。何が起こったか、順番に追うぞ。」"}],"skill":[{"dreamerLine":"「この修正で味方が動けるようになるかな。」","soulLine":"「HOTFIX。問題だけ直して、個性はそのままにしよう。」"},{"dreamerLine":"「攻撃の出力が高すぎるね。」","soulLine":"「PATCH NOTEを適用。効果は一時的だ、相手にも対抗手段は残す。」"},{"dreamerLine":"「デバッグ、エラーを見つけたよ。」","soulLine":"「修正ポイントを記録。何が起こったか、順番に追うぞ。」"}],"ult":[{"dreamerLine":"「全部まとめて直すよ！」","soulLine":"「SYSTEM RESTORE。守りを固めて、もう一度立て直そう。」"}],"release":[{"dreamerLine":"「見えないところも調べてみよう。」","soulLine":"「DEBUGGER起動。観測できる異常から一つずつ調べる。」"}],"ko":[{"dreamerLine":"「直った！ これで大丈夫？」","soulLine":"「テスト成功。次の試合でも再現しないか確認しよう。」"}],"defeated":[{"dreamerLine":"「あれ、まだ直ってない？」","soulLine":"「失敗のログも大切だ。次の修正に生かそう。」"}],"respawn":[{"dreamerLine":"「また最初からだね。」","soulLine":"「記録は残っている。二人で続きをやろう。」"}]}},
broom:{"id":"broom","name":"BROOM","jpName":"ブルーム","codename":"DREAMER-34","role":"近接・掃除・地面効果対策","summary":"掃除が好きな少年。ダストと一緒に戦場をきれいにし、集めたゴミを攻撃に使う。","personality":"世話好きで少し口うるさい。散らかった場所を見ると放っておけない。","affinityNote":"掃除が得意だった人物のクローン魂。記憶はないが片付けが好き。SLIMEたちが散らかした戦場を掃除する。","color":"#eab308","colorHex":15381256,"accentHex":3462041,"weapons":["broomstick"],"passive":{"name":"お掃除","shortTag":"お掃除","desc":"敵の地面攻撃痕を掃除するとゴミ+15、ほうき命中+7。最大100。"},"normalDesc":"ほうきの扇形攻撃：4.2m、基礎13ダメージ。足元の攻撃痕も掃除。","chargeDesc":"ゴミ弾：ゴミ最大25消費、射程13m、12〜28ダメージ。","releaseDesc":"PERFECT CLEANING：掃除範囲拡大、掃除ごと空想力+6。ゴミ最大100。","appearance":{"coatColor":3496270,"accentColor":15381256,"secondaryColor":3462041,"hairColor":7031087,"scaleX":1,"scaleY":1,"scaleZ":1,"outfitStyle":"broom_apron"},"banter":{"lobby":[{"dreamerLine":"「ダスト、今日も掃除日和だね。」","soulLine":"「戦場がきれいになるまでは帰れないぞ！」"},{"dreamerLine":"「メルトがまた床をべたべたに……。」","soulLine":"「遊ぶのはいいが後片付けも教えてやらんとな。」"},{"dreamerLine":"「うう、まだ掃除が終わってない……。」","soulLine":"「休憩も掃除のうちだ。次は無理するなよ。」"}],"start":[{"dreamerLine":"「ダスト、今日も掃除日和だね。」","soulLine":"「戦場がきれいになるまでは帰れないぞ！」"},{"dreamerLine":"「メルトがまた床をべたべたに……。」","soulLine":"「遊ぶのはいいが後片付けも教えてやらんとな。」"}],"skill":[{"dreamerLine":"「このほうき、ただの掃除道具じゃないよ！」","soulLine":"「CLEAN UP！ 邪魔な薬品をまとめて片付けるぞ。」"},{"dreamerLine":"「ほうきで飛んでみよう！」","soulLine":"「BROOM RIDE！ 壁にはぶつかるなよ！」"},{"dreamerLine":"「メルトがまた床をべたべたに……。」","soulLine":"「遊ぶのはいいが後片付けも教えてやらんとな。」"}],"ult":[{"dreamerLine":"「集めたゴミ、全部使っちゃう？」","soulLine":"「DUST TORNADO！ 散らかすんじゃなくて、片付けるんだぞ！」"}],"release":[{"dreamerLine":"「ここからは本気の大掃除！」","soulLine":"「PERFECT CLEANING。ゴミも空想の力に変えてしまおう。」"}],"ko":[{"dreamerLine":"「きれいになったね！」","soulLine":"「よし、隅っこまで確認だ。」"}],"defeated":[{"dreamerLine":"「うう、まだ掃除が終わってない……。」","soulLine":"「休憩も掃除のうちだ。次は無理するなよ。」"}],"respawn":[{"dreamerLine":"「ほうき、準備できた？」","soulLine":"「もちろんだ。もう一度きれいにしよう！」"}]}},
aster:{"id":"aster","name":"STAR DREAMER","jpName":"スタードリーマー","codename":"DREAMER-36","role":"星弾・連続雷撃・中距離制圧","summary":"星座早見盤を持つ少年。コスモと、星弾・雷撃・星の剣を操る。","personality":"夢見がちで好奇心旺盛。失敗してもあきらめない。","affinityNote":"星空が好きな少年と、消えた星の光を観測する魂。二人は新しい星座を探している。","color":"#b8a8ff","colorHex":12101887,"accentHex":16764774,"weapons":["starchart"],"passive":{"name":"WISH","shortTag":"願い","desc":"敵への有効打で願い+6（最大100）。E短押し時に願い15消費で雷の範囲拡大。願いなしでも使用可能。"},"normalDesc":"小さな星弾。基礎11ダメージ、射程14m。","chargeDesc":"弧を描く大型星弾。基礎24ダメージ、射程16m。","releaseDesc":"WISH BEYOND THE SKY：星の球の滞空時間+0.3秒・雷の半径+0.25m。星弾速度+10%。","appearance":{"coatColor":2434630,"accentColor":16764774,"secondaryColor":8092093,"hairColor":4273744,"scaleX":0.94,"scaleY":0.97,"scaleZ":0.94,"outfitStyle":"aster_coat"},"banter":{"lobby":[{"dreamerLine":"「星って、もう消えているのに見えることがあるんだよね。」","soulLine":"「そうだ。遠い光は旅をしている。今の君の願いも、いつか誰かに届くかもしれない。」"},{"dreamerLine":"「僕にも星座を作れるかな？」","soulLine":"「星座は線を結ぶ人が作るものだ。君なら、まだ名前のない空を描ける。」"},{"dreamerLine":"「勝たないと、願いは届かないのかな。」","soulLine":"「勝敗と願いは別だよ。自分の力を信じることから始めよう。」"}],"start":[{"dreamerLine":"「コスモ、今日も星をつなごう！」","soulLine":"「一つずつ確かめよう。急いで描いた星座は、すぐに崩れるぞ。」"}],"skill":[{"dreamerLine":"「コスモ、あの星を二つ……いや、八つに分けるよ！」","soulLine":"「STAR SHOT。真横への光を読んで、逃げ道をふさぐんだ。」"},{"dreamerLine":"「雷を三つ、順番に落とすよ！」","soulLine":"「SHOCK BREAKER。光の間隔を保って。相手にも逃げ道はある。」"}],"ult":[{"dreamerLine":"「この空を、僕たちの星座でいっぱいにしよう！」","soulLine":"「ENDLESS SKY。光の道を三つ描こう。空にはまだ余白がある。」"}],"release":[{"dreamerLine":"「星の光が、僕の手からあふれてる！」","soulLine":"「WISH BEYOND THE SKY。光を使いこなそう、焦らずに。」"}],"ko":[{"dreamerLine":"「届いた！ でも、これで終わりじゃないよね。」","soulLine":"「次の星を探そう。勝つことだけが君の未来じゃない。」"}],"defeated":[{"dreamerLine":"「せっかく結んだ星が、消えちゃった……。」","soulLine":"「線が消えても、描き方は覚えている。次はもっと上手くできるさ。」"}],"respawn":[{"dreamerLine":"「もう一度、最初の星から。」","soulLine":"「そうだ。空は何度でも描き直せる。」"}]}},
collector:{"id":"collector","name":"COLLECTOR","jpName":"コレクター","codename":"DREAMER-35","role":"収集・変則遠距離・防御","summary":"ペットボトルのキャップを集める少年。世界のコインを収集するクローン魂「コイン」と、それぞれのコレクションを交換しながら戦う。","personality":"好奇心旺盛。小さな違いにも気付く。相手の持ち物を勝手には取らない。","affinityNote":"色違いのキャップを並べる少年と、国ごとのコインを分類する魂。何でも交換する仲良しの収集家。","color":"#fbbf24","colorHex":16498468,"accentHex":3003583,"weapons":["capcase"],"passive":{"name":"CAP COLLECTION","shortTag":"キャップ収集","desc":"通常・チャージ弾を敵に当てるとキャップ1個を獲得（1.2秒に1回）。上限6個。解放中は上限8個。"},"normalDesc":"ボトルキャップを1枚投げる（基礎12ダメージ、射程14m）。色は取得数に連動。","chargeDesc":"キャップ最大2個を消費し、重ねたキャップを発射。22＋消費1個につき3ダメージ。","releaseDesc":"GRAND COLLECTION：収集上限8個、獲得間隔0.9秒。コイン弾の射程+2m。","appearance":{"coatColor":3165009,"accentColor":16498468,"secondaryColor":3003583,"hairColor":6043940,"scaleX":0.92,"scaleY":0.93,"scaleZ":0.92,"outfitStyle":"collector_jacket"},"banter":{"lobby":[{"dreamerLine":"「今日は青いキャップを探してるんだ。」","soulLine":"「こっちは外国の古いコインだ。見つかったら教えてくれ。」"},{"dreamerLine":"「同じ色でもメーカーによって形が違うんだよ！」","soulLine":"「なるほど。コインの縁にも違いがある。よく似てるな。」"},{"dreamerLine":"「僕のキャップと君のコイン、どっちが多いかな？」","soulLine":"「数より思い出だ。まあ、整理はしておけよ。」"}],"start":[{"dreamerLine":"「取ったキャップ、なくさないようにね！」","soulLine":"「コインケースの準備は万端だ。交換は正々堂々とな。」"}],"skill":[{"dreamerLine":"「このコイン、どこの国の？」","soulLine":"「順番に使おう。跳ねる、貫く、足を止める。」"},{"dreamerLine":"「ここでケースを置いて守るよ！」","soulLine":"「中身は無事だな。あとは自分を守るんだ。」"}],"release":[{"dreamerLine":"「僕たちのコレクション、全部見せよう！」","soulLine":"「GRAND COLLECTION。小さなものでも力になる。」"}],"ult":[{"dreamerLine":"「世界中のまるい宝物、全員集合！」","soulLine":"「WORLD COLLECTION。ひとりに何枚も当てる必要はないぞ。」"}],"ko":[{"dreamerLine":"「勝った！ でも相手の物は取らないよ。」","soulLine":"「いいぞ。コレクションは自分の力で増やそう。」"}],"defeated":[{"dreamerLine":"「あっ、ケース落とした……。」","soulLine":"「また集めればいい。最初の一枚を忘れるな。」"}],"respawn":[{"dreamerLine":"「キャップを並べ直したよ！」","soulLine":"「では、新しい冒険を始めよう。」"}]}},
};

// Explicitly authored alternate-world profiles. The original engine IDs keep
// their tested weapons and mechanics; selectable cast has new identities.
for(const p of SOULVERSE_PROFILES){
 const c=CHARACTERS[p.templateId];
 c.name=p.name;c.jpName=p.jpName;c.codename=p.timeline;c.summary=p.story;
 c.color='#'+p.color.toString(16).padStart(6,'0');c.colorHex=p.color;c.accentHex=p.color;
 c.appearance={...c.appearance,coatColor:p.coat,accentColor:p.color};
 c.banter={...c.banter,lobby:[{dreamerLine:p.line,soulLine:p.reply}],start:[{dreamerLine:p.line,soulLine:p.reply}]};
}
export function getCharacterPrimaryWeapon(charId: CharacterId): WeaponId {
  return CHARACTERS[charId].weapons[0];
}
