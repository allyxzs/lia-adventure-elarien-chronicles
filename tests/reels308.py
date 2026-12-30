"""Grava trechos do canvas do jogo. Requer Playwright Chromium e FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
import base64,os,subprocess
import browser as t
out=t.root/'docs/3.1.0'
t.errors=[]
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as server,t.sync_playwright() as pw:
    t.url='http://127.0.0.1:%d/index.html'%server.server_port
    t.threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for key in ['vigilia','encontro','ciclo','luccas','alice','dani','julia']:
        p=t.game(browser.new_context(),1366,768)
        if key not in ('encontro','vigilia'):
            t.begin(p)
            p.wait_for_function('pendingGround.size===0 && !!IMG["forest-ground"]')
        frames=p.evaluate("""k=>{
          const frames=[],intro=k==='encontro'||k==='vigilia',clock=k==='ciclo',c=document.createElement('canvas');
          const w=c.width=intro||clock?480:376,h=c.height=intro||clock?270:240;
          const g=c.getContext('2d');g.imageSmoothingEnabled=false;
          if(intro){
            opening.play();opening.tick(0);
            for(let i=0;i<(k==='vigilia'?1:12);i++)$('next-opening').click();
            if($('opening').dataset.shot!==(k==='vigilia'?'vigil':'circle'))throw Error('cena inesperada');
            for(let i=0;i<64;i++){
              opening.tick(i*62.5);
              g.drawImage($('dawn'),0,0,w,h);
              frames.push(c.toDataURL().split(',')[1]);
            }
            opening.finish();
          }else if(clock){
            enterArea('village',{x:448,y:351});
            options.weather=false;runtime.moment=null;
            runtime.camX=0;runtime.camY=60;
            for(let i=0;i<80;i++){
              state.playSeconds=6*i;
              runtime.time=14+i/16;
              tickWeather(1/16);render();dial310(skyState());
              g.drawImage(canvas,0,0,w,h);
              g.drawImage($('sun-dial'),9,9,56,56);
              frames.push(c.toDataURL().split(',')[1]);
            }
          }else{
            state.playSeconds=94;state.lariMet=true;state.activeChar=k;
            enterArea('forest',{x:1590,y:790});
            Object.assign(runtime.mate,safePoint(1500,770));
            runtime.moment=null;runtime.time=15;state.dir='right';
            state.skins={[k]:fabrics310[k][0]};
            for(let i=0;i<22;i++)follow310(.025);
            let hits=0;
            for(let i=0;i<42;i++){
              if(i===4||i===15)attack();
              if(i===26)owlSkill();
              for(let j=0;j<2;j++)update(1/32);
              if(runtime.swing?.resolved)hits++;
              runtime.camX=Math.round(runtime.camX);runtime.camY=Math.round(runtime.camY);
              render();
              const x=Math.round(state.x-runtime.camX-w/2+(k==='dani'||k==='julia'?0:43));
              const y=Math.round(state.y-runtime.camY-h+70);
              g.drawImage(canvas,x,y,w,h,0,0,w,h);
              frames.push(c.toDataURL().split(',')[1]);
            }
            if(!hits||!runtime.skillCd)throw Error('técnica '+k);
            runtime.paused=true;
          }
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
