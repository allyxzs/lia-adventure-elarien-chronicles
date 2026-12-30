"""Recortes do grupo em tela isolada, movimento e impacto na simulação real."""
import os
import browser as t


POSES = """() => {
  const check = (ok, label) => { if (!ok) throw Error(label); };
  const { draw, rigs, timings, sample } = travelers308;
  const canvas = document.createElement('canvas');
  canvas.width = 296;
  canvas.height = 230;
  const g = canvas.getContext('2d', {willReadFrequently:true});
  let drawings = 0;
  const signature = (id, name, dir, phase, options) => {
    g.clearRect(0,0,296,230);
    check(draw(g,id,name,dir,phase,148,158,options),id);
    check(g.imageSmoothingEnabled && g.globalAlpha===1 && g.getTransform().isIdentity,'vazamento de contexto');
    const data = new Uint32Array(g.getImageData(0,0,296,230).data.buffer);
    let hash = 0, area = 0;
    for(let j=0;j<data.length;j++) if(data[j]) {
      check(j>296 && j<296*229 && j%296>0 && j%296<295,'borda '+id+' '+name+' '+dir+' '+phase);
      hash = (Math.imul(hash,31) + (data[j]^j))|0;
      area++;
    }
    check(area>1400,'pose vazia '+id+' '+name);
    drawings++;
    return hash;
  };
  check(Object.keys(rigs).length===4,'viajantes');
  for(const [name,weight] of Object.entries(timings)){
    check(weight.every(d=>d>0) && weight.reduce((a,b)=>a+b)===100,'duração '+name);
    if (['attack','skill'].includes(name))
      check(sample(name,.4).i===4 && sample(name,.3999).i===3,'contato '+name);
    for(const id in rigs)for(const dir of ['up','down','left','right']){
      let phase=0;
      const poses=new Set();
      for(const [i,dt] of weight.entries()){
        check(sample(name,phase/100).i===i,'início '+name+' '+i);
        poses.add(signature(id,name,dir,phase/100));
        phase+=dt;
      }
      check(poses.size>=2,'postura congelada '+id+' '+name+' '+dir);
    }
  }
  for(const id in rigs){
    const still=p=>signature(id,'idle','down',p,{motion:false});
    check(still(.11)===still(.58),'movimento reduzido '+id);
  }
  return drawings;
}"""


SIM = """() => {
  const check = (ok, label) => { if (!ok) throw Error(label); };
  enterArea('village');
  state.lariMet=true;
  const x=state.x;
  let attacks=0;
  for(const [id,rig] of Object.entries(travelers308.rigs)){
    state.activeChar=id;
    for (const hz of [30,60,144]) {
      const dt=1/hz;
      for(const running of [true,false]){
        runtime.running=running;
        runtime.moving=true;
        state.x=x;
        runtime.heroMotion=null;
        tickHeroMotion(dt);
        let steps=0;
        for(let i=1;i<=hz;i++){
          state.x=x+rig.stride*i/hz;
          tickHeroMotion(dt);
          if(runtime.heroMotion.event==='passo')steps++;
        }
        check(steps===2,id+' apoios '+hz);
        tickHeroMotion(dt);
        check(runtime.heroMotion.name==='idle' && !runtime.heroMotion.event,'parede '+id);
      }
      runtime.running=runtime.moving=false;
      for(const dir of ['up','down','left','right'])for(const mode of ['attack','skill','charged']){
        state.dir=dir;
        runtime.comboT=0;
        state.energy=state.maxEnergy;
        beginSwing(mode==='charged',mode==='skill');
        const a=runtime.swing;
        let impacts=0;
        for(let j=0;j<hz&&runtime.swing;j++){
          tickAttack(dt);
          tickHeroMotion(dt);
          if(runtime.heroMotion.event==='impacto'){
            check(a.resolved && a.age>=a.impact && a.age<a.impact+dt+1e-6,id+' impacto '+hz);
            drawTraveler(180,180);
            impacts++;
          }
        }
        check(impacts===1 && !runtime.swing && a.dir===dir,'resolução '+id+' '+mode+' '+hz);
        attacks++;
      }
    }
  }
  for(const id of ['lia','lari']){
    state.activeChar=id;
    runtime.heroMotion=null;
    tickHeroMotion(.02);
    runtime.mate.x+=26.5;
    tickHeroMotion(.02);
    check(Math.abs(runtime.heroMotion.followPhase-.25)<1e-6,'passo da companheira');
    runtime.mate.x+=100;
    tickHeroMotion(.02);
    check(runtime.heroMotion.followPhase===0,'reposição da companheira');
    for(const dir of ['left','right']){
      runtime.heroMotion.name='run';
      heroLocomotion(id,180,180,dir,true,true,0);
    }
  }
  return attacks;
}"""


def test(context):
    page = t.game(context)
    frames = page.evaluate(POSES)
    t.begin(page)
    attacks = page.evaluate(SIM)
    assert not t.errors, t.errors
    page.close()
    print(f"{frames} desenhos em canvas e {attacks} ataques a 30, 60 e 144 Hz OK")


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
