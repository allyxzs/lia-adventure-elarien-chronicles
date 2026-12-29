"""Grava a travessia da praça e a caminhada em Auralis para o README."""
import base64, os, subprocess
from tempfile import TemporaryDirectory
from pathlib import Path
import browser as t

out = t.root / 'docs/3.0.5'
t.errors = []
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
    t.url = 'http://127.0.0.1:%d/index.html' % server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for name, area in [('praca','village'),('auralis','auralis')]:
        p = t.game(browser.new_context(),1366,768)
        t.begin(p)
        p.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
        frames = p.evaluate("""area=>{
          const city=area==='auralis', mid=city?1150:960, foot=city?796:580;
          state.playSeconds=94;
          state.lariMet=city; state.activeChar=city?'lari':'lia';
          enterArea(area,{x:mid-194,y:foot});
          runtime.moment=null;runtime.time=15;state.dir='right';runtime.owlMode='head';
          if(city)Object.assign(runtime.mate,safePoint(state.x-86,state.y-42));
          const canvasOut=document.createElement('canvas'),w=canvasOut.width=588,h=canvasOut.height=348;
          const ctxOut=canvasOut.getContext('2d');ctxOut.imageSmoothingEnabled=false;
          const frames=[],start=state.x;
          for(let i=0;i<44;i++){
            keys.right=i>=3&&i<39;keys.run=i>=12&&i<26;
            update(1/40);update(1/40);render();
            const x=Math.round(mid-w/2-runtime.camX),y=Math.round(foot-h+110-runtime.camY);
            if(x<0||y<0||x+w>canvas.width||y+h>canvas.height)throw Error('Enquadramento');
            ctxOut.drawImage(canvas,x,y,w,h,0,0,w,h);
            frames.push(canvasOut.toDataURL().split(',')[1]);
          }
          if(state.x-start<315||failedAssets.length)throw Error('Trajeto '+area+' '+(state.x-start));
          runtime.paused=true;
          return frames;
        }""",area)
        p.context.close()
        assert len(set(frames))>=40
        with TemporaryDirectory() as tmp:
            for i,frame in enumerate(frames):
                (Path(tmp)/('%03d.png'%i)).write_bytes(base64.b64decode(frame))
            subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','20','-i',tmp+'/%03d.png','-filter_complex',
                '[0:v]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',out/(name+'.gif')],check=True)
        print(name,len(set(frames)),'quadros distintos', flush=True)
    browser.close()
    server.shutdown()
    assert not t.errors,t.errors
