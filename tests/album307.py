"""Testa os controles e persiste o grupo em um perfil descartável. Sem simular downloads."""
import os
import browser as t

def check(c):
    p=t.game(c,1220,814)
    t.begin(p)
    ev=p.evaluate
    p.keyboard.press('g')
    assert p.locator('.team button:disabled').count()==6
    p.keyboard.press('Escape')
    ev("""()=>{
      const old=JSON.parse(encodeSave());delete old.state.medals;
      old.state.talkedTatsuya=true;
      commitSave(JSON.stringify(old));startGame(true);
      if(!state.medals.includes('act1'))throw Error('ato perdido');
      enterArea('campos');npcDialogue(areaNPCs().find(n=>n.id==='lari'));
      options.speed=0;while(runtime.dialogue)advanceDialogue();
      enterArea('village');runtime.moment=null;
    }""")
    for name in ['Luccas','Dani','Alice','Julia']:
        p.wait_for_function('!(runtime.swapCd>0)')
        p.keyboard.press('g')
        p.get_by_role('button',name='Jogar com '+name,exact=True).click()
        assert ev("heroName()") == name
        p.keyboard.down('d')
        p.wait_for_timeout(170)
        p.keyboard.up('d')
        assert ev("""()=>{
          for(const dir of ['left','right','up','down']){
            state.dir=dir;tickHeroMotion(.03);render();
            if(collides(state.x,state.y,PLAYER_BOX))return false;
          }
          return saveGame()&&readSave().state.activeChar===state.activeChar;
        }""")
    p.keyboard.press('f')
    assert ev('runtime.paused && !runtime.cleanPhoto')
    now=ev('state.playSeconds')
    images=set()
    for label in ['Natural','Pôr do sol','Aurora','Herbário','1,5×','Sem moldura']:
        p.get_by_role('button',name=label,exact=True).click()
        images.add(ev("page.querySelector('canvas').toDataURL()"))
    assert len(images)==6 and ev('state.playSeconds')==now
    with p.expect_download() as file:
        p.get_by_text('Salvar PNG',exact=True).click()
    assert file.value.path().read_bytes().startswith(b'\x89PNG')
    p.get_by_text('Flor de Elarien',exact=True).click()
    p.keyboard.press('Escape')
    p.reload()
    p.wait_for_selector('#btn-start:enabled')
    ev('startGame(true)')
    assert ev("state.medals.includes('photo')&&state.activeChar==='julia'")
    p.keyboard.press('j')
    p.get_by_text('Conquistas',exact=True).click()
    assert p.locator('#page article.learned').count()>=2
    p.keyboard.press('Escape')
    ev("""()=>{
      const bad=JSON.parse(encodeSave());bad.state.medals=['inválida'];
      let invalid=false;
      try{validateSave(JSON.stringify(bad))}catch{invalid=true}
      if(!invalid)throw Error('validação');
      enterArea('campos');const e=runtime.enemies[0];
      enterArea('village');runtime.enemies=[e];state.secrets.village=true;
      for(const id of Object.keys(travelers)){
        for(const kind of ['leve','forte','técnica']){
          const skill=kind==='técnica';
          state.activeChar=id;state.dir='right';state.energy=80;state.hp=60;
          Object.assign(state,{x:960,y:540});
          Object.assign(e,{x:1028,y:540,hp:999,maxHp:999,stun:0});
          runtime.skillCd=runtime.atkCd=0;
          if(skill)owlSkill();else attack(kind==='forte');
          if(!runtime.swing)throw Error(id+' '+kind);
          tickAttack(.21);render();tickAttack(.4);
          for(let i=0;i<8;i++)projectileTick(.025);
          runtime.bullets=[];
          if(e.hp===999)throw Error(id+' não atingiu '+kind);
          if(skill&&id==='dani'&&state.hp!==65)throw Error('cura');
          if(skill&&id==='julia'&&!(runtime.ward>0&&e.stun>0))throw Error('coroa de fogo');
          if(skill&&id==='luccas'&&state.x<1000)throw Error('avanço');
        }
      }
      state.activeChar='lia';runtime.owlMode='fly';tickOwl(.05);toggleOwlMode();
      runtime.atkCd=0;attack();tickAttack(.07);
      for(const dir of ['left','down','right','up']){
        state.dir=dir;tickOwl(.05);tickAttack(.05);render();
      }
      dodge();render();for(let i=0;i<10;i++){tickOwl(.05);render()}
      if(runtime.landing||runtime.swing||!runtime.dash)throw Error('esquiva e pouso');
    }""")
    assert not t.errors,t.errors
    print('Grupo, doze ataques, troca de direção, pouso, esquiva, foto PNG, conquistas, migração e retomada OK')

if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            check(b.new_context())
        s.shutdown()
