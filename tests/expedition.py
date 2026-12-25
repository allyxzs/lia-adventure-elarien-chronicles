"""Interações da Edição Completa em um perfil descartável."""
import os
import browser as t

def verify(p):
    t.begin(p)
    assert p.evaluate('''()=>{
      const pad={index:1,connected:true,axes:[1,0],buttons:Array.from({length:16},()=>({pressed:false}))}
      Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected?[pad]:[],configurable:true})
      const press=i=>{pad.buttons[i].pressed=true;pollPad();pad.buttons[i].pressed=false;pollPad()}
      pollPad();if(!keys.right)return false
      pad.axes[0]=0;press(9)
      if(keys.right||!runtime.paused||!tab)return false
      press(13);if(!modal.contains(document.activeElement))return false
      press(1);if(!playing())return false
      pad.buttons[2].pressed=true;pollPad();if(runtime.charging==null)return false
      pad.connected=false;pollPad()
      delete navigator.getGamepads
      return !runtime.charging&&!activePad.size&&!runtime.atkT
    }''')
    print('Controle emulado, menu e desconexão durante ataque OK')
    p.evaluate((t.root/'tests/walk.js').read_text()+';window.inspectMaps=diagnostics;window.path=findPath;true')
    d=p.evaluate('inspectMaps()')
    assert not d['issues'],d['issues']
    assert p.evaluate("""()=>{
     startGame();skipScene();
     for (const [i,[x,y]] of roomPoints.entries()) {
       enterArea('room'+i); const route=path({x,y},110); if(!route)return false;
       Object.assign(state,route.at(-1));action('owl');
       if(!state.side['sealRoom'+i] || localSecret())return false;
     }
     enterArea('auralis');museum();
     for(let i=0;i<3;i++)page.querySelectorAll('button')[i].click()
     closePanel();enterArea('lago');Object.assign(state,{x:411,y:1053});interact();
     return state.side.museum3&&tab.startsWith('Pesca')
    }"""
    )
    for i in range(3):
        p.wait_for_function("parseFloat(document.querySelector('.river span')?.style.left)>46&&parseFloat(document.querySelector('.river span')?.style.left)<58")
        p.get_by_text('Recolher linha',exact=True).click()
        assert p.evaluate('state.side.scales')==i+1
        if i<2:p.get_by_text('Lançar novamente',exact=True).click()
    p.evaluate("closePanel();enterArea('room1');service(areaDef().npcs[0])")
    p.get_by_text('Preparar Mel solar',exact=False).click()
    assert p.evaluate("state.side.scales===2 && state.inv['Mel solar']===1 && readSave().state.side.brew")
    print('Museu, dez casas, pesca, escamas e Lysera OK')
    p.evaluate('closePanel();enterArea("village");settings()')
    for mode,key in [('Desafio','desafio'),('História','historia'),('Normal','normal')]:
        p.get_by_text(mode,exact=True).click()
        assert p.evaluate('readSave().options.difficulty')==key
    assert p.evaluate("""()=>{
      closePanel();state.lariMet=true;enterArea('campos');
      const e=runtime.enemies[0];Object.assign(state,safePoint(e.x+40,e.y));
      Object.assign(runtime.mate,{x:state.x,y:state.y});
      const hp=e.hp;runtime.bond=4;swapChar();
      return e.hp<hp && runtime.duet>0 && runtime.bond===0
    }""")
    print('Dificuldades e Convergência OK')
    assert p.evaluate('''()=>{
      enterArea('avesso');const e=runtime.boss;
      state.side.mirrorA=state.side.mirrorB=true;
      telegraph(e,'renda');render();e.zones=[];e.dead=true;e.deadT=1.2;render()
      for(let type of [...artOrder,'bordador']){
        const mob={type,mode:'patrulha',phase:0}
        const a=battlePose(mob)
        mob.mode='golpe';const b=battlePose(mob)
        mob.dead=true;const c=battlePose(mob)
        if(!a||!b||!c||a===c||b===c)return false
      }
      for(const [k,n] of [['greet',36],['cast',24],['strike',20],['down',36],['tide',16]]){
        for(let i=0;i<n;i++)if(!IMG[k+i]?.width)return false
      }
      enterArea('campos');state.side.sylwen=true;summonEcho();
      const a=runtime.echo;
      for(let i=0;i<2;i++){fire(a,0,0,20);projectileTick(.02);drawEcho(a)}
      return a.hp===0&&a.life<1;
    }''')
    print('Quadros, eco de combate e interrupção da renda OK')
    for k in ['luz','resgate']:
        p.evaluate("startGame();skipScene();state.choices.tide='"+k+"';state.defeated.vael=true;epilogue();skipScene()")
        assert p.evaluate("tab==='Créditos' && state.choices.ending===" + ("'mesa'" if k=='resgate' else "'janelas'"))
        p.evaluate('closePanel()')
    print('Dois epílogos e salto de cena OK')
    assert p.evaluate('''()=>{
      startGame();skipScene();
      for(const hero of ['lia','lari']){
        state.activeChar=hero;runtime.hitCd=0;hurtPlayer(5000);
        if(!runtime.over||!document.querySelector('#end-screen canvas'))return false;
        render();document.querySelector('#btn-end-restart').click();
        if(!playing()||state.hp!==state.maxHp)return false;
      }
      return true;
    }''')
    print('Derrota e retomada das duas protagonistas OK')
    assert not t.errors,t.errors

if __name__=='__main__':
 t.errors=[]
 with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server:
    t.url='http://127.0.0.1:%d/'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    with t.sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        verify(t.game(b.new_context()))
        b.close()
    server.shutdown()
