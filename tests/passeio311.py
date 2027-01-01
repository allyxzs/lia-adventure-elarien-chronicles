"""Passeio automatizado sem saltar o relógio ou escrever na posição do jogador.
O navegador fornece a cena e o teste escolhe a direção pela malha de tests/walk.js.
Não substitui um jogador humano. Toques de Chromium pelo protocolo de depuração.
"""
import os,sys,time,math
import browser as t
def play(b,pw,touch):
    c=b.new_context(**(pw.devices['Pixel 5'] if touch else {'viewport':dict(width=1280,height=720)}))
    p=c.new_page()
    p.on('pageerror',lambda e:t.errors.append(str(e)))
    p.goto(t.url)
    ev=p.evaluate
    click=p.tap if touch else p.click
    click('#skip-opening')
    click('#btn-start')
    click('#page article button')
    start=time.monotonic()
    ev((t.root/'tests/walk.js').read_text().split('function diagnostics')[0]+';window.route311=findPath;true')
    pad=c.new_cdp_session(p)
    pressed=set()
    def direction(dx,dy):
        if touch:
            if (dx,dy) in pressed and ev("joyId!=null"):return
            if (dx,dy) in pressed:direction(0,0)
            if not (dx or dy) and not pressed:return
            kind='touchMove' if pressed else 'touchStart'
            if kind=='touchStart':
                pad.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=joy['x']+joy['width']/2,y=joy['y']+joy['height']/2)]))
                kind='touchMove'
            pt=[]
            if dx or dy:
                pt=[dict(x=joy['x']+joy['width']*(.5+dx*.39),y=joy['y']+joy['height']*(.5+dy*.39))]
                pressed.clear();pressed.add((dx,dy))
            else:
                kind='touchEnd'
                pressed.clear()
            pad.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=pt))
        else:
            goal={k for k,a in [('a',dx<0),('d',dx>0),('s',dy>0),('w',dy<0)] if a}
            # Interações e impactos podem soltar o direcional antes do keyup.
            if pressed:
                live=ev('[keys.left,keys.right,keys.up,keys.down]')
                for k,down in zip('adws',live):
                    if k in pressed and not down:
                        p.keyboard.up(k)
                        pressed.remove(k)
            for k in pressed-goal:p.keyboard.up(k)
            for k in goal-pressed:p.keyboard.down(k)
            pressed.clear();pressed.update(goal)
    def act(k):
        if touch:p.tap('.mobile-buttons button[data-k='+k+']')
        else:p.keyboard.press({'interact':'e','swap':'t','heal':'h'}[k])
    def talk():
        for _ in range(40):
            if not ev('!!runtime.dialogue'):return
            if touch:p.tap('#dlg-text')
            else:p.keyboard.press('Enter')
            p.wait_for_timeout(65)
        raise RuntimeError('diálogo')
    def walk(name,query,r=37):
        print('Destino',name,flush=True)
        nonlocal joy
        joy=p.locator('#joystick').bounding_box()
        limit=time.monotonic()+53
        while time.monotonic()<limit:
            loc=ev("""()=>{const p="""+query+""";return {x:p.x,y:p.y}}""")
            if ev('p=>distance(p,state)',loc)<r+7:break
            route=ev('([p,r])=>route311(p,r)',[loc,r-6])
            assert route is not None,(loc,ev('[state.x,state.y]'))
            if not route:r=max(12,r-4);continue
            i=0;steps=0
            while i<len(route) and time.monotonic()<limit:
                x,y,hp,d,over=ev('[state.x,state.y,state.hp,!!runtime.dialogue,runtime.over]')
                steps+=1
                if steps%110==0:break
                if math.hypot(x-loc['x'],y-loc['y'])<r:break
                assert not over,(x,y)
                if steps%14==0 and ev("runtime.enemies.some(e=>!e.dead&&distance(e,state)<135)"):
                    direction(0,0)
                    if touch:p.tap('[data-k="owl"]')
                    else:p.keyboard.press('q')
                if hp<45 and ev('state.potions>0'):
                    direction(0,0);act('heal');continue
                if d:direction(0,0);talk();break
                i=min(range(i,min(i+7,len(route))),key=lambda n:math.hypot(route[n]['x']-x,route[n]['y']-y))
                if math.hypot(route[i]['x']-x,route[i]['y']-y)<9:i+=1
                if i==len(route):break
                a=route[i]
                if math.hypot(a['x']-x,a['y']-y)>34:break
                j=i
                while j+1<len(route) and j-i<2 and (route[j+1]['x']==a['x'] or route[j+1]['y']==a['y']):j+=1
                dx,dy=route[j]['x']-x,route[j]['y']-y
                direction(0 if abs(dx)<5 else (1 if dx>0 else -1),0 if abs(dy)<5 else (1 if dy>0 else -1))
                p.wait_for_timeout(16)
            direction(0,0)
        else:raise RuntimeError((name,ev('[state.x,state.y,tab,goal()]')))
        direction(0,0)
        act('interact')
        p.wait_for_timeout(200)
        talk()
        print(round(time.monotonic()-start,1),ev('[state.area,state.quest,state.flowers,state.hp,state.revivals,state.lariMet]'),flush=True)
    talk()
    joy=p.locator('#joystick').bounding_box()
    walk('Yume',"areaNPCs().find(n=>n.id==='yume')")
    for i in [2,0,1]:walk('Flor '+str(i),"areaDef().flowers["+str(i)+"]",44)
    assert ev("state.flowers===3")
    walk('Tatsuya',"areaNPCs().find(n=>n.id==='tatsuya')")
    walk('Campos',"areaDef().portal2")
    assert ev("state.area==='campos'")
    walk('Lari',"areaNPCs().find(n=>n.id==='lari')")
    assert ev('state.lariMet')
    act('swap')
    assert ev("state.activeChar==='lari'")
    assert not t.errors,t.errors
    print('OK',touch,ev('[state.playSeconds,state.revivals]'))
    c.close()
if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:play(b,pw,'--touch' in sys.argv)
        s.shutdown()
