import unittest,json
from unittest.mock import patch
from aiohttp.test_utils import TestClient,TestServer
import server,gemini

class TestGemini(unittest.TestCase):
    def test_model_filter(self):
        data=[{'name':'models/'+n,'supportedGenerationMethods':['generateContent']} for n in ('gemini-3.5-flash-lite','gemini-3.5-flash-image','gemini-3-flash-preview','gemini-3-pro')]
        self.assertEqual(gemini.model_options(data),['gemini-3.5-flash-lite','gemini-3-flash-preview'])
    def test_content(self):
        self.assertEqual(gemini.content({'candidates':[{'content':{'parts':[{'thought':True,'text':'secret'},{'text':'{"ok":true}'}]}}]}),' {"ok":true}'.strip())
        with self.assertRaises(RuntimeError):gemini.content({})
    def test_payload(self):
        self.assertEqual(gemini.payload('sys','input')['generationConfig']['responseMimeType'],'application/json')

class TestFunnel(unittest.IsolatedAsyncioTestCase):
    async def test_path_access(self):
        with patch.multiple(server,ACCESS_CODE='test-pass',GEMINI_KEY='private-key',GEMINI_MODEL='gemini-test-flash'):
            c=TestClient(TestServer(server.app()));await c.start_server()
            try:
                r=await c.get('/ANYTHING',allow_redirects=False);self.assertEqual(r.status,302)
                for path in ('/','/ANYTHING/'):
                    r=await c.get(path);self.assertEqual(r.status,200);self.assertIn('./assets/game.js',await r.text())
                    r=await c.get(path+'assets/game.js');self.assertEqual(r.status,200);await r.read()
                    r=await c.get(path+'config');d=await r.json();self.assertTrue(d['accessRequired']);self.assertTrue(d['ai']);self.assertNotIn('private-key',json.dumps(d));self.assertNotIn('test-pass',json.dumps(d))
                    r=await c.get(path+'private_config.json');self.assertEqual(r.status,404)
                w=await c.ws_connect('/ANYTHING/ws');await w.send_json({'type':'create','access':'wrong'});self.assertEqual((await w.receive_json())['type'],'error');await w.close()
                w=await c.ws_connect('/ANYTHING/ws');await w.send_json({'type':'create','access':'test-pass'});self.assertEqual((await w.receive_json())['type'],'joined');await w.close()
            finally:await c.close();server.ROOMS.clear()
if __name__=='__main__':unittest.main()
