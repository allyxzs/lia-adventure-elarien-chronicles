"""Ciclo de luz, transparência, parceiros e trajes no jogo real e no HTML independente."""
import browser as t
from pathlib import Path
import sys,os,base64
folder=t.root/'docs/3.1.0'
record='--record' in sys.argv

def check(b):
    portable='--portable' in sys.argv
    c=b.new_context(has_touch=True,offline=portable)
    p=t.game(c,1200,760)
    t.begin(p)
    ev=p.evaluate
    def shot(key):
        if record:p.screenshot(path=folder/(key+'.jpg'),quality=92)
    ev("""()=>{
      enterArea('campos');options.speed=0;npcDialogue(areaNPCs().find(n=>n.id==='lari'));
      while(runtime.dialogue)advanceDialogue();
      enterArea('village',{x:448,y:351});runtime.moment=null;
      options.weather=false;runtime.paused=true;state.dir='down';
    }""")
    p.wait_for_timeout(260)
    assert ev("""()=>{
      const periods=[[0,0],[39,0],[40,1],[139,1],[140,2],[239,2],[240,3],[309,3],[310,4],[479,4],[480,0]];
      for(const [h,k] of periods){
        state.playSeconds=h;updateHUD();
        if(skyState().period!==k||isNight()!==(k===4)||!$('sun-time').textContent)return false;
        update(.05);if(state.playSeconds!==h)return false;
      }
      return true;
    }""")
    for clock,period in [(9,'Amanhecer'),(87,'Manhã'),(186,'Tarde'),(264,'Anoitecer'),(378,'Noite')]:
        ev('h=>{state.playSeconds=h;updateHUD();render()}',clock)
        assert p.locator('#sun-period').text_content()==period
        shot('luz-'+str(clock))
    print('Cinco períodos, limites, pausa e retorno ao amanhecer OK',flush=True)
    # Lê todas as células das famílias tratadas, inclusive os recortes preguiçosos.
    print(ev(r"""()=>{
      let cells=0,icons=0;
      for(const k of Object.keys(IMG)){
        if(!/^(?:greet|down|tide|ember|folk|face|icons)\d+$|^path-/.test(k))continue;
        const c=IMG[k],w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;
        let area=0;
        for(let i=3;i<d.length;i+=4)if(d[i]){
          if(d[i]<24)throw Error(k+' película');
          if(k.startsWith('icons')&&(i<4*w||i>=d.length-4*w||i%(w*4)===3||i%(w*4)===4*w-1))throw Error(k+' borda');
          area++;
        }
        if(area<4||area===w*h)throw Error(k+' opacidade');
        cells++;if(k.startsWith('icons'))icons++;
      }
      if(icons!==64||cells<200)throw Error('faltam recortes');
      return {cells,icons};
    }"""),flush=True)
    ev('runtime.paused=false;groupMenu()')
    ids=ev('Object.keys(party)')
    for i,id in enumerate(ids):
        p.set_viewport_size(dict(width=390 if i%2 else 844,height=844 if i%2 else 390))
        p.tap('.wardrobe[data-owner='+id+']')
        assert p.locator('.looks309 article').count()==(3 if id=='julia' else 2)
        p.locator('.looks309 article').last.locator('button').tap()
        assert ev("id=>outfit310(id,readSave().state)===fabrics310[id][0]",id)
        p.get_by_role('button',name=ev('ptBR.looks_back'),exact=True).tap()
    p.set_viewport_size(dict(width=1366,height=990))
    p.wait_for_timeout(200);shot('equipe')
    p.tap('.wardrobe[data-owner=julia]');p.wait_for_timeout(130);shot('provador')
    p.keyboard.press('Escape')
    assert ev("""()=>{
      const copy=JSON.parse(encodeSave());
      copy.state.skins={julia:'forest',lia:'xyz'};
      const s=validateSave(JSON.stringify(copy)).state;
      return outfit310('julia',s)==='forest'&&outfit310('lia',s)==='normal'&&saveGame();
    }""")
    p.reload()
    p.wait_for_selector('#btn-start:enabled')
    ev('startGame(true);while(runtime.dialogue)advanceDialogue()')
    assert ev("Object.keys(party).every(id=>outfit310(id)===fabrics310[id][0])")
    p.set_viewport_size(dict(width=1240,height=710))
    for id in ids:
        result=ev("""id=>{
          runtime.swapCd=0;swapChar(id);
          enterArea('village',{x:965,y:650});runtime.moment=null;state.playSeconds=104;
          state.dir='right';runtime.affection=0;
          for(let j=0;j<40;j++)update(.025);
          const f=littleFriend310();
          if(travelers[id]){
            if(!f||f.id!==id||distance(f,state)>155)throw Error(id+' seguidor');
            state.energy=10;state.side.bondReady=0;bondAction();
            if(runtime.affection<=0||state.energy<25)throw Error(id+' carinho');
            runtime.affection=0;runtime.atkCd=0;beginSwing(false,true);
            for(let j=0;j<8;j++)update(.025);
            if(f.beat<=0)throw Error('sincronia '+id);
          }
          render();return [state.activeChar,outfit310(id)];
        }""",id)
        assert result[0]==id
        shot('campo-'+id)
    for hero in ('dani','luccas','alice','julia'):
        sample=ev("""id=>{
          const area=Object.keys(AREAS).find(k=>id==='luccas'?AREAS[k].chests?.length:id==='dani'?AREAS[k].flowers?.length:id==='alice'?k==='village':AREAS[k].campfire);
          runtime.swapCd=0;swapChar(id);enterArea(area);runtime.moment=null;
          pause();return [area,partners310[id].name];
        }""",hero)
        p.get_by_role('button',name='Pedir pista a '+sample[1],exact=True).click()
        assert ev("!runtime.paused&&!!scent310(state.activeChar)&&runtime.friend310.until>state.playSeconds"),sample
        ev("render();state.playSeconds+=9.1;render()")
        assert ev("runtime.friend310.until<=state.playSeconds")
    sheet=ev("""()=>{
      const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1080;c.height=3*152;
      g.imageSmoothingEnabled=false;
      Object.keys(party).forEach((id,i)=>{
        for(const [r,act,dir] of [[0,'idle','down'],[1,'idle','down'],[2,'run','right']]){
          const x=i*180,y=r*152;
          g.fillStyle=r===0?'#f5dfb0':r===1?'#10283c':'#32655b';g.fillRect(x,y,179,151);
          ensemble308.pose(g,id,act,dir,.34,x+68,y+119,{skin:r?fabrics310[id][0]:'normal'});
          partnerArt310(g,id,x+138,y+115,.42,r===2,false,true,2);
          g.font='bold 14px system-ui';g.textAlign='center';g.fillStyle=r?'#fff2cc':'#312238';
          g.fillText([party[id][0],fabrics310[id][1],partners310[id].name][r],x+90,y+141);
        }
      });
      return c.toDataURL();
    }""")
    if record:(folder/'trajes.png').write_bytes(base64.b64decode(sheet.split(',')[1]))
    assert ev("!failedAssets.length")
    assert not t.errors,t.errors
    print(b.version,'6 trajes adicionais, 4 parceiros, carinho, técnica, toque, recarga e migração OK')
    c.close()
if __name__=='__main__':
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url=Path(sys.argv[-1]).resolve().as_uri() if '--portable' in sys.argv else 'http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        for name in ['chromium','firefox','webkit']:
            if name!='chromium' and not os.getenv('CHECK_'+name.upper()):continue
            t.errors=[]
            with getattr(pw,name).launch(executable_path=os.getenv('CHROMIUM') if name=='chromium' else None) as b:check(b)
        s.shutdown()
