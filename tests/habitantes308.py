"""Verifica o desenho dos moradores e os sinais de combate na versão 3.0.8."""
import os
import browser as t

t.errors = []
with t.ThreadingHTTPServer(('127.0.0.1', 0), t.functools.partial(t.Handler, directory=t.root)) as server, t.sync_playwright() as pw:
    t.url = 'http://127.0.0.1:%d/index.html' % server.server_port
    t.threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = t.game(browser.new_context(), 1366, 768)
    t.begin(page)
    page.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
    counts = page.evaluate("""()=>{
      runtime.paused=true;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=128;
      const g=canvas.getContext('2d',{willReadFrequently:true}),duties=new Set();
      function snapshot(n,id,f,ambient,y=0){
        g.clearRect(0,0,128,128);
        folk305.draw(g,n,id,'down',f,64,110,false,ambient);
        return new Uint32Array(g.getImageData(0,y,128,128-y).data.buffer);
      }
      function same(a,b){return a.every((value,i)=>value===b[i])}
      for(const n of folk305.roster){
        const duty=folk305.duty(n);
        if(!duty)throw Error(n.id+' sem rotina');
        duties.add(duty);
        if(!['watch','wing'].includes(duty)&&
           same(snapshot(n,'idle',2,true),snapshot(n,'idle',2,false)))throw Error('objeto '+n.id);
        if(duty==='wing')continue;
        const feet=snapshot(n,'idle',0,false,100);
        if(!feet.some(x=>x>>>24))throw Error('base vazia '+n.id);
        for(const tr of folk305.tracks(n)){
          if(tr.id==='walk')continue;
          for(let i=0;i<tr.frames.length;i++)if(!same(feet,snapshot(n,tr.id,i,true,100)))
            throw Error('base instável '+n.id+' '+tr.id+' '+i);
        }
      }
      // A proximidade contínua não deve reiniciar a saudação.
      const yume={...folk305.roster.find(n=>n.id==='yume'),dir:'down',walk:false};
      options.motion=true;
      function painted(draw){
        ctx.save();ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,128,128);
        draw();
        const pixels=new Uint32Array(ctx.getImageData(0,0,128,128).data.buffer);
        ctx.restore();
        return pixels;
      }
      function near(t,id,f,talk=false){
        runtime.time=t;
        const actual=painted(()=>folk305.pose(yume,64,110,talk,true));
        const expected=painted(()=>folk305.draw(ctx,yume,id,'down',f,64,110,false,false));
        if(!same(actual,expected))throw Error('aproximação '+t+' '+id);
      }
      near(0,'greet',0);
      near(.12,'greet',1);
      near(.2,'talk',0,true);
      near(.57,'idle',0);
      near(4.20,'idle',0);
      folk305.pose(yume,64,110,false,false);
      near(4.22,'greet',0);
      let phases=0;
      for(const [type,def] of Object.entries(ENEMY_DEFS)){
        const skills=patterns[type]?.slice(3)||['mordida'];
        for(const [i,kind] of skills.entries()){
          if(patterns[type])phases++;
          for(const reduced of [false,true]){
            options.motion=options.particles=!reduced;
            const e={...def,type,kind,phaseNo:i+1,face:'left',mode:'preparo',warningDuration:1.25};
            function check(id,frame){
              const before=JSON.stringify(e),v=creatures305.sample(e,2);
              if(v.track.id!==id||v.frame!==frame)throw Error([type,kind,id,frame]);
              const h=creatures305.draw(e,400,320);
              if(!Number.isFinite(h)||before!==JSON.stringify(e))throw Error('simulação '+type);
            }
            for(let f=0;f<4;f++){
              e.wait=e.warningDuration*(1-(f+.5)/4);
              check('prepare',f);
            }
            e.hitT=.14; check('hurt',0);
            e.hitT=0; check('prepare',3);
            e.mode='golpe'; e.wait=.32; check('strike',0);
            e.wait=.099; check('strike',3);
            e.dead=true; e.deadT=0; check('defeat',4);
          }
        }
      }
      return [folk305.roster.length,duties.size,Object.keys(ENEMY_DEFS).length,phases];
    }""")
    print('Moradores, rotinas, espécies e fases de guardiões', counts)
    assert counts == [70, 16, 53, 38], counts
    assert not t.errors, t.errors
    browser.close()
    server.shutdown()
