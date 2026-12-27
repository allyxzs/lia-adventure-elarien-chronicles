"""Exercita as folhas de movimento, a coruja, o contraste e a viagem por clique."""
import os
import browser as t


def test(context):
    p = t.game(context)
    t.begin(p)
    assert p.evaluate("""()=>{
      const cells = new Set();
      for(const tr of Object.values(heroTracks)) for(const f of tr.frames) {
        const img=IMG[f.id], data=img.getContext('2d').getImageData(0,0,128,128).data;
        if(!data.some((v,i)=>i%4===3 && v>160))throw Error(f.id);
        cells.add(f.id);
      }
      for(const hero of ['lia','lari']) for(const dir of ['up','right','down','left']){
        state.activeChar=hero;state.dir=dir;runtime.moving=true;runtime.running=true;
        for(let i=0;i<6;i++){runtime.time=i*.065;render()}
        runtime.moving=false;runtime.running=false;
        for(const combo of [1,2,3]){
          const swing=runtime.swing={hero,dir,combo,impact:combo===3?.19:.15,duration:.42};
          for(let i=0;i<30;i++){swing.age=i*.014;render()}
          swing.age=swing.impact;if(heroFrameIndex(swing)!==3)throw Error('impacto');
          runtime.swing=null;
        }
      }
      state.activeChar='lia';runtime.owlMode='fly';tickOwl(.05);toggleOwlMode();
      const x=runtime.owl.x;
      tickOwl(.05);
      if(!(runtime.landing>0)||runtime.owl.x===x||runtime.owl.x===state.x)throw Error('pouso');
      for(let i=0;i<8;i++)tickOwl(.05);
      if(runtime.landing||runtime.owl.x!==state.x)throw Error('apoio');
      toggleOwlMode();tickOwl(.05);
      if(Math.abs(runtime.owl.x-state.x)>23)throw Error('voo');
      settings();
      return cells.size===72;
    }""")
    p.locator('#page button').filter(has_text='Alto contraste').click()
    assert p.evaluate("document.documentElement.classList.contains('contrast')")
    p.evaluate("state.discovered=['village','campos'];state.hasMap=false;worldMap()")
    p.locator('.destinations button').last.click()
    assert p.locator('#page article button').is_disabled()
    p.evaluate("state.hasMap=true;worldMap()")
    chart = p.locator('canvas.chart')
    chart.click(position={'x': 78 * chart.bounding_box()['width']/852,
                          'y': 430 * chart.bounding_box()['height']/462})
    p.locator('#page article button').click()
    assert p.evaluate("state.area==='campos' && playing()")
    p.goto(t.url+'tools/preview.html')
    p.wait_for_function("document.querySelector('#clip').options.length===14")
    assert not t.errors, t.errors
    print('72 células, 14 trilhas, pouso, contraste e viagem condicionada OK')


if __name__ == '__main__':
    t.errors = []
    handler = t.functools.partial(t.Handler, directory=t.root)
    with t.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        t.url = 'http://127.0.0.1:%d/' % server.server_port
        t.threading.Thread(target=server.serve_forever, daemon=True).start()
        with t.sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            test(browser.new_context())
            browser.close()
        server.shutdown()
