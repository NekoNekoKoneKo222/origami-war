import type { CharacterId } from '../types';
export type ResonanceTrigger='enemy'|'ally'|'counter';
type Pair={a:CharacterId;b:CharacterId;title:string;color:string;enemy:[string,string];ally:[string,string];counter?:[string,string]};
export const SOUL_RESONANCE:Pair[]=[
 {a:'aster',b:'lightbearer',title:'夜空の道標',color:'#b8a8ff',enemy:['その光、遠くの星にも届くのかな？','近くの誰かに届けば、まずはそれで十分だ。'],ally:['星の位置が見えた！','道は照らすよ。君が星座を描くんだ。']},
 {a:'aster',b:'collector',title:'見つけた小さな宇宙',color:'#ffcf66',enemy:['丸いキャップで星座を作れそうだね！','じゃあ勝負のあとで、一緒に並べてみよう。'],ally:['何個あれば星座になるかな？','全部に意味をつけよう。名前も考えようね。']},
 {a:'bug',b:'patch',title:'仕様か、不具合か',color:'#a855f7',enemy:['それ、仕様だから！','仕様書に書いてないけど？ 今から再現する。'],ally:['エラーは俺が起こす。面白い仕様になるといいな！','なら私は壊れないようにする。ログを残してね。'],counter:['ちょっ、せっかく複製したのに！','再現できた。不具合を一件修正、完了。']},
 {a:'collector',b:'drinker',title:'捨てないで！',color:'#fbbf24',enemy:['そのキャップ、飲み終わったら僕にちょうだい！','勝ったらね。開けたばかりだからまだ返さないよ。'],ally:['君が飲むたびコレクションが増えるんだ！','じゃあ全部の色を集めようか。中身は私に任せて。']},
 {a:'collector',b:'bowler',title:'小さな円、大きな球',color:'#f97316',enemy:['丸い物なら僕のキャップも負けないよ！','じゃあ、どっちが真っすぐ飛ぶか試してみよう。'],ally:['このコイン、ピンの隣に置いたらきれいかな？','俺がピンを倒すから、コインはケースにしまってくれ！']},
 {a:'collector',b:'ren',title:'世界からの便り',color:'#eab308',enemy:['外国のコイン、見たことある？','メールなら世界中へ送れるよ。勝ったら教えるね。'],ally:['知らない国のコインを見つけた！','その国にも友達を作ろう。写真を送ってみるね。']},
 {a:'rei',b:'volt',title:'バッテリー連携',color:'#facc15',enemy:['充電中だからちょっと待って！','待つ理由がないな。でも次は満充電で来い。'],ally:['ピコ、残量がやばい！','ゲームを続けろ。電力は俺が届ける。']},
 {a:'slime',b:'broom',title:'片付け戦争',color:'#34d399',enemy:['このプールに入ると楽しいよ！','誰がこんなに散らかしたんだ！ 今すぐ掃除する！'],ally:['敵の足止めは僕に任せて！','いいぞ。終わったら一緒に掃除するぞ。'],counter:['あっ、せっかくの粘液が！','床は元通り。もう一度散らかすなら対決だ。']},
 {a:'chalk',b:'iroha',title:'絵の世界',color:'#f472b6',enemy:['白い線の中に入ったらそこは僕の世界だ。','じゃあ、その線の中いっぱいに色を塗ろう！'],ally:['輪郭は僕が描く。','色は任せて。二人で一枚の絵にしよう。']},
 {a:'chalk',b:'broom',title:'黒板掃除',color:'#d1fae5',enemy:['まだ描いてる途中だよ！','掃除の時間だ。続きは勝負が終わってからな。'],ally:['床まで描いてしまった……。','裏側は掃除しておく。前に集中しろ！']},
 {a:'programmer',b:'bug',title:'ソースコードの反逆',color:'#a3e635',enemy:['この処理、どうしてそうなるんだ？','動けばいいじゃん！ その方が面白いし。'],ally:['変数を一つずつ確認する。','俺の発想はコードにできる？ できたら一緒に試そう！']},
 {a:'programmer',b:'patch',title:'レビュー開始',color:'#38bdf8',enemy:['私のコードは動いている。','動くことと正しいことは別。テストを始めるよ。'],ally:['新機能を実装した。','レビューは私に任せて。ちゃんと動くものを出そう。']},
 {a:'chronos',b:'animation',title:'時間とコマ',color:'#fbbf24',enemy:['時を止めれば、そのコマも止まる。','一コマでも残っていたら、そこから動かすよ！'],ally:['時間の隙間を作ろう。','その隙間に次のコマを描いておくね。']},
 {a:'musician',b:'animation',title:'オープニング',color:'#c084fc',enemy:['このビートに追いつける？','コマ数を上げればいい。映像で追い越す！'],ally:['君の映像に曲をつけたい。','最高のオープニングにしよう！']},
 {a:'aquarium',b:'chemist',title:'水質実験',color:'#22d3ee',enemy:['その薬品、水槽に入れないで！','安心して。魚のいない場所で実験するから。'],ally:['水流の向きを変えるね。','その流れを使って試薬を運ぼう。安全にね。']},
 {a:'signal',b:'rail',title:'進行許可',color:'#fb7185',enemy:['赤信号だ、停止！','緊急停車！ でも次の発車は譲らないよ。'],ally:['進路確認。青信号！','発車します！ 道を開けてくれてありがとう。']},
 {a:'lightbearer',b:'volt',title:'光と電力',color:'#fde047',enemy:['光は照らすためのものだ。','俺の電気だって、壊すためだけじゃないさ。'],ally:['もう少しだけ照らしていたい。','電力を届ける。明かりを絶やすなよ。']},
 {a:'mirror',b:'click',title:'コピーと鏡像',color:'#67e8f9',enemy:['鏡に映った自分は、本物と違う。','でもコピーできたら同じデータでしょ？'],ally:['鏡像が敵を引きつける。','その隙に必要な攻撃をコピーするね。']},
 {a:'mousetrap',b:'switch',title:'仕掛けの連鎖',color:'#f59e0b',enemy:['踏んだら大変だよ！','どの回路につながっているか、先に読ませてもらう。'],ally:['こっちに罠を仕掛けた！','センサーを接続。作戦開始！']},
 {a:'construction',b:'crusher',title:'建設と解体',color:'#fb923c',enemy:['せっかく作ったのに！','壊れた場所が弱点だ。次はもっと丈夫に作れ。'],ally:['前を塞ぐ壁を作る！','敵の壁は俺が壊す。守りと攻めを分けよう。']}
];
export function findSoulResonance(a:CharacterId,b:CharacterId):Pair|undefined{return SOUL_RESONANCE.find(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a));}
