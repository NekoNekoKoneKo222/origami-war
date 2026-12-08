import getpass,json,secrets,sys
from gemini import CONFIG,discover,request,payload,content

def main():
    print('=== ANYTHING / Gemini setup ===\nhttps://aistudio.google.com/apikey')
    old=json.loads(CONFIG.read_text(encoding='utf-8')) if CONFIG.exists() else {}
    key=getpass.getpass('Gemini API key (input hidden; Enter to keep existing): ').strip() or old.get('gemini_key','')
    if not key:print('API key required.');return 1
    try:
        models=discover(key)
        if not models:print('No supported Gemini Flash model found.');return 1
        print('\nAvailable models:')
        for i,m in enumerate(models[:20],1):print(f'{i}: {m}')
        n=int(input('Model number [1]: ').strip() or '1')
        if not 1<=n<=min(20,len(models)):raise ValueError('Invalid model number')
        model=models[n-1]
        print('Testing generation...')
        result=json.loads(content(request(key,'/models/'+model+':generateContent',payload('Return JSON only.','Return {"ok":true}'))))
        if result.get('ok') is not True:raise RuntimeError('Unexpected test response')
        cfg={'gemini_key':key,'gemini_model':model,'access_code':old.get('access_code') or secrets.token_hex(8),'hourly_limit':60}
        CONFIG.write_text(json.dumps(cfg,indent=2),encoding='utf-8')
        print('\nSUCCESS: '+model+'\nFriend access code: '+cfg['access_code']+'\nRestart start.bat. Do not share private_config.json.')
        return 0
    except (RuntimeError,ValueError) as e:print(str(e));return 1
if __name__=='__main__':sys.exit(main())
