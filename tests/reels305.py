"""Grava trechos do canvas do jogo. Requer Playwright Chromium e FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
import base64,os,subprocess
import browser as t
out=t.root/'docs/3.0.5'
t.errors=[]
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
    t.url='http://127.0.0.1:%d/index.html'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for key in ['lia','lari','lago','guardiao']:
        p=t.game(browser.new_context(),1366,768)
        t.begin(p)
        p.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
        frames=p.evaluate("""k=>{
          const boss=k==='guardiao',water=k==='lago',fight=!boss&&!water;
          state.playSeconds=94;
          if(k==='lari'){state.lariMet=true;state.activeChar=k}
          if(boss){state.doorOpen=true;enterArea('temple');const e=runtime.boss;
            Object.assign(state,safePoint(e.x+117,e.y+95));e.seen=true;e.hp=Math.round(e.hp*.47)}
          else if(water)enterArea('lago',{x:515,y:962});
          else enterArea('village',{x:957,y:621});
          if(k==='lari')Object.assign(runtime.mate,safePoint(state.x-101,state.y-16));
          runtime.moment=null;runtime.time=15;state.dir=boss?'up':'right';
          const c=document.createElement('canvas'),w=c.width=water||boss?544:416,h=c.height=boss?486:water?324:272;
          const g=c.getContext('2d');g.imageSmoothingEnabled=false;
          const frames=[],combos=new Set();
          for(let i=0;i<44;i++){
            if(fight&&[5,14,23].includes(i))attack();
            for(let j=0;j<2;j++)update(1/32);
            if(runtime.swing)combos.add(runtime.swing.combo);
            runtime.camX=Math.round(runtime.camX);runtime.camY=Math.round(runtime.camY);
            render();
            const x=Math.max(0,Math.min(canvas.width-w,Math.round(state.x-runtime.camX-w/2+(water?95:fight?40:0))));
            const y=Math.max(0,Math.min(canvas.height-h,Math.round(state.y-runtime.camY-h+80)));
            g.drawImage(canvas,x,y,w,h,0,0,w,h);
            frames.push(c.toDataURL().split(',')[1]);
          }
          if(fight&&combos.size!==3)throw Error('combo '+[...combos]);
          runtime.paused=true;
          return frames;
        }""",key)
        p.context.close()
        print(key,len(set(frames)),'quadros diferentes',flush=True)
        assert len(set(frames))>15
        with TemporaryDirectory() as tmp:
            for i,frame in enumerate(frames):
                (Path(tmp)/('%03d.png'%i)).write_bytes(base64.b64decode(frame))
            subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','16','-i',tmp+'/%03d.png','-filter_complex',
                '[0:v]split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',out/(key+'.gif')],check=True)
    browser.close()
    server.shutdown()
    assert not t.errors,t.errors
