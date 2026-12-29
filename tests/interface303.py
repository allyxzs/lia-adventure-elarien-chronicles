"""Ajustes, mochila, valor de vida e foco de teclado nos dois motores."""
import os
import browser as t


def test(context):
    p = t.game(context,1366,768)
    p.on('console',lambda m:t.errors.append(m.text) if m.type=='error' else None)
    t.begin(p)
    evaluate=p.evaluate
    assert evaluate("""()=>{
      state.hp=38; updateHUD();
      return $('hp-fill').style.width==='38%' && $('hp-text').innerText.includes('38/');
    }""")
    evaluate("grant(gear[2]);grant(gear[0]);inventory()")
    p.locator('.lookup').click()
    p.keyboard.type('pocao')
    assert p.locator('#page article:visible').count()==1 and evaluate("tab==='Mochila'")
    p.locator('.lookup').fill('espada')
    assert p.locator('#page article:visible').count()==2
    p.get_by_role('button',name='Equipar').first.click()
    assert evaluate("!!state.equip.Espada")
    evaluate("settings()")
    for q,v in [('Economia','eco'),('Máximo','max'),('Equilibrado','balanced')]:
        p.get_by_role('button',name=q,exact=True).click()
        assert evaluate("readSave().options.quality") == v
    for label in ['Clima','Câmera suave','Faixas de descoberta','Pausa de impacto']:
        p.locator('#page button').filter(has_text=label).first.click()
    p.reload()
    p.wait_for_selector('#btn-start:enabled')
    assert evaluate("""()=>{
      startGame(true);
      if(!state.equip.Espada||options.motion||options.weather||options.hitstop||options.moments)return false;
      enterArea('lago');
      if(runtime.moment)return false;
      state.discovered.push('temple');worldMap();return true
    }""")
    p.locator('.destinations button').filter(has_text='Templo de Elarien').first.click()
    assert 'Guardião' in p.locator('#page article').inner_text()
    p.keyboard.press('Escape')
    p.keyboard.down('a')
    p.wait_for_timeout(180)
    p.keyboard.up('a')
    assert evaluate('playing() && !keys.left')
    assert not t.errors,t.errors
    print('Vida, mochila, busca, equipamento, mapa, teclado e preferências OK')


if __name__=='__main__':
    t.errors=[]
    with t.ThreadingHTTPServer(('127.0.0.1',0),t.functools.partial(t.Handler,directory=t.root)) as s,t.sync_playwright() as pw:
        t.url='http://127.0.0.1:%d/'%s.server_port
        t.threading.Thread(target=s.serve_forever,daemon=True).start()
        for engine in ['chromium','firefox']:
            if engine=='firefox' and not os.environ.get('CHECK_FIREFOX'):continue
            b=getattr(pw,engine).launch(executable_path=os.environ.get('CHROMIUM') if engine=='chromium' else None)
            print(engine,b.version)
            test(b.new_context())
            b.close()
        s.shutdown()
