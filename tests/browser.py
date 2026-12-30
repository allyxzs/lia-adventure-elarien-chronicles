"""Testes em navegador real e simulação acelerada da campanha."""
import os, json, tempfile, threading, functools, statistics
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def game(c,w=1200,h=785):
    p=c.new_page()
    p.set_viewport_size({'width':w,'height':h})
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(10000)
    p.goto(url)
    p.wait_for_selector('#btn-start:enabled')
    if p.locator('#opening:visible').count(): p.keyboard.press('Escape')
    return p

def cast_line(p):
    # Observa e recolhe na mesma atualização do navegador. A janela real de
    # pesca continua correndo enquanto o Playwright trafega entre processos.
    button=p.get_by_text('Recolher linha',exact=True)
    button.wait_for(state='visible')
    p.wait_for_function("""button=>{
      const x=parseFloat(document.querySelector('.river span')?.style.left);
      if(!(x>=53&&x<=63)||button.disabled)return false;
      button.click();
      return true;
    }""",arg=button.element_handle(),timeout=7000)

def begin(p):
    p.click('#btn-start')
    p.locator('#page article button').first.click()
    for _ in range(7):
        if not p.evaluate('!!runtime.dialogue'):break
        p.keyboard.press('e')
    assert p.evaluate('playing()')

def perf(p):
    frames=p.evaluate("""async()=>{let a=[];for(let i=0;i<181;i++)a.push(await new Promise(requestAnimationFrame));return a}""")
    diffs=[y-x for x,y in zip(frames,frames[1:])]
    return {'fps':round(180000/(frames[-1]-frames[0]),1),'p95_ms':round(sorted(diffs)[170],2)}

def run(pw,profile):
    args={'headless':True}
    if os.environ.get('CHROMIUM'):args['executable_path']=os.environ['CHROMIUM']
    def reopen():
        return pw.chromium.launch_persistent_context(profile,**args)
    c=reopen();p=game(c)
    print('Chromium',c.browser.version)
    begin(p)
    p.keyboard.down('d');p.wait_for_timeout(180);p.keyboard.up('d')
    assert p.evaluate('state.x>960')
    p.keyboard.press('i');x=p.evaluate('state.x');p.keyboard.press('e')
    assert p.evaluate("tab==='Mochila'&&runtime.paused&&state.x==="+str(x))
    p.keyboard.press('Escape')
    p.keyboard.down('s');p.evaluate("window.dispatchEvent(new Event('blur'))")
    assert p.evaluate("!keys.down&&runtime.paused")
    p.keyboard.up('s');p.keyboard.press('Escape')
    p.evaluate("state.coins=71;saveGame();state.coins=74;saveGame()")
    p.reload();p.wait_for_selector('#btn-start:enabled')
    assert p.evaluate('readSave(1).state.coins===74')
    c.close();c=reopen();p=game(c)
    p.click('#btn-continue');p.locator('#page article').first.locator('button').first.click()
    assert p.evaluate('state.coins===74')
    p.keyboard.press('p')
    with p.expect_download() as file:
        p.get_by_text('Exportar JSON',exact=True).click()
    data=file.value.path().read_bytes()
    assert json.loads(data)['state']['coins']==74
    p.locator('#page').get_by_text('Título',exact=True).click()
    p.click('#btn-continue')
    with p.expect_file_chooser() as chooser:
        p.locator('#page article').nth(1).get_by_text('Importar').click()
    chooser.value.set_files({'name':'copia.json','mimeType':'application/json','buffer':data})
    p.wait_for_function('readSave(2)?.state.coins===74')
    assert p.evaluate("""()=>{
      slot=2;startGame(true);state.coins=80;saveGame()
      localStorage.setItem(keyFor(2),'{')
      const b=readSave(2);return recovered&&b.state.coins===74&&readSave(1).state.coins===74&&!readSave(3)
    }""")
    assert p.evaluate("""()=>{
      for(let k of ['area','hp','level','skills','equip']){
        const d=JSON.parse(encodeSave());d.state[k]=null;
        try{commitSave(JSON.stringify(d));return false}catch{}
      }
      return true
    }""")
    print('Persistência, segundo processo, arquivos, cópia, validação, foco OK')
    p.reload();p.wait_for_selector('#btn-start:enabled')
    p.evaluate("slot=3;startGame();options.speed=0;while(runtime.dialogue)advanceDialogue()")
    p.evaluate((root/'tests/walk.js').read_text()+';window.audit=diagnostics;window.walkAll=journey;window.regress=invariants;true')
    d=p.evaluate('audit()')
    assert not d['issues'],d['issues']
    assert len(d['types'])==51
    print('Navegação e renderização OK',len(d['maps']))
    assert p.evaluate("regress()")
    p.evaluate('startGame();options.speed=0')
    p.set_default_timeout(60000)
    result=p.evaluate('walkAll()')
    assert len(result['bosses'])==15 and len(set(result['log']))==32 and p.evaluate('readSave().state.won')
    print('Rota',result)
    p.evaluate("worldMap();closePanel();skills();closePanel();settings();closePanel();inventory();closePanel();journal();closePanel();bestiary();closePanel()")
    assert p.evaluate("""()=>{
     if(!Object.values(state.beacons).every(Boolean)||!state.side.greatGate)return false
     for(const k of Object.keys(AREAS)){
       enterArea(k)
       if(runtime.boss&&state.defeated[runtime.boss.type])return false
       for(let e of runtime.enemies)if(!ENEMY_DEFS[e.type].art&&!slimeSprite(e)&&!creatureSprite(e)&&!templeSprite(e))return false
     }
     enterArea('ilha');if(runtime.boss?.type!=='phoenix')return false
     enterArea('caverna');if(runtime.boss?.type!=='elk')return false
     return true
    }""")
    post=p.evaluate('revisit()')
    assert post[:3]==[32,34,17] and len(post[3])==4 and min(post[3])>0
    assert p.evaluate("Object.values(readSave().state.contracts).filter(k=>k==='feita').length===34")
    print('Após os créditos',post)
    assert p.evaluate("coast()")
    print('Maré, atalhos e Bordador OK')
    assert p.evaluate((root/'tests/walk.js').read_text()+';'+(root/'tests/field.js').read_text()+';fieldRoute()')
    print('Oito rotas concluídas, com releituras e entregas únicas')
    print(p.evaluate("collect()"))
    for i in range(3):
        cast_line(p)
        if i<2:p.get_by_text('Lançar novamente',exact=True).click()
    p.evaluate('visitShop()')
    p.get_by_text('Preparar Mel solar',exact=False).click()
    p.evaluate('closePanel();startGame(true)')
    assert p.evaluate('completion()===100'),p.evaluate('records()')
    print('Expedição 100% após recarregar',p.evaluate('records()'))
    p.evaluate("enterArea('village');arenaMenu();page.querySelector('button').click()")
    assert p.evaluate("""()=>{
      if(!runtime.arena||saveGame())return false
      finishTrial();let n=areaDef().npcs[0];service(n)
      const before=state.coins;const card=page.querySelector('article');card.querySelector('button').click()
      if(state.coins!==before-ITEMS[gear[0]].price)return false
      page.querySelector('article').querySelectorAll('button')[1].click()
      return state.coins<before
    }""")
    assert p.evaluate("""()=>{
      closePanel();enterArea('village');let n=areaDef().npcs.find(n=>n.id==='job1'||n.id==='job0')
      let before=state.coins;contract(n)
      while(runtime.dialogue)advanceDialogue()
      return state.coins===before&&state.contracts[0]==='feita'
    }""")
    assert p.evaluate("""()=>{
      const before=state.level;const carry=state;slot=2;startGame(false,carry)
      return !state.won&&state.cycle===1&&state.level===before&&state.area==='village'
    }""")
    p.evaluate('options.speed=0;while(runtime.dialogue)advanceDialogue()')
    print('Vila 1200×785',perf(p))
    print('Novo Jogo+',p.evaluate('walkAll(true)'))
    assert p.evaluate("state.won&&state.choices.ending==='janelas'")
    second=p.evaluate("revisit()")
    assert second[:3]==[32,34,17]
    print('Pedidos antecipados em ordem inversa, após recarregar',second)
    c.close()
    browser=pw.chromium.launch(**args)
    mobile=browser.new_context(has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
    p=game(mobile,390,844);begin(p)
    s=mobile.new_cdp_session(p)
    def touch(target,i,offset):
        r=p.locator(target).bounding_box()
        return dict(x=r['x']+r['width']*offset,y=r['y']+r['height']*.5,id=i)
    joy=touch('#joystick',1,.94);atk=touch('[data-k="attack"]',2,.5)
    def send(kind,*points):
        s.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':list(points)})
    send('Start',joy);send('Start',joy,atk);p.wait_for_timeout(120)
    assert p.evaluate('keys.right&&runtime.charging!=null')
    send('End',atk);p.wait_for_timeout(120)
    assert p.evaluate('keys.right&&runtime.charging==null&&runtime.atkT>0')
    send('Cancel');p.wait_for_timeout(80)
    assert p.evaluate('!keys.right&&joyId==null')
    print('Retrato 390×844',perf(p))
    for w,h in [(360,640),(390,844),(844,390),(667,375),(768,1024),(1280,720),(1920,1080)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(90)
        for css in ['#joystick','[data-k="run"]','#btn-pause','#game']:
            box=p.locator(css).bounding_box()
            assert box and box['x']>=-1 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(w,h,css,box)
        p.tap('#btn-pause');p.tap('#close')
    browser.close()
    assert not errors,errors
    print('Toque simultâneo, cancelamento e sete resoluções OK')
if __name__=='__main__':
    errors=[]
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root))
    url='http://127.0.0.1:%d/'%server.server_port
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw,tempfile.TemporaryDirectory() as td:
        run(pw,td)
    server.shutdown()
