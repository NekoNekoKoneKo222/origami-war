import asyncio, json, math, os, random, secrets, time, re
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlparse
from aiohttp import web, ClientSession, ClientTimeout
import gemini

ROOT=Path(__file__).resolve().parent
DT=1/30; W=1000; GROUND=390; MAX_ROUNDS=19
PORT=int(os.getenv('PORT','3031')); HOST=os.getenv('HOST','127.0.0.1')
API_KEY=os.getenv('AI_API_KEY',''); API_BASE=os.getenv('AI_BASE_URL','https://api.openai.com/v1').rstrip('/'); API_MODEL=os.getenv('AI_MODEL','')
PRIVATE=json.loads(gemini.CONFIG.read_text(encoding='utf-8')) if gemini.CONFIG.exists() else {}
GEMINI_KEY=os.getenv('GEMINI_API_KEY',PRIVATE.get('gemini_key','')); GEMINI_MODEL=os.getenv('GEMINI_MODEL',PRIVATE.get('gemini_model','')); ACCESS_CODE=os.getenv('ACCESS_CODE',PRIVATE.get('access_code',''))
if GEMINI_KEY and (not ACCESS_CODE or not re.fullmatch(r'gemini-[a-z0-9.-]+',GEMINI_MODEL)):raise RuntimeError('Invalid private_config.json; run setup_gemini.bat')
def ai_enabled():return bool(GEMINI_KEY and GEMINI_MODEL or API_MODEL and (API_KEY or API_BASE.startswith(('http://localhost:','http://127.0.0.1:'))))
EFFECTS={'hit':('近接攻撃',24),'projectile':('飛び道具',20),'burst':('周囲攻撃',18),'heal':('自己回復',12),'shield':('防御',18),'dash':('突進移動',140),'pull':('引き寄せ',100),'push':('吹き飛ばし',125),'slow':('減速',1.4),'swap':('位置交換',1),'jump':('上昇',220),'nothing':('何も起きない',0)}
CONDITIONS={'jump_count':('ジャンプ回数',1,5),'direction_changes':('左右切替回数',1,6),'hp_below':('HPが指定値以下',15,95),'idle_seconds':('停止秒数',0.5,5),'no_attack_seconds':('攻撃しない秒数',0.5,6),'airborne':('空中にいる',1,1),'grounded':('地上にいる',1,1),'near':('相手との距離が指定値以下',50,250),'far':('相手との距離が指定値以上',150,650),'behind':('相手の背後にいる',1,1),'hit_count':('通常攻撃命中回数',1,3),'hurt_count':('被弾回数',1,4),'failed_count':('技の不発回数',1,4),'trailing':('勝利数が相手より少ない',1,1),'skill_used':('技発動回数',1,4)}
# trailing is not available as the only condition: can become impossible at equal score; disallow it for guaranteed symmetry.
CONDITIONS.pop('trailing')
class Invalid(ValueError): pass

def num(v,lo,hi):
    if isinstance(v,bool) or not isinstance(v,(int,float)) or not lo<=v<=hi or not math.isfinite(v): raise Invalid('数値が許容範囲外です')
    return float(v)

def validate(raw):
    if not isinstance(raw,dict): raise Invalid('技の形式が不正です')
    name=raw.get('name',''); es=raw.get('effects'); cs=raw.get('conditions')
    if not isinstance(name,str) or not 1<=len(name.strip())<=32: raise Invalid('技名は1～32文字です')
    if not isinstance(es,list) or not 1<=len(es)<=2 or not isinstance(cs,list) or not 1<=len(cs)<=3: raise Invalid('効果1～2個、条件1～3個が必要です')
    effects=[]; conditions=[]; power=0; seen=set()
    for e in es:
        if not isinstance(e,dict) or not isinstance(e.get('type'),str) or e['type'] not in EFFECTS or e['type'] in seen: raise Invalid('未対応または重複した効果です')
        k=e['type']; cap=EFFECTS[k][1]; v=num(e.get('value'),0,cap); seen.add(k); effects.append({'type':k,'value':v}); power+=v/cap if cap else 0
    if power>1.00001: raise Invalid('効果の合計が強すぎます。数値を下げてください')
    seen=set()
    for c in cs:
        if not isinstance(c,dict) or not isinstance(c.get('type'),str) or c['type'] not in CONDITIONS or c['type'] in seen: raise Invalid('未対応または重複した条件です')
        k=c['type']; _,lo,hi=CONDITIONS[k]; v=num(c.get('value'),lo,hi)
        if k.endswith('_count') or k=='direction_changes' or k=='skill_used':
            if v!=int(v): raise Invalid('回数は整数にしてください')
        seen.add(k); conditions.append({'type':k,'value':v})
    if {'airborne','grounded'}<=seen or {'idle_seconds','airborne'}<=seen: raise Invalid('同時に満たせない条件です')
    vals={c['type']:c['value'] for c in conditions}
    if 'near' in vals and 'far' in vals and vals['near']<=vals['far']: raise Invalid('距離条件が矛盾しています')
    # Strong moves cost more, even with difficult conditions. No minimum power.
    return {'name':name.strip(),'effects':effects,'conditions':conditions,'power':round(power,3),'cost':round(8+27*power),'cooldown':round(2+4*power,1)}

def describe(s):
    return ' ＋ '.join(EFFECTS[e['type']][0]+(f" {e['value']:g}" if e['type']!='nothing' else '') for e in s['effects'])

def condition_text(c): return CONDITIONS[c['type']][0]+('' if CONDITIONS[c['type']][1]==CONDITIONS[c['type']][2] else f" {c['value']:g}")

async def generate(prompt):
    if not ai_enabled(): raise Invalid('AI未設定です。手動エディターを利用するか、サーバーのAI設定を行ってください。')
    spec={'effects':{k:{'label':v[0],'max':v[1]} for k,v in EFFECTS.items()},'conditions':{k:{'label':v[0],'min':v[1],'max':v[2]} for k,v in CONDITIONS.items()}}
    system='You design fair 2D game skills. Output ONLY JSON object {"name":"short Japanese name","effects":[{"type":"hit","value":10}],"conditions":[{"type":"jump_count","value":2}]}. Use 1-2 allowed effects and 1-3 allowed conditions AND. Never encode conditions in the name. No code. Sum of each effect value/max must be <=1 (nothing=0). Weak or zero effects are allowed, never buff a requested weak move. Reject impossible, unsupported, or excessively strong requests with {"error":"Japanese reason"} instead of pretending they work. Each player must be able to satisfy conditions. Allowed types and limits: '+json.dumps(spec,ensure_ascii=False)
    headers={'Authorization':'Bearer '+API_KEY} if API_KEY else {}
    try:
        async with ClientSession(timeout=ClientTimeout(total=40)) as sess:
            if GEMINI_KEY:
                async with sess.post(gemini.BASE+'/models/'+GEMINI_MODEL+':generateContent',headers={'x-goog-api-key':GEMINI_KEY},json=gemini.payload(system,prompt),allow_redirects=False) as res:
                    if res.status!=200:raise Invalid(f'Gemini HTTP {res.status}: '+gemini.explain(res.status))
                    content=gemini.content(await res.json())
            else:
                async with sess.post(API_BASE+'/chat/completions',headers=headers,json={'model':API_MODEL,'messages':[{'role':'system','content':system},{'role':'user','content':prompt}],'temperature':0.2,'max_tokens':600},allow_redirects=False) as res:
                    if res.status!=200: raise Invalid(f'AI接続エラー HTTP {res.status}。設定を確認してください')
                    data=await res.json(); content=data['choices'][0]['message']['content'].strip()
        if content.startswith('```'): content=re.sub(r'^```(?:json)?\s*|\s*```$','',content)
        result=json.loads(content)
        if isinstance(result,dict) and 'error' in result: raise Invalid(str(result['error'])[:160])
        return validate(result)
    except Invalid: raise
    except RuntimeError as e:raise Invalid(str(e)) from None
    except Exception: raise Invalid('AIから有効な技データを取得できませんでした。再試行してください。')

@dataclass
class Player:
    name:str; token:str=field(default_factory=lambda:secrets.token_urlsafe(24)); ws:object=None; x:float=180; y:float=GROUND; vx:float=0; vy:float=0; face:int=1; hp:float=100; energy:float=100; shield:float=0; slow:float=0; direction:int=0; jump:bool=False; attack:bool=False; pending:str=''; last_input:float=0; last_attack:float=-99; global_cd:float=0; cd:dict=field(default_factory=dict); counts:dict=field(default_factory=dict); idle:float=0; last_dir:int=0; wins:int=0; disconnected:float=0; draft:dict|None=None; busy:bool=False; next_ai:float=0; send_busy:bool=False; ai_attempts:int=0
    def reset(self,i):
        self.x=180 if i==0 else 820; self.y=GROUND; self.vx=self.vy=0; self.face=1 if i==0 else -1; self.hp=self.energy=100; self.shield=self.slow=0; self.direction=0; self.jump=self.attack=False; self.pending=''; self.last_attack=-99; self.global_cd=0; self.cd={}; self.counts={k:0 for k in ('jump_count','direction_changes','hit_count','hurt_count','failed_count','skill_used')}; self.idle=0; self.last_dir=0; self.last_input=0

class Room:
    def __init__(self,code,cpu=False):
        self.code=code; self.cpu=cpu; self.players=[]; self.skills=[]; self.turn=1; self.creator=random.randrange(2) if not cpu else 0; self.phase='waiting'; self.t=0; self.left=0; self.projectiles=[]; self.events=[]; self.result=''; self.updated=time.monotonic(); self.seq=0; self.bot_next=0
    def begin(self): self.phase='create'; self.result=''; self.updated=time.monotonic(); self.players[self.creator].ai_attempts=0; self.players[self.creator].draft=None
    def add_skill(self,s):
        s={**s,'id':str(self.turn),'owner':self.creator,'turn':self.turn}; self.skills.append(s); self.players[self.creator].draft=None; self.start_fight()
    def start_fight(self):
        for i,p in enumerate(self.players): p.reset(i)
        self.projectiles=[]; self.events=[]; self.phase='fight'; self.left=35; self.t=0; self.bot_next=0; self.result=''
    def available(self,s,i): return s['turn']<self.turn or s['owner']==i
    def event(self,k,x,y,**kw): self.seq+=1; self.events.append({'id':self.seq,'kind':k,'x':round(x),'y':round(y),**kw}); self.events=self.events[-24:]
    def damage(self,p,q,amount):
        if amount<=0:return
        absorbed=min(q.shield,amount); q.shield-=absorbed; actual=amount-absorbed; q.hp=max(0,q.hp-actual); q.counts['hurt_count']+=1; self.event('hit',q.x,q.y-28,amount=round(actual,1));
    def check(self,s,p,q):
        for c in s['conditions']:
            k,v=c['type'],c['value']; dist=abs(p.x-q.x)
            ok=(p.counts[k]>=v if k in p.counts else {'hp_below':p.hp<=v,'idle_seconds':p.idle>=v,'no_attack_seconds':self.t-max(0,p.last_attack)>=v,'airborne':p.y<GROUND-2,'grounded':p.y>=GROUND-2,'near':dist<=v,'far':dist>=v,'behind':(p.x-q.x)*q.face<0}.get(k,False))
            if not ok:return False
        return True
    def activate(self,i,s):
        p,q=self.players[i],self.players[1-i]
        if not self.available(s,i) or self.t<p.global_cd or self.t<p.cd.get(s['id'],0) or p.energy<s['cost']: return
        p.global_cd=self.t+.65
        if not self.check(s,p,q):
            p.counts['failed_count']+=1; self.event('fail',p.x,p.y-30,player=i); return
        p.energy-=s['cost']; p.cd[s['id']]=self.t+s['cooldown']; p.last_attack=self.t; p.counts['skill_used']+=1
        self.event('skill',p.x,p.y-25,player=i,skill=s['id']); dist=abs(p.x-q.x); close=abs(p.y-q.y)<65
        for e in s['effects']:
            k,v=e['type'],e['value']; sign=1 if q.x>=p.x else -1
            if k=='hit' and dist<=105 and close and sign==p.face:self.damage(p,q,v)
            elif k=='burst' and dist<=145 and close:self.damage(p,q,v)
            elif k=='projectile' and v>0 and len(self.projectiles)<20:self.projectiles.append({'id':self.seq,'owner':i,'x':p.x+p.face*22,'y':p.y-22,'vx':p.face*480,'value':v,'ttl':1.5})
            elif k=='heal':p.hp=min(100,p.hp+v)
            elif k=='shield':p.shield=max(p.shield,v)
            elif k=='dash':p.x+=p.face*v
            elif k=='pull' and dist<=260 and close:q.x-=sign*min(v,max(0,dist-28))
            elif k=='push' and dist<=160 and close:q.x+=sign*v
            elif k=='slow' and dist<=190 and close:q.slow=max(q.slow,v)
            elif k=='swap' and v>=1 and dist<=320:p.x,q.x=q.x,p.x
            elif k=='jump' and v>0:p.vy=-v
        for a in (p,q):a.x=max(24,min(W-24,a.x))
    def bot(self):
        p,q=self.players[1],self.players[0]; d=q.x-p.x; p.direction=(1 if d>0 else -1) if abs(d)>55 else 0; p.last_input=time.monotonic(); p.attack=abs(d)<75
        if self.t>=self.bot_next:
            self.bot_next=self.t+random.uniform(.4,1.1); p.jump=random.random()<.28
            own=[s for s in self.skills if s['owner']==1 and self.available(s,1)]; other=[s for s in self.skills if s['owner']==0 and self.available(s,1)]
            options=own+other
            if options:p.pending=random.choice(options)['id'] # never reads enemy condition to choose
    def tick(self):
        if self.phase!='fight' or any(p.ws is None for i,p in enumerate(self.players) if not (self.cpu and i==1)):return
        self.t+=DT; self.left=max(0,self.left-DT)
        if self.cpu:self.bot()
        for i,p in enumerate(self.players):
            if time.monotonic()-p.last_input>.7:p.direction=0;p.attack=False;p.jump=False;p.pending=''
            p.energy=min(100,p.energy+DT*10); p.slow=max(0,p.slow-DT); p.shield=max(0,p.shield-DT*4)
            if p.direction:
                if p.last_dir and p.last_dir!=p.direction:p.counts['direction_changes']+=1
                p.last_dir=p.direction; p.face=p.direction; p.idle=0
            else:p.idle+=DT
            p.vx=p.direction*(125 if p.slow else 245); p.x=max(24,min(W-24,p.x+p.vx*DT))
            if p.jump and p.y>=GROUND-1:p.vy=-410;p.counts['jump_count']+=1
            p.jump=False; p.vy+=950*DT;p.y+=p.vy*DT
            if p.y>=GROUND:p.y=GROUND;p.vy=0
            q=self.players[1-i]
            if p.attack and self.t>=p.global_cd and self.t-p.last_attack>=.48:
                p.last_attack=self.t;p.global_cd=self.t+.32;self.event('slash',p.x,p.y-22,player=i,face=p.face)
                if abs(q.x-p.x)<=78 and abs(q.y-p.y)<48 and (q.x-p.x)*p.face>=-8:self.damage(p,q,7);p.counts['hit_count']+=1
            if p.pending:
                s=next((s for s in self.skills if s['id']==p.pending),None);p.pending=''
                if s:self.activate(i,s)
        live=[]
        for b in self.projectiles:
            b['x']+=b['vx']*DT;b['ttl']-=DT;q=self.players[1-b['owner']]
            if abs(b['x']-q.x)<24 and abs(b['y']-(q.y-22))<28:self.damage(self.players[b['owner']],q,b['value'])
            elif b['ttl']>0 and 0<b['x']<W:live.append(b)
        self.projectiles=live
        a,b=self.players
        if a.hp<=0 or b.hp<=0 or self.left<=0:
            if abs(a.hp-b.hp)<.001:self.phase='result';self.result='引き分け：同じターンを再戦';self.updated=time.monotonic();return
            winner=0 if a.hp>b.hp else 1;self.players[winner].wins+=1;self.result=self.players[winner].name+' の勝利';self.phase='finished' if self.players[winner].wins>=10 else 'result';self.updated=time.monotonic()
    def next(self):
        if self.phase!='result' or any(p.ws is None for i,p in enumerate(self.players) if not(self.cpu and i==1)):return
        if self.result.startswith('引き分け'):self.start_fight();return
        self.turn+=1;self.creator=1-self.creator;self.begin()
    def view(self,i):
        p=self.players[i]; skills=[]
        for s in self.skills:
            if not self.available(s,i):continue
            row={k:s[k] for k in ('id','name','effects','cost','cooldown','owner')};row['description']=describe(s);row['remaining']=round(max(0,p.cd.get(s['id'],0)-self.t),1)
            if s['owner']==i:row['conditions']=[condition_text(c) for c in s['conditions']];row['ready']=self.check(s,p,self.players[1-i]) if self.phase=='fight' else False
            skills.append(row)
        return {'type':'state','code':self.code,'me':i,'phase':self.phase,'turn':self.turn,'creator':self.creator,'left':round(self.left,2),'result':self.result,'paused':any(q.ws is None for j,q in enumerate(self.players) if not(self.cpu and j==1)) and len(self.players)==2,'players':[{'name':q.name,'x':round(q.x,1),'y':round(q.y,1),'vx':q.vx,'vy':q.vy,'face':q.face,'hp':round(q.hp,1),'energy':round(q.energy,1),'shield':round(q.shield,1),'wins':q.wins} for q in self.players],'skills':skills,'projectiles':[{k:b[k] for k in ('id','x','y','owner')} for b in self.projectiles],'events':self.events[-12:] if self.phase=='fight' else []}

ROOMS={}; CONNECTIONS=set(); AI_JOBS=0; AI_TIMES=[]
def context_validate(s,r):
    if r.turn==1 and any(c['type']=='skill_used' for c in s['conditions']):raise Invalid('最初のターンでは別の技がないため、技発動回数を条件にできません')
    return s
async def send(p,data):
    if p.ws is not None and not p.ws.closed:
        try: await asyncio.wait_for(p.ws.send_json(data),.5)
        except Exception: await p.ws.close()
async def snapshot(room,i):
    p=room.players[i]
    try:await send(p,room.view(i))
    finally:p.send_busy=False
async def loop(app):
    n=0;target=time.monotonic()
    while True:
        target+=DT; now=time.monotonic(); n+=1
        for code,r in list(ROOMS.items()):
            if now-r.updated>1800 and r.phase!='fight' or any(p.disconnected and now-p.disconnected>120 for p in r.players):
                ROOMS.pop(code,None)
                for p in r.players:
                    if p.ws:asyncio.create_task(p.ws.close())
                continue
            if r.phase=='create' and r.cpu and r.creator==1 and r.players[0].ws:
                typ=random.choice(['hit','projectile','heal','burst','push']); cap=EFFECTS[typ][1]; r.add_skill(validate({'name':'CPU・'+EFFECTS[typ][0],'effects':[{'type':typ,'value':round(cap*.7,1)}],'conditions':[{'type':random.choice(['grounded','airborne']),'value':1}]}))
            r.tick()
            if n%2==0:
                for i,p in enumerate(r.players):
                    if p.ws and not p.send_busy:p.send_busy=True;asyncio.create_task(snapshot(r,i))
        await asyncio.sleep(max(0,target-time.monotonic()))
        if target<time.monotonic()-.2:target=time.monotonic()

async def socket(request):
    global AI_JOBS
    origin=request.headers.get('Origin',''); host=request.host
    if origin and urlparse(origin).netloc!=host:raise web.HTTPForbidden()
    if len(CONNECTIONS)>=100:raise web.HTTPServiceUnavailable()
    ws=web.WebSocketResponse(max_msg_size=8192,heartbeat=15,compress=False);await ws.prepare(request);CONNECTIONS.add(ws);room=None;idx=None;budget=0;window=time.monotonic()
    async def reply(t,**kw):await ws.send_json({'type':t,**kw})
    async def ai_job(r,i,p,prompt):
        global AI_JOBS
        try:
            draft=context_validate(await generate(prompt),r)
            if r.phase=='create' and r.creator==i and p.ws is ws:p.draft=draft;await reply('draft',skill=draft)
        except Invalid as e:
            if not ws.closed:await reply('error',message=str(e))
        finally:p.busy=False;AI_JOBS-=1
    try:
        async for msg in ws:
            if msg.type!=web.WSMsgType.TEXT:continue
            now=time.monotonic()
            if now-window>=1:window=now;budget=0
            budget+=1
            if budget>65:continue
            try:
                d=json.loads(msg.data)
                if not isinstance(d,dict):continue
                t=d.get('type')
                if room is None:
                    if t not in ('create','join','resume'):continue
                    if ACCESS_CODE and (not isinstance(d.get('access'),str) or not secrets.compare_digest(d['access'].encode(),ACCESS_CODE.encode())):
                        await reply('error',message='参加パスコードが違います');await ws.close();break
                    name=str(d.get('name','Player')).strip()[:20] or 'Player'
                    if t=='create':
                        if len(ROOMS)>=60:raise Invalid('ルーム上限に達しました')
                        code=secrets.token_hex(3).upper();room=Room(code,d.get('cpu') is True);ROOMS[code]=room;idx=0;room.players.append(Player(name,ws=ws))
                        if room.cpu:room.players.append(Player('CPU'));room.begin()
                    else:
                        r=ROOMS.get(str(d.get('code','')).upper())
                        if not r:raise Invalid('ルームがありません')
                        if t=='resume':
                            i=next((i for i,p in enumerate(r.players) if p.token==d.get('token') and not (r.cpu and i==1)),None)
                            if i is None:raise Invalid('再接続できません')
                            p=r.players[i];old=p.ws;p.ws=ws;p.disconnected=0;room=r;idx=i
                            if old and old is not ws:await old.close()
                        else:
                            if len(r.players)!=1 or r.cpu:raise Invalid('ルームは満員です')
                            room=r;idx=1;room.players.append(Player(name,ws=ws));room.begin()
                    await reply('joined',code=room.code,token=room.players[idx].token,me=idx);await reply('state',**{k:v for k,v in room.view(idx).items() if k!='type'});continue
                p=room.players[idx]
                if p.ws is not ws:break
                if t=='input' and room.phase=='fight':
                    direction=d.get('dir',0);p.direction=direction if type(direction)==int and direction in (-1,0,1) else 0;p.attack=d.get('attack') is True;p.jump=p.jump or d.get('jump') is True;p.last_input=now
                    if isinstance(d.get('skill'),str) and 1<=len(d['skill'])<=3:p.pending=d['skill']
                elif t=='next':room.next()
                elif t=='ping':await reply('pong',stamp=d.get('stamp'))
                elif t in ('manual','generate','commit'):
                    if room.phase!='create' or room.creator!=idx:raise Invalid('現在は技作成権がありません')
                    if p.busy:raise Invalid('AI処理中です')
                    if t=='manual':p.draft=None;p.draft=context_validate(validate(d.get('skill')),room);await reply('draft',skill=p.draft)
                    elif t=='generate':
                        prompt=d.get('prompt');
                        if not ai_enabled():raise Invalid('AI未設定です。手動エディターを利用してください')
                        if not isinstance(prompt,str) or not 1<=len(prompt.strip())<=600:raise Invalid('入力は1～600文字です')
                        if now<p.next_ai:raise Invalid('連続生成を制限しています')
                        AI_TIMES[:]=[a for a in AI_TIMES if now-a<3600]
                        if p.ai_attempts>=5 or AI_JOBS>=3 or len(AI_TIMES)>=int(os.getenv('AI_HOURLY_LIMIT',str(PRIVATE.get('hourly_limit',60)))):raise Invalid('AI生成上限に達しました。手動エディターを利用してください')
                        p.ai_attempts+=1;AI_JOBS+=1;AI_TIMES.append(now);p.next_ai=now+6;p.busy=True;p.draft=None;asyncio.create_task(ai_job(room,idx,p,prompt))
                    elif p.draft is None:raise Invalid('先に技を検証してください')
                    else:room.add_skill(p.draft)
            except (Invalid,ValueError,TypeError,OverflowError) as e:await reply('error',message=str(e)[:180])
    finally:
        CONNECTIONS.discard(ws)
        if room is not None and room.players[idx].ws is ws:
            p=room.players[idx];p.ws=None;p.disconnected=time.monotonic();p.direction=0;p.attack=p.jump=False;p.pending=''
    return ws
async def index(req):return web.FileResponse(ROOT/'public'/'index.html',headers={'Cache-Control':'no-cache'})
async def health(req):return web.Response(text='ok')
async def config(req):return web.json_response({'ai':ai_enabled(),'accessRequired':bool(ACCESS_CODE),'effects':EFFECTS,'conditions':CONDITIONS})
async def start(app):app['task']=asyncio.create_task(loop(app))
async def stop(app):
    app['task'].cancel()
    try:await app['task']
    except asyncio.CancelledError:pass

def app():
    a=web.Application(client_max_size=8192)
    a.router.add_get('/healthz',health)
    for prefix in ('','/ANYTHING'):
        a.router.add_get(prefix+'/',index);a.router.add_get(prefix+'/config',config);a.router.add_get(prefix+'/ws',socket);a.router.add_static(prefix+'/assets',ROOT/'public')
    async def slash(req):raise web.HTTPFound('/ANYTHING/')
    a.router.add_get('/ANYTHING',slash);a.on_startup.append(start);a.on_cleanup.append(stop);return a
if __name__=='__main__':
    print('Gemini: '+GEMINI_MODEL if GEMINI_KEY else 'Gemini not configured',flush=True)
    if HOST not in ('127.0.0.1','localhost','::1') and ai_enabled() and not ACCESS_CODE:
        raise RuntimeError('Set ACCESS_CODE before exposing an AI-enabled server')
    if ACCESS_CODE and HOST in ('127.0.0.1','localhost','::1'):print('Friend access code: '+ACCESS_CODE,flush=True)
    web.run_app(app(),host=HOST,port=PORT,print=lambda s:print(s,flush=True))
