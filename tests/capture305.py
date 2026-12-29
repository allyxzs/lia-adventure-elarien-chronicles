"""Perfis isolados, relógio e posição controlados. Use no clone da versão correspondente."""
from pathlib import Path
import sys,os,base64,json
sys.path.insert(0,'tests')
import browser as t
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
t.errors=[]
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
    t.url='http://127.0.0.1:%d/index.html'%s.server_port
    t.threading.Thread(target=s.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=t.game(b.new_context(),1366,768)
    print(b.version,p.title(),flush=True)
    t.begin(p)
    p.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
    p.evaluate('runtime.paused=true;options.speed=0;state.playSeconds=94;runtime.time=15')
    catalog=p.evaluate("""()=>Object.entries(AREAS).map(([key,a])=>({key,name:a.name,room:!!a.room,w:a.w,h:a.h,
         npcs:a.npcs,props:a.props.map(({img,anim})=>[img,anim]),spawn:a.spawn,
         boss:a.bossSpawn?.type||a.trial,links:[a.portal,a.portal2,...a.exits||[]].filter(Boolean).map(e=>e.to)}))""")
    assert len(catalog)==44
    (out/'cenas.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=1))
    for a in catalog:
        f=out/(a['key']+'.webp')
        if f.exists():raise FileExistsError(f)
        f.write_bytes(base64.b64decode(p.evaluate("""k=>{
          enterArea(k,({lago:{x:515,y:962},village:{x:957,y:621}})[k]);
          state.playSeconds=94;runtime.moment=null;runtime.time=15;render();
          if (ctx.imageSmoothingEnabled||failedAssets.length) throw Error(k);
          return canvas.toDataURL('image/webp',.96).split(',')[1]}""",a['key'])))
    assert not t.errors,t.errors
    print('Ambientes',len(catalog),'interiores',sum(a['room'] for a in catalog))
    b.close()
    s.shutdown()
