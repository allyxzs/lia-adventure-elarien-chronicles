"""Sondas nos 44 ambientes. A física dos atores independe da decoração."""
import browser as t
import os
def check(b):
    c=b.new_context()
    p=t.game(c,1280,720)
    t.begin(p)
    p.wait_for_function("!pendingGround.size")
    print(b.version,p.evaluate("""()=>{
      const ok=(v,s)=>{if(!v)throw Error(state.area+' '+s)};
      const stats={areas:0,roofs:0,trees:0,stairs:0,animals:0,moving:0};
      runtime.paused=true;options.motion=true;options.quality='max';
      for(const id of Object.keys(AREAS)){
        enterArea(id);render();stats.areas++;
        const a=areaDef();
        ok(!collides(state.x,state.y,PLAYER_BOX),'entrada bloqueada');
        for(const p of a.props){
          const roof=breeze311.house.test(p.img);
          const tree=/tree|willow|pine|cherry|twisted/.test(p.img);
          if(/steps|stairs/.test(p.img)){stats.stairs++;ok(p.flat||p.base>=p.y,'escada')}
          if(!roof&&!tree)continue;
          if(roof)stats.roofs++;else stats.trees++;
          ok(p.base>p.y&&p.base<=p.y+p.h+2,p.img+' base '+JSON.stringify(p));
          if(roof){
            const x=p.x+p.w*.5;
            ok(collides(x,p.base-8,PLAYER_BOX),'fachada '+p.img);
            state.x=x;state.y=p.y+p.h*.42;
            runtime.camX=Math.round(x-VW/2);runtime.camY=Math.round(state.y-VH/2);
            const draw=ctx.drawImage;let opacity=-1;
            ctx.drawImage=function(...args){if(args[0]===IMG[p.img])opacity=this.globalAlpha;return draw.apply(this,args)};
            try{drawOneProp(p)}finally{ctx.drawImage=draw}
            ok(opacity===1,'telhado '+p.img+' '+opacity);
          }
        }
        for(const ex of a.exits||[]){
          if(!doorLink(a,ex))continue;
          const q=safePoint(ex.x,ex.y);
          ok(Math.hypot(q.x-ex.x,q.y-ex.y)<50,'porta inacessível');
        }
        for(const f of Landscape305.fauna||[]){
          stats.animals++;
          if(f.route.length>1)stats.moving++;
        }
      }
      enterArea('village');runtime.enemies=[];runtime.boss=null;
      for(const [quality,limit] of [['eco',0],['balanced',40],['max',112]]){
        options.quality=quality;runtime.economy=false;render();
        ok(breeze311.count===limit,'limite '+breeze311.count);
      }
      const birds=Landscape305.fauna;
      const start=state.playSeconds,visited=birds.map(()=>new Set());
      for(let j=0;j<67;j++){
        state.playSeconds=start+j*.105;render();
        birds.forEach((f,i)=>visited[i].add(Math.round(f.x)+','+Math.round(f.y)));
      }
      stats.routes=visited.map(set=>set.size);ok(stats.routes.every(n=>n>5),'rotas '+stats.routes);
      const f=birds[0];state.x=f.x;state.y=f.y;
      let rose=false;
      for(let j=0;j<31;j++){state.playSeconds+=.08;render();if(f.hop>30)rose=true}
      ok(rose,'reação da ave');
      const still=JSON.stringify(birds);update(.03);render();ok(still===JSON.stringify(birds),'pausa');
      options.motion=false;render();
      ok(!breeze311.count&&!breeze311.gust(40,50)&&birds.every(f=>!f.frame&&!f.hop),'movimento reduzido');
      options.motion=true;options.particles=false;render();ok(!breeze311.count,'partículas');
      options.particles=true;runtime.arena={};breeze311.begin();ok(breeze311.count<40,'arena');
      ok(!failedAssets.length,'recursos');
      return stats;
    }"""),flush=True)
    assert not t.errors,t.errors
    c.close()
if __name__=='__main__':
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        for name in ['chromium','firefox','webkit']:
            if name!='chromium' and not os.getenv('CHECK_'+name.upper()):continue
            t.errors=[]
            with getattr(pw,name).launch(executable_path=os.getenv('CHROMIUM') if name=='chromium' else None) as b:check(b)
        s.shutdown()
