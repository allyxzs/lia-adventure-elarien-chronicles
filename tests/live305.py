"""Percorre o seletor de poses da simulação e testa o comparador local."""
from pathlib import Path
import os,sys
import browser as t
t.errors=[]
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
    t.url='http://127.0.0.1:%d/index.html'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=t.game(browser.new_context(),1366,768)
    t.begin(p)
    p.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
    result=p.evaluate("""()=>{
      runtime.paused=true;
      const seen=new Set();
      const props={idle:{},walk:{moving:true},alert:{mode:'alerta'},prepare:{mode:'preparo'},strike:{mode:'golpe'},
        recover:{mode:'recuperação'},hurt:{hitT:.09},stun:{stun:.2},phase:{phaseFlash:.27},defeat:{dead:true,deadT:.28}};
      for(const [type,def] of Object.entries(ENEMY_DEFS))for(const tr of creatures305.tracks(type)){
        for(const dir of tr.dirs){
          const e={...def,type,face:dir,dir8:dir,phaseNo:1,wait:.12,...props[tr.id]};
          const selected=creatures305.sample(e,runtime.time);
          if(selected.track!==tr || !(selected.frame in tr.frames) || !Number.isFinite(creatures305.draw(e,420,344)))
            throw Error([type,tr.id,dir]);
          seen.add([type,tr.id,dir].join('/'));
        }
      }
      let actors=0,contacts=0;
      runtime.owlMode='head';runtime.landing=0;
      for(const tr of Object.values(actors305)){
        let age=0;
        for(const [i,f] of tr.frames.entries()){
          if(!IMG[f.id]||actorPhase305(tr,age+f.duration/2)!==i)throw Error(f.id);
          if(tr.hero==='lia'){
            if(!f.perch||!f.perch.every(Number.isFinite))throw Error('pouso '+f.id);
            actorHeart305(tr,i,300,230);contacts++;
          }
          age+=f.duration;actors++;
        }
        if(Math.abs(tr.duration-age)>.00001)throw Error(tr.id);
      }
      for(const n of folk305.roster){
        const npc={...n,walk:false,dir:'left'};
        folk305.pose(npc,180,240,true,true);
        for(const tr of folk305.tracks(npc)){
          npc.busy=tr.id;npc.walk=tr.id==='walk';
          folk305.pose(npc,180,240,false,false);
        }
      }
      if(contacts!==contact305.length)throw Error('quantidade de âncoras');
      if(failedAssets.length)throw Error(failedAssets.join());
      return [seen.size,actors,contacts,folk305.roster.length];
    }""")
    assert result==[2124,543,197,70],result
    print('Seleção por estado e direção, quadros do grupo, âncoras em Lia e moradores',result)
    p.context.close()
    for f in [t.root/'docs/3.0.5/catalogo.html',*(Path(p) for p in sys.argv[1:])]:
        p=browser.new_context(offline=True).new_page()
        p.on('pageerror',lambda e:t.errors.append(str(e)))
        p.goto(f.resolve().as_uri())
        for i in range(44):
            p.evaluate("""async i=>{
              if(+document.querySelector('select').value!==i)throw Error('ordem');
              const imgs=[...document.images];await Promise.all(imgs.map(x=>x.decode()));
              if(imgs.length!==2||imgs.some(x=>x.naturalWidth===0))throw Error('captura');
              document.querySelector('#next').click()
            }""",i)
        p.set_viewport_size({'width':390,'height':844})
        p.click('#back')
        assert p.evaluate("document.querySelector('select').value==='43'&&document.body.scrollWidth<=innerWidth")
        p.context.close()
        print(f.name,'44 pares offline e navegação em retrato OK')
    assert not t.errors,t.errors
    browser.close()
    server.shutdown()
