"""Verifica o contato e as decisões de combate da 3.0.3 em perfil isolado."""
import os
import browser as t

FLOW = """() => {
  const check=(v,msg)=>{if(!v)throw Error(msg)};
  enterArea('village');
  const {x,y}=state;
  const column=AREAS.temple.props.find(p=>p.img==='t5-colpair2');
  const g={...AREAS.temple.boss,type:'bossanc',r:56};
  check(!AREAS.temple.props.some(p=>obscuresGuardian(p,g)), 'entrada da cripta sem colunas sobre o guardião');
  check(!AREAS.temple.obstacles.some(o=>o.y===408&&o.x>1000&&o.x<1300),'sem colisão das colunas retiradas');
  check(obscuresGuardian(column,{...g,y:column.y+60}) && !obscuresGuardian(column,{...g,y:column.base+1}) &&
    !obscuresGuardian(column,{...g,x:200}),'visibilidade do guardião e profundidade das colunas');
  const guard={type:'bossanc'};
  for(const [i,info] of [{},{mode:'preparo'},{atkT:.1},{rootT:.1},{hurtT:.1}].entries())
    check(templeSprite({...guard,...info})===IMG['ancient'+i],'postura '+i);
  for(let i=0;i<5;i++)
    check(templeSprite({...guard,dead:true,deadT:BOSSANC_DEAD_DUR*(.99-i/5)})===IMG['ancient'+(4+i)],'queda '+i);
  for(let i=0;i<9;i++){
    const frame=IMG['ancient'+i];
    const alpha=frame.getContext('2d').getImageData(0,0,192,192).data;
    check(frame.width===192&&frame.height===192&&!alpha[3]&&alpha.some((a,j)=>j%4===3&&a),'recorte '+i)
  }
  state.lariMet=true;
  state.doorOpen=state.side.minaGate=state.side.obsGate=state.side.vaelthar=true;
  state.side.mirrorA=state.side.mirrorB=true;
  function actor(type,dx,dy){
    const e={...ENEMY_DEFS[type],type,x:x+dx,y:y+dy,phase:0,hitT:0,stun:0,atkCd:0,atkT:0};
    runtime.enemies.push(e);
    return e;
  }
  runtime.enemies=[];
  const slime=actor('slimeRoxo',80,0);
  placeActors();slime.seen=true;
  const hp=state.hp;
  runtime.hitCd=0;
  think(slime,.01);
  check(slime.kind==='salto'&&slime.mode==='preparo','sinal do salto');
  think(slime,slime.wait+.01);
  think(slime,.11);
  check(slime.hopHeight>0&&slime.x>x&&slime.x<x+80&&state.hp===hp,'salto em curso');
  render();
  think(slime,.12);
  check(!slime.hopHeight&&state.hp<hp,'contato na aterrissagem');
  runtime.enemies=[];
  const boar=actor('boar',-80,0);
  placeActors();
  const wall={x:x-30,y:y-80,w:1,h:160};
  areaDef().obstacles.push(wall);
  try {
    runtime.hitCd=0;
    const hp=state.hp;
    telegraph(boar,'carga');
    check(boar.zones.every(z=>z.x<wall.x),'limite do aviso');
    release(boar);
    for(let i=0;i<8;i++)think(boar,.05);
    check(boar.x<wall.x&&boar.mode==='recuperação'&&boar.wait>1.5&&state.hp===hp,'carga bloqueada');
  }finally{areaDef().obstacles.pop()}
  runtime.ward=1;
  runtime.hitCd=runtime.slow=0;
  telegraph(boar,'teia');
  release(boar);
  check(!runtime.ward&&!runtime.slow,'barreira bloqueia também a lentidão');
  state.skills=['corte','prisma'];
  state.dir='right';
  runtime.comboT=1;runtime.combo=2;
  const near=fire({x:x+60,y},Math.PI,100,12);
  const far=fire({x:x+200,y},Math.PI,100,12);
  attack();tickAttack(.18);
  check(near.life>0,'disparo dissipado cedo demais');
  tickAttack(.02);
  check(near.life===0&&far.life>0,'alcance da dissipação');
  enterArea('village');
  runtime.enemies=[];
  const first=actor('trunk',72,0),second=actor('guardian',68,68);
  placeActors();
  state.activeChar='lari';
  runtime.comboT=1;runtime.combo=2;
  attack();tickAttack(.2);
  const beam=runtime.bullets.find(b=>b.chain);
  check(beam?.hero==='lari','origem de Prisma');
  state.activeChar='lia';
  projectileTick(.14);
  check(second.hp<second.maxHp&&beam.hit.has(second)&&!beam.chain,'salto de Prisma');
  check(second.label.includes('Fraco'),'afinidade preservada ao trocar');
  tickFlow(1);
  check(!runtime.flow.length,'efeitos encerrados');
  runtime.hitCd=200;
  let n=0;
  for(const [type,stats] of Object.entries(patterns)){
    runtime.enemies=[];
    runtime.boss=actor(type,100,0);
    const b=runtime.boss;
    placeActors();
    b.seen=true;
    for(let phase=1;phase<=stats.length-3;phase++){
      b.hp=b.maxHp*(1-(phase-.5)/(stats.length-3));
      b.mode='patrulha';b.wait=0;b.atkCd=0;b.turn=0;
      think(b,.016);
      check(b.phaseNo===phase,'fase de '+type);
      if(phase>1)think(b,.72);
      check(b.mode==='preparo' && b.warningDuration>0,'preparo de '+type);
      if(type==='bossanc'&&phase===1)check(templeSprite(b)===IMG.ancient3,'preparação com raízes');
      const regional=flowBossMove[type]||type==='vael';
      if(phase>1&&regional){
        b.mode='patrulha';b.turn=1;think(b,.016);
        check(b.longOpening&&b.zones.length>0&&Object.values(flowBossMove).includes(b.kind),type);
        render();
        release(b);
        think(b,.34);
        check(b.mode==='recuperação'&&b.wait>1.45,'janela de '+type);
        n++;
      }
    }
  }
  check(n===7,'quatro guardiões e três fases de Vaelthar');
  enterArea('campos');
  check(!runtime.flow.length, 'efeitos na transição');
  state.won=true;enterArea('ilha');
  const sira=areaNPCs().find(n=>n.id==='job10');
  Object.assign(state,safePoint(sira.x,sira.y));
  const phoenix=runtime.boss;
  Object.assign(phoenix,{mode:'alerta',wait:1});
  runtime.bossIntro=phoenix;
  check(nearestInteractable()?.npc===sira,'encontro com Sira');
  action('interact');
  check(state.contracts[10]==='ativa','a entrada da Fênix não pode consumir uma interação com Sira');
  return Object.keys(patterns).length;
}"""

if __name__ == '__main__':
    t.errors = []
    handler = t.functools.partial(t.Handler, directory=t.root)
    with t.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        t.url = 'http://127.0.0.1:%d/' % server.server_port
        t.threading.Thread(target=server.serve_forever, daemon=True).start()
        with t.sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            p = t.game(browser.new_context())
            t.begin(p)
            count = p.evaluate(FLOW)
            assert count == 18 and not t.errors, (count, t.errors)
            browser.close()
        server.shutdown()
    print('Salto, carga, barreira, Corte, Prisma e preparações de 18 chefes OK')
