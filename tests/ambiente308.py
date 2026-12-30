"""Exercita o cenário usando o renderizador do jogo, sem gerar arquivos."""
import os
import browser as t


def check(page):
    t.begin(page)
    page.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
    return page.evaluate("""()=>{
      runtime.paused=true; runtime.economy=false;
      const ok=(x,m)=>{if(!x)throw Error(m)};
      const seconds=[0,1.5,4.8], seen=new Set();
      const names=['robin','hare','koi','wax','opal','bells'];
      const frames=names.map(key=>{
        const label=ptBR['landscape308_'+key];
        const sprite=Landscape305.studio[label];
        ok(label&&sprite,'Trilha ausente '+key);
        const draw=sprite.draw;
        sprite.draw=(context,x,y,frame)=>{
          seen.add(key);
          if(!options.motion||options.quality==='eco')ok(frame===0,'Quadro reduzido '+key);
          draw(context,x,y,frame);
        };
        return sprite.frames;
      });
      let rooms=0,regions=0;
      for(const [key,a] of Object.entries(AREAS)){
        enterArea(key,key==='lago'?{x:650,y:900}:undefined);
        // riverBank memoriza em w.banks as bordas visuais já calculadas.
        const geometry=()=>JSON.stringify([a.obstacles,a.waters,a.exits,a.spawn],
          (name,v)=>name==='banks'?undefined:v);
        const before=geometry();
        options.motion=true; options.quality='balanced';
        runtime.time=15; state.playSeconds=94; seen.clear(); render();
        ok(!ctx.imageSmoothingEnabled && !failedAssets.length,'Textura '+key);
        if(a.room)rooms++;
        else {
          regions++;
          ok(seen.size>0,'Sem camada nova na entrada '+key);
        }
        ok(geometry()===before,'Mudança física em '+key);
      }
      enterArea('lago',{x:660,y:865});
      const sample=(quality,motion)=>{
        options.quality=quality; options.motion=motion; seen.clear();
        for(const time of seconds){runtime.time=time; render()}
        return seen.has('koi');
      };
      ok(sample('balanced',true)&&sample('max',true),'Cardume');
      ok(!sample('eco',true)&&!sample('max',false),'Redução de movimento');
      enterArea('village');
      for(const quality of ['eco','balanced','max'])sample(quality,false);
      ok(rooms===10&&regions===34,'Catálogo de áreas');
      return {rooms,regions,frames:frames.reduce((a,b)=>a+b,0)};
    }""")


if __name__ == '__main__':
    t.errors = []
    handler = t.functools.partial(t.Handler, directory=t.root)
    with t.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, t.sync_playwright() as pw:
        t.url = 'http://127.0.0.1:%d/' % server.server_port
        t.threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        print(check(t.game(browser.new_context(), 1366, 768)))
        assert not t.errors, t.errors
        browser.close()
        server.shutdown()
