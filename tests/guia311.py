"""Dicas, troca de modalidade, primeiro contato, foco e restauração."""
import browser as t
import os,sys
from pathlib import Path
out=t.root/'docs/3.1.1'
def check(b):
    # No WebKit o modo offline do Playwright também barra a navegação file:.
    # Recusar HTTP(S) nessa engine mantém a leitura local e detecta recursos externos.
    wk=portable and b.browser_type.name=='webkit'
    c=b.new_context(has_touch=True,offline=portable and not wk)
    if wk:
        c.route('http://**/*',lambda r:r.abort())
        c.route('https://**/*',lambda r:r.abort())
        c.on('requestfailed',lambda r:t.errors.append(r.url[:90]))
    p=t.game(c,1280,720)
    ev=p.evaluate
    def shot(name):
        if '--record' in sys.argv:
            out.mkdir(exist_ok=True)
            p.screenshot(path=out/(name+'.jpg'),quality=90)
    ev("brand311()")
    shot('capa')
    p.keyboard.press('ArrowDown')
    p.click('#btn-start')
    p.locator('#page article button').first.click()
    assert ev("runtime.dialogue && $('hint-bar').hidden && !options.compact")
    ev("options.speed=0;options.keys.dodge='KeyZ'")
    p.keyboard.press('F1')
    assert ev("!$('hint-bar').hidden&&$('btn-hints').getAttribute('aria-expanded')==='true'&&$('guide-keys').innerText.includes('Z')")
    p.wait_for_timeout(900)
    shot('dicas')
    for w,h in [(1280,720),(1920,1080),(390,844),(844,390),(768,1024),(320,568),(568,320)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(120)
        for mode in ['keys','touch','pad']:
            ev('m=>guide311.device(m)',mode)
            p.wait_for_timeout(45)
            box=ev("""()=>{
              let a=$('hint-bar'),r=a.getBoundingClientRect(),q=$('btn-hints').getBoundingClientRect();
              return [r.x,r.y,r.right,r.bottom,a.scrollWidth-a.clientWidth,q.x,q.right,q.bottom,r.height,a.scrollHeight-a.clientHeight,$('dialogue').getBoundingClientRect().top]
            }""")
            assert box[0]>=0 and box[1]>=box[7]-1 and box[2]<=w+1 and box[3]<=h+1 and box[4]<=1 and box[5]>=0 and box[6]<=w+1 and box[8]>52 and box[3]<=box[10],(mode,w,h,box)
            if w==390 and mode=='touch':shot('toque')
            if w==844 and mode=='keys':shot('paisagem')
        p.tap('#btn-hints')
        assert ev("$('hint-bar').hidden")
        p.tap('#btn-hints')
        assert ev("$('guide-heading').innerText.includes('Toque')")
    p.set_viewport_size(dict(width=1280,height=720))
    ev("""()=>{
      const pad={index:0,connected:true,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
      window.clickPad=i=>{pad.buttons[i].pressed=true;pollPad();pad.buttons[i].pressed=false;pollPad()};
      clickPad(11)
    }""")
    assert ev("$('hint-bar').hidden")
    ev('clickPad(11)')
    assert ev("!$('hint-bar').hidden&&$('guide-heading').innerText.includes('R3')")
    p.keyboard.press('F1')
    for k in ['Enter','Space','Enter','Space','Enter','Space']:
        if not ev('runtime.dialogue'):break
        p.keyboard.press(k)
    assert ev("playing()&&!runtime.charging&&!runtime.swing&&!runtime.dash&&!runtime.skillCd")
    p.wait_for_selector('#lesson:visible')
    p.keyboard.press('d')
    assert ev("$('lesson').hidden")
    ev("settings()")
    p.get_by_role('button',name='HUD compacto',exact=False).first.click()
    p.keyboard.press('Escape')
    assert ev("options.compact && !$('minimap').getClientRects().length")
    p.keyboard.press('F1')
    ev("saveGame()")
    p.reload()
    p.wait_for_selector('#btn-start:enabled')
    p.keyboard.press('Escape')
    ev("startGame(true)")
    assert ev("!$('hint-bar').hidden && options.compact && state.lessons311&1")
    p.keyboard.press('F1')
    assert ev("""()=>{
      const s=JSON.parse(encodeSave());delete s.options.compact;delete s.state.lessons311;
      const migrated=validateSave(JSON.stringify(s));
      return migrated.state.lessons311===255&&!migrated.options.compact;
    }""")
    print(b.version,'7 telas, teclado, toque, R3, diálogo, HUD e save OK',flush=True)
    assert not t.errors,t.errors
    c.close()
if __name__=='__main__':
    portable='--portable' in sys.argv
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url=Path(sys.argv[-1]).resolve().as_uri() if portable else 'http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        for name in ['chromium','firefox','webkit']:
            if name!='chromium' and not os.getenv('CHECK_'+name.upper()):continue
            t.errors=[]
            with getattr(pw,name).launch(executable_path=os.getenv('CHROMIUM') if name=='chromium' else None) as b:check(b)
        s.shutdown()
