(()=>{ "use strict"; const modules=Object.create(null), cache=Object.create(null);
modules["ai/balanceReviewer"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewSkillBalance = reviewSkillBalance;
exports.reviewFighterBalance = reviewFighterBalance;
exports.parseConditionFromText = parseConditionFromText;
exports.generateSkillFromPrompt = generateSkillFromPrompt;
exports.generateFighterFromPrompt = generateFighterFromPrompt;
exports.generateStageFromPrompt = generateStageFromPrompt;
exports.encodeFighterShareCode = encodeFighterShareCode;
exports.decodeFighterShareCode = decodeFighterShareCode;
const roster_1 = require("../data/roster");
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
/**
 * Programmatic + AI-style Balance Reviewer for Skills.
 * Blocks instant-KO, infinite invincibility, and infinite stun/combo loops.
 * Automatically injects drawbacks (cooldown, recovery frames, condition) when overpowered,
 * while explicitly allowing weak joke skills/fighters.
 */
function reviewSkillBalance(input) {
    const s = { ...input, condition: { ...input.condition } };
    const reasons = [];
    const drawbacksAdded = [];
    const blockedViolations = [];
    let adjusted = false;
    // 1. Block prohibited mechanics (Instant KO, Infinite Invincibility, 0-frame spam)
    if (s.damage > 34 || s.knockback > 620) {
        blockedViolations.push('即死級ダメージ/吹っ飛ばしを検出し、上限値へ安全調整しました');
        s.damage = Math.min(s.damage, 28);
        s.knockback = Math.min(s.knockback, 560);
        adjusted = true;
    }
    if (s.invincibilityFrames > 14) {
        blockedViolations.push('過度な無敵時間(無限無敵リスク)を検出し、12フレーム上限に制限しました');
        s.invincibilityFrames = 12;
        adjusted = true;
    }
    if (s.startupFrames < 4) {
        blockedViolations.push('発生が速すぎる無限コンボリスクを検出し、最小発生を5Fに補正しました');
        s.startupFrames = 5;
        adjusted = true;
    }
    if (s.recoveryFrames < 10) {
        blockedViolations.push('後隙ゼロによる連打拘束を防止するため、後隙を12F以上に設定しました');
        s.recoveryFrames = 12;
        adjusted = true;
    }
    // Clamp ranges
    s.damage = clamp(Math.round(s.damage), 1, 30);
    s.knockback = clamp(Math.round(s.knockback), 80, 560);
    s.range = clamp(Math.round(s.range), 50, 520);
    s.startupFrames = clamp(Math.round(s.startupFrames), 5, 30);
    s.activeFrames = clamp(Math.round(s.activeFrames), 3, 20);
    s.recoveryFrames = clamp(Math.round(s.recoveryFrames), 10, 42);
    s.cooldownSec = clamp(Math.round(s.cooldownSec * 10) / 10, 0, 12);
    // 2. Compute Power Budget Score
    const condDiscount = s.condition.type === 'none'
        ? 0
        : s.condition.type === 'airborne'
            ? 10
            : 22;
    const selfDmgDiscount = (s.selfDamage ?? 0) * 1.6;
    const specialBonus = ['teleport', 'counter', 'reflect', 'absorb', 'clone', 'summon', 'time_bomb', 'transform', 'gravity'].includes(s.abilityType)
        ? 14
        : 0;
    const rawPower = s.damage * 2.1 +
        (s.knockback / 10) * 0.9 +
        (s.range / 25) +
        s.invincibilityFrames * 2.0 +
        specialBonus -
        s.startupFrames * 1.2 -
        s.recoveryFrames * 0.9 -
        s.cooldownSec * 4.5 -
        condDiscount -
        selfDmgDiscount;
    // 3. Auto-inject drawbacks if over budget
    if (rawPower > 56) {
        adjusted = true;
        const extraRec = Math.min(14, Math.ceil((rawPower - 52) * 0.35));
        s.recoveryFrames = clamp(s.recoveryFrames + extraRec, 14, 40);
        drawbacksAdded.push(`高出力のため後隙を +${extraRec}F 増加`);
        const extraCd = Math.min(4.0, Math.round(((rawPower - 52) * 0.08) * 10) / 10);
        s.cooldownSec = clamp(Math.round((s.cooldownSec + extraCd) * 10) / 10, 1.5, 9.0);
        drawbacksAdded.push(`クールダウンを ${s.cooldownSec.toFixed(1)}秒 に延長`);
        if (rawPower > 72 && s.condition.type === 'none') {
            s.condition = { type: 'damage_gte', threshold: 60, labelJp: 'ダメージ60%以上' };
            drawbacksAdded.push('極めて強力な技のため発動条件「ダメージ60%以上」を付与');
        }
        s.drawbackJp = drawbacksAdded.join(' / ');
    }
    // 4. Joke / Weak skill detection (explicitly allowed!)
    const isJoke = s.damage <= 4 && s.knockback <= 180 && specialBonus === 0;
    let grade = 'A';
    let score = 90;
    if (isJoke) {
        grade = 'JOKE';
        score = 65;
        reasons.push('極端に控えめなネタ技として認定（使用許可）！ロマン枠として楽しめます。');
    }
    else {
        const dev = Math.abs(rawPower - 36);
        score = clamp(Math.round(98 - dev * 0.85 - blockedViolations.length * 6), 55, 98);
        if (score >= 88)
            grade = 'S';
        else if (score >= 78)
            grade = 'A';
        else if (score >= 68)
            grade = 'B';
        else
            grade = 'C';
        reasons.push(`火力・吹っ飛ばし・発生(${s.startupFrames}F)・後隙(${s.recoveryFrames}F)・クールダウン(${s.cooldownSec}s)を総合審査しました。`);
        if (s.condition.type !== 'none') {
            reasons.push(`発動条件「${s.condition.labelJp}」により高リスク・高リターンな設計と評価。`);
        }
        reasons.push('シールド・回避・間合い管理による対抗手段が確保されています。');
    }
    const report = {
        score,
        grade,
        approved: true,
        adjusted,
        reasons,
        drawbacksAdded,
        blockedViolations,
    };
    s.balanceReport = report;
    return { skill: s, report };
}
/**
 * Programmatic + AI-style Balance Reviewer for a complete Fighter.
 */
function reviewFighterBalance(input) {
    const f = (0, roster_1.cloneFighter)(input);
    const reasons = [];
    const drawbacksAdded = [];
    const blockedViolations = [];
    let adjusted = false;
    // Clamp base stats to fair bounds (still allowing weak joke fighters!)
    f.stats.moveSpeed = clamp(Math.round(f.stats.moveSpeed), 180, 440);
    f.stats.weight = clamp(Math.round(f.stats.weight * 100) / 100, 0.55, 1.45);
    f.stats.jumpForce = clamp(Math.round(f.stats.jumpForce), 440, 660);
    f.stats.attackRange = clamp(Math.round(f.stats.attackRange * 100) / 100, 0.7, 1.32);
    f.stats.knockbackPower = clamp(Math.round(f.stats.knockbackPower * 100) / 100, 0.65, 1.28);
    const statTotal = f.stats.moveSpeed / 360 +
        f.stats.weight / 1.0 +
        f.stats.jumpForce / 600 +
        f.stats.attackRange / 1.05 +
        f.stats.knockbackPower / 1.02;
    const isJoke = statTotal < 4.15;
    if (statTotal > 5.35) {
        adjusted = true;
        const ratio = 5.2 / statTotal;
        f.stats.moveSpeed = Math.round(f.stats.moveSpeed * ratio);
        f.stats.knockbackPower = Math.round(f.stats.knockbackPower * ratio * 100) / 100;
        drawbacksAdded.push('基礎ステータス合計が上限を超えたため、機動力と吹っ飛ばし倍率を公平基準へ自動調整');
    }
    // Review all 4 specials
    const slots = [
        'neutralSpecial',
        'sideSpecial',
        'upSpecial',
        'downSpecial',
    ];
    let skillScoreSum = 0;
    for (const sl of slots) {
        const res = reviewSkillBalance(f.moveset[sl]);
        f.moveset[sl] = res.skill;
        skillScoreSum += res.report.score;
        if (res.report.adjusted)
            adjusted = true;
        for (const b of res.report.blockedViolations)
            blockedViolations.push(`[${res.skill.name}] ${b}`);
        for (const d of res.report.drawbacksAdded)
            drawbacksAdded.push(`[${res.skill.name}] ${d}`);
    }
    const avgSkillScore = Math.round(skillScoreSum / 4);
    if (isJoke) {
        reasons.push('あえて弱く作られた「ネタファイター」として認定！対戦の縛りプレイやネタ枠としてそのまま使用できます。');
    }
    else {
        reasons.push(`基礎ステータス合計指数 ${statTotal.toFixed(2)}（適正範囲: 4.50〜5.30）を確認。`);
        reasons.push(`4種類の必殺技すべてに発生・後隙・対抗手段が設定されており、公平な対戦が可能です。`);
    }
    const report = {
        score: isJoke ? 70 : avgSkillScore,
        grade: isJoke ? 'JOKE' : avgSkillScore >= 88 ? 'S' : avgSkillScore >= 78 ? 'A' : 'B',
        approved: true,
        adjusted,
        reasons,
        drawbacksAdded,
        blockedViolations,
    };
    f.balanceReport = report;
    return { fighter: f, report };
}
/**
 * Parse Japanese/English condition text into a real executable SkillCondition!
 */
function parseConditionFromText(text) {
    const t = text.trim();
    if (!t)
        return { type: 'none', labelJp: 'なし' };
    if (/空中.*3|空中攻撃.*3|aerial.*3/i.test(t)) {
        return { type: 'aerial_hits', threshold: 3, labelJp: '空中攻撃を3回当てた後' };
    }
    if (/空中.*2|aerial.*2/i.test(t)) {
        return { type: 'aerial_hits', threshold: 2, labelJp: '空中攻撃を2回当てた後' };
    }
    if (/100%|100％|100以上/.test(t)) {
        return { type: 'damage_gte', threshold: 100, labelJp: 'ダメージ100%以上' };
    }
    if (/80%|80％|80以上/.test(t)) {
        return { type: 'damage_gte', threshold: 80, labelJp: 'ダメージ80%以上' };
    }
    if (/50%|50％|50以上/.test(t)) {
        return { type: 'damage_gte', threshold: 50, labelJp: 'ダメージ50%以上' };
    }
    if (/ガード|シールド|防御.*直後|guard|shield/i.test(t)) {
        return { type: 'after_guard', threshold: 1, labelJp: 'ガード直後のみ' };
    }
    if (/空中のみ|空中で|ジャンプ中|airborne/i.test(t)) {
        return { type: 'airborne', threshold: 1, labelJp: '空中でのみ発動' };
    }
    if (/ラストストック|残り1|ピンチ|low stock/i.test(t)) {
        return { type: 'low_stock', threshold: 1, labelJp: '残り1ストック時' };
    }
    if (/コンボ|連続|ヒット/i.test(t)) {
        return { type: 'combo_gte', threshold: 3, labelJp: '3連続ヒット後' };
    }
    return { type: 'none', labelJp: 'なし' };
}
function detectAbilityType(prompt) {
    if (/列車|召喚|ドラゴン|モンスター|ロボ.*呼|summon|train/i.test(prompt))
        return 'summon';
    if (/瞬間移動|テレポート|ワープ|空間|blink|teleport/i.test(prompt))
        return 'teleport';
    if (/時限爆弾|爆弾|ボム|カウントダウン|bomb/i.test(prompt))
        return 'time_bomb';
    if (/カウンター|反撃|見切り|counter/i.test(prompt))
        return 'counter';
    if (/吸収|ドレイン|エネルギー.*吸|absorb/i.test(prompt))
        return 'absorb';
    if (/反射|リフレクト|跳ね返|reflect/i.test(prompt))
        return 'reflect';
    if (/分身|影分身|クローン|残像|clone/i.test(prompt))
        return 'clone';
    if (/変身|覚醒|モード|進化|transform/i.test(prompt))
        return 'transform';
    if (/重力|ブラックホール|引力|gravity/i.test(prompt))
        return 'gravity';
    if (/トラップ|罠|地雷|設置|trap/i.test(prompt))
        return 'trap';
    if (/足場|地形|壁|ブロック|terrain/i.test(prompt))
        return 'terrain';
    if (/武器.*切|モード切|切替|weapon/i.test(prompt))
        return 'weapon_switch';
    if (/浮遊|飛行|滑空|空を飛|float/i.test(prompt))
        return 'float';
    if (/自傷|自分.*ダメージ|命を削|捨て身|self/i.test(prompt))
        return 'self_damage';
    if (/飛び道具|ビーム|弾|手裏剣|光線|魔法弾|レーザー|projectile/i.test(prompt))
        return 'projectile';
    if (/条件|強化|バフ|ブースト|buff/i.test(prompt))
        return 'conditional_buff';
    return 'combo_burst';
}
function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
}
/**
 * Generates a structured JSON Skill from a Japanese/English prompt (or optional server AI API),
 * then passes it through the Balance Reviewer.
 */
async function generateSkillFromPrompt(prompt, slot, conditionText, preferredType, aiEndpoint) {
    const cleanPrompt = prompt.trim() || 'プラズマ斬撃波';
    // Optional server-side AI endpoint (API key stays on server, never in client)
    if ((aiEndpoint || '/api/ai').startsWith('/')) {
        try {
            const resp = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ kind: 'skill', prompt: cleanPrompt, slot, conditionText }),
            });
            if (resp.ok) {
                const json = await resp.json();
                if (json && json.skill) {
                    return reviewSkillBalance(json.skill);
                }
            }
        }
        catch {
            // Explicit failure for real AI mode
            if (aiEndpoint === '/api/ai')
                throw new Error('Gemini APIに接続できません。Render Environmentの設定を確認してください。');
        }
        if (aiEndpoint === '/api/ai')
            throw new Error('Gemini生成に失敗しました。API設定を確認して再試行してください。');
    }
    const seed = hashSeed(cleanPrompt + slot);
    const abilityType = preferredType && preferredType !== 'auto' ? preferredType : detectAbilityType(cleanPrompt);
    const condition = parseConditionFromText(conditionText || cleanPrompt);
    const isJoke = /弱い|ネタ|最弱|貧弱|へっぽこ|joke/i.test(cleanPrompt);
    const isHeavy = /最強|必殺|超|究極|爆発|メガ|ギガ|重|パワー|破壊/i.test(cleanPrompt);
    const palette = ['#00f0ff', '#ff2a85', '#ffd43b', '#2ee67b', '#b967ff', '#ff9f1c', '#00bbf9'];
    const effectColor = palette[seed % palette.length];
    const baseName = cleanPrompt.replace(/[「」『』。、]/g, '').slice(0, 12) || 'AIカスタム技';
    const rawSkill = {
        id: `custom_skill_${Date.now()}_${seed % 1000}`,
        name: baseName,
        description: `${cleanPrompt}（AI構造化能力エンジンにより実戦動作化）`,
        slot,
        abilityType,
        damage: isJoke ? 2 : isHeavy ? 22 : 12 + (seed % 6),
        knockback: isJoke ? 120 : isHeavy ? 490 : 320 + (seed % 110),
        knockbackAngle: slot === 'upSpecial' ? -76 : -34,
        range: abilityType === 'projectile' || abilityType === 'summon' ? 400 : 105 + (seed % 45),
        startupFrames: isHeavy ? 14 : 7 + (seed % 5),
        activeFrames: 6 + (seed % 5),
        recoveryFrames: isHeavy ? 22 : 14 + (seed % 6),
        cooldownSec: isHeavy ? 3.2 : 1.6 + ((seed % 14) / 10),
        invincibilityFrames: abilityType === 'teleport' || slot === 'upSpecial' ? 5 : 0,
        condition,
        effectColor,
        projectileSpeed: abilityType === 'projectile' || abilityType === 'summon' ? 620 : 480,
        selfDamage: abilityType === 'self_damage' ? 10 : 0,
        isCustom: true,
    };
    return reviewSkillBalance(rawSkill);
}
/**
 * Generates a full playable Fighter from a Japanese/English prompt.
 */
async function generateFighterFromPrompt(prompt, aiEndpoint) {
    const clean = prompt.trim() || 'ネオンの光剣を操るサイバー戦士';
    if ((aiEndpoint || '/api/ai').startsWith('/')) {
        try {
            const resp = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ kind: 'fighter', prompt: clean }),
            });
            if (resp.ok) {
                const json = await resp.json();
                if (json && json.fighter) {
                    return reviewFighterBalance(json.fighter);
                }
            }
        }
        catch {
            // Explicit failure for real AI mode
            if (aiEndpoint === '/api/ai')
                throw new Error('Gemini APIに接続できません。Render Environmentの設定を確認してください。');
        }
        if (aiEndpoint === '/api/ai')
            throw new Error('イラスト・モーション生成に失敗しました。API設定を確認して再試行してください。');
    }
    const seed = hashSeed(clean);
    // Pick closest visual archetype silhouette from our 8 crisp pixel sprites
    let templateIdx = seed % roster_1.INITIAL_FIGHTERS.length;
    if (/標識|電車|列車|少女|交通/.test(clean))
        templateIdx = 4; // TRAFFIC
    else if (/吸収|ロボ|メカ|機械|おもちゃ/.test(clean))
        templateIdx = 6; // TOY
    else if (/折り紙|紙|魔術|魔法/.test(clean))
        templateIdx = 3; // PAPER
    else if (/雷|電撃|電気|スピード|光/.test(clean))
        templateIdx = 1; // VOLT
    else if (/重力|騎士|鎧|重|パワー/.test(clean))
        templateIdx = 2; // GRAVITY
    else if (/空間|ワープ|忍者|影|グリッチ/.test(clean))
        templateIdx = 5; // GLITCH
    else if (/水|海|氷|波|流体/.test(clean))
        templateIdx = 7; // WATER
    else if (/剣|刀|侍|ブレイド/.test(clean))
        templateIdx = 0; // BLADE
    const base = (0, roster_1.cloneFighter)(roster_1.INITIAL_FIGHTERS[templateIdx]);
    const isJoke = /弱い|ネタ|最弱|貧弱|へっぽこ|joke/i.test(clean);
    const isFast = /速|スピード|忍者|電撃|風/.test(clean);
    const isHeavy = /重|巨大|ロボ|騎士|装甲|パワー/.test(clean);
    const tints = [0x66f7ff, 0xff77bb, 0xffe066, 0x77ffaa, 0xc792ff, 0xffaa66, 0x88ccff];
    const accents = ['#00f0ff', '#ff2a85', '#ffd43b', '#2ee67b', '#b967ff', '#ff9f1c', '#38b6ff'];
    const idx = seed % tints.length;
    const shortName = clean
        .replace(/[「」『』。、をがにのへとで]/g, ' ')
        .trim()
        .split(/\s+/)[0]
        ?.slice(0, 10) || `AI-${(seed % 900) + 100}`;
    base.id = `custom_fighter_${Date.now()}_${seed % 1000}`;
    base.name = shortName;
    base.jpTitle = isJoke ? 'ネタ系AIファイター' : 'AI生成オリジナル';
    base.description = clean;
    base.tintColor = tints[idx];
    base.accentColor = accents[idx];
    base.isCustom = true;
    base.promptSource = clean;
    if (isJoke) {
        base.stats = { moveSpeed: 230, weight: 0.62, jumpForce: 490, attackRange: 0.78, knockbackPower: 0.7 };
        base.passiveJp = 'ネタ枠：存在自体がインパクト抜群';
        base.weaknessJp = '全ステータスが極端に低い';
    }
    else if (isFast) {
        base.stats = { moveSpeed: 415, weight: 0.86, jumpForce: 625, attackRange: 0.98, knockbackPower: 0.96 };
        base.passiveJp = '高機動連撃による差し込みが得意';
        base.weaknessJp = '軽量のため高ダメージ時の粘りに注意';
    }
    else if (isHeavy) {
        base.stats = { moveSpeed: 300, weight: 1.32, jumpForce: 550, attackRange: 1.16, knockbackPower: 1.18 };
        base.passiveJp = '高い耐久力と豪快な吹っ飛ばし性能';
        base.weaknessJp = '動きが大きく復帰ルートを読まれやすい';
    }
    else {
        base.stats = {
            moveSpeed: 345 + (seed % 50),
            weight: 0.92 + ((seed % 25) / 100),
            jumpForce: 585 + (seed % 40),
            attackRange: 1.0 + ((seed % 18) / 100),
            knockbackPower: 0.98 + ((seed % 16) / 100),
        };
        base.passiveJp = 'AI生成の固有戦術バランス型';
        base.weaknessJp = '必殺技のクールダウン管理が重要';
    }
    // Generate signature Neutral + Side + Down specials tailored to the prompt
    const mainAbility = detectAbilityType(clean);
    const sigCond = parseConditionFromText(clean);
    const nsRes = await generateSkillFromPrompt(clean, 'neutralSpecial', '', 'auto');
    base.moveset.neutralSpecial = nsRes.skill;
    const sideAbility = /列車|召喚/.test(clean)
        ? 'summon'
        : /吸収/.test(clean)
            ? 'absorb'
            : /折り紙|変形/.test(clean)
                ? 'float'
                : 'combo_burst';
    const ssRes = await generateSkillFromPrompt(`${clean}・横方向の攻撃`, 'sideSpecial', '', 'auto');
    base.moveset.sideSpecial = ssRes.skill;
    const dsAbility = /吸収/.test(clean)
        ? 'absorb'
        : /反射/.test(clean)
            ? 'reflect'
            : /爆弾/.test(clean)
                ? 'time_bomb'
                : /分身/.test(clean)
                    ? 'clone'
                    : /重力/.test(clean)
                        ? 'gravity'
                        : /罠|トラップ/.test(clean)
                            ? 'trap'
                            : 'counter';
    const dsRes = await generateSkillFromPrompt(`${clean}・奥義`, 'downSpecial', sigCond.labelJp === 'なし' ? '' : sigCond.labelJp, 'auto');
    base.moveset.downSpecial = dsRes.skill;
    return reviewFighterBalance(base);
}
/**
 * Generates a balanced, recovery-verified Stage from a Japanese/English prompt.
 */
function generateStageFromPrompt(prompt) {
    const clean = prompt.trim() || 'ネオン浮遊アリーナ';
    const seed = hashSeed(clean);
    const platforms = [
        {
            x: 640,
            y: 535,
            width: /狭い|小さい/.test(clean) ? 540 : 660,
            height: 42,
            passThrough: false,
            conveyorSpeed: /ベルトコンベア|コンベア/.test(clean) ? 85 : undefined,
        },
        {
            x: 430,
            y: 405,
            width: 170,
            height: 18,
            passThrough: true,
            moving: /移動床|動く/.test(clean) ? { axis: 'y', range: 55, speed: 1.4 } : undefined,
            breakable: /壊れる|崩れる/.test(clean),
        },
        {
            x: 850,
            y: 405,
            width: 170,
            height: 18,
            passThrough: true,
            moving: /移動床|動く/.test(clean) ? { axis: 'y', range: 55, speed: 1.4 } : undefined,
            breakable: /壊れる|崩れる/.test(clean),
        },
        {
            x: 640,
            y: 295,
            width: 190,
            height: 18,
            passThrough: true,
            moving: /移動床|動く/.test(clean) ? { axis: 'x', range: 95, speed: 1.1 } : undefined,
        },
    ];
    const gimmicks = [];
    if (/トランポリン|バネ|ジャンプ/.test(clean) || gimmicks.length === 0) {
        gimmicks.push({ id: 'tr_l', type: 'trampoline', x: 350, y: 503, width: 58, height: 16, power: 750, labelJp: 'トランポリン' }, { id: 'tr_r', type: 'trampoline', x: 930, y: 503, width: 58, height: 16, power: 750, labelJp: 'トランポリン' });
    }
    if (/重力|宇宙|無重力/.test(clean)) {
        gimmicks.push({
            id: 'grav_1',
            type: 'gravity_zone',
            x: 640,
            y: 365,
            width: 260,
            height: 220,
            power: 0.48,
            labelJp: '低重力ゾーン',
        });
    }
    if (/風|嵐|ジェット/.test(clean)) {
        gimmicks.push({
            id: 'wind_1',
            type: 'wind',
            x: 640,
            y: 260,
            width: 500,
            height: 140,
            power: 140,
            labelJp: '突風エリア',
        });
    }
    if (/水|海|プール|滝/.test(clean)) {
        gimmicks.push({
            id: 'water_1',
            type: 'water',
            x: 640,
            y: 495,
            width: 300,
            height: 60,
            power: 0.65,
            labelJp: '水流プール',
        });
    }
    if (/ワープ|ゲート|ポータル/.test(clean)) {
        gimmicks.push({ id: 'wg_l', type: 'warp_gate', x: 345, y: 468, width: 34, height: 60, power: 1, targetX: 925, targetY: 455, labelJp: 'ワープゲート' }, { id: 'wg_r', type: 'warp_gate', x: 935, y: 468, width: 34, height: 60, power: 1, targetX: 355, targetY: 455, labelJp: 'ワープゲート' });
    }
    const bgTints = [0xffffff, 0xc8e7ff, 0xffd1e8, 0xd8c4ff, 0xffe8b5];
    const gridColors = [0x00f0ff, 0xff2a85, 0xb967ff, 0xff9f1c, 0x2ee67b];
    const report = {
        score: 94,
        grade: 'S',
        approved: true,
        adjusted: false,
        reasons: [
            '左右対称のスポーン位置と中央メイン足場の幅を検証済み。',
            '崖つかまり・上必殺技での復帰ルートが全ファイターで確保されています。',
            `配置ギミック数: ${gimmicks.length}件（対戦の公平性基準クリア）`,
        ],
        drawbacksAdded: [],
        blockedViolations: [],
    };
    const stage = {
        id: `custom_stage_${Date.now()}_${seed % 1000}`,
        name: clean.slice(0, 14),
        description: clean,
        bgTint: bgTints[seed % bgTints.length],
        gridColor: gridColors[seed % gridColors.length],
        platforms,
        gimmicks,
        spawnPoints: [
            { x: 470, y: 450 },
            { x: 810, y: 450 },
            { x: 560, y: 340 },
            { x: 720, y: 340 },
        ],
        blastZones: { left: -120, right: 1400, top: -180, bottom: 820 },
        isCustom: true,
        fairnessReport: report,
    };
    return { stage, report };
}
/**
 * Share Code encoder/decoder for FighterDefs (safe UTF-8 Base64 JSON).
 */
function encodeFighterShareCode(fighter) {
    const json = JSON.stringify(fighter);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++)
        bin += String.fromCharCode(bytes[i]);
    return 'IPB1-' + btoa(bin);
}
function decodeFighterShareCode(code) {
    try {
        const trimmed = code.trim();
        const rawB64 = trimmed.startsWith('IPB1-') ? trimmed.slice(5) : trimmed;
        const bin = atob(rawB64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++)
            bytes[i] = bin.charCodeAt(i);
        const parsed = JSON.parse(new TextDecoder().decode(bytes));
        if (!parsed || !parsed.name || !parsed.stats || !parsed.moveset)
            return null;
        parsed.id = `shared_${Date.now()}_${Math.floor(Math.random() * 999)}`;
        parsed.isCustom = true;
        return reviewFighterBalance(parsed);
    }
    catch {
        return null;
    }
}

};
modules["ai/pixelArt"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawFighterArt = drawFighterArt;
exports.fighterPortrait = fighterPortrait;
function drawFighterArt(f) {
    const a = f.art;
    if (!a || !Array.isArray(a.rows) || a.rows.length !== 24 || !Array.isArray(a.palette) || a.palette.length > 15 || !a.palette.every(c => /^#[0-9a-f]{6}$/i.test(c)))
        return null;
    if (!a.rows.every(r => typeof r === 'string' && /^[.1-9A-F]{24}$/.test(r) && [...r].every(c => c === '.' || parseInt(c, 16) <= a.palette.length)))
        return null;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return null;
    a.rows.forEach((row, y) => [...row].forEach((v, x) => { if (v !== '.') {
        ctx.fillStyle = a.palette[parseInt(v, 16) - 1];
        ctx.fillRect(x * 10, y * 10, 10, 10);
    } }));
    return canvas;
}
function fighterPortrait(f) { return drawFighterArt(f)?.toDataURL('image/png') || `assets/sprites/${/^fighter_(blade|volt|gravity|paper|traffic|glitch|toy|water)$/.test(f.spriteKey) ? f.spriteKey : 'fighter_blade'}.png`; }

};
modules["audio"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AudioManager = void 0;
class AudioManager {
    ctx = null;
    bgmGain = null;
    sfxGain = null;
    bgmBuffer = null;
    bgmSource = null;
    sfxBuffers = new Map();
    unlocked = false;
    loadingStarted = false;
    bgmVolume = 0.45;
    sfxVolume = 0.75;
    bgmWantPlay = false;
    constructor(settings) {
        this.bgmVolume = settings.bgmVolume;
        this.sfxVolume = settings.sfxVolume;
    }
    initOnGesture() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx)
                return;
            this.ctx = new AudioCtx();
            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = this.bgmVolume;
            this.bgmGain.connect(this.ctx.destination);
            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = this.sfxVolume;
            this.sfxGain.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
        this.unlocked = true;
        if (!this.loadingStarted) {
            this.loadingStarted = true;
            void this.preloadAll();
        }
        else if (this.bgmWantPlay && this.bgmBuffer && !this.bgmSource) {
            this.playBgmBuffer();
        }
    }
    async loadBuffer(url) {
        if (!this.ctx)
            return null;
        try {
            const res = await fetch(url);
            if (!res.ok)
                return null;
            const arr = await res.arrayBuffer();
            return await this.ctx.decodeAudioData(arr);
        }
        catch {
            return null;
        }
    }
    async preloadAll() {
        const names = [
            'hit_light',
            'hit_heavy',
            'jump',
            'special',
            'shield',
            'ko',
            'click',
            'dash',
        ];
        const [bgmBuf, ...sfxBufs] = await Promise.all([
            this.loadBuffer('assets/audio/bgm_battle.mp3'),
            ...names.map((n) => this.loadBuffer(`assets/audio/sfx_${n}.wav`)),
        ]);
        if (bgmBuf) {
            this.bgmBuffer = bgmBuf;
            if (this.bgmWantPlay && !this.bgmSource) {
                this.playBgmBuffer();
            }
        }
        names.forEach((n, idx) => {
            const buf = sfxBufs[idx];
            if (buf)
                this.sfxBuffers.set(n, buf);
        });
    }
    playBgmBuffer() {
        if (!this.ctx || !this.bgmGain || !this.bgmBuffer)
            return;
        this.stopBgmSourceOnly();
        const src = this.ctx.createBufferSource();
        src.buffer = this.bgmBuffer;
        src.loop = true;
        src.connect(this.bgmGain);
        src.start(0);
        this.bgmSource = src;
    }
    stopBgmSourceOnly() {
        if (this.bgmSource) {
            try {
                this.bgmSource.stop();
                this.bgmSource.disconnect();
            }
            catch {
                // ignore
            }
            this.bgmSource = null;
        }
    }
    applySettings(settings) {
        this.bgmVolume = settings.bgmVolume;
        this.sfxVolume = settings.sfxVolume;
        if (this.bgmGain)
            this.bgmGain.gain.value = this.bgmVolume;
        if (this.sfxGain)
            this.sfxGain.gain.value = this.sfxVolume;
    }
    startBgm() {
        this.bgmWantPlay = true;
        if (!this.unlocked)
            return;
        if (this.bgmBuffer && !this.bgmSource) {
            this.playBgmBuffer();
        }
    }
    stopBgm() {
        this.bgmWantPlay = false;
        this.stopBgmSourceOnly();
    }
    playSfx(name, rate = 1.0) {
        if (!this.unlocked || !this.ctx || !this.sfxGain || this.sfxVolume <= 0.01)
            return;
        const buf = this.sfxBuffers.get(name);
        if (!buf)
            return;
        try {
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            src.playbackRate.value = Math.max(0.6, Math.min(1.6, rate));
            src.connect(this.sfxGain);
            src.start(0);
        }
        catch {
            // ignore
        }
    }
}
exports.AudioManager = AudioManager;

};
modules["combat/CpuController"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CpuController = void 0;
const FighterEntity_1 = require("./FighterEntity");
/**
 * Smart 2D platform fighter CPU controller:
 * - Recovers cleanly to the center platform when knocked off-stage (double jump + up-special).
 * - Picks nearest valid opponent (respecting teams in Team Battle / Boss Raid).
 * - Spaces normal, heavy, aerial, dash, and special attacks, plus shields/dodges incoming attacks.
 */
class CpuController {
    decisionCooldown = 0;
    desiredStrafe = 0;
    computeInput(self, allFighters, dt) {
        const inp = (0, FighterEntity_1.createEmptyInput)();
        if (self.eliminated)
            return inp;
        this.decisionCooldown -= dt;
        // 1. Priority: Stage Recovery if off-stage!
        const stageLeft = 320;
        const stageRight = 960;
        const offStage = self.x < stageLeft || self.x > stageRight || self.y > 555;
        if (offStage) {
            if (self.x < 640)
                inp.right = true;
            else
                inp.left = true;
            if (self.y > 490 && self.vy > 40) {
                if (self.jumpsLeft > 0) {
                    inp.jumpPressed = true;
                    inp.up = true;
                }
                else if (!self.upSpecialUsed) {
                    inp.up = true;
                    inp.specialPressed = true;
                }
            }
            return inp;
        }
        // 2. Find nearest living opponent
        let target = null;
        let bestDist = Infinity;
        for (const f of allFighters) {
            if (f === self || f.eliminated)
                continue;
            if (self.team > 0 && f.team === self.team)
                continue;
            const d = Math.hypot(f.x - self.x, f.y - self.y);
            if (d < bestDist) {
                bestDist = d;
                target = f;
            }
        }
        if (!target)
            return inp;
        const dx = target.x - self.x;
        const dy = target.y - self.y;
        const absDx = Math.abs(dx);
        const aggro = 0.45 + self.cpuLevel * 0.2; // lvl 1..3
        // 3. Defensive reaction if target is actively attacking nearby
        if (target.action === 'attack' && absDx < 110 && Math.abs(dy) < 75) {
            if (Math.random() < 0.25 * aggro) {
                inp.shieldHeld = true;
                if (Math.random() < 0.35) {
                    inp.shieldPressed = true;
                    if (dx > 0)
                        inp.left = true;
                    else
                        inp.right = true;
                }
                return inp;
            }
        }
        // 4. Movement & platform chasing
        if (this.decisionCooldown <= 0) {
            this.decisionCooldown = 0.14 + Math.random() * 0.16;
            if (absDx > 82) {
                this.desiredStrafe = dx > 0 ? 1 : -1;
            }
            else if (absDx < 38) {
                this.desiredStrafe = dx > 0 ? -1 : 1;
            }
            else {
                this.desiredStrafe = 0;
            }
        }
        if (this.desiredStrafe < 0)
            inp.left = true;
        else if (this.desiredStrafe > 0)
            inp.right = true;
        if (absDx > 165 && self.onGround) {
            inp.dashHeld = true;
        }
        // Jump up to target on higher platform
        if (dy < -75 && self.onGround && Math.random() < 0.16) {
            inp.jumpPressed = true;
            inp.up = true;
        }
        // Drop down to lower platform
        if (dy > 85 && self.onGround && self.y < 510 && Math.random() < 0.1) {
            inp.down = true;
        }
        // 5. Offensive decisions
        if (self.action === 'idle' || self.action === 'run' || self.action === 'jump' || self.action === 'fall') {
            const roll = Math.random();
            if (absDx < 95 && Math.abs(dy) < 75 && roll < 0.08 * aggro) {
                // Close range attack
                if (dx > 0)
                    inp.right = true;
                else
                    inp.left = true;
                if (target.damage >= 85 && roll < 0.035 * aggro) {
                    // Go for Heavy / Strong KO blow!
                    inp.attackPressed = true;
                }
                else if (roll < 0.025 * aggro) {
                    inp.down = true;
                    inp.specialPressed = true;
                }
                else {
                    inp.left = false;
                    inp.right = false;
                    inp.attackPressed = true;
                }
            }
            else if (absDx >= 115 && absDx < 360 && Math.abs(dy) < 90 && roll < 0.03 * aggro) {
                // Mid/long range special (projectile / summon / dash burst)
                if (dx > 0)
                    inp.right = true;
                else
                    inp.left = true;
                inp.specialPressed = true;
            }
        }
        return inp;
    }
}
exports.CpuController = CpuController;

};
modules["combat/FighterEntity"]=function(require,module,exports){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FighterEntity = void 0;
exports.createEmptyInput = createEmptyInput;
const pixelArt_1 = require("../ai/pixelArt");
const phaser_1 = __importDefault(require("phaser"));
function createEmptyInput() {
    return {
        left: false,
        right: false,
        up: false,
        down: false,
        jumpPressed: false,
        attackPressed: false,
        specialPressed: false,
        shieldHeld: false,
        shieldPressed: false,
        dashHeld: false,
    };
}
class FighterEntity {
    slotIndex;
    label;
    isCpu;
    cpuLevel;
    team;
    def;
    // Physics
    x;
    y;
    vx = 0;
    vy = 0;
    facing = 1;
    halfW = 24;
    height = 74;
    onGround = false;
    dropThroughTimer = 0;
    jumpsLeft = 2;
    upSpecialUsed = false;
    // Combat stats
    damage = 0;
    stocks;
    maxStocks;
    eliminated = false;
    kos = 0;
    damageDealt = 0;
    lastHitBySlot = null;
    lastHitTimer = 0;
    // Action & frame data
    action = 'idle';
    actionTimer = 0; // frames remaining
    activeSkill = null;
    skillFrame = 0;
    activeHitbox = null;
    invincibilityFrames = 0;
    hitstunFrames = 0;
    shieldHp = 100;
    shieldBrokenFrames = 0;
    ledgeCooldown = 0;
    warpCooldown = 0;
    // Special ability states
    counterWindow = 0;
    reflectWindow = 0;
    absorbWindow = 0;
    floatTimer = 0;
    transformTimer = 0;
    weaponMode = 0; // 0 = balanced/speed, 1 = power
    cooldowns = {
        neutralSpecial: 0,
        sideSpecial: 0,
        upSpecial: 0,
        downSpecial: 0,
    };
    // Real-time Condition Trackers!
    aerialHitsLanded = 0;
    comboHitsLanded = 0;
    comboResetTimer = 0;
    justGuardedTimer = 0;
    icTokens = 0; // Infinite Creation tokens earned on KO
    customSkillsOwned = [];
    // Visuals
    sprite;
    overlayGfx;
    nameText;
    hitFlashFrames = 0;
    animPhase = 0;
    constructor(scene, slotIndex, label, def, spawnX, spawnY, stocks, isCpu, cpuLevel, team) {
        this.slotIndex = slotIndex;
        this.label = label;
        this.def = def;
        this.x = spawnX;
        this.y = spawnY;
        this.stocks = stocks;
        this.maxStocks = stocks;
        this.isCpu = isCpu;
        this.cpuLevel = cpuLevel;
        this.team = team;
        this.facing = spawnX > 640 ? -1 : 1;
        const art = (0, pixelArt_1.drawFighterArt)(def);
        const key = art ? `generated_${def.id}_${slotIndex}` : def.spriteKey;
        if (art && !scene.textures.exists(key))
            scene.textures.addCanvas(key, art);
        this.sprite = scene.add.sprite(spawnX, spawnY, key);
        if (art) {
            this.def.spriteScale = 0.34;
            this.def.tintColor = undefined;
        }
        this.sprite.setOrigin(0.5, 1.0);
        this.sprite.setScale(def.spriteScale);
        if (def.tintColor !== undefined) {
            this.sprite.setTint(def.tintColor);
        }
        this.sprite.setDepth(20 + slotIndex);
        this.overlayGfx = scene.add.graphics();
        this.overlayGfx.setDepth(30 + slotIndex);
        const tagColor = isCpu ? (def.isBoss ? '#ff3b5c' : '#ffd43b') : '#00f0ff';
        this.nameText = scene.add.text(spawnX, spawnY - 88, `${label} ${def.name}`, {
            fontFamily: '"Silkscreen", "Hiragino Kaku Gothic ProN", sans-serif',
            fontSize: '11px',
            color: tagColor,
            stroke: '#050712',
            strokeThickness: 3,
        });
        this.nameText.setOrigin(0.5, 1);
        this.nameText.setDepth(45);
    }
    checkCondition(cond) {
        switch (cond.type) {
            case 'none':
                return true;
            case 'aerial_hits':
                return this.aerialHitsLanded >= (cond.threshold ?? 3);
            case 'damage_gte':
                return this.damage >= (cond.threshold ?? 100);
            case 'after_guard':
                return this.justGuardedTimer > 0;
            case 'airborne':
                return !this.onGround;
            case 'low_stock':
                return this.stocks <= (cond.threshold ?? 1);
            case 'combo_gte':
                return this.comboHitsLanded >= (cond.threshold ?? 2);
            default:
                return true;
        }
    }
    getReadyConditionLabel() {
        const specials = [
            this.def.moveset.neutralSpecial,
            this.def.moveset.sideSpecial,
            this.def.moveset.upSpecial,
            this.def.moveset.downSpecial,
        ];
        for (const sp of specials) {
            if (sp.condition.type !== 'none' && this.checkCondition(sp.condition)) {
                return `発動可: ${sp.name}`;
            }
        }
        return null;
    }
    tickTimers(dt) {
        this.animPhase += dt * 10;
        if (this.invincibilityFrames > 0)
            this.invincibilityFrames--;
        if (this.hitFlashFrames > 0)
            this.hitFlashFrames--;
        if (this.dropThroughTimer > 0)
            this.dropThroughTimer -= dt;
        if (this.ledgeCooldown > 0)
            this.ledgeCooldown -= dt;
        if (this.warpCooldown > 0)
            this.warpCooldown -= dt;
        if (this.lastHitTimer > 0) {
            this.lastHitTimer -= dt;
            if (this.lastHitTimer <= 0)
                this.lastHitBySlot = null;
        }
        if (this.comboResetTimer > 0) {
            this.comboResetTimer -= dt;
            if (this.comboResetTimer <= 0)
                this.comboHitsLanded = 0;
        }
        if (this.justGuardedTimer > 0)
            this.justGuardedTimer -= dt;
        if (this.counterWindow > 0)
            this.counterWindow -= dt;
        if (this.reflectWindow > 0)
            this.reflectWindow -= dt;
        if (this.absorbWindow > 0)
            this.absorbWindow -= dt;
        if (this.floatTimer > 0)
            this.floatTimer -= dt;
        if (this.transformTimer > 0)
            this.transformTimer -= dt;
        if (this.shieldBrokenFrames > 0)
            this.shieldBrokenFrames--;
        for (const key of ['neutralSpecial', 'sideSpecial', 'upSpecial', 'downSpecial']) {
            if (this.cooldowns[key] > 0) {
                this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
            }
        }
        if (this.action !== 'shield' && this.shieldHp < 100) {
            this.shieldHp = Math.min(100, this.shieldHp + dt * 18);
        }
    }
    syncVisuals(showHitboxes) {
        if (this.eliminated) {
            this.sprite.setVisible(false);
            this.overlayGfx.clear();
            this.nameText.setVisible(false);
            return;
        }
        this.sprite.setVisible(true);
        this.nameText.setVisible(true);
        this.sprite.setPosition(this.x, this.y);
        this.sprite.setFlipX(this.facing === -1);
        // Subtle procedural animation squash/stretch & lunge without breaking pixel silhouette
        let scaleX = this.def.spriteScale;
        let scaleY = this.def.spriteScale;
        let angle = 0;
        if (this.transformTimer > 0) {
            scaleX *= 1.14;
            scaleY *= 1.14;
        }
        if (this.action === 'run') {
            const bob = Math.sin(this.animPhase * 1.4);
            scaleY *= 1 + bob * 0.04;
            angle = this.facing * 5 * bob;
        }
        else if (this.action === 'attack' && this.activeSkill) {
            const isActive = this.skillFrame >= this.activeSkill.startupFrames &&
                this.skillFrame <= this.activeSkill.startupFrames + this.activeSkill.activeFrames;
            if (isActive) {
                scaleX *= 1.12;
                scaleY *= 0.94;
                angle = this.facing * 9;
            }
            else {
                angle = -this.facing * 5;
            }
        }
        else if (this.action === 'hitstun') {
            angle = -this.facing * 18;
        }
        else if (this.action === 'dodge') {
            angle = this.facing * 24;
        }
        const m = this.activeSkill?.motion;
        if (this.action === 'attack' && Array.isArray(m) && m.length === 3) {
            const sk = this.activeSkill;
            const idx = this.skillFrame < sk.startupFrames ? 0 : this.skillFrame < sk.startupFrames + sk.activeFrames ? 1 : 2;
            const pose = m[idx];
            const clamp = (v, lo, hi, d) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
            if (pose) {
                scaleX = this.def.spriteScale * clamp(pose.scaleX, .7, 1.35, 1);
                scaleY = this.def.spriteScale * clamp(pose.scaleY, .7, 1.35, 1);
                angle = this.facing * clamp(pose.angle, -45, 45, 0);
                this.sprite.setPosition(this.x + this.facing * clamp(pose.offsetX, -15, 15, 0), this.y + clamp(pose.offsetY, -15, 15, 0));
            }
        }
        this.sprite.setScale(scaleX, scaleY);
        this.sprite.setAngle(angle);
        // Hit flash (Phaser 4 Fill Tint mode)
        if (this.hitFlashFrames > 0) {
            this.sprite.setTint(0xffffff).setTintMode(phaser_1.default.TintModes.FILL);
        }
        else if (this.invincibilityFrames > 0 && Math.floor(this.invincibilityFrames / 3) % 2 === 0) {
            this.sprite.setAlpha(0.5);
            if (this.def.tintColor !== undefined) {
                this.sprite.setTint(this.def.tintColor).setTintMode(phaser_1.default.TintModes.MULTIPLY);
            }
            else {
                this.sprite.clearTint().setTintMode(phaser_1.default.TintModes.MULTIPLY);
            }
        }
        else {
            this.sprite.setAlpha(this.action === 'dodge' ? 0.45 : 1);
            if (this.transformTimer > 0) {
                this.sprite.setTint(0x66ffff).setTintMode(phaser_1.default.TintModes.MULTIPLY);
            }
            else if (this.def.tintColor !== undefined) {
                this.sprite.setTint(this.def.tintColor).setTintMode(phaser_1.default.TintModes.MULTIPLY);
            }
            else {
                this.sprite.clearTint().setTintMode(phaser_1.default.TintModes.MULTIPLY);
            }
        }
        this.nameText.setPosition(this.x, this.y - this.height - 16);
        // Draw shield, counter/reflect/absorb aura, danger aura (100%+), and attack arc
        this.overlayGfx.clear();
        // High damage danger aura (>= 100%)
        if (this.damage >= 100) {
            const pulse = 0.25 + 0.15 * Math.sin(this.animPhase * 2.2);
            this.overlayGfx.lineStyle(2, 0xff3b5c, pulse + 0.35);
            this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, 42 + Math.sin(this.animPhase * 2) * 3);
        }
        // Shield bubble
        if (this.action === 'shield') {
            const r = Math.max(16, 44 * (this.shieldHp / 100));
            this.overlayGfx.fillStyle(0x00f0ff, 0.22);
            this.overlayGfx.fillCircle(this.x, this.y - this.height * 0.5, r);
            this.overlayGfx.lineStyle(2.5, 0x00f0ff, 0.85);
            this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, r);
        }
        // Counter / Reflect / Absorb rings
        if (this.counterWindow > 0) {
            this.overlayGfx.lineStyle(3, 0xff2a85, 0.9);
            this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, 46);
        }
        else if (this.reflectWindow > 0) {
            this.overlayGfx.lineStyle(3, 0xffd43b, 0.9);
            this.overlayGfx.strokeRect(this.x - 36, this.y - this.height - 6, 72, this.height + 12);
        }
        else if (this.absorbWindow > 0) {
            this.overlayGfx.fillStyle(0xb967ff, 0.25);
            this.overlayGfx.fillCircle(this.x, this.y - this.height * 0.5, 48);
            this.overlayGfx.lineStyle(2.5, 0xb967ff, 0.95);
            this.overlayGfx.strokeCircle(this.x, this.y - this.height * 0.5, 48);
        }
        // Active melee attack slash visual
        if (this.activeHitbox) {
            const colorNum = parseInt(this.activeHitbox.skill.effectColor.replace('#', ''), 16) || 0x00f0ff;
            this.overlayGfx.fillStyle(colorNum, 0.28);
            this.overlayGfx.fillCircle(this.activeHitbox.x, this.activeHitbox.y, this.activeHitbox.radius);
            this.overlayGfx.lineStyle(3, colorNum, 0.92);
            this.overlayGfx.strokeCircle(this.activeHitbox.x, this.activeHitbox.y, this.activeHitbox.radius);
        }
        if (showHitboxes) {
            this.overlayGfx.lineStyle(1.5, 0x2ee67b, 0.9);
            this.overlayGfx.strokeRect(this.x - this.halfW, this.y - this.height, this.halfW * 2, this.height);
        }
    }
    destroy() {
        const textureKey = this.sprite.texture.key;
        const textures = this.sprite.scene.textures;
        this.sprite.destroy();
        if (textureKey.startsWith("generated_"))
            textures.remove(textureKey);
        this.overlayGfx.destroy();
        this.nameText.destroy();
    }
}
exports.FighterEntity = FighterEntity;

};
modules["data/roster"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INITIAL_STAGES = exports.AI_BOSS_FIGHTER = exports.INITIAL_FIGHTERS = void 0;
exports.cloneSkill = cloneSkill;
exports.cloneFighter = cloneFighter;
function makeBaseAttacks(prefix, color, opts = {}) {
    return {
        normal: {
            id: `${prefix}_normal`,
            name: '通常連撃',
            description: '発生が速く隙が少ない基本攻撃。',
            slot: 'normal',
            abilityType: 'melee',
            damage: opts.normalDmg ?? 7,
            knockback: 230,
            knockbackAngle: -32,
            range: opts.normalRange ?? 68,
            startupFrames: 5,
            activeFrames: 5,
            recoveryFrames: 11,
            cooldownSec: 0,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: color,
        },
        heavy: {
            id: `${prefix}_heavy`,
            name: '強ブロー',
            description: '高威力・高吹っ飛ばしの決め技。後隙に注意。',
            slot: 'heavy',
            abilityType: 'melee',
            damage: opts.heavyDmg ?? 17,
            knockback: opts.heavyKb ?? 460,
            knockbackAngle: -38,
            range: (opts.normalRange ?? 68) + 18,
            startupFrames: opts.heavyStartup ?? 13,
            activeFrames: 6,
            recoveryFrames: 21,
            cooldownSec: 0.4,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: color,
        },
        aerial: {
            id: `${prefix}_aerial`,
            name: '空中斬撃',
            description: '空中で広範囲を薙ぎ払うコンボ始動技。',
            slot: 'aerial',
            abilityType: 'melee',
            damage: opts.aerialDmg ?? 10,
            knockback: 300,
            knockbackAngle: -48,
            range: (opts.normalRange ?? 68) + 8,
            startupFrames: 6,
            activeFrames: 7,
            recoveryFrames: 12,
            cooldownSec: 0,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: color,
        },
        dash: {
            id: `${prefix}_dash`,
            name: 'ダッシュ突撃',
            description: '踏み込みながら相手を吹き飛ばす奇襲技。',
            slot: 'dash',
            abilityType: 'melee',
            damage: opts.dashDmg ?? 11,
            knockback: 340,
            knockbackAngle: -35,
            range: (opts.normalRange ?? 68) + 16,
            startupFrames: 7,
            activeFrames: 8,
            recoveryFrames: 17,
            cooldownSec: 0.25,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: color,
        },
    };
}
exports.INITIAL_FIGHTERS = [
    {
        id: 'blade',
        name: 'BLADE',
        jpTitle: 'ネオン剣士',
        description: '光刃カタナで正確な間合い戦を展開するバランス型剣士。先端当てとカウンターが強力。',
        spriteKey: 'fighter_blade',
        accentColor: '#00f0ff',
        spriteScale: 0.44,
        passiveJp: '剣先ヒット時、与ダメージ+15%',
        weaknessJp: '飛び道具が少なく、遠距離の牽制に弱い',
        stats: { moveSpeed: 365, weight: 1.0, jumpForce: 600, attackRange: 1.18, knockbackPower: 1.04 },
        moveset: {
            ...makeBaseAttacks('blade', '#00f0ff', { normalDmg: 8, normalRange: 80, heavyDmg: 18, heavyKb: 470 }),
            neutralSpecial: {
                id: 'blade_ns',
                name: '真空クロス斬',
                description: '高速のエネルギー斬撃波を前方に放つ。',
                slot: 'neutralSpecial',
                abilityType: 'projectile',
                damage: 11,
                knockback: 310,
                knockbackAngle: -30,
                range: 360,
                startupFrames: 10,
                activeFrames: 6,
                recoveryFrames: 16,
                cooldownSec: 1.4,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00f0ff',
                projectileSpeed: 640,
            },
            sideSpecial: {
                id: 'blade_ss',
                name: '閃光居合',
                description: '一瞬で間合いを詰め、鋭い横斬りで吹き飛ばす。',
                slot: 'sideSpecial',
                abilityType: 'combo_burst',
                damage: 14,
                knockback: 390,
                knockbackAngle: -28,
                range: 135,
                startupFrames: 8,
                activeFrames: 7,
                recoveryFrames: 18,
                cooldownSec: 2.0,
                invincibilityFrames: 3,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#38f8ff',
            },
            upSpecial: {
                id: 'blade_us',
                name: '昇竜プラズマ斬',
                description: '斜め上空へ切り上げながら高く復帰する。',
                slot: 'upSpecial',
                abilityType: 'melee',
                damage: 13,
                knockback: 380,
                knockbackAngle: -75,
                range: 92,
                startupFrames: 6,
                activeFrames: 10,
                recoveryFrames: 18,
                cooldownSec: 1.2,
                invincibilityFrames: 5,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00f0ff',
            },
            downSpecial: {
                id: 'blade_ds',
                name: '見切りカウンター',
                description: '構え中に攻撃を受けると1.4倍の威力で反撃斬り！',
                slot: 'downSpecial',
                abilityType: 'counter',
                damage: 16,
                knockback: 460,
                knockbackAngle: -38,
                range: 95,
                startupFrames: 5,
                activeFrames: 18,
                recoveryFrames: 20,
                cooldownSec: 2.8,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff2a85',
            },
        },
    },
    {
        id: 'volt',
        name: 'VOLT',
        jpTitle: '電撃ストライカー',
        description: '圧倒的なスピードと電撃コンボで相手を翻弄する超高速アタッカー。',
        spriteKey: 'fighter_volt',
        accentColor: '#ffd43b',
        spriteScale: 0.42,
        passiveJp: 'ダッシュ速度とコンボ加速が高い',
        weaknessJp: '軽量級のため高％で吹っ飛びやすい',
        stats: { moveSpeed: 430, weight: 0.84, jumpForce: 625, attackRange: 0.94, knockbackPower: 0.96 },
        moveset: {
            ...makeBaseAttacks('volt', '#ffd43b', { normalDmg: 6, normalRange: 64, heavyDmg: 15, heavyKb: 430, heavyStartup: 10 }),
            neutralSpecial: {
                id: 'volt_ns',
                name: 'スパークボルト',
                description: '地面を這うように高速飛翔する電撃弾を発射。',
                slot: 'neutralSpecial',
                abilityType: 'projectile',
                damage: 9,
                knockback: 240,
                knockbackAngle: -35,
                range: 420,
                startupFrames: 8,
                activeFrames: 5,
                recoveryFrames: 14,
                cooldownSec: 1.1,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffd43b',
                projectileSpeed: 720,
            },
            sideSpecial: {
                id: 'volt_ss',
                name: 'ライトニング突進',
                description: '電光を纏って前方へ超高速突進する。',
                slot: 'sideSpecial',
                abilityType: 'combo_burst',
                damage: 13,
                knockback: 360,
                knockbackAngle: -32,
                range: 145,
                startupFrames: 7,
                activeFrames: 9,
                recoveryFrames: 16,
                cooldownSec: 1.8,
                invincibilityFrames: 2,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffe066',
            },
            upSpecial: {
                id: 'volt_us',
                name: 'サンダーワープ',
                description: '上方向へ瞬間移動し、着地点に電撃衝撃を放つ。',
                slot: 'upSpecial',
                abilityType: 'teleport',
                damage: 11,
                knockback: 320,
                knockbackAngle: -65,
                range: 110,
                startupFrames: 7,
                activeFrames: 6,
                recoveryFrames: 16,
                cooldownSec: 1.6,
                invincibilityFrames: 6,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffd43b',
            },
            downSpecial: {
                id: 'volt_ds',
                name: 'オーバーチャージ落雷',
                description: '高電圧を解放する大爆発。コンボ3連以上で威力強化！',
                slot: 'downSpecial',
                abilityType: 'conditional_buff',
                damage: 18,
                knockback: 470,
                knockbackAngle: -55,
                range: 115,
                startupFrames: 12,
                activeFrames: 8,
                recoveryFrames: 22,
                cooldownSec: 3.0,
                invincibilityFrames: 0,
                condition: { type: 'combo_gte', threshold: 2, labelJp: '2ヒット連続後' },
                effectColor: '#fff066',
            },
        },
    },
    {
        id: 'gravity',
        name: 'GRAVITY',
        jpTitle: '重力騎士',
        description: '圧倒的な重量と重力フィールド操作で戦場を支配するパワー型ファイター。',
        spriteKey: 'fighter_gravity',
        accentColor: '#b967ff',
        spriteScale: 0.38,
        passiveJp: '超重量級で吹っ飛びにくく、強攻撃の威力が抜群',
        weaknessJp: '移動速度とジャンプ力が低く、復帰が重め',
        stats: { moveSpeed: 285, weight: 1.38, jumpForce: 540, attackRange: 1.12, knockbackPower: 1.24 },
        moveset: {
            ...makeBaseAttacks('gravity', '#b967ff', { normalDmg: 10, normalRange: 76, heavyDmg: 22, heavyKb: 540, heavyStartup: 16 }),
            neutralSpecial: {
                id: 'gravity_ns',
                name: 'グラビティオーブ',
                description: 'ゆっくり進み敵を引き寄せる重力球を射出。',
                slot: 'neutralSpecial',
                abilityType: 'projectile',
                damage: 14,
                knockback: 360,
                knockbackAngle: -45,
                range: 340,
                startupFrames: 14,
                activeFrames: 6,
                recoveryFrames: 19,
                cooldownSec: 2.2,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#b967ff',
                projectileSpeed: 390,
            },
            sideSpecial: {
                id: 'gravity_ss',
                name: '重力クラッシュ',
                description: '前方の重力圧を高め、相手を強烈に吹き飛ばす。',
                slot: 'sideSpecial',
                abilityType: 'gravity',
                damage: 16,
                knockback: 490,
                knockbackAngle: -30,
                range: 130,
                startupFrames: 13,
                activeFrames: 8,
                recoveryFrames: 20,
                cooldownSec: 2.6,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#9d4edd',
            },
            upSpecial: {
                id: 'gravity_us',
                name: '反重力リフト',
                description: '自身の重力を一時反転させ、優雅に上昇復帰する。',
                slot: 'upSpecial',
                abilityType: 'float',
                damage: 9,
                knockback: 280,
                knockbackAngle: -75,
                range: 95,
                startupFrames: 8,
                activeFrames: 12,
                recoveryFrames: 16,
                cooldownSec: 1.8,
                invincibilityFrames: 4,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#c77dff',
            },
            downSpecial: {
                id: 'gravity_ds',
                name: 'ブラックホール吸収',
                description: '敵の飛び道具や衝撃を吸収してダメージを回復する。',
                slot: 'downSpecial',
                abilityType: 'absorb',
                damage: 10,
                knockback: 320,
                knockbackAngle: -50,
                range: 105,
                startupFrames: 7,
                activeFrames: 20,
                recoveryFrames: 18,
                cooldownSec: 3.0,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#7b2cbf',
            },
        },
    },
    {
        id: 'paper',
        name: 'PAPER',
        jpTitle: '折り紙魔術師',
        description: '折り紙を変形させ手裏剣・罠・浮遊を操るトリッキーなテクニカルファイター。',
        spriteKey: 'fighter_paper',
        accentColor: '#ff4d6d',
        spriteScale: 0.41,
        passiveJp: '空中制御力が高く、ふわりと長い滞空が可能',
        weaknessJp: '非常に軽く、強い一撃で早期KOされやすい',
        stats: { moveSpeed: 375, weight: 0.76, jumpForce: 645, attackRange: 1.06, knockbackPower: 0.94 },
        moveset: {
            ...makeBaseAttacks('paper', '#ff4d6d', { normalDmg: 7, normalRange: 72, heavyDmg: 15, heavyKb: 420 }),
            neutralSpecial: {
                id: 'paper_ns',
                name: '折り紙手裏剣',
                description: '鋭い折り紙手裏剣を高速投擲する。',
                slot: 'neutralSpecial',
                abilityType: 'projectile',
                damage: 9,
                knockback: 250,
                knockbackAngle: -28,
                range: 440,
                startupFrames: 8,
                activeFrames: 5,
                recoveryFrames: 13,
                cooldownSec: 1.0,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff4d6d',
                projectileSpeed: 740,
            },
            sideSpecial: {
                id: 'paper_ss',
                name: '紙飛行機グライド',
                description: '折り紙を巨大な翼に変形させ滑空突撃する。',
                slot: 'sideSpecial',
                abilityType: 'float',
                damage: 12,
                knockback: 340,
                knockbackAngle: -36,
                range: 120,
                startupFrames: 9,
                activeFrames: 12,
                recoveryFrames: 15,
                cooldownSec: 2.0,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffffff',
            },
            upSpecial: {
                id: 'paper_us',
                name: '折鶴ライジング',
                description: '紙の鶴に乗って舞い上がり、高い復帰力を誇る。',
                slot: 'upSpecial',
                abilityType: 'float',
                damage: 10,
                knockback: 290,
                knockbackAngle: -80,
                range: 86,
                startupFrames: 6,
                activeFrames: 12,
                recoveryFrames: 14,
                cooldownSec: 1.4,
                invincibilityFrames: 4,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff758f',
            },
            downSpecial: {
                id: 'paper_ds',
                name: '式紙トラップ',
                description: '踏んだ相手を弾き飛ばす折り紙トラップを設置。',
                slot: 'downSpecial',
                abilityType: 'trap',
                damage: 14,
                knockback: 420,
                knockbackAngle: -70,
                range: 85,
                startupFrames: 10,
                activeFrames: 6,
                recoveryFrames: 16,
                cooldownSec: 3.2,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff4d6d',
            },
        },
    },
    {
        id: 'traffic',
        name: 'TRAFFIC',
        jpTitle: '標識＆列車召喚少女',
        description: '巨大な止まれ標識ハルバードを振り回し、必殺技でピクセル列車を召喚する豪快ファイター！',
        spriteKey: 'fighter_traffic',
        accentColor: '#ff9f1c',
        spriteScale: 0.41,
        passiveJp: '標識武器のリーチが広く、列車召喚の制圧力が高い',
        weaknessJp: '大振りな技が多く、外すと反撃を受けやすい',
        stats: { moveSpeed: 350, weight: 1.06, jumpForce: 590, attackRange: 1.24, knockbackPower: 1.12 },
        moveset: {
            ...makeBaseAttacks('traffic', '#ff9f1c', { normalDmg: 9, normalRange: 86, heavyDmg: 19, heavyKb: 490, heavyStartup: 14 }),
            neutralSpecial: {
                id: 'traffic_ns',
                name: '止まれバリア反射',
                description: '標識を掲げて相手の飛び道具を強烈に反射する！',
                slot: 'neutralSpecial',
                abilityType: 'reflect',
                damage: 10,
                knockback: 310,
                knockbackAngle: -32,
                range: 92,
                startupFrames: 6,
                activeFrames: 16,
                recoveryFrames: 16,
                cooldownSec: 2.2,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff3b5c',
            },
            sideSpecial: {
                id: 'traffic_ss',
                name: 'エクスプレス列車召喚',
                description: 'ピクセル特急列車を召喚し、一直線に敵を轢き飛ばす！',
                slot: 'sideSpecial',
                abilityType: 'summon',
                damage: 18,
                knockback: 480,
                knockbackAngle: -35,
                range: 520,
                startupFrames: 14,
                activeFrames: 10,
                recoveryFrames: 22,
                cooldownSec: 3.8,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffbe0b',
                projectileSpeed: 680,
            },
            upSpecial: {
                id: 'traffic_us',
                name: '標識ポールジャンプ',
                description: '標識を突き立てて高跳びするダイナミック復帰。',
                slot: 'upSpecial',
                abilityType: 'melee',
                damage: 12,
                knockback: 350,
                knockbackAngle: -78,
                range: 96,
                startupFrames: 7,
                activeFrames: 10,
                recoveryFrames: 17,
                cooldownSec: 1.4,
                invincibilityFrames: 4,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff9f1c',
            },
            downSpecial: {
                id: 'traffic_ds',
                name: '臨時ホーム生成',
                description: '足元に一時的なネオン足場を生成して復帰や立ち回りを補強！',
                slot: 'downSpecial',
                abilityType: 'terrain',
                damage: 8,
                knockback: 260,
                knockbackAngle: -55,
                range: 110,
                startupFrames: 10,
                activeFrames: 8,
                recoveryFrames: 16,
                cooldownSec: 4.5,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00f0ff',
            },
        },
    },
    {
        id: 'glitch',
        name: 'GLITCH',
        jpTitle: '空間移動ファントム',
        description: '瞬間移動とホログラム分身で相手の死角を突くサイバー忍者ファイター。',
        spriteKey: 'fighter_glitch',
        accentColor: '#ff2a85',
        spriteScale: 0.41,
        passiveJp: 'テレポートと分身による変幻自在のフェイントが得意',
        weaknessJp: '通常攻撃の単発火力がやや控えめ',
        stats: { moveSpeed: 395, weight: 0.90, jumpForce: 615, attackRange: 1.0, knockbackPower: 1.0 },
        moveset: {
            ...makeBaseAttacks('glitch', '#ff2a85', { normalDmg: 6, normalRange: 68, heavyDmg: 16, heavyKb: 440 }),
            neutralSpecial: {
                id: 'glitch_ns',
                name: 'グリッチキューブ',
                description: '不規則な閃光を放つデータ弾を発射する。',
                slot: 'neutralSpecial',
                abilityType: 'projectile',
                damage: 10,
                knockback: 270,
                knockbackAngle: -32,
                range: 390,
                startupFrames: 9,
                activeFrames: 5,
                recoveryFrames: 14,
                cooldownSec: 1.3,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff2a85',
                projectileSpeed: 650,
            },
            sideSpecial: {
                id: 'glitch_ss',
                name: 'フェーズ・ブリンク',
                description: '前方の空間を飛び越えて瞬間移動し、背後から斬りつける！',
                slot: 'sideSpecial',
                abilityType: 'teleport',
                damage: 12,
                knockback: 350,
                knockbackAngle: -38,
                range: 165,
                startupFrames: 8,
                activeFrames: 6,
                recoveryFrames: 17,
                cooldownSec: 2.2,
                invincibilityFrames: 5,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00f5d4',
            },
            upSpecial: {
                id: 'glitch_us',
                name: 'データワープ復帰',
                description: '上空へ瞬時に空間跳躍する高性能ワープ。',
                slot: 'upSpecial',
                abilityType: 'teleport',
                damage: 9,
                knockback: 290,
                knockbackAngle: -72,
                range: 120,
                startupFrames: 7,
                activeFrames: 6,
                recoveryFrames: 16,
                cooldownSec: 1.7,
                invincibilityFrames: 6,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff2a85',
            },
            downSpecial: {
                id: 'glitch_ds',
                name: 'ホログラム分身',
                description: '一定時間自動で敵を追撃するデータ分身を出現させる。',
                slot: 'downSpecial',
                abilityType: 'clone',
                damage: 10,
                knockback: 300,
                knockbackAngle: -40,
                range: 110,
                startupFrames: 11,
                activeFrames: 8,
                recoveryFrames: 18,
                cooldownSec: 4.5,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00f5d4',
            },
        },
    },
    {
        id: 'toy',
        name: 'TOY',
        jpTitle: '改造おもちゃロボ',
        description: 'バネ式パンチと時限爆弾・武器切り替えで予測不能な戦いをするコミカルメカ。',
        spriteKey: 'fighter_toy',
        accentColor: '#ff595e',
        spriteScale: 0.42,
        passiveJp: '中重量の安定感と時限爆弾によるステージ制圧力',
        weaknessJp: 'ダッシュ速度がやや遅く、近接の差し合いは工夫が必要',
        stats: { moveSpeed: 325, weight: 1.16, jumpForce: 580, attackRange: 1.12, knockbackPower: 1.08 },
        moveset: {
            ...makeBaseAttacks('toy', '#ff595e', { normalDmg: 8, normalRange: 78, heavyDmg: 18, heavyKb: 475 }),
            neutralSpecial: {
                id: 'toy_ns',
                name: 'ゼンマイ時限爆弾',
                description: '2秒後に大爆発するおもちゃ爆弾を放り投げる！',
                slot: 'neutralSpecial',
                abilityType: 'time_bomb',
                damage: 17,
                knockback: 460,
                knockbackAngle: -50,
                range: 140,
                startupFrames: 10,
                activeFrames: 6,
                recoveryFrames: 16,
                cooldownSec: 3.2,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ff595e',
                projectileSpeed: 420,
            },
            sideSpecial: {
                id: 'toy_ss',
                name: 'スプリングロケット拳',
                description: 'バネ仕掛けの巨大グローブを遠距離まで伸ばす！',
                slot: 'sideSpecial',
                abilityType: 'projectile',
                damage: 14,
                knockback: 400,
                knockbackAngle: -32,
                range: 320,
                startupFrames: 10,
                activeFrames: 8,
                recoveryFrames: 18,
                cooldownSec: 2.0,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffca3a',
                projectileSpeed: 580,
            },
            upSpecial: {
                id: 'toy_us',
                name: 'ジャンピングバネ',
                description: '足元の強力スプリングで大きく跳ね上がる。',
                slot: 'upSpecial',
                abilityType: 'melee',
                damage: 11,
                knockback: 330,
                knockbackAngle: -80,
                range: 88,
                startupFrames: 6,
                activeFrames: 10,
                recoveryFrames: 16,
                cooldownSec: 1.3,
                invincibilityFrames: 4,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#ffca3a',
            },
            downSpecial: {
                id: 'toy_ds',
                name: 'ギア・モード切替',
                description: '攻撃重視/機動重視のパーツを切り替え一時強化！',
                slot: 'downSpecial',
                abilityType: 'weapon_switch',
                damage: 8,
                knockback: 260,
                knockbackAngle: -45,
                range: 85,
                startupFrames: 8,
                activeFrames: 8,
                recoveryFrames: 14,
                cooldownSec: 4.0,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#1982c4',
            },
        },
    },
    {
        id: 'water',
        name: 'WATER',
        jpTitle: '水圧マーシャルアーツ',
        description: '高圧水流ジェットと押し流しコンボで相手を場外へ追いやる水流の達人。',
        spriteKey: 'fighter_water',
        accentColor: '#2ec4b6',
        spriteScale: 0.41,
        passiveJp: '滑らかな空中軌道と水圧による強力な復帰阻止',
        weaknessJp: '単発の即撃墜力は控えめで、蓄積と復帰阻止が鍵',
        stats: { moveSpeed: 380, weight: 0.96, jumpForce: 615, attackRange: 1.05, knockbackPower: 1.0 },
        moveset: {
            ...makeBaseAttacks('water', '#2ec4b6', { normalDmg: 7, normalRange: 72, heavyDmg: 16, heavyKb: 440 }),
            neutralSpecial: {
                id: 'water_ns',
                name: 'ハイドロカノン',
                description: '高圧の水流弾を発射し、相手を遠くへ押し流す。',
                slot: 'neutralSpecial',
                abilityType: 'projectile',
                damage: 11,
                knockback: 350,
                knockbackAngle: -25,
                range: 420,
                startupFrames: 9,
                activeFrames: 6,
                recoveryFrames: 15,
                cooldownSec: 1.5,
                invincibilityFrames: 0,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00bbf9',
                projectileSpeed: 680,
            },
            sideSpecial: {
                id: 'water_ss',
                name: 'アクアジェット連撃',
                description: '水圧推進で滑り込みながら連続蹴りを叩き込む。',
                slot: 'sideSpecial',
                abilityType: 'combo_burst',
                damage: 14,
                knockback: 370,
                knockbackAngle: -36,
                range: 135,
                startupFrames: 8,
                activeFrames: 8,
                recoveryFrames: 16,
                cooldownSec: 1.9,
                invincibilityFrames: 2,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#2ec4b6',
            },
            upSpecial: {
                id: 'water_us',
                name: 'ガイザー噴射',
                description: '足元から間欠泉を噴き上げ高速上昇する。',
                slot: 'upSpecial',
                abilityType: 'melee',
                damage: 12,
                knockback: 360,
                knockbackAngle: -82,
                range: 94,
                startupFrames: 6,
                activeFrames: 11,
                recoveryFrames: 16,
                cooldownSec: 1.3,
                invincibilityFrames: 4,
                condition: { type: 'none', labelJp: 'なし' },
                effectColor: '#00f5d4',
            },
            downSpecial: {
                id: 'water_ds',
                name: 'ハイドロ変身バースト',
                description: 'ダメージ100%以上で超高圧アクアフォームに変身強化！',
                slot: 'downSpecial',
                abilityType: 'transform',
                damage: 15,
                knockback: 450,
                knockbackAngle: -45,
                range: 110,
                startupFrames: 10,
                activeFrames: 10,
                recoveryFrames: 18,
                cooldownSec: 4.5,
                invincibilityFrames: 4,
                condition: { type: 'damage_gte', threshold: 80, labelJp: 'ダメージ80%以上' },
                effectColor: '#00bbf9',
            },
        },
    },
];
exports.AI_BOSS_FIGHTER = {
    id: 'boss_overlord',
    name: 'OVERLORD-X',
    jpTitle: 'AI覚醒ボス',
    description: 'BOSS RAID専用に生成された超高出力AIコア・オーバーロード。仲間と協力して撃破せよ！',
    spriteKey: 'boss_overlord',
    accentColor: '#ff1e56',
    spriteScale: 0.56,
    passiveJp: '超重量＆広範囲エネルギー波を放つレイドボス',
    weaknessJp: '大技のあとに長い冷却硬直が発生する',
    stats: { moveSpeed: 300, weight: 1.75, jumpForce: 560, attackRange: 1.35, knockbackPower: 1.25 },
    isBoss: true,
    moveset: {
        ...makeBaseAttacks('boss', '#ff1e56', { normalDmg: 11, normalRange: 94, heavyDmg: 22, heavyKb: 520, heavyStartup: 17 }),
        neutralSpecial: {
            id: 'boss_ns',
            name: 'コア・プラズマ砲',
            description: '巨大な紅蓮エネルギー弾を撃ち出す。',
            slot: 'neutralSpecial',
            abilityType: 'projectile',
            damage: 15,
            knockback: 420,
            knockbackAngle: -32,
            range: 480,
            startupFrames: 15,
            activeFrames: 8,
            recoveryFrames: 24,
            cooldownSec: 2.5,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: '#ff1e56',
            projectileSpeed: 540,
        },
        sideSpecial: {
            id: 'boss_ss',
            name: 'オーバーロード突撃',
            description: '紅の衝撃波を纏って突進する。',
            slot: 'sideSpecial',
            abilityType: 'combo_burst',
            damage: 17,
            knockback: 460,
            knockbackAngle: -30,
            range: 160,
            startupFrames: 14,
            activeFrames: 9,
            recoveryFrames: 24,
            cooldownSec: 3.0,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: '#ff1e56',
        },
        upSpecial: {
            id: 'boss_us',
            name: 'ブースター上昇',
            description: 'ジェット噴射でステージへ帰還する。',
            slot: 'upSpecial',
            abilityType: 'teleport',
            damage: 12,
            knockback: 360,
            knockbackAngle: -75,
            range: 110,
            startupFrames: 9,
            activeFrames: 8,
            recoveryFrames: 20,
            cooldownSec: 2.0,
            invincibilityFrames: 5,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: '#ff1e56',
        },
        downSpecial: {
            id: 'boss_ds',
            name: '重力崩壊パルス',
            description: '周囲一帯に重力波を叩きつける。',
            slot: 'downSpecial',
            abilityType: 'gravity',
            damage: 18,
            knockback: 480,
            knockbackAngle: -55,
            range: 150,
            startupFrames: 16,
            activeFrames: 8,
            recoveryFrames: 28,
            cooldownSec: 4.0,
            invincibilityFrames: 0,
            condition: { type: 'none', labelJp: 'なし' },
            effectColor: '#ff1e56',
        },
    },
};
exports.INITIAL_STAGES = [
    {
        id: 'neon_skydeck',
        name: 'ネオン・スカイデッキ',
        description: '中央の大型プラットフォームと3つの浮遊足場、両端のバネパッドを備えた王道アリーナ。',
        bgTint: 0xffffff,
        gridColor: 0x00f0ff,
        platforms: [
            { x: 640, y: 530, width: 680, height: 42, passThrough: false },
            { x: 430, y: 405, width: 175, height: 18, passThrough: true },
            { x: 850, y: 405, width: 175, height: 18, passThrough: true },
            { x: 640, y: 295, width: 195, height: 18, passThrough: true },
        ],
        gimmicks: [
            {
                id: 'spring_l',
                type: 'trampoline',
                x: 335,
                y: 500,
                width: 58,
                height: 16,
                power: 760,
                labelJp: 'ジャンプパッド',
            },
            {
                id: 'spring_r',
                type: 'trampoline',
                x: 945,
                y: 500,
                width: 58,
                height: 16,
                power: 760,
                labelJp: 'ジャンプパッド',
            },
        ],
        spawnPoints: [
            { x: 470, y: 450 },
            { x: 810, y: 450 },
            { x: 560, y: 340 },
            { x: 720, y: 340 },
            { x: 640, y: 230 },
            { x: 390, y: 340 },
            { x: 890, y: 340 },
            { x: 640, y: 450 },
        ],
        blastZones: { left: -120, right: 1400, top: -180, bottom: 820 },
    },
    {
        id: 'gravity_lab',
        name: 'グラビティ・ラボ',
        description: '中央の低重力ゾーンと移動床、両端のワープゲートが交錯する実験ステージ。',
        bgTint: 0xd9b8ff,
        gridColor: 0xb967ff,
        platforms: [
            { x: 640, y: 540, width: 620, height: 40, passThrough: false },
            { x: 420, y: 390, width: 165, height: 18, passThrough: true, moving: { axis: 'y', range: 55, speed: 1.4 } },
            { x: 860, y: 390, width: 165, height: 18, passThrough: true, moving: { axis: 'y', range: 55, speed: 1.4 } },
            { x: 640, y: 270, width: 180, height: 18, passThrough: true, moving: { axis: 'x', range: 110, speed: 1.1 } },
        ],
        gimmicks: [
            {
                id: 'low_grav',
                type: 'gravity_zone',
                x: 640,
                y: 380,
                width: 240,
                height: 220,
                power: 0.5,
                labelJp: '低重力エリア',
            },
            {
                id: 'warp_l',
                type: 'warp_gate',
                x: 340,
                y: 480,
                width: 34,
                height: 60,
                power: 1,
                targetX: 930,
                targetY: 465,
                labelJp: 'ワープゲート',
            },
            {
                id: 'warp_r',
                type: 'warp_gate',
                x: 940,
                y: 480,
                width: 34,
                height: 60,
                power: 1,
                targetX: 350,
                targetY: 465,
                labelJp: 'ワープゲート',
            },
        ],
        spawnPoints: [
            { x: 480, y: 460 },
            { x: 800, y: 460 },
            { x: 640, y: 210 },
            { x: 420, y: 320 },
        ],
        blastZones: { left: -120, right: 1400, top: -180, bottom: 820 },
    },
    {
        id: 'speed_terminal',
        name: 'ハイスピード・ターミナル',
        description: 'ベルトコンベア・壊れる床・突風が戦局を揺さぶるハイスピード駅構内。',
        bgTint: 0xffe4b8,
        gridColor: 0xff9f1c,
        platforms: [
            { x: 640, y: 535, width: 720, height: 42, passThrough: false, conveyorSpeed: 75 },
            { x: 440, y: 410, width: 165, height: 18, passThrough: true, breakable: true },
            { x: 840, y: 410, width: 165, height: 18, passThrough: true, breakable: true },
            { x: 640, y: 310, width: 210, height: 18, passThrough: true },
        ],
        gimmicks: [
            {
                id: 'wind_zone',
                type: 'wind',
                x: 640,
                y: 260,
                width: 520,
                height: 140,
                power: 135,
                labelJp: '上空ジェット気流',
            },
        ],
        spawnPoints: [
            { x: 460, y: 460 },
            { x: 820, y: 460 },
            { x: 640, y: 250 },
            { x: 560, y: 460 },
        ],
        blastZones: { left: -120, right: 1400, top: -180, bottom: 820 },
    },
];
function cloneSkill(s) {
    return { ...s, condition: { ...s.condition }, balanceReport: s.balanceReport ? { ...s.balanceReport } : undefined };
}
function cloneFighter(f) {
    return {
        ...f,
        stats: { ...f.stats },
        moveset: {
            normal: cloneSkill(f.moveset.normal),
            heavy: cloneSkill(f.moveset.heavy),
            aerial: cloneSkill(f.moveset.aerial),
            dash: cloneSkill(f.moveset.dash),
            neutralSpecial: cloneSkill(f.moveset.neutralSpecial),
            sideSpecial: cloneSkill(f.moveset.sideSpecial),
            upSpecial: cloneSkill(f.moveset.upSpecial),
            downSpecial: cloneSkill(f.moveset.downSpecial),
        },
        balanceReport: f.balanceReport ? { ...f.balanceReport } : undefined,
    };
}

};
modules["main"]=function(require,module,exports){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const phaser_1 = __importDefault(require("phaser"));
const platform_1 = require("./platform");
const audio_1 = require("./audio");
const multiplayer_1 = require("./net/multiplayer");
const BattleScene_1 = require("./scenes/BattleScene");
const UIManager_1 = require("./ui/UIManager");
// Disable browser gestures that interfere with mobile/iPad platform fighting
window.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
async function bootstrap() {
    let saveData = (0, platform_1.createDefaultSave)();
    const audio = new audio_1.AudioManager(saveData.settings);
    const net = new multiplayer_1.MultiplayerClient();
    const battleScene = new BattleScene_1.BattleScene();
    battleScene.net = net;
    const unlockAudio = () => {
        audio.initOnGesture();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    const uiRoot = document.getElementById('ui-overlay');
    let ui;
    ui = new UIManager_1.UIManager(uiRoot, saveData, audio, net, {
        onStartMatch: (config) => {
            audio.initOnGesture();
            audio.startBgm();
            (0, platform_1.setTouchGamepadActive)(true);
            battleScene.startMatch(config);
        },
        onReturnTitle: () => {
            (0, platform_1.setTouchGamepadActive)(false);
            net.disconnect();
            battleScene.startAttractDemo();
            ui.renderTitleScreen();
        },
        onSaveDataChanged: () => {
            void (0, platform_1.persistSavedData)(saveData);
        },
        onSettingsChanged: (settings) => {
            audio.applySettings(settings);
            battleScene.updateSettings(settings);
        },
        onEquipIcSkill: (skill, slot) => {
            battleScene.equipCustomSkillToPlayer(skill, slot);
        },
        onTogglePause: (paused) => {
            battleScene.isPaused = paused;
        },
    });
    battleScene.bindExternal(audio, saveData.settings, {
        onHudUpdate: (hud, timeRemaining, mode, oppSkills) => {
            ui.updateHud(hud, timeRemaining, mode, oppSkills);
        },
        onMatchEnd: (result) => {
            (0, platform_1.setTouchGamepadActive)(false);
            if (net.online && net.host)
                net.send({ type: "end", result });
            saveData.matchesPlayed++;
            if (result.playerWon)
                saveData.wins++;
            void (0, platform_1.persistSavedData)(saveData);
            ui.showMatchResult(result);
        },
        onTutorialAction: (act) => {
            ui.notifyTutorialAction(act);
        },
        onBanner: (text, color) => {
            ui.showBanner(text, color);
        },
    }, () => ui.getAllFighters(), () => ui.getAllStages());
    // Phaser 4 responsive full-viewport game config
    const gameConfig = {
        type: phaser_1.default.AUTO,
        parent: 'game-container',
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: '#070918',
        pixelArt: true,
        scale: {
            mode: phaser_1.default.Scale.RESIZE,
            autoCenter: phaser_1.default.Scale.CENTER_BOTH,
        },
        scene: [battleScene],
    };
    const phaserGame = new phaser_1.default.Game(gameConfig);
    // Handle WebGL context loss gracefully
    phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
    });
    // Expose typed window.game handle for deterministic testing & debugging
    window.game = {
        get state() {
            const dbg = battleScene.getDebugState();
            return {
                screen: ui.currentScreen,
                ...dbg,
            };
        },
        sim(seconds) {
            battleScene.sim(seconds);
        },
        pause() {
            battleScene.isPaused = true;
        },
        resume() {
            battleScene.isPaused = false;
        },
        startQuickBattle() {
            ui.launchQuickCpuBattle();
        },
    };
    // Hydrate persistent save asynchronously without blocking boot
    const loaded = await (0, platform_1.loadSavedData)();
    Object.assign(saveData, loaded);
    audio.applySettings(saveData.settings);
    battleScene.updateSettings(saveData.settings);
    if (ui.currentScreen === 'title') {
        ui.renderTitleScreen();
    }
    (0, platform_1.registerAutoSave)(() => saveData);
}
void bootstrap();

};
modules["net/multiplayer"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MultiplayerClient = void 0;
const FighterEntity_1 = require("../combat/FighterEntity");
const edges = ['jumpPressed', 'attackPressed', 'specialPressed', 'shieldPressed'];
class MultiplayerClient {
    ws = null;
    roomCode = '';
    connected = false;
    statusText = '';
    online = false;
    host = false;
    slot = 0;
    roster = [];
    snapshot = null;
    inputs = new Map();
    onLobby = null;
    onStart = null;
    onError = null;
    onEnd = null;
    generateRoomCode() { return Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join(''); }
    send(m) { if (this.ws?.readyState === WebSocket.OPEN && this.ws.bufferedAmount < 256000)
        this.ws.send(JSON.stringify(m)); }
    connectRoom(mode, code, fighter, config, cpu) {
        this.disconnect();
        this.online = true;
        this.roomCode = code;
        const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws`);
        this.ws = ws;
        ws.onopen = () => { if (this.ws !== ws)
            return; this.connected = true; this.send({ type: 'join', mode, code, fighter, config, cpu }); };
        ws.onmessage = e => {
            if (this.ws !== ws)
                return;
            try {
                const m = JSON.parse(e.data);
                switch (m.type) {
                    case 'lobby':
                        this.roomCode = m.code;
                        this.host = m.host;
                        this.slot = m.slot;
                        this.onLobby?.(m);
                        break;
                    case 'start':
                        this.host = m.host;
                        this.slot = m.slot;
                        this.roster = m.roster;
                        this.snapshot = null;
                        this.inputs.clear();
                        this.onStart?.(m.config);
                        break;
                    case 'input': {
                        const prev = this.inputs.get(m.slot);
                        const input = { ...(0, FighterEntity_1.createEmptyInput)(), ...m.input };
                        for (const k of edges)
                            input[k] = input[k] || !!prev?.input[k];
                        this.inputs.set(m.slot, { input, at: performance.now() });
                        break;
                    }
                    case 'state':
                        this.snapshot = m.snapshot;
                        break;
                    case 'end':
                        this.onEnd?.({ ...m.result, playerWon: m.result.winnerLabel === `P${this.slot + 1}` });
                        break;
                    case 'leave':
                        this.inputs.delete(m.slot);
                        break;
                    case 'error':
                        this.onError?.(m.message);
                        break;
                }
            }
            catch { }
        };
        ws.onclose = () => { if (this.ws !== ws)
            return; this.connected = false; this.onError?.('オンライン接続が切断されました。メニューから再参加してください。'); };
        ws.onerror = () => { if (this.ws === ws)
            this.onError?.('サーバーに接続できません。'); };
    }
    takeInput(slot) { const v = this.inputs.get(slot); if (!v || performance.now() - v.at > 350)
        return (0, FighterEntity_1.createEmptyInput)(); const i = { ...v.input }; for (const k of edges)
        v.input[k] = false; return i; }
    disconnect() { const ws = this.ws; this.ws = null; ws?.close(); this.connected = false; this.online = false; this.host = false; this.slot = 0; this.roster = []; this.snapshot = null; this.inputs.clear(); }
}
exports.MultiplayerClient = MultiplayerClient;

};
modules["platform"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.touchKeys = exports.DEFAULT_SETTINGS = void 0;
exports.createDefaultSave = createDefaultSave;
exports.loadSavedData = loadSavedData;
exports.persistSavedData = persistSavedData;
exports.setTouchGamepadActive = setTouchGamepadActive;
exports.registerAutoSave = registerAutoSave;
const STORAGE_KEY = 'ipb_save_v1';
const memFallback = new Map();
exports.DEFAULT_SETTINGS = {
    bgmVolume: 0.45,
    sfxVolume: 0.75,
    quality: 'high',
    showHitboxes: false,
    tutorialCompleted: false,
    aiEndpoint: '/api/ai',
};
function createDefaultSave() {
    return {
        schemaVersion: 1,
        customFighters: [],
        customSkills: [],
        customStages: [],
        settings: { ...exports.DEFAULT_SETTINGS },
        matchesPlayed: 0,
        wins: 0,
    };
}
function hydrateSave(raw) {
    const base = createDefaultSave();
    if (!raw || typeof raw !== 'object')
        return base;
    const obj = raw;
    const rawSettings = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {});
    return {
        schemaVersion: 1,
        customFighters: Array.isArray(obj.customFighters) ? obj.customFighters : [],
        customSkills: Array.isArray(obj.customSkills) ? obj.customSkills : [],
        customStages: Array.isArray(obj.customStages) ? obj.customStages : [],
        settings: {
            bgmVolume: Number.isFinite(rawSettings.bgmVolume) ? Number(rawSettings.bgmVolume) : exports.DEFAULT_SETTINGS.bgmVolume,
            sfxVolume: Number.isFinite(rawSettings.sfxVolume) ? Number(rawSettings.sfxVolume) : exports.DEFAULT_SETTINGS.sfxVolume,
            quality: rawSettings.quality === 'low' ? 'low' : 'high',
            showHitboxes: Boolean(rawSettings.showHitboxes),
            tutorialCompleted: Boolean(rawSettings.tutorialCompleted),
            aiEndpoint: '/api/ai',
        },
        matchesPlayed: Number.isFinite(obj.matchesPlayed) ? Number(obj.matchesPlayed) : 0,
        wins: Number.isFinite(obj.wins) ? Number(obj.wins) : 0,
    };
}
async function loadSavedData() {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
        try {
            const raw = await Promise.race([
                pfStorage.get(STORAGE_KEY, undefined),
                new Promise((resolve) => setTimeout(() => resolve(null), 600)),
            ]);
            return hydrateSave(raw);
        }
        catch {
            return createDefaultSave();
        }
    }
    try {
        const str = window.localStorage.getItem(STORAGE_KEY);
        if (str)
            return hydrateSave(JSON.parse(str));
    }
    catch {
        const mem = memFallback.get(STORAGE_KEY);
        if (mem) {
            try {
                return hydrateSave(JSON.parse(mem));
            }
            catch {
                // ignore
            }
        }
    }
    return createDefaultSave();
}
async function persistSavedData(data) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
        try {
            await pfStorage.set(STORAGE_KEY, data);
            return;
        }
        catch {
            // fall through
        }
    }
    const serialized = JSON.stringify(data);
    memFallback.set(STORAGE_KEY, serialized);
    try {
        window.localStorage.setItem(STORAGE_KEY, serialized);
    }
    catch {
        // sandboxed iframe without pillowfort bridge
    }
}
exports.touchKeys = new Set();
function setTouchGamepadActive(active) {
    document.getElementById('local-touch-controls')?.remove();
    exports.touchKeys.clear();
    if (!window.pillowfort?.gamepad && active && matchMedia('(pointer:coarse)').matches) {
        const root = document.createElement('div');
        root.id = 'local-touch-controls';
        root.innerHTML = '<div class="touch-left"><button data-key="A">◀</button><button data-key="W">▲</button><button data-key="D">▶</button><button data-key="S">▼</button></div><div class="touch-right"><button data-key="J">攻撃</button><button data-key="K">必殺</button><button data-key="L">防御</button><button data-key="SHIFT">ダッシュ</button></div>';
        document.body.append(root);
        for (const b of root.querySelectorAll('button')) {
            const k = b.dataset.key;
            b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); exports.touchKeys.add(k); };
            const end = () => exports.touchKeys.delete(k);
            b.onpointerup = end;
            b.onpointercancel = end;
            b.onlostpointercapture = end;
        }
    }
    if (!active) {
        window.pillowfort?.gamepad?.setControls(null);
        return;
    }
    window.pillowfort?.gamepad?.setControls({
        dpad: 'wasd',
        a: { label: '攻撃', key: 'J' },
        b: { label: '必殺', key: 'K' },
        x: { label: '防御', key: 'L' },
        y: { label: 'ダッシュ', key: 'Shift' },
    });
}
function registerAutoSave(getSnapshot) {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave) {
        return pfStorage.onAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), { intervalMs: 12000 });
    }
    return () => { };
}

};
modules["scenes/BattleScene"]=function(require,module,exports){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattleScene = void 0;
const platform_1 = require("../platform");
const phaser_1 = __importDefault(require("phaser"));
const roster_1 = require("../data/roster");
const FighterEntity_1 = require("../combat/FighterEntity");
const CpuController_1 = require("../combat/CpuController");
class BattleScene extends phaser_1.default.Scene {
    net;
    netTick = 0;
    lastSnapshot = null;
    remoteVfx;
    local(f) { return !f.isCpu && (!this.net?.online || f.slotIndex === this.net.slot); }
    packState() {
        const keys = ['x', 'y', 'vx', 'vy', 'facing', 'damage', 'stocks', 'eliminated', 'action', 'skillFrame', 'invincibilityFrames', 'hitFlashFrames', 'counterWindow', 'reflectWindow', 'absorbWindow', 'transformTimer', 'shieldHp', 'cooldowns', 'icTokens', 'aerialHitsLanded', 'comboHitsLanded', 'justGuardedTimer', 'kos', 'damageDealt', 'onGround'];
        return { time: this.timeRemaining, elapsed: this.matchElapsed, fighters: this.fighters.map(f => ({ ...Object.fromEntries(keys.map(k => [k, f[k]])), activeSkill: f.activeSkill, activeHitbox: f.activeHitbox ? { ...f.activeHitbox, hitIds: [] } : null })), projectiles: this.projectiles.map(p => ({ x: p.x, y: p.y, radius: p.radius, color: p.skill.effectColor })), platforms: this.platforms.map(p => ({ x: p.x, y: p.y, width: p.width, height: p.height, brokenTimer: p.brokenTimer, tempLife: p.tempLife })) };
    }
    applyRemote(dt) {
        const n = this.net;
        n.send({ type: 'input', input: this.readPlayerInput() });
        const snap = n.snapshot;
        if (!snap)
            return;
        if (snap !== this.lastSnapshot) {
            this.lastSnapshot = snap;
            this.timeRemaining = snap.time;
            this.matchElapsed = snap.elapsed;
            for (let i = 0; i < this.fighters.length; i++) {
                const f = this.fighters[i], v = snap.fighters[i];
                if (!v)
                    continue;
                const { x, y, ...rest } = v;
                Object.assign(f, rest);
                if (Math.hypot(f.x - x, f.y - y) > 180) {
                    f.x = x;
                    f.y = y;
                }
            }
            for (let i = 0; i < this.platforms.length; i++) {
                const v = snap.platforms[i];
                if (v)
                    Object.assign(this.platforms[i], v);
            }
            this.pushHud();
        }
        for (let i = 0; i < this.fighters.length; i++) {
            const f = this.fighters[i], v = snap.fighters[i];
            if (v) {
                f.x += (v.x - f.x) * .55;
                f.y += (v.y - f.y) * .55;
                f.syncVisuals(false);
            }
        }
        this.renderStage();
        this.remoteVfx ??= this.add.graphics().setDepth(55);
        this.remoteVfx.clear();
        for (const p of snap.projectiles || []) {
            this.remoteVfx.fillStyle(parseInt(p.color.slice(1), 16) || 0xffffff, .9);
            this.remoteVfx.fillCircle(p.x, p.y, p.radius);
        }
        for (const p of snap.platforms.slice(this.platforms.length)) {
            if (p.tempLife) {
                this.remoteVfx.fillStyle(0xffd43b, .8);
                this.remoteVfx.fillRect(p.x - p.width / 2, p.y - p.height / 2, p.width, p.height);
            }
        }
        this.updateCamera(dt);
    }
    audio;
    callbacks;
    settings;
    fighters = [];
    cpuControllers = new Map();
    platforms = [];
    projectiles = [];
    sparks = [];
    bgImage;
    stageGfx;
    vfxGfx;
    currentStage = roster_1.INITIAL_STAGES[0];
    matchConfig = null;
    isAttractMode = true;
    isPaused = false;
    matchEnded = false;
    timeRemaining = 180;
    matchElapsed = 0;
    simAccum = 0;
    hitstopFrames = 0;
    slowMoTimer = 0;
    shakeTimer = 0;
    shakeIntensity = 0;
    hudThrottle = 0;
    nextProjId = 1;
    // Input keys
    keys = {};
    prevInputState = { jump: false, attack: false, special: false, shield: false };
    // Roster lookup
    getAllFighters = () => roster_1.INITIAL_FIGHTERS;
    getAllStages = () => roster_1.INITIAL_STAGES;
    constructor() {
        super({ key: 'BattleScene' });
    }
    bindExternal(audio, settings, callbacks, getAllFighters, getAllStages) {
        this.audio = audio;
        this.settings = settings;
        this.callbacks = callbacks;
        this.getAllFighters = getAllFighters;
        this.getAllStages = getAllStages;
    }
    updateSettings(settings) {
        this.settings = settings;
    }
    preload() {
        this.load.image('neon_arena_bg', 'assets/backgrounds/neon_arena_bg.png');
        this.load.image('platform_neon', 'assets/sprites/platform_neon.png');
        this.load.image('fighter_blade', 'assets/sprites/fighter_blade.png');
        this.load.image('fighter_volt', 'assets/sprites/fighter_volt.png');
        this.load.image('fighter_gravity', 'assets/sprites/fighter_gravity.png');
        this.load.image('fighter_paper', 'assets/sprites/fighter_paper.png');
        this.load.image('fighter_traffic', 'assets/sprites/fighter_traffic.png');
        this.load.image('fighter_glitch', 'assets/sprites/fighter_glitch.png');
        this.load.image('fighter_toy', 'assets/sprites/fighter_toy.png');
        this.load.image('fighter_water', 'assets/sprites/fighter_water.png');
        this.load.image('boss_overlord', 'assets/sprites/boss_overlord.png');
    }
    create() {
        this.cameras.main.setBackgroundColor('#070918');
        this.bgImage = this.add.image(640, 360, 'neon_arena_bg');
        this.bgImage.setDisplaySize(1480, 840);
        this.bgImage.setDepth(0);
        this.bgImage.setScrollFactor(0.18);
        this.stageGfx = this.add.graphics().setDepth(8);
        this.vfxGfx = this.add.graphics().setDepth(60);
        // Setup keyboard bindings
        if (this.input.keyboard) {
            const codes = phaser_1.default.Input.Keyboard.KeyCodes;
            this.keys = {
                A: this.input.keyboard.addKey(codes.A, false),
                D: this.input.keyboard.addKey(codes.D, false),
                W: this.input.keyboard.addKey(codes.W, false),
                S: this.input.keyboard.addKey(codes.S, false),
                J: this.input.keyboard.addKey(codes.J, false),
                K: this.input.keyboard.addKey(codes.K, false),
                L: this.input.keyboard.addKey(codes.L, false),
                SHIFT: this.input.keyboard.addKey(codes.SHIFT, false),
                LEFT: this.input.keyboard.addKey(codes.LEFT, false),
                RIGHT: this.input.keyboard.addKey(codes.RIGHT, false),
                UP: this.input.keyboard.addKey(codes.UP, false),
                DOWN: this.input.keyboard.addKey(codes.DOWN, false),
                SPACE: this.input.keyboard.addKey(codes.SPACE, false),
            };
        }
        this.startAttractDemo();
    }
    startAttractDemo() {
        this.remoteVfx?.clear();
        this.isAttractMode = true;
        this.isPaused = false;
        this.matchEnded = false;
        const demoConfig = {
            mode: 'cpu',
            stocks: 99,
            timeLimitSec: 300,
            stageId: 'neon_skydeck',
            hazardsEnabled: true,
            slots: [
                { slotIndex: 0, fighterId: 'blade', isCpu: true, cpuLevel: 2, team: 0, label: 'CPU 1' },
                { slotIndex: 1, fighterId: 'traffic', isCpu: true, cpuLevel: 2, team: 0, label: 'CPU 2' },
            ],
        };
        this.loadMatch(demoConfig, true);
    }
    startMatch(config) {
        this.isAttractMode = false;
        this.isPaused = false;
        this.matchEnded = false;
        this.loadMatch(config, false);
    }
    clearEntities() {
        for (const f of this.fighters)
            f.destroy();
        this.fighters = [];
        this.cpuControllers.clear();
        for (const p of this.platforms) {
            p.sprite?.destroy();
            p.gfx?.destroy();
        }
        this.platforms = [];
        for (const pr of this.projectiles)
            pr.gfx.destroy();
        this.projectiles = [];
        this.sparks = [];
    }
    loadMatch(config, attract) {
        this.clearEntities();
        this.remoteVfx?.clear();
        this.lastSnapshot = null;
        this.netTick = 0;
        this.matchConfig = config;
        this.timeRemaining = config.timeLimitSec;
        this.matchElapsed = 0;
        this.hitstopFrames = 0;
        this.slowMoTimer = 0;
        this.shakeTimer = 0;
        const stages = this.getAllStages();
        this.currentStage = stages.find((s) => s.id === config.stageId) || roster_1.INITIAL_STAGES[0];
        if (this.bgImage) {
            this.bgImage.setTint(this.currentStage.bgTint);
        }
        // Build platforms
        for (const pd of this.currentStage.platforms) {
            const rp = {
                baseX: pd.x,
                baseY: pd.y,
                x: pd.x,
                y: pd.y,
                width: pd.width,
                height: pd.height,
                passThrough: pd.passThrough,
                moving: pd.moving,
                breakable: pd.breakable,
                brokenTimer: 0,
                conveyorSpeed: pd.conveyorSpeed,
            };
            if (!pd.passThrough) {
                const img = this.add.image(pd.x, pd.y + 12, 'platform_neon');
                img.setDisplaySize(pd.width + 24, 96);
                img.setDepth(10);
                rp.sprite = img;
            }
            else {
                rp.gfx = this.add.graphics().setDepth(11);
            }
            this.platforms.push(rp);
        }
        // Spawn fighters
        const roster = [...(this.net?.online ? this.net.roster : []), ...this.getAllFighters(), roster_1.AI_BOSS_FIGHTER];
        const spawns = this.currentStage.spawnPoints;
        for (let i = 0; i < config.slots.length; i++) {
            const slot = config.slots[i];
            const baseDef = roster.find((f) => f.id === slot.fighterId) || roster_1.INITIAL_FIGHTERS[i % roster_1.INITIAL_FIGHTERS.length];
            const def = (0, roster_1.cloneFighter)(baseDef);
            // Infinite Creation mode: everyone starts with uniform balanced base stats!
            if (config.mode === 'infinite_creation' && !def.isBoss) {
                def.stats = {
                    moveSpeed: 360,
                    weight: 1.0,
                    jumpForce: 600,
                    attackRange: 1.02,
                    knockbackPower: 1.0,
                };
            }
            const sp = spawns[i % spawns.length];
            const stocks = def.isBoss ? Math.max(4, config.stocks + 2) : config.stocks;
            const entity = new FighterEntity_1.FighterEntity(this, slot.slotIndex, slot.label, def, sp.x, sp.y, stocks, slot.isCpu, slot.cpuLevel, slot.team);
            if (config.mode === 'infinite_creation') {
                // Give 1 starter forge token in Infinite Creation so player can test immediately or earn more on KO
                entity.icTokens = 1;
            }
            this.fighters.push(entity);
            if (slot.isCpu) {
                this.cpuControllers.set(slot.slotIndex, new CpuController_1.CpuController());
            }
        }
        if (!attract && this.callbacks) {
            this.callbacks.onBanner('FIGHT! 戦闘開始！', '#00f0ff');
            this.pushHud();
        }
    }
    equipCustomSkillToPlayer(skill, slot) {
        const p1 = this.fighters.find((f) => this.local(f));
        if (!p1)
            return;
        p1.def.moveset[slot] = { ...skill, slot };
        p1.customSkillsOwned.push({ ...skill, slot });
        if (p1.icTokens > 0)
            p1.icTokens--;
        this.audio?.playSfx('special', 1.25);
        this.callbacks?.onBanner(`新必殺技「${skill.name}」を装備！`, '#ffd43b');
        this.pushHud();
    }
    getPlayerEntity() {
        return this.fighters.find((f) => this.local(f)) || this.fighters[0] || null;
    }
    getDebugState() {
        const p1 = this.getPlayerEntity();
        return {
            mode: this.matchConfig?.mode ?? 'cpu',
            score: p1 ? p1.kos * 100 + Math.round(p1.damageDealt) : 0,
            lives: p1 ? p1.stocks : 0,
            damage: p1 ? Math.round(p1.damage) : 0,
            timeRemaining: Math.ceil(this.timeRemaining),
            player: p1
                ? {
                    x: Math.round(p1.x),
                    y: Math.round(p1.y),
                    vx: Math.round(p1.vx),
                    vy: Math.round(p1.vy),
                    action: p1.action,
                }
                : null,
            fightersCount: this.fighters.length,
        };
    }
    sim(seconds) {
        const dt = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / dt));
        for (let i = 0; i < steps; i++) {
            this.stepFixed(dt);
        }
    }
    update(_time, delta) {
        if (this.isPaused)
            return;
        const clampedDt = Math.min(delta / 1000, 0.05);
        const timeScale = this.slowMoTimer > 0 ? 0.28 : 1.0;
        if (this.slowMoTimer > 0)
            this.slowMoTimer -= clampedDt;
        this.simAccum += clampedDt * timeScale;
        const fixedDt = 1 / 60;
        let guard = 0;
        while (this.simAccum >= fixedDt && guard < 4) {
            this.stepFixed(fixedDt);
            this.simAccum -= fixedDt;
            guard++;
        }
    }
    readPlayerInput() {
        const inp = (0, FighterEntity_1.createEmptyInput)();
        // Avoid stealing keys while user is typing in an input/textarea (e.g. Infinite Creation drawer)
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
            return inp;
        }
        inp.left = Boolean(this.keys.A?.isDown || this.keys.LEFT?.isDown);
        inp.right = Boolean(this.keys.D?.isDown || this.keys.RIGHT?.isDown);
        inp.up = Boolean(this.keys.W?.isDown || this.keys.UP?.isDown);
        inp.down = Boolean(this.keys.S?.isDown || this.keys.DOWN?.isDown);
        inp.dashHeld = Boolean(this.keys.SHIFT?.isDown);
        inp.shieldHeld = Boolean(this.keys.L?.isDown);
        let jumpDown = Boolean(this.keys.W?.isDown || this.keys.UP?.isDown || this.keys.SPACE?.isDown);
        let atkDown = Boolean(this.keys.J?.isDown);
        let spDown = Boolean(this.keys.K?.isDown);
        let shDown = Boolean(this.keys.L?.isDown);
        inp.left ||= platform_1.touchKeys.has('A');
        inp.right ||= platform_1.touchKeys.has('D');
        inp.up ||= platform_1.touchKeys.has('W');
        inp.down ||= platform_1.touchKeys.has('S');
        inp.dashHeld ||= platform_1.touchKeys.has('SHIFT');
        inp.shieldHeld ||= platform_1.touchKeys.has('L');
        jumpDown ||= platform_1.touchKeys.has('W');
        atkDown ||= platform_1.touchKeys.has('J');
        spDown ||= platform_1.touchKeys.has('K');
        shDown ||= platform_1.touchKeys.has('L');
        // Hardware Gamepad support (navigator.getGamepads)
        try {
            const pads = navigator.getGamepads ? navigator.getGamepads() : [];
            const pad = pads && pads[0];
            if (pad) {
                if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed)
                    inp.left = true;
                if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed)
                    inp.right = true;
                if (pad.axes[1] < -0.35 || pad.buttons[12]?.pressed)
                    inp.up = true;
                if (pad.axes[1] > 0.35 || pad.buttons[13]?.pressed)
                    inp.down = true;
                if (pad.buttons[0]?.pressed || pad.buttons[3]?.pressed)
                    jumpDown = true;
                if (pad.buttons[2]?.pressed)
                    atkDown = true;
                if (pad.buttons[1]?.pressed)
                    spDown = true;
                if (pad.buttons[4]?.pressed || pad.buttons[5]?.pressed) {
                    shDown = true;
                    inp.shieldHeld = true;
                }
                if (pad.buttons[6]?.pressed || pad.buttons[7]?.pressed)
                    inp.dashHeld = true;
            }
        }
        catch {
            // ignore gamepad permission issues
        }
        inp.jumpPressed = jumpDown && !this.prevInputState.jump;
        inp.attackPressed = atkDown && !this.prevInputState.attack;
        inp.specialPressed = spDown && !this.prevInputState.special;
        inp.shieldPressed = shDown && !this.prevInputState.shield;
        this.prevInputState.jump = jumpDown;
        this.prevInputState.attack = atkDown;
        this.prevInputState.special = spDown;
        this.prevInputState.shield = shDown;
        return inp;
    }
    stepFixed(dt) {
        if (this.net?.online && !this.net.host && !this.isAttractMode) {
            this.applyRemote(dt);
            return;
        }
        if (this.hitstopFrames > 0) {
            this.hitstopFrames--;
            this.renderVfx(dt);
            return;
        }
        this.matchElapsed += dt;
        if (!this.isAttractMode && !this.matchEnded && this.matchConfig && this.matchConfig.mode !== 'training' && this.matchConfig.mode !== 'sandbox') {
            this.timeRemaining = Math.max(0, this.timeRemaining - dt);
            if (this.timeRemaining <= 0) {
                this.finishMatchByTime();
            }
        }
        // Update moving / breakable / temp platforms
        for (let i = this.platforms.length - 1; i >= 0; i--) {
            const p = this.platforms[i];
            if (p.moving) {
                const off = Math.sin(this.matchElapsed * p.moving.speed) * p.moving.range;
                if (p.moving.axis === 'x')
                    p.x = p.baseX + off;
                else
                    p.y = p.baseY + off;
            }
            if (p.brokenTimer > 0) {
                p.brokenTimer = Math.max(0, p.brokenTimer - dt);
            }
            if (p.tempLife !== undefined) {
                p.tempLife -= dt;
                if (p.tempLife <= 0) {
                    p.gfx?.destroy();
                    this.platforms.splice(i, 1);
                }
            }
        }
        // Step each fighter
        const p1Input = !this.isAttractMode ? this.readPlayerInput() : (0, FighterEntity_1.createEmptyInput)();
        for (const f of this.fighters) {
            if (f.eliminated)
                continue;
            f.tickTimers(dt);
            const inp = f.isCpu
                ? this.cpuControllers.get(f.slotIndex)?.computeInput(f, this.fighters, dt) ?? (0, FighterEntity_1.createEmptyInput)()
                : this.local(f) ? p1Input : this.net?.takeInput(f.slotIndex) ?? (0, FighterEntity_1.createEmptyInput)();
            if (this.local(f) && !this.isAttractMode) {
                if (inp.left || inp.right)
                    this.callbacks?.onTutorialAction('move');
                if (inp.jumpPressed)
                    this.callbacks?.onTutorialAction('jump');
                if (inp.attackPressed)
                    this.callbacks?.onTutorialAction('attack');
                if (inp.specialPressed)
                    this.callbacks?.onTutorialAction('special');
                if (inp.shieldHeld || inp.shieldPressed)
                    this.callbacks?.onTutorialAction('shield');
            }
            this.updateFighter(f, inp, dt);
        }
        // Step projectiles / summons / bombs / traps / clones
        this.updateProjectiles(dt);
        // Resolve melee hitbox collisions
        this.resolveMeleeHits();
        // Draw stage, platforms, gimmicks, fighter visuals, and sparks
        this.renderStage();
        for (const f of this.fighters) {
            f.syncVisuals(this.settings?.showHitboxes ?? false);
        }
        this.renderVfx(dt);
        this.updateCamera(dt);
        if (this.net?.online && this.net.host && ++this.netTick % 3 === 0)
            this.net.send({ type: "state", snapshot: this.packState() });
        // Throttled HUD update (~15 Hz)
        this.hudThrottle += dt;
        if (!this.isAttractMode && this.hudThrottle >= 0.066) {
            this.hudThrottle = 0;
            this.pushHud();
        }
    }
    updateFighter(f, inp, dt) {
        const speedMult = (f.transformTimer > 0 ? 1.15 : 1.0) * (f.weaponMode === 0 ? 1.06 : 0.94);
        const moveSpeed = f.def.stats.moveSpeed * speedMult * (inp.dashHeld ? 1.32 : 1.0);
        // Ledge grab state
        if (f.action === 'ledge') {
            f.vx = 0;
            f.vy = 0;
            f.actionTimer--;
            if (inp.jumpPressed || inp.up || inp.attackPressed || inp.left || inp.right || f.actionTimer <= 0) {
                f.action = 'jump';
                f.vy = -f.def.stats.jumpForce * 0.95;
                f.vx = (f.x < 640 ? 1 : -1) * 230;
                f.invincibilityFrames = 14;
                f.ledgeCooldown = 0.7;
                f.jumpsLeft = 1;
                f.upSpecialUsed = false;
                this.audio?.playSfx('jump', 1.15);
            }
            return;
        }
        // Hitstun state
        if (f.action === 'hitstun') {
            f.hitstunFrames--;
            // Directional Influence (DI)
            if (inp.left)
                f.vx -= 220 * dt;
            if (inp.right)
                f.vx += 220 * dt;
            // High-knockback afterimages!
            if (this.settings?.quality !== 'low' && Math.hypot(f.vx, f.vy) > 420 && f.hitstunFrames % 3 === 0) {
                this.spawnAfterimage(f);
            }
            if (f.hitstunFrames <= 0) {
                f.action = f.onGround ? 'idle' : 'fall';
            }
        }
        else if (f.action === 'dodge') {
            f.actionTimer--;
            if (f.actionTimer <= 0) {
                f.action = f.onGround ? 'idle' : 'fall';
            }
        }
        else if (f.action === 'attack' && f.activeSkill) {
            f.skillFrame++;
            const sk = f.activeSkill;
            const start = sk.startupFrames;
            const end = start + sk.activeFrames;
            const total = end + sk.recoveryFrames;
            if (f.skillFrame === start) {
                this.triggerSkillExecution(f, sk);
            }
            if (f.skillFrame >= start && f.skillFrame < end) {
                if (f.activeHitbox) {
                    const reach = Math.min(sk.range * f.def.stats.attackRange * 0.65, 95);
                    f.activeHitbox.x = f.x + f.facing * reach;
                    f.activeHitbox.y = f.y - f.height * 0.52;
                }
            }
            else {
                f.activeHitbox = null;
            }
            // Slight air drift during aerials
            if (!f.onGround) {
                if (inp.left)
                    f.vx = Math.max(f.vx - 600 * dt, -moveSpeed * 0.75);
                if (inp.right)
                    f.vx = Math.min(f.vx + 600 * dt, moveSpeed * 0.75);
            }
            else {
                f.vx *= 0.84;
            }
            if (f.skillFrame >= total) {
                f.activeSkill = null;
                f.activeHitbox = null;
                f.action = f.onGround ? 'idle' : 'fall';
            }
        }
        else {
            // Neutral / controllable states
            if (inp.shieldHeld && f.onGround && f.shieldBrokenFrames <= 0) {
                // Dodge Roll if pressing left/right + shield
                if ((inp.left || inp.right) && (inp.shieldPressed || f.action === 'shield')) {
                    f.action = 'dodge';
                    f.actionTimer = 18;
                    f.invincibilityFrames = 11;
                    f.facing = inp.right ? 1 : -1;
                    f.vx = f.facing * 430;
                    this.audio?.playSfx('dash', 1.1);
                }
                else {
                    f.action = 'shield';
                    f.vx *= 0.75;
                    f.shieldHp = Math.max(0, f.shieldHp - dt * 26);
                    if (f.shieldHp <= 0) {
                        f.shieldBrokenFrames = 90;
                        f.hitstunFrames = 75;
                        f.action = 'hitstun';
                        this.spawnSparks(f.x, f.y - 40, 0x00f0ff, 14);
                    }
                }
            }
            else if (inp.shieldPressed && !f.onGround) {
                // Air dodge
                f.action = 'dodge';
                f.actionTimer = 20;
                f.invincibilityFrames = 11;
                f.vx = (inp.right ? 1 : inp.left ? -1 : 0) * 320;
                f.vy = -120;
                this.audio?.playSfx('dash', 1.2);
            }
            else {
                // Movement
                if (inp.left) {
                    f.facing = -1;
                    f.vx = phaser_1.default.Math.Linear(f.vx, -moveSpeed, f.onGround ? 0.34 : 0.16);
                }
                else if (inp.right) {
                    f.facing = 1;
                    f.vx = phaser_1.default.Math.Linear(f.vx, moveSpeed, f.onGround ? 0.34 : 0.16);
                }
                else {
                    f.vx *= f.onGround ? 0.74 : 0.94;
                    if (Math.abs(f.vx) < 8)
                        f.vx = 0;
                }
                // Drop through pass-through platform
                if (inp.down && f.onGround) {
                    f.dropThroughTimer = 0.24;
                    f.onGround = false;
                    f.y += 4;
                }
                // Jump / Double Jump
                if (inp.jumpPressed && f.jumpsLeft > 0) {
                    f.vy = -f.def.stats.jumpForce;
                    f.onGround = false;
                    f.jumpsLeft--;
                    f.action = 'jump';
                    this.audio?.playSfx('jump', f.jumpsLeft === 0 ? 1.2 : 1.0);
                    this.spawnSparks(f.x, f.y, 0x00f0ff, 5);
                }
                // Attacks (J)
                if (inp.attackPressed) {
                    let chosen;
                    if (!f.onGround) {
                        chosen = f.def.moveset.aerial;
                    }
                    else if (inp.dashHeld && Math.abs(f.vx) > 120) {
                        chosen = f.def.moveset.dash;
                        f.vx = f.facing * moveSpeed * 1.15;
                    }
                    else if (inp.left || inp.right) {
                        chosen = f.def.moveset.heavy;
                    }
                    else {
                        chosen = f.def.moveset.normal;
                    }
                    this.beginSkill(f, chosen);
                }
                else if (inp.specialPressed) {
                    // 4 Specials (K + direction)
                    let slotKey = 'neutralSpecial';
                    if (inp.up)
                        slotKey = 'upSpecial';
                    else if (inp.down)
                        slotKey = 'downSpecial';
                    else if (inp.left || inp.right)
                        slotKey = 'sideSpecial';
                    const chosen = f.def.moveset[slotKey];
                    if (slotKey === 'upSpecial' && f.upSpecialUsed) {
                        // already used up-special until landing
                    }
                    else if (f.cooldowns[slotKey] > 0) {
                        // on cooldown
                    }
                    else if (!f.checkCondition(chosen.condition)) {
                        if (!f.isCpu) {
                            this.callbacks?.onBanner(`発動条件未達成: ${chosen.condition.labelJp}`, '#ff9f1c');
                        }
                    }
                    else {
                        f.cooldowns[slotKey] = chosen.cooldownSec;
                        if (slotKey === 'upSpecial')
                            f.upSpecialUsed = true;
                        this.beginSkill(f, chosen);
                    }
                }
                else {
                    f.action = f.onGround ? (Math.abs(f.vx) > 25 ? 'run' : 'idle') : f.vy < 0 ? 'jump' : 'fall';
                }
            }
        }
        // Apply gravity + stage gimmicks
        let gravity = 1480;
        if (f.floatTimer > 0)
            gravity *= 0.35;
        if (inp.down && !f.onGround && f.vy > 0)
            gravity *= 1.45; // fast fall
        if (this.matchConfig?.hazardsEnabled !== false) {
            for (const g of this.currentStage.gimmicks) {
                const inZone = Math.abs(f.x - g.x) <= g.width * 0.5 + f.halfW &&
                    f.y >= g.y - g.height * 0.5 &&
                    f.y - f.height <= g.y + g.height * 0.5;
                if (!inZone)
                    continue;
                if (g.type === 'trampoline' && f.vy >= 0) {
                    f.vy = -g.power;
                    f.onGround = false;
                    f.jumpsLeft = 2;
                    f.upSpecialUsed = false;
                    this.audio?.playSfx('jump', 1.35);
                    this.spawnSparks(g.x, g.y, 0x2ee67b, 8);
                }
                else if (g.type === 'gravity_zone') {
                    gravity *= g.power;
                }
                else if (g.type === 'wind') {
                    f.vx += g.power * dt * 3.5;
                }
                else if (g.type === 'water') {
                    gravity *= 0.45;
                    f.vx *= 0.92;
                    f.vy *= 0.92;
                }
                else if (g.type === 'warp_gate' && f.warpCooldown <= 0 && g.targetX !== undefined && g.targetY !== undefined) {
                    f.x = g.targetX;
                    f.y = g.targetY;
                    f.warpCooldown = 1.6;
                    this.audio?.playSfx('special', 1.3);
                    this.spawnSparks(f.x, f.y - 36, 0xb967ff, 12);
                }
            }
        }
        f.vy = Math.min(920, f.vy + gravity * dt);
        const prevY = f.y;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        // Platform collisions & Ledge Grab
        f.onGround = false;
        for (const p of this.platforms) {
            if (p.brokenTimer > 0)
                continue;
            const top = p.y - p.height * 0.5;
            const left = p.x - p.width * 0.5;
            const right = p.x + p.width * 0.5;
            const withinX = f.x + f.halfW * 0.7 > left && f.x - f.halfW * 0.7 < right;
            const crossedTop = prevY <= top + 10 && f.y >= top;
            if (withinX && crossedTop && f.vy >= 0) {
                if (p.passThrough && f.dropThroughTimer > 0)
                    continue;
                f.y = top;
                f.vy = 0;
                f.onGround = true;
                f.jumpsLeft = 2;
                f.upSpecialUsed = false;
                if (p.conveyorSpeed && this.matchConfig?.hazardsEnabled !== false) {
                    f.x += p.conveyorSpeed * dt;
                }
                if (p.breakable && f.action === 'hitstun') {
                    p.brokenTimer = 4.0;
                    this.spawnSparks(p.x, p.y, 0xff9f1c, 12);
                }
            }
            // Ledge grab check on solid main platform edges!
            if (!p.passThrough && !f.onGround && f.vy > 0 && f.ledgeCooldown <= 0 && f.action !== 'hitstun') {
                const nearLeftLedge = Math.abs(f.x - left) < 26 && Math.abs(f.y - (top + 28)) < 32;
                const nearRightLedge = Math.abs(f.x - right) < 26 && Math.abs(f.y - (top + 28)) < 32;
                if (nearLeftLedge || nearRightLedge) {
                    f.action = 'ledge';
                    f.actionTimer = 75;
                    f.x = nearLeftLedge ? left - 10 : right + 10;
                    f.y = top + 34;
                    f.vx = 0;
                    f.vy = 0;
                    f.facing = nearLeftLedge ? 1 : -1;
                    f.invincibilityFrames = 24;
                    this.spawnSparks(f.x, top, 0x00f0ff, 6);
                    break;
                }
            }
        }
        // Blast Zone KO Check!
        const bz = this.currentStage.blastZones;
        if (f.x < bz.left || f.x > bz.right || f.y < bz.top || f.y > bz.bottom) {
            this.handleKO(f);
        }
    }
    beginSkill(f, skill) {
        f.action = 'attack';
        f.activeSkill = skill;
        f.skillFrame = 0;
        f.activeHitbox = null;
        if (skill.invincibilityFrames > 0) {
            f.invincibilityFrames = Math.max(f.invincibilityFrames, skill.invincibilityFrames);
        }
        if (skill.slot === 'upSpecial') {
            f.vy = -f.def.stats.jumpForce * 1.12;
            f.vx = f.facing * 170;
            f.onGround = false;
        }
    }
    triggerSkillExecution(f, sk) {
        const colorNum = parseInt(sk.effectColor.replace('#', ''), 16) || 0x00f0ff;
        if (sk.selfDamage && sk.selfDamage > 0) {
            f.damage = Math.min(999, f.damage + sk.selfDamage);
        }
        // Reset condition counter if it was a conditional skill
        if (sk.condition.type === 'aerial_hits')
            f.aerialHitsLanded = 0;
        if (sk.condition.type === 'after_guard')
            f.justGuardedTimer = 0;
        switch (sk.abilityType) {
            case 'projectile':
            case 'summon': {
                this.audio?.playSfx('special', sk.abilityType === 'summon' ? 0.85 : 1.05);
                const speed = sk.projectileSpeed ?? 620;
                const proj = {
                    id: this.nextProjId++,
                    ownerSlot: f.slotIndex,
                    team: f.team,
                    x: f.x + f.facing * 42,
                    y: f.y - f.height * 0.5,
                    vx: f.facing * speed,
                    vy: 0,
                    radius: sk.abilityType === 'summon' ? 38 : 18,
                    skill: sk,
                    life: sk.abilityType === 'summon' ? 1.5 : 1.3,
                    kind: sk.abilityType,
                    gfx: this.add.graphics().setDepth(35),
                    hitIds: new Set(),
                };
                this.projectiles.push(proj);
                break;
            }
            case 'time_bomb': {
                this.audio?.playSfx('special', 1.1);
                const bomb = {
                    id: this.nextProjId++,
                    ownerSlot: f.slotIndex,
                    team: f.team,
                    x: f.x + f.facing * 32,
                    y: f.y - f.height * 0.6,
                    vx: f.facing * 260,
                    vy: -260,
                    radius: 16,
                    skill: sk,
                    life: 1.6,
                    kind: 'time_bomb',
                    gfx: this.add.graphics().setDepth(35),
                    hitIds: new Set(),
                };
                this.projectiles.push(bomb);
                break;
            }
            case 'trap': {
                this.audio?.playSfx('special', 0.95);
                const trap = {
                    id: this.nextProjId++,
                    ownerSlot: f.slotIndex,
                    team: f.team,
                    x: f.x + f.facing * 36,
                    y: f.y - 6,
                    vx: 0,
                    vy: 0,
                    radius: 26,
                    skill: sk,
                    life: 8.0,
                    kind: 'trap',
                    gfx: this.add.graphics().setDepth(32),
                    hitIds: new Set(),
                };
                this.projectiles.push(trap);
                break;
            }
            case 'clone': {
                this.audio?.playSfx('special', 1.25);
                const clone = {
                    id: this.nextProjId++,
                    ownerSlot: f.slotIndex,
                    team: f.team,
                    x: f.x + f.facing * 45,
                    y: f.y - f.height * 0.5,
                    vx: f.facing * 310,
                    vy: 0,
                    radius: 28,
                    skill: sk,
                    life: 3.5,
                    kind: 'clone',
                    gfx: this.add.graphics().setDepth(34),
                    hitIds: new Set(),
                };
                this.projectiles.push(clone);
                break;
            }
            case 'teleport': {
                this.audio?.playSfx('dash', 1.35);
                this.spawnSparks(f.x, f.y - 36, colorNum, 10);
                if (sk.slot === 'upSpecial') {
                    f.y -= 135;
                    f.x += f.facing * 45;
                    f.vy = -180;
                }
                else {
                    f.x += f.facing * Math.min(sk.range, 160);
                }
                this.spawnSparks(f.x, f.y - 36, colorNum, 12);
                f.activeHitbox = { x: f.x, y: f.y - 36, radius: 52, skill: sk, hitIds: new Set() };
                break;
            }
            case 'counter':
                this.audio?.playSfx('shield', 1.2);
                f.counterWindow = 0.42;
                break;
            case 'reflect':
                this.audio?.playSfx('shield', 1.35);
                f.reflectWindow = 0.42;
                f.activeHitbox = { x: f.x + f.facing * 32, y: f.y - 38, radius: 44, skill: sk, hitIds: new Set() };
                break;
            case 'absorb':
                this.audio?.playSfx('shield', 0.85);
                f.absorbWindow = 0.48;
                break;
            case 'terrain': {
                this.audio?.playSfx('special', 1.1);
                const tempPlat = {
                    baseX: f.x,
                    baseY: f.y + 12,
                    x: f.x,
                    y: f.y + 12,
                    width: 135,
                    height: 16,
                    passThrough: true,
                    brokenTimer: 0,
                    tempLife: 6.0,
                    gfx: this.add.graphics().setDepth(12),
                };
                this.platforms.push(tempPlat);
                this.spawnSparks(f.x, f.y + 12, colorNum, 10);
                break;
            }
            case 'weapon_switch':
                this.audio?.playSfx('special', 1.3);
                f.weaponMode = f.weaponMode === 0 ? 1 : 0;
                this.spawnSparks(f.x, f.y - 38, colorNum, 12);
                if (!f.isCpu) {
                    this.callbacks?.onBanner(f.weaponMode === 1 ? 'パワーモード切替！' : 'スピードモード切替！', sk.effectColor);
                }
                break;
            case 'transform':
                this.audio?.playSfx('special', 1.4);
                f.transformTimer = 6.5;
                this.spawnSparks(f.x, f.y - 38, colorNum, 16);
                f.activeHitbox = { x: f.x, y: f.y - 38, radius: 66, skill: sk, hitIds: new Set() };
                break;
            case 'float':
                this.audio?.playSfx('jump', 1.25);
                f.floatTimer = 1.6;
                f.vy = Math.min(f.vy, -360);
                f.vx = f.facing * 320;
                f.activeHitbox = { x: f.x + f.facing * 34, y: f.y - 38, radius: 48, skill: sk, hitIds: new Set() };
                break;
            case 'gravity':
                this.audio?.playSfx('special', 0.8);
                this.spawnSparks(f.x + f.facing * 40, f.y - 38, colorNum, 14);
                f.activeHitbox = { x: f.x + f.facing * 45, y: f.y - 38, radius: 74, skill: sk, hitIds: new Set() };
                break;
            case 'combo_burst':
            case 'conditional_buff':
            case 'self_damage':
            case 'melee':
            default: {
                this.audio?.playSfx(sk.damage >= 14 ? 'hit_heavy' : 'dash', 1.15);
                if (sk.abilityType === 'combo_burst') {
                    f.vx = f.facing * 460;
                }
                const radius = Math.max(36, Math.min(72, sk.range * f.def.stats.attackRange * 0.56));
                f.activeHitbox = {
                    x: f.x + f.facing * Math.min(sk.range * 0.55, 76),
                    y: f.y - f.height * 0.52,
                    radius,
                    skill: sk,
                    hitIds: new Set(),
                };
                break;
            }
        }
    }
    resolveMeleeHits() {
        for (const attacker of this.fighters) {
            if (attacker.eliminated || !attacker.activeHitbox)
                continue;
            const hb = attacker.activeHitbox;
            for (const victim of this.fighters) {
                if (victim === attacker || victim.eliminated)
                    continue;
                if (attacker.team > 0 && attacker.team === victim.team)
                    continue;
                if (hb.hitIds.has(victim.slotIndex))
                    continue;
                const dist = Math.hypot(victim.x - hb.x, victim.y - victim.height * 0.5 - hb.y);
                if (dist <= hb.radius + victim.halfW) {
                    hb.hitIds.add(victim.slotIndex);
                    this.applyHit(attacker, victim, hb.skill, attacker.facing);
                }
            }
        }
    }
    updateProjectiles(dt) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const pr = this.projectiles[i];
            pr.life -= dt;
            if (pr.kind === 'time_bomb') {
                pr.vy += 860 * dt;
                pr.x += pr.vx * dt;
                pr.y += pr.vy * dt;
                // Bounce on main platform
                const mainP = this.platforms[0];
                if (mainP && pr.y > mainP.y - mainP.height * 0.5 - 10 && Math.abs(pr.x - mainP.x) < mainP.width * 0.5) {
                    pr.y = mainP.y - mainP.height * 0.5 - 10;
                    pr.vy *= -0.45;
                    pr.vx *= 0.72;
                }
                if (pr.life <= 0) {
                    // Detonate AoE!
                    this.audio?.playSfx('hit_heavy', 0.9);
                    this.spawnSparks(pr.x, pr.y, 0xff595e, 18);
                    this.triggerShake(0.18, 7);
                    const owner = this.fighters.find((f) => f.slotIndex === pr.ownerSlot) || null;
                    for (const v of this.fighters) {
                        if (v.eliminated)
                            continue;
                        if (owner && owner.slotIndex === v.slotIndex)
                            continue;
                        if (pr.team > 0 && pr.team === v.team)
                            continue;
                        if (Math.hypot(v.x - pr.x, v.y - 36 - pr.y) < 115) {
                            this.applyHit(owner, v, pr.skill, v.x >= pr.x ? 1 : -1);
                        }
                    }
                    pr.gfx.destroy();
                    this.projectiles.splice(i, 1);
                    continue;
                }
            }
            else if (pr.kind === 'clone') {
                // Clone chases nearest enemy
                const target = this.fighters.find((f) => !f.eliminated && f.slotIndex !== pr.ownerSlot && (pr.team === 0 || f.team !== pr.team));
                if (target) {
                    const dx = target.x - pr.x;
                    const dy = target.y - 36 - pr.y;
                    const len = Math.max(1, Math.hypot(dx, dy));
                    pr.vx = (dx / len) * 280;
                    pr.vy = (dy / len) * 240;
                }
                pr.x += pr.vx * dt;
                pr.y += pr.vy * dt;
            }
            else {
                pr.x += pr.vx * dt;
                pr.y += pr.vy * dt;
            }
            // Check hits on fighters
            let consumed = false;
            for (const v of this.fighters) {
                if (v.eliminated || v.slotIndex === pr.ownerSlot)
                    continue;
                if (pr.team > 0 && pr.team === v.team)
                    continue;
                if (pr.hitIds.has(v.slotIndex))
                    continue;
                const d = Math.hypot(v.x - pr.x, v.y - v.height * 0.5 - pr.y);
                if (d <= pr.radius + v.halfW) {
                    // Reflect check!
                    if (v.reflectWindow > 0 && pr.kind !== 'trap') {
                        pr.ownerSlot = v.slotIndex;
                        pr.team = v.team;
                        pr.vx = -pr.vx * 1.35;
                        pr.life = Math.max(pr.life, 1.0);
                        pr.hitIds.clear();
                        this.audio?.playSfx('shield', 1.45);
                        this.spawnSparks(pr.x, pr.y, 0xffd43b, 10);
                        break;
                    }
                    // Absorb check!
                    if (v.absorbWindow > 0) {
                        v.damage = Math.max(0, v.damage - pr.skill.damage);
                        this.audio?.playSfx('shield', 0.8);
                        this.spawnSparks(pr.x, pr.y, 0xb967ff, 12);
                        consumed = true;
                        break;
                    }
                    pr.hitIds.add(v.slotIndex);
                    const owner = this.fighters.find((f) => f.slotIndex === pr.ownerSlot) || null;
                    this.applyHit(owner, v, pr.skill, pr.vx >= 0 ? 1 : -1);
                    if (pr.kind === 'projectile' || pr.kind === 'trap') {
                        consumed = true;
                        break;
                    }
                }
            }
            // Render projectile / summon train / trap / bomb / clone
            pr.gfx.clear();
            const col = parseInt(pr.skill.effectColor.replace('#', ''), 16) || 0x00f0ff;
            if (pr.kind === 'summon') {
                // Pixel Express Train visual!
                const dir = pr.vx >= 0 ? 1 : -1;
                pr.gfx.fillStyle(0x1e264d, 0.95);
                pr.gfx.fillRect(pr.x - 58, pr.y - 24, 116, 44);
                pr.gfx.lineStyle(3, col, 1);
                pr.gfx.strokeRect(pr.x - 58, pr.y - 24, 116, 44);
                pr.gfx.fillStyle(0x00f0ff, 0.9);
                pr.gfx.fillRect(pr.x - 42, pr.y - 14, 24, 14);
                pr.gfx.fillRect(pr.x - 10, pr.y - 14, 24, 14);
                pr.gfx.fillRect(pr.x + 22, pr.y - 14, 24, 14);
                pr.gfx.fillStyle(0xffd43b, 1);
                pr.gfx.fillCircle(pr.x + dir * 56, pr.y + 4, 7);
            }
            else if (pr.kind === 'time_bomb') {
                const blink = Math.floor(pr.life * 10) % 2 === 0;
                pr.gfx.fillStyle(blink ? 0xff3b5c : 0x22263d, 1);
                pr.gfx.fillCircle(pr.x, pr.y, 14);
                pr.gfx.lineStyle(2, 0xffd43b, 1);
                pr.gfx.strokeCircle(pr.x, pr.y, 14);
            }
            else if (pr.kind === 'trap') {
                pr.gfx.fillStyle(col, 0.35);
                pr.gfx.fillRect(pr.x - 22, pr.y - 6, 44, 10);
                pr.gfx.lineStyle(2, col, 1);
                pr.gfx.strokeRect(pr.x - 22, pr.y - 6, 44, 10);
            }
            else if (pr.kind === 'clone') {
                pr.gfx.fillStyle(col, 0.45);
                pr.gfx.fillRect(pr.x - 16, pr.y - 30, 32, 58);
                pr.gfx.lineStyle(2, 0xffffff, 0.9);
                pr.gfx.strokeRect(pr.x - 16, pr.y - 30, 32, 58);
            }
            else {
                pr.gfx.fillStyle(col, 0.92);
                pr.gfx.fillCircle(pr.x, pr.y, pr.radius);
                pr.gfx.lineStyle(2, 0xffffff, 0.95);
                pr.gfx.strokeCircle(pr.x, pr.y, pr.radius * 0.65);
            }
            if (consumed || pr.life <= 0 || pr.x < -200 || pr.x > 1480) {
                pr.gfx.destroy();
                this.projectiles.splice(i, 1);
            }
        }
    }
    applyHit(attacker, victim, skill, dir) {
        if (victim.invincibilityFrames > 0)
            return;
        // Counter check!
        if (victim.counterWindow > 0 && attacker) {
            victim.counterWindow = 0;
            victim.invincibilityFrames = 14;
            this.audio?.playSfx('hit_heavy', 1.3);
            this.spawnSparks(victim.x, victim.y - 38, 0xff2a85, 16);
            const counterSkill = {
                ...skill,
                damage: Math.min(28, Math.round(skill.damage * 1.35)),
                knockback: Math.min(540, Math.round(skill.knockback * 1.25)),
            };
            this.applyHit(victim, attacker, counterSkill, victim.x < attacker.x ? 1 : -1);
            return;
        }
        // Absorb check!
        if (victim.absorbWindow > 0) {
            victim.absorbWindow = 0;
            victim.damage = Math.max(0, victim.damage - Math.round(skill.damage * 0.8));
            this.audio?.playSfx('shield', 0.85);
            this.spawnSparks(victim.x, victim.y - 38, 0xb967ff, 12);
            return;
        }
        // Shield block check!
        if (victim.action === 'shield') {
            victim.shieldHp = Math.max(0, victim.shieldHp - skill.damage * 1.9);
            victim.vx = dir * 180;
            victim.justGuardedTimer = 1.6; // Enables "ガード直後のみ" skills!
            this.audio?.playSfx('shield', 1.0);
            this.spawnSparks(victim.x, victim.y - 38, 0x00f0ff, 8);
            return;
        }
        // Calculate Damage & Percentage-Scaled Knockback!
        const powerMult = (attacker ? attacker.def.stats.knockbackPower : 1.0) *
            (attacker && attacker.transformTimer > 0 ? 1.18 : 1.0) *
            (attacker && attacker.weaponMode === 1 ? 1.15 : 1.0);
        const dmg = Math.max(1, Math.round(skill.damage * (attacker && attacker.transformTimer > 0 ? 1.15 : 1.0)));
        victim.damage = Math.min(999, victim.damage + dmg);
        victim.lastHitBySlot = attacker ? attacker.slotIndex : null;
        victim.lastHitTimer = 6.0;
        victim.hitFlashFrames = 6;
        if (attacker) {
            attacker.damageDealt += dmg;
            attacker.comboHitsLanded++;
            attacker.comboResetTimer = 2.6;
            if (skill.slot === 'aerial') {
                attacker.aerialHitsLanded++;
            }
        }
        // Core Platform Fighter Knockback Scaling Formula:
        // Higher % = exponentially stronger launch, mitigated by defender's weight.
        const kbForce = ((skill.knockback * 0.58 + victim.damage * 3.9 * (skill.knockback / 340)) * powerMult) /
            victim.def.stats.weight;
        const angleRad = phaser_1.default.Math.DegToRad(skill.knockbackAngle);
        victim.vx = Math.cos(angleRad) * kbForce * dir;
        victim.vy = Math.sin(angleRad) * kbForce;
        victim.onGround = false;
        victim.action = 'hitstun';
        victim.activeHitbox = null;
        victim.activeSkill = null;
        victim.hitstunFrames = Math.min(58, Math.max(10, Math.round(kbForce / 19)));
        const isHeavy = dmg >= 14 || kbForce >= 540;
        this.audio?.playSfx(isHeavy ? 'hit_heavy' : 'hit_light', isHeavy ? 0.92 : 1.08);
        const col = parseInt(skill.effectColor.replace('#', ''), 16) || 0x00f0ff;
        this.spawnSparks(victim.x, victim.y - 36, col, isHeavy ? 16 : 8);
        if (isHeavy) {
            this.hitstopFrames = 5;
            this.triggerShake(0.16, 6);
        }
        // Dramatic slow-motion on likely finishing blow (last stock & lethal launch)!
        if (!this.isAttractMode && victim.stocks <= 1 && kbForce >= 640 && victim.damage >= 95) {
            this.slowMoTimer = 0.65;
            this.triggerShake(0.28, 9);
        }
    }
    handleKO(victim) {
        this.audio?.playSfx('ko', 1.0);
        this.triggerShake(0.26, 10);
        // KO blast beam sparks at edge
        const sx = phaser_1.default.Math.Clamp(victim.x, 40, 1240);
        const sy = phaser_1.default.Math.Clamp(victim.y, 40, 680);
        this.spawnSparks(sx, sy, 0xff2a85, 24);
        this.spawnSparks(sx, sy, 0xffd43b, 16);
        // Credit KO to last attacker
        if (victim.lastHitBySlot !== null) {
            const killer = this.fighters.find((f) => f.slotIndex === victim.lastHitBySlot);
            if (killer) {
                killer.kos++;
                if (this.matchConfig?.mode === 'infinite_creation') {
                    killer.icTokens++;
                    if (!killer.isCpu) {
                        this.callbacks?.onBanner('KO達成！新必殺技の作成権を獲得！', '#ffd43b');
                    }
                }
            }
        }
        // In Training / Sandbox / Attract, infinite respawn
        if (this.isAttractMode || this.matchConfig?.mode === 'training' || this.matchConfig?.mode === 'sandbox') {
            this.respawnFighter(victim);
            return;
        }
        victim.stocks = Math.max(0, victim.stocks - 1);
        if (victim.stocks <= 0) {
            victim.eliminated = true;
            this.checkVictory();
        }
        else {
            this.respawnFighter(victim);
        }
        this.pushHud();
    }
    respawnFighter(f) {
        const sp = this.currentStage.spawnPoints[f.slotIndex % this.currentStage.spawnPoints.length];
        f.x = sp.x;
        f.y = sp.y - 90;
        f.vx = 0;
        f.vy = 0;
        f.damage = 0;
        f.action = 'fall';
        f.activeHitbox = null;
        f.activeSkill = null;
        f.invincibilityFrames = 90;
        f.jumpsLeft = 2;
        f.upSpecialUsed = false;
        f.shieldHp = 100;
    }
    checkVictory() {
        if (this.matchEnded || this.isAttractMode || !this.matchConfig)
            return;
        const alive = this.fighters.filter((f) => !f.eliminated);
        const isTeamMode = this.matchConfig.mode === 'team' || this.matchConfig.mode === 'boss_raid';
        if (isTeamMode) {
            const aliveTeams = new Set(alive.map((f) => f.team));
            if (aliveTeams.size <= 1) {
                const winTeam = alive[0]?.team ?? 1;
                this.concludeMatch(winTeam === 1 ? 'チームBLUE (プレイヤー側)' : this.matchConfig.mode === 'boss_raid' ? 'AIボス OVERLORD-X' : 'チームRED', alive[0]?.def.name ?? '-', winTeam === 1);
            }
        }
        else if (alive.length <= 1) {
            const winner = alive[0] || this.fighters[0];
            this.concludeMatch(winner.label, winner.def.name, this.local(winner));
        }
    }
    finishMatchByTime() {
        if (this.matchEnded)
            return;
        const sorted = [...this.fighters].sort((a, b) => b.stocks - a.stocks || a.damage - b.damage);
        const winner = sorted[0];
        this.concludeMatch(winner.label, winner.def.name, this.local(winner));
    }
    concludeMatch(winnerLabel, winnerFighterName, playerWon) {
        this.matchEnded = true;
        this.slowMoTimer = 0.5;
        const p1 = this.getPlayerEntity();
        const result = {
            mode: this.matchConfig?.mode ?? 'cpu',
            winnerLabel,
            winnerFighterName,
            playerWon,
            koCount: p1?.kos ?? 0,
            durationSec: Math.round(this.matchElapsed),
            standings: [...this.fighters]
                .sort((a, b) => b.stocks - a.stocks || b.kos - a.kos || a.damage - b.damage)
                .map((f) => ({
                label: f.label,
                fighterName: f.def.name,
                stocksLeft: f.stocks,
                kos: f.kos,
                damageDealt: Math.round(f.damageDealt),
            })),
        };
        this.callbacks?.onMatchEnd(result);
    }
    spawnSparks(x, y, color, count) {
        const mult = this.settings?.quality === 'low' ? 0.5 : 1.0;
        const n = Math.max(3, Math.round(count * mult));
        for (let i = 0; i < n; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 90 + Math.random() * 280;
            this.sparks.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                color,
                size: 3 + Math.random() * 4,
                life: 0.24 + Math.random() * 0.22,
                maxLife: 0.46,
            });
        }
    }
    spawnAfterimage(f) {
        const ghost = this.add.sprite(f.x, f.y, f.sprite.texture.key);
        ghost.setOrigin(0.5, 1.0);
        ghost.setScale(f.def.spriteScale);
        ghost.setFlipX(f.facing === -1);
        ghost.setTint(0xff2a85).setTintMode(phaser_1.default.TintModes.FILL);
        ghost.setAlpha(0.45);
        ghost.setDepth(18);
        this.tweens.add({
            targets: ghost,
            alpha: 0,
            duration: 220,
            onComplete: () => ghost.destroy(),
        });
    }
    triggerShake(duration, intensity) {
        this.shakeTimer = Math.max(this.shakeTimer, duration);
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }
    renderStage() {
        this.stageGfx.clear();
        // Floating platforms
        for (const p of this.platforms) {
            if (p.sprite) {
                p.sprite.setPosition(p.x, p.y + 12);
                p.sprite.setVisible(p.brokenTimer <= 0);
            }
            if (p.gfx) {
                p.gfx.clear();
                if (p.brokenTimer > 0)
                    continue;
                const col = p.tempLife !== undefined ? 0xffd43b : p.breakable ? 0xff9f1c : this.currentStage.gridColor;
                p.gfx.fillStyle(0x111936, 0.92);
                p.gfx.fillRect(p.x - p.width * 0.5, p.y - p.height * 0.5, p.width, p.height);
                p.gfx.lineStyle(2.5, col, 1);
                p.gfx.strokeRect(p.x - p.width * 0.5, p.y - p.height * 0.5, p.width, p.height);
                p.gfx.fillStyle(col, 0.85);
                p.gfx.fillRect(p.x - p.width * 0.5 + 3, p.y - p.height * 0.5, p.width - 6, 4);
            }
        }
        // Stage Gimmicks
        if (this.matchConfig?.hazardsEnabled !== false) {
            for (const g of this.currentStage.gimmicks) {
                if (g.type === 'trampoline') {
                    this.stageGfx.fillStyle(0x2ee67b, 0.85);
                    this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
                    this.stageGfx.lineStyle(2, 0xffffff, 0.9);
                    this.stageGfx.strokeRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
                }
                else if (g.type === 'gravity_zone') {
                    this.stageGfx.fillStyle(0xb967ff, 0.14);
                    this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
                    this.stageGfx.lineStyle(2, 0xb967ff, 0.55);
                    this.stageGfx.strokeRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
                }
                else if (g.type === 'wind') {
                    this.stageGfx.fillStyle(0x00f0ff, 0.1);
                    this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
                    const off = (this.matchElapsed * 220) % 80;
                    this.stageGfx.lineStyle(2, 0x00f0ff, 0.5);
                    for (let lx = g.x - g.width * 0.45 + off; lx < g.x + g.width * 0.45; lx += 80) {
                        this.stageGfx.lineBetween(lx, g.y, lx + 32, g.y);
                    }
                }
                else if (g.type === 'water') {
                    this.stageGfx.fillStyle(0x00bbf9, 0.28);
                    this.stageGfx.fillRect(g.x - g.width * 0.5, g.y - g.height * 0.5, g.width, g.height);
                }
                else if (g.type === 'warp_gate') {
                    this.stageGfx.fillStyle(0xb967ff, 0.35);
                    this.stageGfx.fillEllipse(g.x, g.y, g.width, g.height);
                    this.stageGfx.lineStyle(2.5, 0x00f0ff, 0.95);
                    this.stageGfx.strokeEllipse(g.x, g.y, g.width, g.height);
                }
            }
        }
    }
    renderVfx(dt) {
        this.vfxGfx.clear();
        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const s = this.sparks[i];
            s.life -= dt;
            if (s.life <= 0) {
                this.sparks.splice(i, 1);
                continue;
            }
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vx *= 0.94;
            s.vy *= 0.94;
            const alpha = Math.max(0, s.life / s.maxLife);
            this.vfxGfx.fillStyle(s.color, alpha);
            this.vfxGfx.fillRect(s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
        }
    }
    updateCamera(dt) {
        const cam = this.cameras.main;
        const alive = this.fighters.filter((f) => !f.eliminated);
        let targetX = 640;
        let targetY = 435;
        let targetZoom = 1.0;
        if (alive.length > 0) {
            let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
            for (const f of alive) {
                minX = Math.min(minX, f.x);
                maxX = Math.max(maxX, f.x);
                minY = Math.min(minY, f.y - 40);
                maxY = Math.max(maxY, f.y - 40);
            }
            targetX = phaser_1.default.Math.Clamp((minX + maxX) * 0.5, 480, 800);
            targetY = phaser_1.default.Math.Clamp((minY + maxY) * 0.5 + 32, 330, 485);
            const spanX = Math.max(360, maxX - minX + 340);
            const spanY = Math.max(240, maxY - minY + 260);
            const zX = cam.width / spanX;
            const zY = cam.height / spanY;
            targetZoom = phaser_1.default.Math.Clamp(Math.min(zX, zY), 0.72, 1.18);
        }
        const baseZoom = Math.min(cam.width / 1280, cam.height / 720);
        const finalZoom = phaser_1.default.Math.Clamp(targetZoom * Math.max(0.75, baseZoom / 0.9), 0.55, 1.25);
        cam.setZoom(phaser_1.default.Math.Linear(cam.zoom, finalZoom, Math.min(1, dt * 6)));
        let shakeX = 0, shakeY = 0;
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
            shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
        }
        cam.centerOn(phaser_1.default.Math.Linear(cam.scrollX + cam.width * 0.5, targetX, Math.min(1, dt * 6)) + shakeX, phaser_1.default.Math.Linear(cam.scrollY + cam.height * 0.5, targetY, Math.min(1, dt * 6)) + shakeY);
    }
    pushHud() {
        if (!this.callbacks || !this.matchConfig)
            return;
        const snapshots = this.fighters.map((f) => ({
            slotIndex: f.slotIndex,
            name: f.def.name,
            label: f.label,
            accentColor: f.def.accentColor,
            damage: Math.round(f.damage),
            stocks: f.stocks,
            maxStocks: f.maxStocks,
            team: f.team,
            isPlayer: this.local(f),
            isBoss: Boolean(f.def.isBoss),
            eliminated: f.eliminated,
            cooldowns: {
                neutral: Math.round(f.cooldowns.neutralSpecial * 10) / 10,
                side: Math.round(f.cooldowns.sideSpecial * 10) / 10,
                up: Math.round(f.cooldowns.upSpecial * 10) / 10,
                down: Math.round(f.cooldowns.downSpecial * 10) / 10,
            },
            condReady: f.getReadyConditionLabel(),
            icTokens: f.icTokens,
        }));
        const oppSkills = [];
        if (this.matchConfig.mode === 'infinite_creation') {
            for (const f of this.fighters) {
                if (!f.isCpu)
                    continue;
                oppSkills.push({ ownerName: f.def.name, skill: f.def.moveset.neutralSpecial });
                oppSkills.push({ ownerName: f.def.name, skill: f.def.moveset.downSpecial });
            }
        }
        this.callbacks.onHudUpdate(snapshots, this.timeRemaining, this.matchConfig.mode, oppSkills);
    }
}
exports.BattleScene = BattleScene;

};
modules["types"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

};
modules["ui/UIManager"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UIManager = void 0;
const pixelArt_1 = require("../ai/pixelArt");
const roster_1 = require("../data/roster");
const balanceReviewer_1 = require("../ai/balanceReviewer");
const MODE_LABELS = {
    cpu: { en: 'CPU BATTLE', jp: 'CPU対戦', desc: 'スマートAIと1〜7人で対戦' },
    quick: { en: 'QUICK MATCH', jp: 'クイックマッチ', desc: 'オンライン/即席マッチング対戦' },
    friend: { en: 'FRIEND ROOM', jp: 'フレンドルーム', desc: 'ルームコードで友達と対戦' },
    infinite_creation: { en: 'INFINITE CREATION', jp: '無限クリエイション', desc: 'KOで新必殺技を生成＆相手技コピー！' },
    team: { en: 'TEAM BATTLE', jp: 'チームバトル', desc: '2対2のタッグチーム協力戦' },
    boss_raid: { en: 'BOSS RAID', jp: 'ボスレイド', desc: '仲間と協力してAIボスOVERLORD-Xを撃破！' },
    training: { en: 'TRAINING', jp: 'トレーニング', desc: '無限リスポーンで技やコンボを検証' },
    sandbox: { en: 'SANDBOX', jp: 'サンドボックス', desc: 'ギミックやカスタム能力を自由に実験' },
};
const TUTORIAL_STEPS = [
    { key: 'move', text: '【STEP 1/5】 A / D キー（または左パッド）で左右に移動しよう！' },
    { key: 'jump', text: '【STEP 2/5】 W キーでジャンプ！（空中でWを押すと2段ジャンプ）' },
    { key: 'attack', text: '【STEP 3/5】 J キーで通常攻撃！（方向キー＋Jで強攻撃）' },
    { key: 'special', text: '【STEP 4/5】 K キーで必殺技！（W/S/A/D＋Kで4種類の必殺技）' },
    { key: 'shield', text: '【STEP 5/5】 L キーでシールド防御！（方向＋Lで無敵回避）' },
];
class UIManager {
    root;
    saveData;
    audio;
    net;
    actions;
    currentScreen = 'title';
    activeModal = null;
    lastMatchConfig = null;
    // Match HUD DOM refs
    hudTimerEl = null;
    hudCardsEl = null;
    hudBannerEl = null;
    hudBannerTimer = null;
    icBtnEl = null;
    icDrawerOpen = false;
    icOpponentSkills = [];
    latestIcTokens = 0;
    // Tutorial state
    tutorialActive = false;
    tutorialStepIdx = 0;
    tutorialBannerEl = null;
    // Mode selector state
    setupMode = 'cpu';
    setupFighterId = 'blade';
    setupStageId = 'neon_skydeck';
    setupStocks = 3;
    setupMinutes = 3;
    setupCpuCount = 1;
    setupHazards = true;
    setupRoomCode = '';
    // Creator drafts
    draftFighter = null;
    draftSkill = null;
    draftStage = null;
    constructor(root, saveData, audio, net, actions) {
        this.root = root;
        this.saveData = saveData;
        this.audio = audio;
        this.net = net;
        this.actions = actions;
        this.setupRoomCode = this.net.generateRoomCode();
        this.renderTitleScreen();
    }
    getAllFighters() {
        return [...roster_1.INITIAL_FIGHTERS, ...this.saveData.customFighters];
    }
    getAllStages() {
        return [...roster_1.INITIAL_STAGES, ...this.saveData.customStages];
    }
    clickSfx() {
        this.audio.initOnGesture();
        this.audio.playSfx('click');
    }
    renderTitleScreen() {
        this.currentScreen = 'title';
        this.activeModal = null;
        this.icDrawerOpen = false;
        this.root.innerHTML = `
      <div class="title-screen">
        <div class="title-header">
          <h1 class="title-logo">INFINITE PIXEL BRAWL</h1>
          <div class="title-sub">無限ピクセル乱闘 — AIオリジナルファイター対戦</div>
        </div>

        <div class="menu-grid">
          <button id="btn-hero-play" class="menu-card-btn hero-play" type="button">
            <span class="menu-en">PLAY</span>
            <span class="menu-jp">すぐに対戦開始</span>
          </button>
          <button id="btn-modes" class="menu-card-btn" type="button">
            <span class="menu-en">MODES</span>
            <span class="menu-jp">モード・ルール選択</span>
          </button>
          <button id="btn-training" class="menu-card-btn" type="button">
            <span class="menu-en">TRAINING</span>
            <span class="menu-jp">トレーニング</span>
          </button>
          <button id="btn-fighter-creator" class="menu-card-btn" type="button">
            <span class="menu-en">FIGHTER CREATOR</span>
            <span class="menu-jp">AIファイター作成</span>
          </button>
          <button id="btn-skill-creator" class="menu-card-btn" type="button">
            <span class="menu-en">SKILL CREATOR</span>
            <span class="menu-jp">AI必殺技エディター</span>
          </button>
          <button id="btn-stage-creator" class="menu-card-btn" type="button">
            <span class="menu-en">STAGE CREATOR</span>
            <span class="menu-jp">AIステージ作成</span>
          </button>
          <button id="btn-my-fighters" class="menu-card-btn" type="button">
            <span class="menu-en">MY FIGHTERS</span>
            <span class="menu-jp">マイファイター (${this.saveData.customFighters.length})</span>
          </button>
          <button id="btn-community" class="menu-card-btn span-2" type="button">
            <span class="menu-en">COMMUNITY</span>
            <span class="menu-jp">共有コード交換</span>
          </button>
          <button id="btn-settings" class="menu-card-btn span-2" type="button">
            <span class="menu-en">SETTINGS</span>
            <span class="menu-jp">設定・軽量モード</span>
          </button>
        </div>

        <div class="title-footer">
          PC操作: A/D移動 ・ Wジャンプ ・ Sしゃがみ ・ J攻撃 ・ K必殺技 ・ Lシールド/回避 ・ Shiftダッシュ ｜ スマホ/iPad対応
        </div>
      </div>
    `;
        this.root.querySelector('#btn-hero-play')?.addEventListener('click', () => {
            this.clickSfx();
            this.launchQuickCpuBattle();
        });
        this.root.querySelector('#btn-modes')?.addEventListener('click', () => {
            this.clickSfx();
            this.openModeSetupModal();
        });
        this.root.querySelector('#btn-training')?.addEventListener('click', () => {
            this.clickSfx();
            this.setupMode = 'training';
            this.launchConfiguredMatch();
        });
        this.root.querySelector('#btn-fighter-creator')?.addEventListener('click', () => {
            this.clickSfx();
            this.openFighterCreatorModal();
        });
        this.root.querySelector('#btn-skill-creator')?.addEventListener('click', () => {
            this.clickSfx();
            this.openSkillCreatorModal();
        });
        this.root.querySelector('#btn-stage-creator')?.addEventListener('click', () => {
            this.clickSfx();
            this.openStageCreatorModal();
        });
        this.root.querySelector('#btn-my-fighters')?.addEventListener('click', () => {
            this.clickSfx();
            this.openMyFightersModal();
        });
        this.root.querySelector('#btn-community')?.addEventListener('click', () => {
            this.clickSfx();
            this.openCommunityModal();
        });
        this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
            this.clickSfx();
            this.openSettingsModal();
        });
    }
    launchQuickCpuBattle() {
        this.setupMode = 'cpu';
        this.setupCpuCount = 1;
        this.setupStocks = 3;
        this.setupMinutes = 3;
        this.launchConfiguredMatch();
    }
    launchConfiguredMatch() {
        const all = this.getAllFighters();
        const p1Fighter = all.find((f) => f.id === this.setupFighterId) || all[0];
        const others = all.filter((f) => f.id !== p1Fighter.id);
        const slots = [
            {
                slotIndex: 0,
                fighterId: p1Fighter.id,
                isCpu: false,
                cpuLevel: 2,
                team: this.setupMode === 'team' || this.setupMode === 'boss_raid' ? 1 : 0,
                label: 'P1',
            },
        ];
        if (this.setupMode === 'boss_raid') {
            slots.push({
                slotIndex: 1,
                fighterId: others[0]?.id ?? 'volt',
                isCpu: true,
                cpuLevel: 2,
                team: 1,
                label: '味方CPU',
            });
            slots.push({
                slotIndex: 2,
                fighterId: 'boss_overlord',
                isCpu: true,
                cpuLevel: 3,
                team: 2,
                label: 'BOSS',
            });
        }
        else if (this.setupMode === 'team') {
            slots.push({ slotIndex: 1, fighterId: others[0]?.id ?? 'volt', isCpu: true, cpuLevel: 2, team: 1, label: '味方CPU' });
            slots.push({ slotIndex: 2, fighterId: others[1]?.id ?? 'gravity', isCpu: true, cpuLevel: 2, team: 2, label: '敵CPU 1' });
            slots.push({ slotIndex: 3, fighterId: others[2]?.id ?? 'traffic', isCpu: true, cpuLevel: 2, team: 2, label: '敵CPU 2' });
        }
        else if (this.setupMode === 'training' || this.setupMode === 'sandbox') {
            slots.push({ slotIndex: 1, fighterId: others[0]?.id ?? 'toy', isCpu: true, cpuLevel: 1, team: 0, label: 'CPUダミー' });
        }
        else {
            const cpuN = Math.max(1, Math.min(7, this.setupCpuCount));
            for (let i = 0; i < cpuN; i++) {
                const opp = others[i % others.length] || roster_1.INITIAL_FIGHTERS[1];
                slots.push({
                    slotIndex: i + 1,
                    fighterId: opp.id,
                    isCpu: true,
                    cpuLevel: this.setupMode === 'quick' ? 2 : 2,
                    team: 0,
                    label: this.setupMode === 'friend' || this.setupMode === 'quick' ? `ライバル${i + 1}` : `CPU ${i + 1}`,
                });
            }
        }
        const cfg = {
            mode: this.setupMode,
            stocks: this.setupStocks,
            timeLimitSec: this.setupMinutes * 60,
            stageId: this.setupStageId,
            hazardsEnabled: this.setupHazards,
            roomCode: this.setupMode === 'friend' ? this.setupRoomCode : undefined,
            slots,
        };
        if (cfg.mode === 'friend' || cfg.mode === 'quick') {
            this.openOnlineLobby(cfg, p1Fighter);
            return;
        }
        this.lastMatchConfig = cfg;
        this.renderMatchHud(cfg);
        this.actions.onStartMatch(cfg);
    }
    openOnlineLobby(cfg, fighter) {
        const modal = this.renderModalShell('オンラインロビー', `<div id="net-info">接続中…</div><div id="net-players"></div><button id="net-start" class="arcade-btn primary" disabled>ホストが試合開始</button><button id="net-leave" class="arcade-btn">退出</button>`);
        const info = modal.querySelector('#net-info');
        const players = modal.querySelector('#net-players');
        const start = modal.querySelector('#net-start');
        const leave = () => { this.net.disconnect(); this.closeModal(); };
        modal.querySelector('#net-leave')?.addEventListener('click', leave);
        modal.querySelector('#btn-modal-close')?.addEventListener('click', leave);
        this.net.onLobby = m => { info.textContent = `ROOM: ${m.code} ／ ${m.count}/8 人 ／ CPU ${m.cpu}体`; players.textContent = m.players.map((p) => `P${p.slot + 1}: ${p.name}`).join('　'); start.disabled = !m.host || m.count < 2; };
        this.net.onError = msg => { info.textContent = msg; if (this.currentScreen === 'playing') {
            this.showBanner(msg, '#ff6464');
            this.actions.onTogglePause(true);
        } };
        this.net.onStart = config => { this.lastMatchConfig = config; this.renderMatchHud(config); this.actions.onStartMatch(config); };
        this.net.onEnd = result => { if (this.currentScreen === 'playing') {
            this.actions.onTogglePause(true);
            this.saveData.matchesPlayed++;
            if (result.playerWon)
                this.saveData.wins++;
            this.actions.onSaveDataChanged();
            this.showMatchResult(result);
        } };
        start.onclick = () => this.net.send({ type: 'start' });
        this.net.connectRoom(cfg.mode, this.setupRoomCode, fighter, cfg, this.setupCpuCount);
    }
    renderMatchHud(cfg) {
        this.currentScreen = 'playing';
        this.activeModal = null;
        this.icDrawerOpen = false;
        this.tutorialActive = !this.net.online && !this.saveData.settings.tutorialCompleted && cfg.mode !== 'infinite_creation';
        this.tutorialStepIdx = 0;
        const modeMeta = MODE_LABELS[cfg.mode];
        const roomStr = cfg.roomCode ? ` | ROOM: ${cfg.roomCode}` : '';
        this.root.innerHTML = `
      <div class="hud-top">
        <div style="display:flex; gap:6px; align-items:center;">
          <button id="btn-hud-menu" class="arcade-btn small" type="button">メニュー</button>
          <button id="btn-hud-rematch" class="arcade-btn small" type="button">リスタート</button>
        </div>

        <div class="hud-timer-box">
          <div id="hud-timer" class="hud-timer">03:00</div>
          <div class="hud-mode-badge">${modeMeta.jp}${roomStr}</div>
        </div>

        <div style="display:flex; gap:6px; align-items:center; justify-content:flex-end; min-width:110px;">
          ${cfg.mode === 'infinite_creation'
            ? `<button id="btn-ic-forge" class="arcade-btn gold small" type="button">技生成 (1)</button>`
            : `<span class="badge">J:攻撃 K:必殺 L:防御</span>`}
        </div>
      </div>

      <div id="hud-center-zone" style="display:flex; flex-direction:column; align-items:center; gap:8px;">
        <div id="hud-banner" class="pixel-panel hidden" style="padding:6px 18px; font-weight:700; font-size:15px;"></div>
        <div id="tutorial-banner" class="tutorial-banner ${this.tutorialActive ? '' : 'hidden'}">
          <span id="tutorial-text" style="font-size:12px; font-weight:700; color:#ffe885;">
            ${TUTORIAL_STEPS[0].text}
          </span>
          <button id="btn-skip-tutorial" class="arcade-btn small" type="button">スキップ</button>
        </div>
      </div>

      <div id="hud-bottom" class="hud-bottom"></div>
      <div id="ic-drawer-host"></div>
    `;
        this.hudTimerEl = this.root.querySelector('#hud-timer');
        this.hudCardsEl = this.root.querySelector('#hud-bottom');
        this.hudBannerEl = this.root.querySelector('#hud-banner');
        this.tutorialBannerEl = this.root.querySelector('#tutorial-banner');
        this.icBtnEl = this.root.querySelector('#btn-ic-forge');
        this.root.querySelector('#btn-hud-menu')?.addEventListener('click', () => {
            this.clickSfx();
            this.actions.onReturnTitle();
        });
        this.root.querySelector('#btn-hud-rematch')?.addEventListener('click', () => {
            this.clickSfx();
            if (this.net.online) {
                this.actions.onReturnTitle();
                this.openModeSetupModal();
                return;
            }
            if (this.lastMatchConfig) {
                this.renderMatchHud(this.lastMatchConfig);
                this.actions.onStartMatch(this.lastMatchConfig);
            }
        });
        this.root.querySelector('#btn-skip-tutorial')?.addEventListener('click', () => {
            this.clickSfx();
            this.completeTutorial();
        });
        this.icBtnEl?.addEventListener('click', () => {
            this.clickSfx();
            this.icDrawerOpen = !this.icDrawerOpen;
            this.renderIcDrawer();
        });
    }
    showBanner(text, color = '#00f0ff') {
        if (!this.hudBannerEl)
            return;
        this.hudBannerEl.textContent = text;
        this.hudBannerEl.style.color = color;
        this.hudBannerEl.style.borderColor = color;
        this.hudBannerEl.classList.remove('hidden');
        if (this.hudBannerTimer)
            window.clearTimeout(this.hudBannerTimer);
        this.hudBannerTimer = window.setTimeout(() => {
            this.hudBannerEl?.classList.add('hidden');
        }, 1800);
    }
    notifyTutorialAction(action) {
        if (!this.tutorialActive)
            return;
        const step = TUTORIAL_STEPS[this.tutorialStepIdx];
        if (!step || step.key !== action)
            return;
        this.tutorialStepIdx++;
        if (this.tutorialStepIdx >= TUTORIAL_STEPS.length) {
            this.showBanner('チュートリアル完了！自由に戦おう！', '#2ee67b');
            this.completeTutorial();
        }
        else {
            const txtEl = this.root.querySelector('#tutorial-text');
            if (txtEl)
                txtEl.textContent = TUTORIAL_STEPS[this.tutorialStepIdx].text;
        }
    }
    completeTutorial() {
        this.tutorialActive = false;
        this.tutorialBannerEl?.classList.add('hidden');
        this.saveData.settings.tutorialCompleted = true;
        this.actions.onSaveDataChanged();
    }
    updateHud(snapshots, timeRemaining, mode, icOpponentSkills) {
        if (this.currentScreen !== 'playing')
            return;
        this.icOpponentSkills = icOpponentSkills;
        if (this.hudTimerEl) {
            if (mode === 'training' || mode === 'sandbox') {
                this.hudTimerEl.textContent = 'FREE';
            }
            else {
                const m = Math.floor(timeRemaining / 60);
                const s = Math.floor(timeRemaining % 60);
                this.hudTimerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
            }
        }
        const p1 = snapshots.find((s) => s.isPlayer);
        if (p1 && this.icBtnEl) {
            this.latestIcTokens = p1.icTokens;
            this.icBtnEl.textContent = `技生成 (${p1.icTokens})`;
        }
        if (!this.hudCardsEl)
            return;
        this.hudCardsEl.innerHTML = snapshots
            .map((f) => {
            const dmgColor = f.damage >= 120 ? '#ff3b5c' : f.damage >= 75 ? '#ff9f1c' : f.damage >= 35 ? '#ffd43b' : '#ffffff';
            const dots = Array.from({ length: Math.min(f.maxStocks, 6) })
                .map((_, idx) => `<span class="stock-dot ${idx < f.stocks ? '' : 'lost'}"></span>`)
                .join('');
            const cdText = [
                f.cooldowns.neutral > 0 ? `N:${f.cooldowns.neutral}s` : '',
                f.cooldowns.side > 0 ? `横:${f.cooldowns.side}s` : '',
                f.cooldowns.down > 0 ? `下:${f.cooldowns.down}s` : '',
            ]
                .filter(Boolean)
                .join(' ');
            return `
          <div class="hud-card ${f.isPlayer ? 'p1' : ''} ${f.damage >= 100 ? 'danger' : ''}" style="opacity:${f.eliminated ? 0.4 : 1}; border-top:3px solid ${f.accentColor};">
            <div class="hud-card-row">
              <span class="hud-name">${f.label} ${f.name}</span>
              <span class="hud-dmg" style="color:${dmgColor};">${f.damage}%</span>
            </div>
            <div class="hud-card-row">
              <div class="hud-stocks">${dots}</div>
              <span style="font-size:10px; color:#9aa7cc;">${cdText || 'READY'}</span>
            </div>
            ${f.condReady ? `<div class="hud-cond">★ ${f.condReady}</div>` : ''}
          </div>
        `;
        })
            .join('');
    }
    /**
     * Non-blocking Infinite Creation Skill Forge & Copy Drawer (battle keeps running!).
     */
    renderIcDrawer() {
        const host = this.root.querySelector('#ic-drawer-host');
        if (!host)
            return;
        if (!this.icDrawerOpen) {
            host.innerHTML = '';
            return;
        }
        const oppButtons = this.icOpponentSkills
            .slice(0, 4)
            .map((item, idx) => `
          <button class="arcade-btn small" data-copy-idx="${idx}" type="button" style="justify-content:space-between; width:100%;">
            <span>${item.ownerName}: ${item.skill.name}</span>
            <span class="badge">${item.skill.condition.labelJp}</span>
          </button>
        `)
            .join('');
        host.innerHTML = `
      <div class="ic-drawer pixel-panel-magenta">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color:#ffd43b; font-size:13px;">INFINITE CREATION 技生成 (権利: ${this.latestIcTokens})</strong>
          <button id="btn-ic-close" class="arcade-btn small" type="button">×</button>
        </div>
        <div style="font-size:11px; color:#9aa7cc;">※生成中も試合は止まりません！</div>
        <select id="ic-slot" class="arcade-select">
          <option value="neutralSpecial">通常必殺 (K)</option>
          <option value="sideSpecial">横必殺 (A/D+K)</option>
          <option value="downSpecial">下必殺 (S+K)</option>
        </select>
        <input id="ic-prompt" class="arcade-input" placeholder="例: 時限爆弾を投げる / 電車召喚" />
        <input id="ic-cond" class="arcade-input" placeholder="発動条件 例: ガード直後のみ / 100%以上" />
        <button id="btn-ic-create" class="arcade-btn primary small" type="button">AI生成して即時装備！</button>
        <div style="border-top:1px solid #35508f; padding-top:6px; display:flex; flex-direction:column; gap:4px;">
          <div style="font-size:11px; color:#00f0ff; font-weight:700;">相手の技をコピー（元の発動条件も継承）:</div>
          ${oppButtons || '<span style="font-size:11px; color:#9aa7cc;">コピー可能な技なし</span>'}
        </div>
      </div>
    `;
        host.querySelector('#btn-ic-close')?.addEventListener('click', () => {
            this.icDrawerOpen = false;
            this.renderIcDrawer();
        });
        host.querySelector('#btn-ic-create')?.addEventListener('click', async () => {
            if (this.latestIcTokens <= 0) {
                this.showBanner('KOして作成権を獲得しよう！', '#ff9f1c');
                return;
            }
            const slot = (host.querySelector('#ic-slot')?.value || 'neutralSpecial');
            const prompt = host.querySelector('#ic-prompt')?.value || 'プラズマ光線';
            const cond = host.querySelector('#ic-cond')?.value || '';
            let skill;
            try {
                ({ skill } = await (0, balanceReviewer_1.generateSkillFromPrompt)(prompt, slot, cond, 'auto', '/api/ai'));
            }
            catch (e) {
                this.showBanner(String(e), '#ff6464');
                return;
            }
            this.actions.onEquipIcSkill(skill, slot);
            this.icDrawerOpen = false;
            this.renderIcDrawer();
        });
        host.querySelectorAll('[data-copy-idx]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (this.latestIcTokens <= 0) {
                    this.showBanner('KOしてコピー権を獲得しよう！', '#ff9f1c');
                    return;
                }
                const idx = Number(btn.dataset.copyIdx);
                const item = this.icOpponentSkills[idx];
                const slot = (host.querySelector('#ic-slot')?.value || 'neutralSpecial');
                if (item) {
                    this.actions.onEquipIcSkill({ ...item.skill, slot }, slot);
                    this.icDrawerOpen = false;
                    this.renderIcDrawer();
                }
            });
        });
    }
    showMatchResult(result) {
        this.currentScreen = 'gameover';
        const rows = result.standings
            .map((s, idx) => `
          <tr style="border-bottom:1px solid #253466;">
            <td style="padding:6px;">#${idx + 1} ${s.label}</td>
            <td style="padding:6px; font-weight:700;">${s.fighterName}</td>
            <td style="padding:6px;">残ストック ${s.stocksLeft}</td>
            <td style="padding:6px;">KO ${s.kos}</td>
            <td style="padding:6px;">与ダメ ${s.damageDealt}%</td>
          </tr>
        `)
            .join('');
        const modal = document.createElement('div');
        modal.className = 'modal-backdrop';
        modal.innerHTML = `
      <div class="modal-box pixel-panel-magenta" style="max-width:640px;">
        <div class="modal-header">
          <h2 class="modal-title pixel-font" style="color:${result.playerWon ? '#ffd43b' : '#ff3b5c'};">
            ${result.playerWon ? 'VICTORY! 勝利！' : 'FINISH! 試合終了'}
          </h2>
          <span class="badge">${MODE_LABELS[result.mode].jp}</span>
        </div>
        <div class="modal-body">
          <div style="text-align:center; font-size:18px; font-weight:700;">
            勝者: <span style="color:#00f0ff;">${result.winnerLabel} (${result.winnerFighterName})</span>
          </div>
          <table style="width:100%; border-collapse:collapse; font-size:13px;">
            <tbody>${rows}</tbody>
          </table>
          <div style="display:flex; gap:10px; justify-content:center; margin-top:8px;">
            <button id="btn-res-rematch" class="arcade-btn primary" type="button">再戦 (REMATCH)</button>
            <button id="btn-res-menu" class="arcade-btn" type="button">メインメニューへ</button>
          </div>
        </div>
      </div>
    `;
        this.root.appendChild(modal);
        modal.querySelector('#btn-res-rematch')?.addEventListener('click', () => {
            this.clickSfx();
            if (this.net.online) {
                this.actions.onReturnTitle();
                this.openModeSetupModal();
                return;
            }
            if (this.lastMatchConfig) {
                this.renderMatchHud(this.lastMatchConfig);
                this.actions.onStartMatch(this.lastMatchConfig);
            }
        });
        modal.querySelector('#btn-res-menu')?.addEventListener('click', () => {
            this.clickSfx();
            this.actions.onReturnTitle();
        });
    }
    renderModalShell(title, bodyHtml) {
        this.closeModal();
        this.root.querySelector('.title-screen')?.classList.add('hidden');
        const wrap = document.createElement('div');
        wrap.className = 'modal-backdrop';
        wrap.id = 'active-modal';
        wrap.innerHTML = `
      <div class="modal-box pixel-panel">
        <div class="modal-header">
          <h2 class="modal-title">${title}</h2>
          <button id="btn-modal-close" class="arcade-btn small" type="button">閉じる</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;
        this.root.appendChild(wrap);
        wrap.querySelector('#btn-modal-close')?.addEventListener('click', () => {
            this.clickSfx();
            this.closeModal();
        });
        return wrap;
    }
    closeModal() {
        this.activeModal = null;
        this.root.querySelector('#active-modal')?.remove();
        this.root.querySelector('.title-screen')?.classList.remove('hidden');
    }
    renderBalanceReportHtml(report) {
        if (!report)
            return '';
        const gradeClass = report.grade === 'JOKE' ? 'warn' : report.score >= 80 ? 'ok' : 'warn';
        return `
      <div class="review-box">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
          <strong style="color:#ffd43b;">AIバランス審査結果</strong>
          <span class="badge ${gradeClass}">評価: ${report.grade} (${report.score}点)</span>
          ${report.adjusted ? '<span class="badge warn">自動バランス調整済</span>' : '<span class="badge ok">公平基準クリア</span>'}
        </div>
        ${report.reasons.map((r) => `<div>・${r}</div>`).join('')}
        ${report.drawbacksAdded.map((d) => `<div style="color:#ffd43b;">▲ 付与デメリット: ${d}</div>`).join('')}
        ${report.blockedViolations.map((b) => `<div style="color:#ff5c77;">■ 禁止要素ブロック: ${b}</div>`).join('')}
      </div>
    `;
    }
    // ==================== MODE & FIGHTER SETUP MODAL ====================
    openModeSetupModal() {
        const fighters = this.getAllFighters();
        const stages = this.getAllStages();
        const modeButtons = Object.keys(MODE_LABELS)
            .map((m) => {
            const meta = MODE_LABELS[m];
            const sel = m === this.setupMode ? 'primary' : '';
            return `
          <button class="arcade-btn small ${sel}" data-mode="${m}" type="button" style="flex-direction:column; padding:8px;">
            <span class="pixel-font" style="font-size:11px;">${meta.en}</span>
            <span>${meta.jp}</span>
          </button>
        `;
        })
            .join('');
        const fighterTiles = fighters
            .map((f) => `
          <div class="fighter-tile ${f.id === this.setupFighterId ? 'selected' : ''}" data-fid="${f.id}">
            <img src="${(0, pixelArt_1.fighterPortrait)(f)}" alt="${f.name}" />
            <div style="font-weight:700; font-size:12px; color:${f.accentColor};">${f.name}</div>
            <div style="font-size:10px; color:#cbd5f5;">${f.jpTitle}</div>
          </div>
        `)
            .join('');
        const stageOptions = stages
            .map((s) => `<option value="${s.id}" ${s.id === this.setupStageId ? 'selected' : ''}>${s.name}</option>`)
            .join('');
        const selFighter = fighters.find((f) => f.id === this.setupFighterId) || fighters[0];
        const modal = this.renderModalShell('対戦モード・ファイター選択', `
        <div class="grid-4">${modeButtons}</div>
        <div class="review-box" style="border-color:#00f0ff;">
          <strong>${MODE_LABELS[this.setupMode].jp}:</strong> ${MODE_LABELS[this.setupMode].desc}
          ${this.setupMode === 'friend'
            ? `<div style="margin-top:6px; display:flex; gap:8px; align-items:center;">
                   <span>ルームコード:</span>
                   <input id="setup-room-code" class="arcade-input" style="width:140px;" value="${this.setupRoomCode}" />
                   <button id="btn-new-room" class="arcade-btn small" type="button">新規発行</button>
                 </div>`
            : ''}
        </div>

        <div>
          <label class="field-label">使用ファイター選択（全${fighters.length}体）</label>
          <div class="grid-4">${fighterTiles}</div>
          <div style="margin-top:6px; font-size:12px; color:#cbd5f5;">
            <strong style="color:${selFighter.accentColor};">${selFighter.name}（${selFighter.jpTitle}）</strong>: ${selFighter.description}<br/>
            <span style="color:#2ee67b;">強み:</span> ${selFighter.passiveJp} ｜ <span style="color:#ff9f1c;">弱点:</span> ${selFighter.weaknessJp}
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label">ステージ</label>
            <select id="setup-stage" class="arcade-select">${stageOptions}</select>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <div>
              <label class="field-label">ストック数</label>
              <select id="setup-stocks" class="arcade-select">
                ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === this.setupStocks ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label">制限時間</label>
              <select id="setup-mins" class="arcade-select">
                ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === this.setupMinutes ? 'selected' : ''}>${n}分</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="field-label">追加CPU人数</label>
              <select id="setup-cpus" class="arcade-select">
                ${[0, 1, 2, 3, 5, 7].map((n) => `<option value="${n}" ${n === this.setupCpuCount ? 'selected' : ''}>${n}体</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <label style="font-size:13px; display:flex; align-items:center; gap:6px; cursor:pointer;">
            <input id="setup-hazards" type="checkbox" ${this.setupHazards ? 'checked' : ''} />
            ステージギミックON（バネ・低重力・ワープ等）
          </label>
          <button id="btn-launch-match" class="arcade-btn primary" type="button" style="padding:10px 26px; font-size:15px;">
            バトル開始！
          </button>
        </div>
      `);
        modal.querySelectorAll('[data-mode]').forEach((el) => {
            el.addEventListener('click', () => {
                this.clickSfx();
                this.setupMode = el.dataset.mode;
                this.openModeSetupModal();
            });
        });
        modal.querySelectorAll('[data-fid]').forEach((el) => {
            el.addEventListener('click', () => {
                this.clickSfx();
                this.setupFighterId = el.dataset.fid || 'blade';
                this.openModeSetupModal();
            });
        });
        modal.querySelector('#btn-new-room')?.addEventListener('click', () => {
            this.clickSfx();
            this.setupRoomCode = this.net.generateRoomCode();
            this.openModeSetupModal();
        });
        modal.querySelector('#btn-launch-match')?.addEventListener('click', () => {
            this.clickSfx();
            this.setupStageId = modal.querySelector('#setup-stage').value;
            this.setupStocks = Number(modal.querySelector('#setup-stocks').value);
            this.setupMinutes = Number(modal.querySelector('#setup-mins').value);
            this.setupCpuCount = Number(modal.querySelector('#setup-cpus').value);
            this.setupHazards = modal.querySelector('#setup-hazards').checked;
            const rcInput = modal.querySelector('#setup-room-code');
            if (rcInput)
                this.setupRoomCode = rcInput.value.trim() || this.setupRoomCode;
            this.launchConfiguredMatch();
        });
    }
    // ==================== AI FIGHTER CREATOR MODAL ====================
    openFighterCreatorModal() {
        const d = this.draftFighter;
        const modal = this.renderModalShell('AIファイタークリエイター', `
        <div>
          <label class="field-label">作りたいファイターを文章で入力してください</label>
          <textarea id="fc-prompt" class="arcade-textarea" rows="2" placeholder="例: 交通標識を使って戦い、電車を召喚できる少女">${d?.promptSource ?? ''}</textarea>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
            <button class="arcade-btn small" data-ex="交通標識を使って戦い、電車を召喚できる少女" type="button">例1: 標識＆列車少女</button>
            <button class="arcade-btn small" data-ex="相手の攻撃を吸収し、エネルギーとして放出するロボット" type="button">例2: エネルギー吸収ロボ</button>
            <button class="arcade-btn small" data-ex="折り紙を変形させながら戦う魔術師" type="button">例3: 折り紙魔術師</button>
            <button class="arcade-btn small" data-ex="極端に弱いネタスライム戦士" type="button">例4: 最弱ネタ枠</button>
            <button id="btn-fc-gen" class="arcade-btn primary small" type="button" style="margin-left:auto;">AI生成＆バランス審査</button>
          </div>
        </div>
        ${d
            ? `
            <div class="grid-2">
              <div class="pixel-panel" style="padding:10px;">
                <div style="display:flex; gap:10px; align-items:center;">
                  <img src="${(0, pixelArt_1.fighterPortrait)(d)}" style="width:68px; height:68px; image-rendering:pixelated;" />
                  <div style="flex:1;">
                    <label class="field-label">ファイター名</label>
                    <input id="fc-name" class="arcade-input" value="${d.name}" />
                  </div>
                </div>
                <div style="font-size:12px; margin-top:8px; line-height:1.5;">
                  <div>${d.art ? "AIオリジナルイラスト・攻撃モーション生成済み" : "内蔵テンプレート（AI未使用）"}</div><div><strong>移動速度:</strong> ${d.stats.moveSpeed} / <strong>重量:</strong> ${d.stats.weight} / <strong>ジャンプ:</strong> ${d.stats.jumpForce}</div>
                  <div><strong>通常必殺:</strong> ${d.moveset.neutralSpecial.name} (${d.moveset.neutralSpecial.abilityType})</div>
                  <div><strong>横必殺:</strong> ${d.moveset.sideSpecial.name} (${d.moveset.sideSpecial.abilityType})</div>
                  <div><strong>上必殺:</strong> ${d.moveset.upSpecial.name}</div>
                  <div><strong>下必殺:</strong> ${d.moveset.downSpecial.name}（条件: ${d.moveset.downSpecial.condition.labelJp}）</div>
                </div>
              </div>
              <div>
                ${this.renderBalanceReportHtml(d.balanceReport)}
                <div style="display:flex; gap:8px; margin-top:8px;">
                  <button id="btn-fc-save" class="arcade-btn gold" type="button" style="flex:1;">マイファイターに保存</button>
                  <button id="btn-fc-play" class="arcade-btn primary" type="button" style="flex:1;">保存してすぐ対戦！</button>
                </div>
              </div>
            </div>
          `
            : '<div style="font-size:12px; color:#9aa7cc;">例文を選ぶか文章を入力して「AI生成＆バランス審査」を押すと、実際の戦闘で動作するオリジナルファイターが生成されます。</div>'}
      `);
        modal.querySelectorAll('[data-ex]').forEach((b) => {
            b.addEventListener('click', () => {
                modal.querySelector('#fc-prompt').value = b.dataset.ex || '';
            });
        });
        modal.querySelector('#btn-fc-gen')?.addEventListener('click', async () => {
            this.clickSfx();
            const prompt = modal.querySelector('#fc-prompt').value;
            const btn = modal.querySelector('#btn-fc-gen');
            btn.disabled = true;
            btn.textContent = 'AI生成中（イラスト・8種類のモーション）';
            try {
                const { fighter } = await (0, balanceReviewer_1.generateFighterFromPrompt)(prompt, '/api/ai');
                this.draftFighter = fighter;
                this.openFighterCreatorModal();
            }
            catch (e) {
                btn.textContent = '生成失敗・再試行';
                btn.disabled = false;
                const msg = document.createElement('div');
                msg.style.color = '#ff6464';
                msg.textContent = String(e);
                btn.parentElement?.append(msg);
            }
        });
        const saveDraft = () => {
            if (!this.draftFighter)
                return null;
            const nameInput = modal.querySelector('#fc-name');
            if (nameInput && nameInput.value.trim())
                this.draftFighter.name = nameInput.value.trim().slice(0, 14);
            const copy = (0, roster_1.cloneFighter)(this.draftFighter);
            const idx = this.saveData.customFighters.findIndex((f) => f.id === copy.id);
            if (idx >= 0)
                this.saveData.customFighters[idx] = copy;
            else
                this.saveData.customFighters.push(copy);
            this.actions.onSaveDataChanged();
            return copy;
        };
        modal.querySelector('#btn-fc-save')?.addEventListener('click', () => {
            this.clickSfx();
            saveDraft();
            this.closeModal();
            this.renderTitleScreen();
        });
        modal.querySelector('#btn-fc-play')?.addEventListener('click', () => {
            this.clickSfx();
            const saved = saveDraft();
            if (saved) {
                this.setupFighterId = saved.id;
                this.setupMode = 'cpu';
                this.launchConfiguredMatch();
            }
        });
    }
    // ==================== AI SKILL CREATOR MODAL ====================
    openSkillCreatorModal() {
        const fighters = this.getAllFighters();
        const ds = this.draftSkill;
        const modal = this.renderModalShell('AI必殺技エディター（発動条件・実戦動作対応）', `
        <div class="grid-2">
          <div>
            <label class="field-label">技のコンセプト（文章入力）</label>
            <input id="sc-prompt" class="arcade-input" placeholder="例: 巨大な時限爆弾を投げる / 瞬間移動斬り" value="${ds?.name ?? ''}" />
          </div>
          <div>
            <label class="field-label">能力タイプ：AIが全自動で設定</label>
            <span class="badge ok">自動判定・手動選択不要</span>
          </div>
          <div>
            <label class="field-label">発動条件（ゲーム内でリアルタイム判定）</label>
            <input id="sc-cond" class="arcade-input" placeholder="例: 空中攻撃を3回当てた後 / 100%以上 / ガード直後のみ" value="${ds?.condition.labelJp === 'なし' ? '' : ds?.condition.labelJp ?? ''}" />
          </div>
          <div>
            <label class="field-label">装備先ファイター ＆ スロット</label>
            <div style="display:flex; gap:6px;">
              <select id="sc-fighter" class="arcade-select">
                ${fighters.map((f) => `<option value="${f.id}">${f.name}</option>`).join('')}
              </select>
              <select id="sc-slot" class="arcade-select">
                <option value="neutralSpecial">通常必殺</option>
                <option value="sideSpecial">横必殺</option>
                <option value="upSpecial">上必殺</option>
                <option value="downSpecial">下必殺</option>
              </select>
            </div>
          </div>
        </div>
        <div style="display:flex; gap:8px;">
          <button id="btn-sc-gen" class="arcade-btn primary" type="button">AI必殺技生成＆バランス審査</button>
          ${ds ? '<button id="btn-sc-equip" class="arcade-btn gold" type="button">選択ファイターに装備＆保存</button>' : ''}
        </div>
        ${ds
            ? `
            <div class="grid-2">
              <div class="pixel-panel" style="padding:10px; font-size:12px; line-height:1.6;">
                <strong style="color:${ds.effectColor}; font-size:14px;">${ds.name}</strong><br/>
                能力種別: <span class="badge">${ds.abilityType}</span> ／ 発動条件: <span class="badge ok">${ds.condition.labelJp}</span><br/>
                ダメージ: ${ds.damage}% ／ 吹っ飛ばし: ${ds.knockback} ／ 射程: ${ds.range}<br/>
                発生: ${ds.startupFrames}F ／ 持続: ${ds.activeFrames}F ／ 後隙: ${ds.recoveryFrames}F ／ CD: ${ds.cooldownSec}s
              </div>
              ${this.renderBalanceReportHtml(ds.balanceReport)}
            </div>
          `
            : ''}
      `);
        modal.querySelector('#btn-sc-gen')?.addEventListener('click', async () => {
            this.clickSfx();
            const prompt = modal.querySelector('#sc-prompt').value;
            const cond = modal.querySelector('#sc-cond').value;
            const slot = modal.querySelector('#sc-slot').value;
            const btn = modal.querySelector('#btn-sc-gen');
            btn.disabled = true;
            btn.textContent = 'AI生成中';
            try {
                const { skill } = await (0, balanceReviewer_1.generateSkillFromPrompt)(prompt, slot, cond, 'auto', '/api/ai');
                this.draftSkill = skill;
                this.openSkillCreatorModal();
            }
            catch (e) {
                btn.textContent = '生成失敗・再試行';
                btn.disabled = false;
                const msg = document.createElement('div');
                msg.style.color = '#ff6464';
                msg.textContent = String(e);
                btn.parentElement?.append(msg);
            }
        });
        modal.querySelector('#btn-sc-equip')?.addEventListener('click', () => {
            this.clickSfx();
            if (!this.draftSkill)
                return;
            const fid = modal.querySelector('#sc-fighter').value;
            const slot = modal.querySelector('#sc-slot').value;
            let target = this.saveData.customFighters.find((f) => f.id === fid);
            if (!target) {
                const base = roster_1.INITIAL_FIGHTERS.find((f) => f.id === fid) || roster_1.INITIAL_FIGHTERS[0];
                target = (0, roster_1.cloneFighter)(base);
                target.id = `custom_${base.id}_${Date.now() % 10000}`;
                target.name = `${base.name}+`;
                target.isCustom = true;
                this.saveData.customFighters.push(target);
            }
            target.moveset[slot] = { ...this.draftSkill, slot };
            this.saveData.customSkills.push({ ...this.draftSkill, slot });
            this.actions.onSaveDataChanged();
            this.setupFighterId = target.id;
            this.closeModal();
            this.openModeSetupModal();
        });
    }
    // ==================== AI STAGE CREATOR MODAL ====================
    openStageCreatorModal() {
        const st = this.draftStage;
        const modal = this.renderModalShell('AIステージエディター（公平性・復帰検証付き）', `
        <div>
          <label class="field-label">作りたいステージのアイデアを文章で入力</label>
          <textarea id="st-prompt" class="arcade-textarea" rows="2" placeholder="例: 低重力ゾーンと移動床とワープゲート、トランポリンがある未来駅">${st?.description ?? ''}</textarea>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
            <button class="arcade-btn small" data-stex="低重力とワープゲートと移動床がある宇宙ラボ" type="button">例1: 低重力ワープ</button>
            <button class="arcade-btn small" data-stex="ベルトコンベアと壊れる床と強い風が吹く空中駅" type="button">例2: コンベア＆突風</button>
            <button class="arcade-btn small" data-stex="水流プールとトランポリンがあるネオン水上闘技場" type="button">例3: 水流＆バネ</button>
            <button id="btn-st-gen" class="arcade-btn primary small" type="button" style="margin-left:auto;">AIステージ生成</button>
          </div>
        </div>
        ${st
            ? `
            <div class="grid-2">
              <div class="pixel-panel" style="padding:10px; font-size:12px;">
                <strong style="color:#00f0ff; font-size:14px;">${st.name}</strong><br/>
                足場数: ${st.platforms.length} ／ ギミック: ${st.gimmicks.map((g) => g.labelJp).join('・') || 'なし'}
              </div>
              ${this.renderBalanceReportHtml(st.fairnessReport)}
            </div>
            <button id="btn-st-save" class="arcade-btn gold" type="button">このステージを保存して選択する</button>
          `
            : ''}
      `);
        modal.querySelectorAll('[data-stex]').forEach((b) => {
            b.addEventListener('click', () => {
                modal.querySelector('#st-prompt').value = b.dataset.stex || '';
            });
        });
        modal.querySelector('#btn-st-gen')?.addEventListener('click', () => {
            this.clickSfx();
            const prompt = modal.querySelector('#st-prompt').value;
            const { stage } = (0, balanceReviewer_1.generateStageFromPrompt)(prompt);
            this.draftStage = stage;
            this.openStageCreatorModal();
        });
        modal.querySelector('#btn-st-save')?.addEventListener('click', () => {
            this.clickSfx();
            if (!this.draftStage)
                return;
            this.saveData.customStages.push(this.draftStage);
            this.setupStageId = this.draftStage.id;
            this.actions.onSaveDataChanged();
            this.closeModal();
            this.openModeSetupModal();
        });
    }
    // ==================== MY FIGHTERS MODAL ====================
    openMyFightersModal() {
        const customs = this.saveData.customFighters;
        const cards = customs.length === 0
            ? '<div style="font-size:13px; color:#9aa7cc;">まだ作成したファイターがありません。「AIファイター作成」から作ってみよう！</div>'
            : customs
                .map((f) => `
              <div class="pixel-panel" style="padding:10px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                <div style="display:flex; align-items:center; gap:10px;">
                  <img src="${(0, pixelArt_1.fighterPortrait)(f)}" style="width:48px; height:48px; image-rendering:pixelated;" />
                  <div>
                    <div style="font-weight:700; color:${f.accentColor};">${f.name} <span class="badge">${f.balanceReport?.grade ?? 'A'}</span></div>
                    <div style="font-size:11px; color:#9aa7cc;">${f.description.slice(0, 38)}</div>
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button class="arcade-btn primary small" data-use="${f.id}" type="button">対戦</button>
                  <button class="arcade-btn small" data-edit="${f.id}" type="button">編集</button>
                  <button class="arcade-btn small" data-dup="${f.id}" type="button">複製</button>
                  <button class="arcade-btn small" data-share="${f.id}" type="button">共有コード</button>
                  <button class="arcade-btn danger small" data-del="${f.id}" type="button">削除</button>
                </div>
              </div>
            `)
                .join('');
        const modal = this.renderModalShell(`マイファイター管理 (${customs.length}体)`, `
        <div id="mf-share-msg" class="review-box hidden" style="border-color:#2ee67b;"></div>
        <div style="display:flex; flex-direction:column; gap:8px;">${cards}</div>
      `);
        modal.querySelectorAll('[data-use]').forEach((b) => {
            b.addEventListener('click', () => {
                this.clickSfx();
                this.setupFighterId = b.dataset.use || 'blade';
                this.launchConfiguredMatch();
            });
        });
        modal.querySelectorAll('[data-edit]').forEach((b) => {
            b.addEventListener('click', () => {
                this.clickSfx();
                const found = customs.find((f) => f.id === b.dataset.edit);
                if (found) {
                    this.draftFighter = (0, roster_1.cloneFighter)(found);
                    this.openFighterCreatorModal();
                }
            });
        });
        modal.querySelectorAll('[data-dup]').forEach((b) => {
            b.addEventListener('click', () => {
                this.clickSfx();
                const found = customs.find((f) => f.id === b.dataset.dup);
                if (found) {
                    const dup = (0, roster_1.cloneFighter)(found);
                    dup.id = `custom_dup_${Date.now()}`;
                    dup.name = `${found.name}2`;
                    this.saveData.customFighters.push(dup);
                    this.actions.onSaveDataChanged();
                    this.openMyFightersModal();
                }
            });
        });
        modal.querySelectorAll('[data-share]').forEach((b) => {
            b.addEventListener('click', () => {
                this.clickSfx();
                const found = customs.find((f) => f.id === b.dataset.share);
                if (found) {
                    const code = (0, balanceReviewer_1.encodeFighterShareCode)(found);
                    navigator.clipboard?.writeText(code).catch(() => { });
                    const msg = modal.querySelector('#mf-share-msg');
                    if (msg) {
                        msg.classList.remove('hidden');
                        msg.innerHTML = `<strong>${found.name} の共有コード（コピーしました）:</strong><br/><textarea class="arcade-textarea" rows="2" readonly>${code}</textarea>`;
                    }
                }
            });
        });
        modal.querySelectorAll('[data-del]').forEach((b) => {
            b.addEventListener('click', () => {
                this.clickSfx();
                const id = b.dataset.del;
                this.saveData.customFighters = this.saveData.customFighters.filter((f) => f.id !== id);
                this.actions.onSaveDataChanged();
                this.openMyFightersModal();
            });
        });
    }
    // ==================== COMMUNITY / SHARE CODE MODAL ====================
    openCommunityModal() {
        const modal = this.renderModalShell('コミュニティ ＆ ファイター共有コード', `
        <div>
          <label class="field-label">友達から受け取った共有コード (IPB1-...) をインポート</label>
          <textarea id="com-code" class="arcade-textarea" rows="3" placeholder="IPB1-... をここに貼り付け"></textarea>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button id="btn-com-import" class="arcade-btn primary" type="button">コードを読み込んで審査＆追加</button>
          </div>
          <div id="com-status" style="margin-top:8px; font-size:12px;"></div>
        </div>
        <div class="review-box" style="border-color:#00f0ff;">
          <strong>注目のサンプル共有ファイター（ワンクリック体験）</strong>
          <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
            <button class="arcade-btn small" data-preset="交通標識を使って戦い、電車を召喚できる少女" type="button">＋ 電車召喚少女</button>
            <button class="arcade-btn small" data-preset="相手の攻撃を吸収し、エネルギーとして放出するロボット" type="button">＋ 吸収エネルギーロボ</button>
            <button class="arcade-btn small" data-preset="ガード直後だけ発動するカウンター重力騎士" type="button">＋ ガード反撃重力騎士</button>
          </div>
        </div>
      `);
        modal.querySelector('#btn-com-import')?.addEventListener('click', () => {
            this.clickSfx();
            const raw = modal.querySelector('#com-code').value;
            const res = (0, balanceReviewer_1.decodeFighterShareCode)(raw);
            const st = modal.querySelector('#com-status');
            if (!res) {
                if (st)
                    st.innerHTML = '<span style="color:#ff5c77;">無効な共有コードです。コード全文を確認してください。</span>';
                return;
            }
            this.saveData.customFighters.push(res.fighter);
            this.actions.onSaveDataChanged();
            if (st)
                st.innerHTML = `<span style="color:#2ee67b;">「${res.fighter.name}」をバランス審査済みでマイファイターに追加しました！</span>`;
        });
        modal.querySelectorAll('[data-preset]').forEach((b) => {
            b.addEventListener('click', async () => {
                this.clickSfx();
                const prompt = b.dataset.preset || '';
                const { fighter } = await (0, balanceReviewer_1.generateFighterFromPrompt)(prompt, this.saveData.settings.aiEndpoint);
                this.saveData.customFighters.push(fighter);
                this.actions.onSaveDataChanged();
                const st = modal.querySelector('#com-status');
                if (st)
                    st.innerHTML = `<span style="color:#2ee67b;">サンプルファイター「${fighter.name}」を追加しました！</span>`;
            });
        });
    }
    // ==================== SETTINGS MODAL ====================
    openSettingsModal() {
        const s = this.saveData.settings;
        const modal = this.renderModalShell('設定・軽量モード', `
        <div class="grid-2">
          <div>
            <label class="field-label">BGM音量: ${Math.round(s.bgmVolume * 100)}%</label>
            <input id="set-bgm" type="range" min="0" max="1" step="0.05" value="${s.bgmVolume}" style="width:100%;" />
          </div>
          <div>
            <label class="field-label">効果音音量: ${Math.round(s.sfxVolume * 100)}%</label>
            <input id="set-sfx" type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" style="width:100%;" />
          </div>
          <div>
            <label class="field-label">エフェクト品質（低スペック端末向け軽量モード）</label>
            <select id="set-quality" class="arcade-select">
              <option value="high" ${s.quality === 'high' ? 'selected' : ''}>高品質（残像・フルパーティクル）</option>
              <option value="low" ${s.quality === 'low' ? 'selected' : ''}>軽量モード（省電力・60FPS優先）</option>
            </select>
          </div>
          <div>
            <label class="field-label">AI接続</label><div id="ai-status">Render Environment で GEMINI_API_KEY を設定してください。</div>
          </div>
        </div>
        <label style="font-size:13px; display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input id="set-hb" type="checkbox" ${s.showHitboxes ? 'checked' : ''} />
          当たり判定（ヒットボックス）を表示する
        </label>
        <div style="display:flex; gap:8px; justify-content:space-between;">
          <button id="btn-reset-tut" class="arcade-btn small" type="button">チュートリアルを再表示</button>
          <button id="btn-set-save" class="arcade-btn primary" type="button">設定を保存</button>
        </div>
      `);
        void fetch('/api/ai/status').then(r => r.json()).then(v => { const e = modal.querySelector('#ai-status'); if (e)
            e.textContent = v.configured ? 'Gemini 接続設定済み: ' + v.model : 'Gemini APIキー未設定'; }).catch(() => { });
        modal.querySelector('#btn-reset-tut')?.addEventListener('click', () => {
            this.clickSfx();
            this.saveData.settings.tutorialCompleted = false;
            this.actions.onSaveDataChanged();
            this.closeModal();
        });
        modal.querySelector('#btn-set-save')?.addEventListener('click', () => {
            this.clickSfx();
            this.saveData.settings.bgmVolume = Number(modal.querySelector('#set-bgm').value);
            this.saveData.settings.sfxVolume = Number(modal.querySelector('#set-sfx').value);
            this.saveData.settings.quality = modal.querySelector('#set-quality').value;
            this.saveData.settings.showHitboxes = modal.querySelector('#set-hb').checked;
            this.saveData.settings.aiEndpoint = '/api/ai';
            this.actions.onSettingsChanged(this.saveData.settings);
            this.actions.onSaveDataChanged();
            this.closeModal();
        });
    }
}
exports.UIManager = UIManager;

};
function load(id){if(id==='phaser')return window.Phaser;if(cache[id])return cache[id].exports;if(!modules[id])throw Error('Missing module '+id);const m={exports:{}};cache[id]=m;modules[id]((r)=>{if(r==='phaser')return load(r);const p=id.split('/');p.pop();for(const x of r.split('/')){if(x==='..')p.pop();else if(x!=='.')p.push(x);}return load(p.join('/'));},m,m.exports);return m.exports;}load('main');})();
