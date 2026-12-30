"""Abertura e travessias na versão em execução. Use CHECK_FIREFOX=1 para repetir no Firefox."""
import os
import browser as t


def check(browser):
    context = browser.new_context(has_touch=True, viewport={'width': 960, 'height': 540})
    p = context.new_page()
    p.on('pageerror', lambda e: t.errors.append(str(e)))
    p.goto(t.url)
    ev = p.evaluate
    p.wait_for_selector('#btn-start:enabled')
    assert ev("$('title-screen').inert && !runtime.started && !readSave()")
    p.wait_for_timeout(2800)
    assert ev("""()=>{
      const pixels=$('dawn').getContext('2d').getImageData(0,0,384,216).data;
      return new Set(new Uint32Array(pixels.buffer)).size>150 && !runtime.started;
    }""")
    p.wait_for_selector('#opening', state='hidden', timeout=95000)
    assert ev("!$('title-screen').inert && !readSave()")
    p.click('#btn-how')
    p.click('#replay-opening')
    p.keyboard.press('Enter')
    assert ev("!tab && !runtime.started && $('opening').hidden")
    p.set_viewport_size({'width':390,'height':844})
    p.tap('#btn-how')
    p.tap('#replay-opening')
    p.tap('#skip-opening')
    assert ev("!tab && !runtime.started && $('opening').hidden")
    t.begin(p)
    ev("enterArea('village',{x:rooms[0][2],y:rooms[0][3]+55})")
    # Um gesto real do direcional virtual até a soleira.
    box=p.locator('#joystick').bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x,y-box['height']*.42)
    p.wait_for_function("state.area==='room0' && !runtime.passage",timeout=3000)
    p.mouse.up()
    assert ev("state.dir==='up' && !keys.up && !collides(state.x,state.y,PLAYER_BOX)")
    p.keyboard.down('ArrowDown')
    p.wait_for_function("state.area==='village' && !runtime.passage",timeout=3000)
    p.keyboard.up('ArrowDown')
    assert ev("state.dir==='down' && !keys.down && readSave().state.area==='village'")
    p.set_viewport_size({'width':960,'height':540})
    counts=ev("""()=>{
      const counts={};
      for(const [key,a] of Object.entries(AREAS)){
        for(const ex of [a.portal,a.portal2,...a.exits||[]].filter(Boolean)){
          const k=passageKind(key,ex);
          counts[k]=(counts[k]||0)+1;
        }
      }
      function assert(ok,msg){if(!ok)throw Error(msg+' em '+state.area)}
      function step(key){
        action(key);
        for(let tick=0;tick<32;tick++){
          update(.04);
          if(runtime.passage){
            render();
            action('interact');
            action('pack');
            assert(!tab,'menu durante a travessia');
          }
        }
        action(key,true);
        assert(!runtime.passage && !collides(state.x,state.y,PLAYER_BOX),'pouso');
        assert(readSave().state.area===state.area,'gravação');
      }
      for(const [i,[key,name,x,y]] of rooms.entries()){
        const id='room'+i;
        enterArea(key,{x,y:y+60});
        step('up');
        assert(state.area===id && state.dir==='up','entrar '+name);
        step('down');
        assert(state.area===key && state.dir==='down' && state.x===x && state.y>y,'sair '+name);
        enterArea(key,{x,y:y+6});
        action('right');
        for(let k=0;k<10;k++)update(.04);
        action('right',true);
        assert(!runtime.passage && state.area===key,'passagem lateral');
        enterArea(key,{x,y});
        step('interact');
        assert(state.area===id,'interação externa '+name);
        state.y=462;
        step('interact');
        assert(state.area===key,'interação interna '+name);
      }
      enterArea('village',{x:1850,y:540});
      assert(passageLocked(areaDef(),areaDef().portal2),'trilha liberada cedo');
      interact();
      assert(runtime.dialogue && state.area==='village','barreira ignorada');
      return counts;
    }""")
    assert counts==dict(door=20,grove=2,vault=4,ferry=2,shrine=2,path=54,steps=6),counts
    assert not t.errors,t.errors
    print(browser.version, 'Abertura, teclado, toque, direcional, dez portas em ambos os sentidos, gravação e bloqueio OK', counts)
    context.close()


if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server, t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%server.server_port
        t.threading.Thread(target=server.serve_forever,daemon=True).start()
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            check(b)
        if os.getenv('CHECK_FIREFOX'):
            with pw.firefox.launch() as b:
                check(b)
        server.shutdown()
