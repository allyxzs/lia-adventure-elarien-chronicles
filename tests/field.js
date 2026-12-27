// Isola as paradas. Troca de mapa direta, caminhada pela malha de colisão,
// interação normal, botões do painel e releitura do save a cada etapa.
function fieldRoute() {
  const assert = (ok, msg) => {
    if (!ok) throw Error(state.area + ' • ' + msg);
  };
  const actions = [[0, 1], [1], [1, 1, 0], [2, 0, 1], [0, 1, 2], [1, 0], [2, 0], [0, 1]];
  const reach = (p, area) => {
    enterArea(area);
    const route = findPath(p, 32);
    assert(route, 'sem trajeto a ' + p.x + ',' + p.y);
    for (const n of route) moveEntity(state, n.x - state.x, n.y - state.y, PLAYER_BOX);
    assert(distance(p, state) < 45, 'sem acesso');
    render();
    action('interact');
  };
  for (const [i, q] of fieldRoutes.entries()) {
    reach(q.origin, q.origin.area);
    assert(tab === q.title, 'abertura ' + q.title);
    page.querySelector('button').click();
    assert(fieldStage(q) === 1, 'início');
    startGame(true);
    if (q.hero && state.activeChar !== q.hero) action('swap');
    if (q.perched != null && q.perched !== (runtime.owlMode === 'head')) action('perch');
    reach(q.target, q.target.area);
    assert(tab === q.title, 'parada');
    if (!q.puzzle) {
      page.querySelectorAll('button')[(actions[i][0] + 1) % 3].click();
      assert(fieldStage(q) === 1, 'aceitou erro');
    }
    for (const index of actions[i]) page.querySelectorAll('button')[index].click();
    assert(fieldStage(q) === 2, 'resolução');
    closePanel();
    startGame(true);
    enterArea(q.origin.area);
    const n = fieldOwner(q),
      amounts = q.rewards.map((k) => state.inv[k] || 0);
    reach(n, q.origin.area);
    assert(tab === q.title && fieldStage(q) === 3, 'entrega');
    closePanel();
    startGame(true);
    assert(!fieldReport(n), 'repetiu prêmio');
    q.rewards.forEach((k, j) => assert(state.inv[k] === amounts[j] + 1, 'prêmio ' + k));
  }
  fieldLog();
  closePanel();
  return records().find(([title]) => title === 'Rotas de ofício')[1] === 8;
}
