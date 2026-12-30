"""Teste da 3.0.9 em Chromium. Exige um perfil limpo e usa os controles do jogo."""
import os
from pathlib import Path
import sys
import browser as t

FIRE = """()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const old=JSON.parse(encodeSave());
 delete old.state.skins;
 check(skin309(validateSave(JSON.stringify(old)).state)==='normal','save sem traje');
 old.state.skins={julia:'inexistente'};
 check(skin309(validateSave(JSON.stringify(old)).state)==='normal','traje desconhecido');
 for(const skin of ['normal','forest']){
   enterArea('campos');
   const e=runtime.enemies[0];
   enterArea('village');
   const x=960,y=540;
   Object.assign(state,{x,y,dir:'right',activeChar:'julia',skins:{julia:skin}});
   Object.assign(e,{x:x+68,y,hp:9999,maxHp:9999});
   runtime.enemies=[e];
   const a=areaDef();
   a.obstacles.push({x:x+24,y:y-50,w:3,h:100});
   try{
     travelerStrike(1,1,0,true,false);
     check(!e.burn&&e.hp===9999,'parede');
   }finally{a.obstacles.pop()}
   travelerStrike(1,1,0,false,false);
   check(e.burn?.left===2,'golpe leve');
   const before=e.hp,links=runtime.bond;
   runtime.paused=true;update(.5);runtime.paused=false;
   check(e.hp===before,'pausa');
   runtime.swapCd=0;swapChar('lia');tickBurn309(.49);
   check(e.hp<before&&e.burn.left===1&&runtime.bond===links&&state.activeChar==='lia','queima após a troca');
   tickBurn309(.49);check(!e.burn,'fim da queimadura');
   Object.assign(state,{x,y,activeChar:'julia'});
   travelerStrike(2.45,1,0,false,true);
   check(e.burn.left===4,'ataque carregado');
   tickBurn309(.31);
   e.x=x-68;
   travelerStrike(1,1,0,true,false);
   check(e.burn.left===5&&e.burn.delay<.18&&e.stun&&runtime.ward,'coroa e reacendimento');
   e.hp=1;
   const n=state.kills[e.type]||0;
   tickBurn309(.2);tickBurn309(.5);
   check(e.dead&&!e.burn&&state.kills[e.type]===n+1,'abate único');
 }
 const result={};
 for(const [pair,kind] of Object.entries(landmarks309)){
   const [area,to]=pair.split(':');
   enterArea(area);
   const a=areaDef();
   const ex=[a.portal,a.portal2,...a.exits||[]].find(ex=>ex?.to===to);
   check(ex&&passageKind(area,ex)===kind&&IMG['path-'+kind]?.height===128,pair);
   const {x,y}=safePoint(ex.x,ex.y);
   Object.assign(state,{x,y});
   const o=nearestInteractable();
   check(o&&['portal','portal2','exit'].includes(o.kind),pair+' sem acesso');
   result[pair]=o.kind;
   render();
 }
 return Object.keys(result).length;
}"""

def check(b, portable):
    c=b.new_context(has_touch=True,offline=portable)
    p=t.game(c,1180,770)
    ev=p.evaluate
    t.begin(p)
    ev("options.speed=0;enterArea('campos');npcDialogue(areaNPCs().find(n=>n.id==='lari'));while(runtime.dialogue)advanceDialogue();enterArea('village')")
    p.keyboard.press('g')
    p.locator('.team article').last.locator('button').first.click()
    assert ev("state.activeChar==='julia'&&travelerStill('julia')===IMG.ember0")
    p.keyboard.press('g')
    p.set_viewport_size(dict(width=360,height=640))
    p.tap('.wardrobe[data-owner=julia]')
    assert p.locator('.equipped h3').inner_text()=='Padrão'
    badge=ev("$('hero-badge').toDataURL()")
    p.tap('.looks309 button:enabled')
    assert p.locator('.equipped h3').inner_text()=='Guardiã da Floresta'
    assert ev("readSave(1).state.skins.julia==='forest'&&travelerStill('julia')===IMG.julia0")
    assert badge!=ev("$('hero-badge').toDataURL()")
    p.keyboard.press('Escape')
    p.reload()
    p.wait_for_selector('#btn-start:enabled')
    ev('startGame(true)')
    assert ev("state.activeChar==='julia'&&skin309()==='forest'")
    ev('slot=2;startGame();while(runtime.dialogue)advanceDialogue();saveGame()')
    assert ev("skin309()==='normal'&&skin309(readSave(1).state)==='forest'")
    ev('slot=1;startGame(true);groupMenu()')
    p.set_viewport_size(dict(width=844,height=390))
    p.tap('.wardrobe[data-owner=julia]')
    p.tap('.looks309 button:enabled')
    assert ev("skin309(readSave(1).state)==='normal'")
    p.keyboard.press('Escape')
    assert ev(FIRE)==10
    assert ev('!failedAssets.length')
    assert not t.errors,t.errors
    print('Duas aparências, toque, HUD, dois arquivos, retomada, fogo, dez marcos de passagem OK')
    c.close()

if __name__=='__main__':
    t.errors=[]
    portable=len(sys.argv)>1
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        t.url=Path(sys.argv[1]).resolve().as_uri() if portable else 'http://127.0.0.1:%d/'%s.server_port
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            check(b,portable)
        s.shutdown()
