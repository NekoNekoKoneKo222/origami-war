import asyncio, unittest
from aiohttp.test_utils import TestServer, TestClient
from server import app, validate, Invalid, Room, Player, ROOMS

def skill(value=10,kind='hit',cond='jump_count',n=2):return {'name':'秘密技','effects':[{'type':kind,'value':value}],'conditions':[{'type':cond,'value':n}]}
class TestRules(unittest.TestCase):
    def test_power(self):
        self.assertEqual(validate(skill(0))['power'],0)
        self.assertEqual(validate(skill(0,'nothing'))['power'],0)
        for bad in [skill(100),{'name':'bad','effects':[{'type':'hit','value':24},{'type':'heal','value':12}],'conditions':[{'type':'grounded','value':1}]},skill(10,'instant_kill')]:
            with self.assertRaises(Invalid):validate(bad)
    def test_condition_and_damage(self):
        r=Room('test');r.players=[Player('a'),Player('b')];r.creator=0;r.add_skill(validate(skill()));a,b=r.players;a.x=400;b.x=450
        r.activate(0,r.skills[0]);self.assertEqual(b.hp,100);self.assertEqual(a.counts['failed_count'],1)
        r.t=1;a.counts['jump_count']=2;r.activate(0,r.skills[0]);self.assertEqual(b.hp,90)
        r.t=2;r.activate(0,r.skills[0]);self.assertEqual(b.hp,90)
    def test_ten_wins(self):
        r=Room('test');r.players=[Player('a',ws=True),Player('b',ws=True)];r.creator=0
        for i in range(10):
            r.add_skill(validate(skill()));r.players[1].hp=0;r.tick()
            self.assertEqual(r.players[0].wins,i+1)
            if i<9:r.next()
        self.assertEqual(r.phase,'finished');self.assertEqual(r.turn,10)
class TestOnline(unittest.IsolatedAsyncioTestCase):
    async def test_online(self):
        ROOMS.clear();client=TestClient(TestServer(app()));await client.start_server()
        try:
            a=await client.ws_connect('/ws');b=await client.ws_connect('/ws')
            async def msg(ws,t,pred=lambda x:True):
                while True:
                    x=await ws.receive_json(timeout=3)
                    if x['type']==t and pred(x):return x
            await a.send_json({'type':'create','name':'A'});j=await msg(a,'joined');await b.send_json({'type':'join','code':j['code'],'name':'B'});await msg(b,'joined');s=await msg(a,'state',lambda x:x['phase']=='create');owner=s['creator'];w=[a,b];c,o=w[owner],w[1-owner]
            await c.send_json({'type':'manual','skill':skill(100)});await msg(c,'error');await c.send_json({'type':'manual','skill':skill()});await msg(c,'draft');await c.send_json({'type':'commit'});x=await msg(c,'state',lambda x:x['phase']=='fight');y=await msg(o,'state',lambda x:x['phase']=='fight');self.assertIn('conditions',x['skills'][0]);self.assertEqual(y['skills'],[])
            r=ROOMS[j['code']];r.players[1-owner].hp=0;await msg(c,'state',lambda x:x['phase']=='result');await c.send_json({'type':'next'});z=await msg(o,'state',lambda x:x['phase']=='create' and x['turn']==2);self.assertEqual(z['creator'],1-owner);self.assertEqual(len(z['skills']),1);self.assertNotIn('conditions',z['skills'][0]);self.assertNotIn('ready',z['skills'][0]);await a.close();await b.close()
        finally:await client.close();ROOMS.clear()
if __name__=='__main__':unittest.main()
