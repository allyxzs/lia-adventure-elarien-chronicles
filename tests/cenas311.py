"""Recortes do canvas real. Amostra 5 s por tomada a 12 quadros por segundo."""
from tempfile import TemporaryDirectory
from pathlib import Path
import base64,os,subprocess
import browser as t
out=t.root/'docs/3.1.1'
out.mkdir(exist_ok=True)
t.errors=[]
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
    t.url='http://127.0.0.1:%d/'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=t.game(b.new_context(),1280,720)
    t.begin(p)
    p.wait_for_function("!pendingGround.size && !!IMG['forest-ground']")
    for key,area,x,y,clock in [('praca','village',960,600,93),('bosque','forest',1536,1900,85),('lago','lago',557,1033,360),('casa','room0',480,323,149)]:
        frames=p.evaluate("""([id,x,y,clock])=>{
          const c=document.createElement('canvas'),w=c.width=396,h=c.height=238,g=c.getContext('2d');
          g.imageSmoothingEnabled=false;
          runtime.paused=true;runtime.economy=false;options.quality='max';state.playSeconds=clock;
          enterArea(id,{x,y});runtime.moment=null;runtime.time=5;
          const result=[];
          for(let i=0;i<60;i++){
            state.playSeconds=clock+i/12;runtime.time=5+i/12;tickWeather(1/12);
            render();
            const sx=Math.round(Math.max(0,Math.min(VW-w,x-runtime.camX-w/2)));
            const sy=Math.round(Math.max(0,Math.min(VH-h,y-runtime.camY-(id==='room0'?228:155))));
            g.drawImage(canvas,sx,sy,w,h,0,0,w,h);
            result.push(c.toDataURL().split(',')[1])
          }
          return result;
        }""",[area,x,y,clock])
        assert len(set(frames))>=55 and not t.errors,(key,t.errors)
        with TemporaryDirectory() as tmp:
            for i,data in enumerate(frames):
                (Path(tmp)/('%03d.png'%i)).write_bytes(base64.b64decode(data))
            subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','12','-i',tmp+'/%03d.png','-filter_complex',
               '[0:v]split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',out/(key+'.gif')],check=True)
        print(key,len(set(frames)),(out/(key+'.gif')).stat().st_size,flush=True)
    b.close()
    server.shutdown()
