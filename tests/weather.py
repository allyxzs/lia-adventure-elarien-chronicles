"""Luz, vento, limites de qualidade e canais Web Audio num perfil de teste."""
import os
import browser as t


def test(context):
    p = t.game(context)
    t.begin(p)
    p.wait_for_function("!!IMG['forest-ground']")
    result = p.evaluate("""()=>{
      const ok=(value,label)=>{if(!value)throw Error(label)};
      const area=(id,x,y)=>enterArea(id,{x,y});
      const frame=clock=>{
        state.playSeconds=clock;
        tickWeather(1/60);
        render();
        return skyState()
      };
      const levels=[];
      for(const hour of [0,130,265,399]){
        const sky=frame(hour);
        levels.push([weatherLabel(), sky.night,sky.gold]);
      }
      ok(levels[0][2]===1&&levels[1][2]===0&&levels[2][2]>.9&&levels[3][1]===1,'luz');
      const sprite=IMG['map2-red-house'];
      area('village',263,300);frame(0);
      const mask=shadowSheets.get(sprite);
      ok(mask && shadowSheets.get(sprite)===mask,'sombra ausente');
      frame(130);
      ok(shadowSheets.get(sprite)===mask,'cache da sombra');
      area('room0',430,311);
      ok(frame(30).rain===0 && skyState().inside,'chuva em casa');
      area('ponte',650,520);runtime.time=1;
      const gust=frame(80).wind;
      runtime.time=5;
      ok(gust>frame(81).wind,'vento da ponte');
      area('rota',911,562);
      ok(frame(40).rain>0 && !skyState().restored,'rio inicial');
      const river=skyState();
      state.beacons.water=true;
      frame(41);
      ok(river.restored>0&&river.restored<.5,'recuperação progressiva');
      for(let i=0;i<200;i++){state.playSeconds+=.05;tickWeather(.05)}
      ok(river.restored>.96,'recuperação final');
      area('porto',820,520);
      ok(frame(100).rain>.8,'tempestade');
      options.weather=false;
      ok(frame(100).rain===0,'chuva desligada');
      options.weather=true;
      for(const [quality,budget] of [['eco',0],['balanced',1],['max',2]]){
        options.quality=quality;runtime.economy=false;
        ok(skyPower()===budget,'perfil '+quality);
        frame(100);
      }
      ok(!!audioCtx && !!landscape,'Web Audio');
      options.ambient=80;options.fx=50;applyOptions();
      stepSound(true);
      ok(landscape.step>0,'passos');
      return levels.map(r=>r[0]);
    }""")
    p.wait_for_function("landscape.channels[0].value>0.002")
    p.keyboard.press('p')
    p.wait_for_function("runtime.paused && landscape.channels.every(g=>g.value<0.0001)")
    p.keyboard.press('Escape')
    p.wait_for_function("landscape.channels[0].value>0.002")
    p.keyboard.press('m')
    p.wait_for_function("muted && landscape.channels.every(g=>g.value<0.0001)")
    assert not t.errors, t.errors
    print('Luz, sombra, chuva, interiores, farol, perfis, vento, passos, pausa e som OK',result)


if __name__ == '__main__':
    t.errors = []
    handler = t.functools.partial(t.Handler, directory=t.root)
    with t.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        t.url = 'http://127.0.0.1:%d/' % server.server_port
        t.threading.Thread(target=server.serve_forever, daemon=True).start()
        with t.sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
            test(browser.new_context())
            browser.close()
        server.shutdown()
