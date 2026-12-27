"""Encontros isolados da 3.0.2 em perfil descartável. Usa o motor do jogo no Chromium."""
import os
import browser as suite

CHECK = """() => {
  const check=(v,label)=>{if(!v)throw Error(label)};
  enterArea('campos');
  const e=runtime.enemies[0];
  // Isola os quadros no miolo da praça, fora da IA e de outras fontes de dano.
  enterArea('village');
  const x=state.x,y=state.y;
  Object.assign(e,{hp:10000,maxHp:10000});
  runtime.enemies=[e];
  for(const dir of ['up','down','left','right']){
    const [u,v]=heading(dir);
    Object.assign(e,{x:x+u*66,y:y+v*66});
    state.dir=dir;
    runtime.comboT=0;
    const hp=e.hp;
    attack();
    tickAttack(.14);
    state.dir=dir==='up'?'right':'up';
    check(e.hp===hp&&!runtime.swing.resolved,'golpe antecipado '+dir);
    tickAttack(.02);
    check(e.hp<hp&&runtime.swing.phase==='impacto','acerto '+dir);
    const hit=e.hp;
    tickAttack(.17);
    check(runtime.swing.phase==='recuperação'&&e.hp===hit,'dano repetido '+dir);
    attack();
    tickAttack(.1);
    check(runtime.swing.combo===2&&!runtime.swing.resolved,'fila de golpes');
    tickAttack(.43);
    attack();
    check(runtime.swing.combo===3,'finalizador');
    cancelSwing();runtime.dive=runtime.owlAtk=null;
    Object.assign(state,{x,y});
  }
  state.energy=100;
  state.dir='down';
  attack(true);tickAttack(.17);check(!runtime.swing.resolved,'carregado');
  runtime.hitCd=0;
  dodge();check(!runtime.swing,'cancelamento pela esquiva');
  hurtPlayer(20);attack();
  check(runtime.swing.counter&&runtime.swing.impact===.12,'contra-ataque');
  enterArea('village');
  state.activeChar='lari';state.lariMet=true;runtime.skillCd=0;
  attack();tickAttack(.14);check(!runtime.bullets.length,'projétil antecipado');
  tickAttack(.02);check(runtime.bullets.some(b=>b.ally&&b.vy>0),'direção mágica');
  enterArea('village');
  owlSkill();tickAttack(.16);
  check(runtime.ward>0&&runtime.bullets.length===10,'proteção e magia de área');
  runtime.hitCd=0;const hp=state.hp;hurtPlayer(100);
  check(!runtime.ward&&state.hp===hp,'proteção consumida');
  enterArea('village');
  check(!runtime.bullets.length&&!runtime.swing&&!runtime.dive,'reinício da área');
  const a=areaDef();
  a.obstacles.push({x:x+24,y:y-50,w:1,h:100});
  try{
    check(!clearLine(state,{x:x+64,y}),'obstáculo fino');
    fire(state,0,1600,10,true);
    projectileTick(.04);
    check(!runtime.bullets.length,'tiro cruzou obstáculo');
    moveEntity(state,140,0,PLAYER_BOX);
    check(state.x<x+24,'esquiva cruzou obstáculo');
  } finally{a.obstacles.pop()}
  state.side.mirrorA=state.side.mirrorB=true;
  enterArea('avesso');
  const boss=runtime.boss;
  Object.assign(state,safePoint(boss.x-95,boss.y));
  think(boss,.016);
  check(skipBossIntro()&&!skipBossIntro(),'apresentação pulável');
  boss.hp=Math.floor(boss.maxHp*.42);think(boss,.016);
  check(boss.phaseNo===2&&boss.phaseFlash>0,'troca de fase');
  render();
  fire(state,0,130,10,true);runtime.hitCd=0;hurtPlayer(100000);
  check(runtime.over&&!runtime.bullets.length,'limpeza após derrota');
  return true;
}"""

if __name__ == '__main__':
    suite.errors = []
    handler = suite.functools.partial(suite.Handler, directory=suite.root)
    with suite.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        suite.url = 'http://127.0.0.1:%d/' % server.server_port
        suite.threading.Thread(target=server.serve_forever, daemon=True).start()
        with suite.sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            page = suite.game(browser.new_context())
            suite.begin(page)
            assert page.evaluate(CHECK)
            assert not suite.errors, suite.errors
            browser.close()
        server.shutdown()
    print('Impacto, quatro direções, combo, defesa, parede, chefe e limpeza OK')
