"""Capturas da edição 3.0.6 com navegação pelo título, perfis descartáveis e teste de recortes."""
import browser as t
import os

out = t.root / 'docs/3.0.6/interface'
out.mkdir(parents=True,exist_ok=True)
t.errors = []
handler = t.functools.partial(t.Handler, directory=t.root)
with t.ThreadingHTTPServer(('127.0.0.1',0), handler) as s, t.sync_playwright() as pw:
    t.url = 'http://127.0.0.1:%d/index.html'%s.server_port
    t.threading.Thread(target=s.serve_forever,daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    p = t.game(browser.new_context(),1366,768)
    p.on('console',lambda m:t.errors.append(m.text) if m.type=='error' else None)
    def shot(name):
        p.wait_for_timeout(180)
        p.screenshot(path=out/(name+'.jpg'),quality=90)
    shot('inicio')
    ev = p.evaluate
    assert '3.0.6' in p.title()
    for w,h in [(360,640),(390,844),(844,390),(667,375),(768,1024),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(90)
        for button in p.locator('.title-buttons button').all():
            box=button.bounding_box()
            assert box['y']>=0 and box['y']+box['height']<=h+1 and box['x']+box['width']<=w+1,(w,h,box)
        if w==390:shot('inicio-retrato')
        if w==844:shot('inicio-paisagem')
    p.keyboard.press('ArrowDown')
    assert ev("document.activeElement.id==='btn-start'")
    p.keyboard.press('Enter')
    p.wait_for_selector('.folio')
    assert p.locator('.folio canvas').count()==3
    shot('arquivos')
    p.keyboard.press('Escape')
    t.begin(p)
    ev("options.speed=0;runtime.time=5")
    assert ev('''()=>{
      const actions=document.querySelectorAll('.mobile-buttons button, .hud-buttons button');
      if(actions.length!==12 || [...actions].some(b=>!b.getAttribute('aria-label')||!b.querySelector('canvas')))return false;
      for(let i=0;i<16;i++){
        const cell=IMG['flora'+i];
        const rgba=cell.getContext('2d').getImageData(0,0,80,80).data;
        if(cell.width!==80||cell.height!==80||rgba[3]||!rgba.some((x,i)=>i%4===3&&x))return false;
      }
      return true
    }''')
    shot('vila')
    for name,fn in [('jornada','pause'),('mochila','inventory'),('diario','journal'),('mapa','worldMap'),('talentos','skills'),('ajustes','settings')]:
        ev(fn+'()')
        shot(name)
        ev('closePanel()')
    ev("enterArea('village',{x:540,y:325});npcDialogue(areaNPCs().find(n=>n.id==='yume'))")
    shot('yume')
    ev("while(runtime.dialogue)advanceDialogue();enterArea('lago',{x:515,y:962});runtime.time=17")
    shot('lago')
    ev("""()=>{enterArea('campos');let e=runtime.enemies.find(e=>e.type==='slimeRoxo');
        Object.assign(state,safePoint(e.x-68,e.y));state.dir='right';runtime.hitCd=10;
        for(let i=0;i<18;i++)update(.04);attack();for(let i=0;i<5;i++)update(.04);
        render();runtime.paused=true}""")
    shot('combate')
    ev("runtime.paused=false;enterArea('village')")
    p.set_viewport_size({'width':390,'height':844})
    shot('retrato')
    for w,h in [(390,844),(844,390),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(140)
        assert ev('''()=>{
          for(const id of Object.keys(AREAS)){
            enterArea(id);
            const a=areaDef();
            if(VW>a.w||VH>a.h||runtime.camX<0||runtime.camX+VW>a.w||runtime.camY<0||runtime.camY+VH>a.h)return false;
            render();
          }
          return true;
        }'''), (w,h)
    print('Controles, abertura, flora e limites em 44 ambientes OK')
    print(browser.version, p.title(),len(list(out.glob('*.jpg'))),t.errors)
    assert not t.errors
    browser.close()
    s.shutdown()
