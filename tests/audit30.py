"""Sondas da auditoria 3.0. Use --verify para exigir a correção dos desvios."""
import argparse
import json
import browser as suite

PROBE = """() => {
  const types = {};
  for (const d of Object.values(ENEMY_DEFS)) types[d.weak]=(types[d.weak]||0)+1;
  const result = {
    afinidades: types, javali: ENEMY_DEFS.boar.style,
    recursos: performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,0),
    pixelsRGBA: Object.values(IMG).reduce((n,r)=>n+r.width*r.height*4,0),
    imagens: Object.keys(IMG).length
  };
  // Uma falha no contador sem erro de sintaxe não pode tornar a vila insolúvel.
  const doc=JSON.parse(encodeSave());
  doc.state.quest='flowers';
  doc.state.flowers=1;
  doc.flags.village.flowers=[0,1,2];
  let accepted=false;
  try {commitSave(JSON.stringify(doc));accepted=true} catch {}
  if (accepted) startGame(true);
  result.importacao = accepted ? 'aceita' : 'recusada';
  result.bloqueio = accepted && state.quest==='flowers' &&
    state.flowers<3 && areaDef().flowers.every((_,i)=>flagList('flowers').includes(i));
  startGame();
  while (runtime.dialogue) advanceDialogue();
  state.side.jardins=true;
  state.choices.tide='luz';
  for (const k of ['jardins','porto']) {
    enterArea(k);
    result[k] = {objetivo:goal(),destino:waypoint()?.to};
  }
  return result;
}"""


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true')
    args = parser.parse_args()
    suite.errors = []
    handler = suite.functools.partial(suite.Handler, directory=suite.root)
    with suite.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        suite.url = 'http://127.0.0.1:%d/' % server.server_port
        suite.threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with suite.sync_playwright() as pw:
                chromium = pw.chromium.launch(executable_path=suite.os.environ.get('CHROMIUM'))
                try:
                    page = suite.game(chromium.new_context())
                    suite.begin(page)
                    result = page.evaluate(PROBE)
                    print(json.dumps(result, indent=2, ensure_ascii=False))
                    assert not suite.errors, suite.errors
                    if args.verify:
                        assert not result['bloqueio'], 'Importação bloqueia a colheita'
                        for key, target in [('jardins','biblioteca'), ('porto','costa')]:
                            assert result[key]['destino'] == target, result[key]
                finally:
                    chromium.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    run()
