"""Amostras de quadros do navegador em perfil isolado. Não impõe um limite de FPS."""
import browser as t
import os, json

def run(browser,kind):
    ctx=browser.new_context()
    p=t.game(ctx,1920,1080)
    p.on('console',lambda m:t.errors.append(m.text) if m.type=='error' else None)
    p.on('requestfailed',lambda r:t.errors.append(r.url))
    print(kind,browser.version)
    print('Abertura',p.evaluate("""()=>{
      const images=performance.getEntriesByType('resource').filter(r=>/\\.(webp|jpg|png)$/.test(r.name));
      return {ready_ms:Math.round(performance.now()),end_image_ms:Math.round(Math.max(...images.map(r=>r.responseEnd))),requests:images.length}
    }"""))
    t.begin(p)
    for w,h,area,profile in [(1920,1080,'village','balanced'),(1366,768,'forest','max'),
                               (768,1024,'lago','balanced'),(390,844,'village','eco'),
                               (844,390,'porto','max')]:
        p.set_viewport_size({'width':w,'height':h})
        p.evaluate("""([area,q])=>{
          options.quality=q;state.playSeconds=84;enterArea(area);
          runtime.hitCd=20;runtime.moment=null;
        }""",[area,profile])
        p.wait_for_timeout(300)
        print(w,h,area,profile,t.perf(p))
        assert p.evaluate("playing()&&!failedAssets.length && document.body.scrollWidth<=innerWidth")
    if kind=='Chromium':
        session=ctx.new_cdp_session(p)
        print('Heap JS pré',session.send('Runtime.getHeapUsage')['usedSize'])
        result=p.evaluate("""async()=>{
          const areas=Object.keys(AREAS);options.quality='balanced';
          for(let i=0;i<132;i++){
            enterArea(areas[i%areas.length]);runtime.hitCd=30;
            for(let j=0;j<100;j++){update(.05);if(j%20===0)render()}
            if(i%4===0)await new Promise(requestAnimationFrame)
          }
          return [state.playSeconds,failedAssets.length,runtime.particles.length,playing()]
        }""")
        print('132 passagens aceleradas',result,'Heap JS pós',session.send('Runtime.getHeapUsage')['usedSize'])
        assert result[1]==0 and result[-1]
    assert not t.errors,t.errors
    ctx.close()

if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        for engine in ['chromium','firefox']:
            if engine=='firefox' and not os.environ.get('CHECK_FIREFOX'):continue
            b=getattr(pw,engine).launch(executable_path=os.environ.get('CHROMIUM') if engine=='chromium' else None)
            run(b,engine.capitalize())
            b.close()
        s.shutdown()
