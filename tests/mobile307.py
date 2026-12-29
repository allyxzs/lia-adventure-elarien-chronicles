"""Perfis móveis Playwright. Não mede o hardware nem a instalação pelo sistema operacional."""
import os, json,sys
import browser as t
class Origin(t.Handler):
    offline=False
    def do_GET(self):
        if Origin.offline:
            self.connection.close()
            return
        super().do_GET()

def run(b,pw,profile):
    Origin.offline=False
    t.errors=[]
    c=b.new_context(**pw.devices[profile])
    p=c.new_page()
    p.add_init_script("""const playMedia=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.src.includes("aurora.mp3"))window.introAudio=this;return playMedia.call(this)}""")
    p.on('pageerror',lambda e:t.errors.append(str(e)))
    p.set_default_timeout(20000)
    p.goto(t.url)
    ev=p.evaluate
    print(profile,b.version,flush=True)
    p.tap('#sound-opening')
    try:
        p.wait_for_function('window.introAudio?.currentTime>0 && $("sound-opening").textContent.includes("Silenciar")',timeout=4000)
        print('Reprodução aceita após toque')
    except Exception:
        print('Sem confirmação de áudio',ev("$('sound-opening').textContent"))
    p.wait_for_selector('#btn-start:enabled')
    if p.locator('#opening:visible').count():p.tap('#skip-opening')
    p.tap('#btn-how')
    p.tap('#download')
    p.wait_for_function("!!navigator.serviceWorker.controller",timeout=75000)
    p.tap('#btn-how-close')
    p.tap('#btn-start')
    p.locator('#page article button').first.tap()
    for _ in range(9):
        if not ev('!!runtime.dialogue'):break
        p.tap('#dialogue')
    assert ev('playing()')
    w,h=p.viewport_size.values()
    for x,y in [(w,h),(h,w),(320,568),(568,320),(w,h)]:
        p.set_viewport_size(dict(width=x,height=y))
        p.wait_for_timeout(200)
        assert ev("""()=>{
          const a=[...document.querySelectorAll('#joystick,button[data-k]')].map(e=>e.getBoundingClientRect());
          return a.length===9&&a.every((r,i)=>r.width>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&a.every((s,j)=>i===j||r.right<=s.left||r.left>=s.right||r.top>=s.bottom||r.bottom<=s.top))
        }"""),(x,y,ev("[...document.querySelectorAll('#joystick,button[data-k]')].map(e=>e.getBoundingClientRect().toJSON())"))
    for k in ['attack','owl','perch','swap','dodge','heal','run','interact']:
        p.tap('[data-k="'+k+'"]')
        for _ in range(6):
            if not ev("!!runtime.dialogue"):break
            p.tap("#dialogue")
    p.tap('#btn-pause')
    p.get_by_text('Salvar agora',exact=True).tap()
    with p.expect_download() as file:p.get_by_text('Exportar JSON',exact=True).tap()
    data=file.value.path().read_bytes()
    assert json.loads(data)['state']['area']=='village'
    p.locator('#page').get_by_text('Título',exact=True).tap()
    p.tap('#btn-continue')
    with p.expect_file_chooser() as chooser:p.locator('#page article').nth(1).get_by_text('Importar').tap()
    chooser.value.set_files({'name':'test.json','mimeType':'application/json','buffer':data})
    p.wait_for_function("readSave(2)?.state.area==='village'")
    # O modo offline do driver WebKit interrompe a navegação antes do worker.
    # Desligue a origem e peça uma URL nova, sem entrada no cache HTTP.
    Origin.offline=True
    if profile=='Pixel 5':c.set_offline(True)
    p.goto(t.url+'?semrede=1')
    p.wait_for_selector('#btn-start:enabled')
    ev("slot=2;startGame(true);runtime.hitCd=300;options.mute=true;applyOptions();saveGame()")
    p.wait_for_function('pendingGround.size===0')
    values=ev("""async()=>{
      const stats=[];
      for(const id of Object.keys(AREAS)){
        enterArea(id);runtime.hitCd=300;
        const start=await new Promise(requestAnimationFrame);
        for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
        const end=await new Promise(requestAnimationFrame);
        stats.push(Math.round(7000/(end-start)));
      }
      return stats;
    }""")
    assert len(values)==44 and ev('!failedAssets.length')
    print('44 ambientes sem rede, FPS mínimo/mediano/máximo',min(values),t.statistics.median(values),max(values),flush=True)
    p.reload()
    assert ev("$('sound-opening').hidden")
    assert not t.errors,t.errors
    print('Rotação, oito botões, instalação do cache, exportação, importação, mudo OK')
    c.close()
if __name__=='__main__':
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(Origin,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        for kind,name in [('chromium','Pixel 5'),('webkit','iPhone 13'),('webkit','iPad (gen 7)')]:
            if len(sys.argv)>1 and name.split()[0] not in sys.argv:continue
            with getattr(pw,kind).launch(executable_path=os.getenv('CHROMIUM') if kind=='chromium' else None) as b:run(b,pw,name)
        s.shutdown()
