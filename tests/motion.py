"""Regressão das animações no Chromium com as folhas e o relógio do jogo."""
import os
import browser as t


CHECK = """() => {
  const check=(ok, name)=>{ if(!ok) throw Error(name) };
  for(const tr of Object.values(heroTracks)){
    let time=0;
    for(const [i,f] of tr.frames.entries()){
      check(f.duration>0 && trackFrame(tr,time/tr.duration)===i,'duração de '+f.id);
      time+=f.duration;
    }
    check(Math.abs(time-tr.duration)<1e-8,'tempo da trilha');
    check(trackFrame(tr,1)===(tr.loop?0:5),'fim de '+tr.action);
  }
  enterArea('village');
  const x=state.x, y=state.y;
  update(.016);
  check(runtime.heroMotion?.name==='idle','integração com update');
  for(const running of [false,true]){
    let steps=0;
    runtime.running=running;runtime.moving=true;
    for(let i=0;i<20;i++){
      state.x+=(running?265*.39:106)/20;
      tickHeroMotion(.02);
      if(runtime.heroMotion.event==='passo')steps++;
    }
    check(steps===2,'dois apoios '+steps);
    for(let i=0;i<18;i++){
      tickHeroMotion(.02);
      check(runtime.heroMotion.name==='idle'&&!runtime.heroMotion.event,'parede');
    }
    state.x=x;tickHeroMotion(.02);
  }
  runtime.moving=runtime.running=false;
  state.lariMet=true;
  for(const hero of ['lia','lari']){
    state.activeChar=hero;
    for(const dir of ['left','right','up','down']){
      state.dir=dir;
      for (const moving of [false,true]){
        for(const running of [false,true]){
          for(let i=0;i<8;i++)heroLocomotion(hero,50,150,dir,moving,running,i);
        }
      }
      runtime.comboT=0;
      attack();
      const events=[];
      for(let i=0;i<46;i++){
        tickAttack(.01);
        tickHeroMotion(.01);
        if(runtime.heroMotion.event)events.push(runtime.heroMotion.event);
        if(i===0)check(heroAction()===(hero==='lia'?'attack':'cast'),'ação da heroína');
        if(runtime.heroMotion.event==='impacto')check(runtime.swing.resolved,'contato');
        actionPose(50,150);
      }
      check(events.join()==='preparo,impacto,recuperação',events.join());
      check(runtime.heroMotion.name==='idle','retorno ao repouso');
      runtime.owlAtk=runtime.dive=null;
    }
    Object.assign(runtime,{hurt:.24,gesture:.35,pickup:true});
    check(heroAction()==='hurt','reação antes da coleta');
    runtime.hurt=0;
    const events=[];
    for(let i=0;i<35;i++){
      runtime.gesture=.35-i*.01;
      tickHeroMotion(.01);
      if(runtime.heroMotion.event)events.push(runtime.heroMotion.event);
      actionPose(50,150);
    }
    check(events.join()==='coleta','evento da coleta');
    runtime.pickup=false;
    check(heroAction()==='interact','interação');
    runtime.gesture=0;runtime.affection=2;
    for(let i=0;i<28;i++){tickOwl(.03);updatePet(.03)}
    check(sharingPose(hero),'carinho '+hero);
    render();
    runtime.affection=0;
    check(!sharingPose(hero),'fim do carinho');
  }
  state.activeChar='lia';state.dir='right';
  runtime.owlMode='fly';runtime.skillCd=0;
  state.energy=state.maxEnergy;
  state.secrets.village=true; // Q usa o mergulho quando o eco da vila já foi revelado.
  owlSkill();
  const dive=runtime.dive;
  check(!!dive,'mergulho');
  for(let i=0;i<12;i++){tickAttack(.02);tickOwl(.02)}
  check(distance(runtime.owl,dive)<.01,'contato do mergulho');
  for(let i=0;i<18;i++){tickAttack(.02);tickOwl(.02)}
  check(!runtime.owlAtk && distance(runtime.owl,state)<90,'retorno do voo');
  options.motion=false;
  const e={type:'boar',stun:1,mode:'golpe',face:'right',atkT:.28};
  check(creatureSprite(e)===IMG['boar-hit-1'],'atordoamento');
  drawStunned(75,80);
  runtime.over=true;runtime.fallStart=performance.now()-1500;
  check(heroAction()==='defeated','queda');
  render();
  return true;
}"""


def test(context):
    page = t.game(context)
    t.begin(page)
    assert page.evaluate(CHECK)
    assert not t.errors, t.errors
    page.close()
    print("Duração, passos, prioridades, impacto, recuperação, carinho e mergulho OK")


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
