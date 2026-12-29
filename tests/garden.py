"""Missão de acampamento e carinho, sem gravar em perfis pessoais."""
import browser as t
import os

def test(c):
    p=t.game(c)
    t.begin(p)
    ev=p.evaluate
    ev("options.speed=0;state.energy=5;pause()")
    p.get_by_role("button",name="Acariciar a coruja").click()
    assert ev("state.energy>=20 && state.side.bondReady>state.playSeconds")
    assert ev("""()=>{
      const before=state.energy;
      runtime.affection=0;bondAction();
      return state.energy===before;
    }""")
    ev("state.lariMet=true;state.quest='talk-tatsuya';state.flowers=3;runtime.flags.village.flowers=[0,1,2];state.inv['Flor de Elarien']=3")
    for idx,(k,correct) in enumerate([('forest',0),('campos',1),('lago',2)]):
        ans=ev("""k=>{
          enterArea(k,AREAS[k].campfire);
          const who=nearestInteractable()?.kind;
          interact();
          return [state.x,state.y,who,runtime.resting];
        }""",k)
        assert ans[-1],(k,ans)
        p.locator('#garden-rest').click()
        buttons=p.locator('#page button')
        buttons.nth((correct+1)%3).click()
        assert ev('gardenCount()')==idx
        buttons.nth(correct).click()
        assert ev('gardenCount()')==idx+1
        ev('skipScene()')
        if not idx:
            p.reload()
            p.wait_for_selector('#btn-start:enabled')
            assert ev("startGame(true);gardenCount()===1&&!recovered")
    assert ev("""()=>{
       enterArea('village');
       const n=areaNPCs().find(n=>n.id==='yume'), pts=state.points, pot=state.potions;
       Object.assign(state,safePoint(n.x+32,n.y));
       interact();skipScene();interact();skipScene();
       return state.points===pts+1 && state.potions===pot+2 && readSave().state.side.gardenDone;
    }""")
    assert ev("""()=>{
       enterArea('costa');if(!runtime.moment)return false;
       action('right');if(runtime.moment)return false;
       for(let i=0;i<100;i++){update(.02);if(runtime.camX<0||runtime.camY<0||runtime.camX>areaDef().w-VW||runtime.camY>areaDef().h-VH)return false}
       return true;
    }""")
    assert not t.errors,t.errors
    print('Carinho, intervalo, tentativa, três plantios, retomada, entrega única, câmera e dispensa OK')

if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s, t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        test(b.new_context())
        b.close()
        s.shutdown()
