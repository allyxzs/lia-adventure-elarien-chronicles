"""Exercita a arte pelo mesmo ateliê aberto no navegador. Grava evidências só com --record."""
import browser as t
import base64, csv, os, sys, json
from urllib.parse import quote
out=t.root/'docs/3.0.5'
record='--record' in sys.argv
t.errors=[]
with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
    t.threading.Thread(target=s.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':1250,'height':965})
    p.on('pageerror',lambda e:t.errors.append(str(e)))
    p.on('response',lambda r:t.errors.append(r.url) if r.status>=400 else None)
    p.goto('http://127.0.0.1:%d/tools/preview.html'%s.server_port)
    p.wait_for_function("document.querySelector('#clip').options.length===14")
    p.click('#next')
    p.check('#compare')
    p.check('#box')
    p.select_option('#speed','.5')
    assert p.locator('#old').is_visible()
    p.click('#prev')
    if record:p.screenshot(path=out/'atelie.jpg',quality=92,full_page=True)
    for group in ['Moradores','Guardiões','Criaturas','Objetos','Cenário','Companheiros','Protagonistas']:
        p.select_option('#group',group)
        p.click('#next')
        assert p.evaluate("studio305.current.group") == group
    p.click('details summary')
    p.select_option('#clip','lari-run-up')
    p.select_option('#direction','left')
    assert p.evaluate('studio305.current.dir')=='left'
    rows=p.evaluate("""()=>{
      const canvas=document.createElement('canvas');canvas.width=320;canvas.height=252;
      const c=canvas.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
      const set=new Set(),result=[];
      for(const t of studio305.tracks){
        if(!t.frames.length||set.has(t.id)||t.frames.some(x=>!(x>0))||t.impact!=null&&(t.impact<0||t.impact>=t.frames.length))throw Error(t.id);
        set.add(t.id);
        const variants=new Set();
        let edges=0;
        for(let i=0;i<t.frames.length;i++){
          if(t.old){
            c.clearRect(0,0,320,252);
            t.draw(c,i,160,189,true);
            if(!new Uint32Array(c.getImageData(0,0,320,252).data.buffer).some(x=>x>>>24))throw Error('Comparação vazia '+t.id);
          }
          c.clearRect(0,0,320,252);
          t.draw(c,i,160,189,false);
          const bytes=new Uint32Array(c.getImageData(0,0,320,252).data.buffer);
          let count=0,signature=0;
          for(let k=0;k<bytes.length;k++)if(bytes[k]>>>24){
            count++;signature=(Math.imul(signature,31)^bytes[k]^k)|0;
            if(k<320||k>=bytes.length-320||k%320===0||k%320===319)edges++;
          }
          if(count<4)throw Error('Quadro vazio '+t.id+' '+i);
          variants.add(signature);
        }
        const m=t.meta;
        result.push([t.group,t.key,t.name,t.action,t.dir,t.frames.length,Math.round(t.ms*100)/100,
          t.frames.map(n=>Math.round(n*100)/100).join(' / '),t.impact==null?'':t.impact+1,variants.size,edges,
          m.priority||0,!!m.loop,JSON.stringify(m.events||{}),JSON.stringify(m.sound||{}),JSON.stringify(m.environment||{}),
          m.interrupt||'troca de estado',String(m.next||'seleção do jogo'),String(m.anchor||'base central'),t.id]);
      }
      if(folk305.roster.length!==70||Object.keys(ENEMY_DEFS).length!==53||Object.keys(patterns).length!==18)throw Error('elenco');
      return result;
    }""")
    print('Trilhas',len(rows),'quadros',sum(r[5] for r in rows),'sem variação',sum(r[9]<2 for r in rows),'borda',sum(r[10]>0 for r in rows))
    print('Revisar', [r[-1] for r in rows if r[9]<2 or r[10]][:35])
    if record:
        with open(out/'MATRIZ.csv','w',encoding='utf-8-sig',newline='') as f:
            wr=csv.writer(f,lineterminator='\n')
            wr.writerow('grupo id nome ação direção quadros ms tempos_ms contato_1aN distintos borda prioridade repetição eventos sons ambiente interrupção transição âncora estado inspeção evidência'.split())
            for r in rows:
                source={'Moradores':'folk305.pose','Guardiões':'creatures305.draw','Criaturas':'creatures305.draw','Protagonistas':'heroLocomotion / actionPose','Companheiros':'companions / perchedOnLia','Cenário':'Landscape305.queue','Objetos':'render'}[r[0]]
                wr.writerow(r[:-1]+[source+' · renderizado no ateliê','verificar repetição' if r[9]<2 else 'rever borda' if r[10] else 'pixels e tempos OK','../../tools/preview.html#'+quote(r[-1],safe='')])
        for group,key in [('Protagonistas','protagonistas'),('Companheiros','companheiros'),('Criaturas','criaturas'),('Guardiões','guardioes'),('Cenário','objetos'),('Objetos','animados')]:
            img=p.evaluate("""group=>{
              const list=studio305.tracks.filter(t=>t.group===group);
              const all=['Protagonistas','Companheiros'].includes(group);
              const names=new Set();
              const show=list.filter(t=>{
                if(all)return (t.dir==='down'||t.dir==='left')&&(!names.has(t.key+t.action)||t.dir==='down')&&names.add(t.key+t.action);
                return !names.has(t.key)&&names.add(t.key);
              });
              const c=document.createElement('canvas'),w=all?8:6,h=Math.ceil(show.length/w);
              c.width=w*176;c.height=h*172;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
              show.forEach((t,i)=>{
                const x=i%w*176,y=Math.floor(i/w)*172;
                g.save();g.beginPath();g.rect(x,y,176,172);g.clip();
                g.fillStyle=(i+Math.floor(i/w))%2?'#23414a':'#152c39';g.fillRect(x,y,176,172);
                if(!all)t=list.find(k=>k.key===t.key&&k.action==='strike'&&k.dir==='left')||t;
                g.translate(x+88,y+135);g.scale(.78,.78);t.draw(g,t.impact??1,0,0);g.restore();
                g.fillStyle='#ffe8bb';g.textAlign='center';g.font='bold 13px sans-serif';g.fillText(t.key+(all?' · '+t.action:''),x+88,y+156,168);
              });
              return c.toDataURL('image/webp',.98).split(',')[1]
            }""",group)
            (out/(key+'.webp')).write_bytes(base64.b64decode(img))
        for name,url in p.evaluate("""()=>Object.fromEntries(Landscape305.materials.map(k=>[k,Landscape305.swatch(k).toDataURL().split(',')[1]]))""").items():
            (out/'tiles').mkdir(exist_ok=True)
            (out/'tiles'/(name+'.png')).write_bytes(base64.b64decode(url))
    assert not t.errors,t.errors
    assert all(not r[10] and r[9]>=2 for r in rows)
    b.close()
    s.shutdown()
