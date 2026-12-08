"""Gemini native REST; credentials never appear in URLs or client data."""
import json, re
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from pathlib import Path
BASE='https://generativelanguage.googleapis.com/v1beta'
CONFIG=Path(__file__).resolve().parent/'private_config.json'

def model_options(models):
    out=[]
    for m in models:
        name=m.get('name','').removeprefix('models/')
        if re.fullmatch(r'gemini-[a-z0-9.-]+',name) and 'flash' in name and 'generateContent' in m.get('supportedGenerationMethods',[]) and not any(s in name for s in ('image','audio','tts','live','embedding','robotics','computer-use')):out.append(name)
    def rank(n):
        v=re.match(r'gemini-(\d+)(?:\.(\d+))?',n)
        return ('preview' not in n and 'exp' not in n,'lite' in n,int(v[1]) if v else 0,int(v[2] or 0) if v else 0,n)
    return sorted(set(out),key=rank,reverse=True)

def explain(status):
    return {400:'リクエストまたはAPIキーを確認してください。',401:'APIキーが無効です。',403:'APIキーの制限・プロジェクト権限・利用資格を確認してください。',404:'モデルが利用できません。setup_gemini.bat を再実行してください。',429:'利用上限またはレート制限です。',503:'Geminiが混雑しています。'}.get(status,'Gemini接続エラーです。')

def request(key,path,payload=None):
    req=Request(BASE+path,headers={'x-goog-api-key':key,'Content-Type':'application/json'},data=json.dumps(payload).encode() if payload is not None else None)
    try:
        with urlopen(req,timeout=35) as res:return json.load(res)
    except HTTPError as e:raise RuntimeError(f'HTTP {e.code}: {explain(e.code)}') from None
    except (URLError,TimeoutError,OSError):raise RuntimeError('ネット接続を確認してください。') from None

def discover(key):
    from urllib.parse import urlencode
    models=[];token=''
    for _ in range(10):
        data=request(key,'/models?'+urlencode({'pageSize':100,**({'pageToken':token} if token else {})}));models.extend(data.get('models',[]));token=data.get('nextPageToken','')
        if not token:break
    return model_options(models)

def payload(system,prompt):
    return {'systemInstruction':{'parts':[{'text':system}]},'contents':[{'role':'user','parts':[{'text':prompt}]}],'generationConfig':{'temperature':0.2,'maxOutputTokens':2048,'responseMimeType':'application/json'}}

def content(data):
    try:
        parts=data['candidates'][0]['content']['parts'];text=''.join(p.get('text','') for p in parts if not p.get('thought'))
        if not text.strip():raise ValueError()
        return text.strip()
    except (KeyError,IndexError,TypeError,ValueError):raise RuntimeError('Geminiから有効な回答がありません。') from None
