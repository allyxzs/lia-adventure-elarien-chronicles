"""Monta o livro de vistas com imagens do próprio canvas. Opcionalmente incorpora as capturas."""
from pathlib import Path
import base64, json, sys
root=Path('docs/3.0.5')
notes="""O caminho passa pelo medalhão da praça. Trigo e mariposas cercam as casas.
Fileiras de espigas seguem as cercas. Juncos marcam as margens do riacho.
As raízes saem sob as copas. Clareiras de luz separam o chão dos galhos.
Pequenos mosaicos de seis pétalas e tochas indicam a subida.
Um rosetão ocre recebe a dupla entre flâmulas e colunas.
Raízes expostas atravessam a pedra úmida nas bordas do percurso.
Quedas d’água em pares desembocam entre juncos no vale.
O piso de jade organiza uma praça com duas fontes e um poço.
A rota de marfim acompanha as curvas do rio e três quedas de água.
O píer junto ao barril enquadra a vela vermelha, os juncos e os reflexos.
Uma estrela rosada conduz aos cristais da ilha.
As mariposas acompanham as raízes e os lampiões sob a copa.
Trilhos e feixes de minério desenham uma segunda linha no piso de pedra.
O caminho estreito passa entre colunas, blocos soltos e veios de quartzo.
Cristais frios e arestas nevadas marcam a altitude da travessia.
O convés cobre a faixa transitável. As flâmulas repetem a direção do vento.
Dois discos de doze pontas e astrolábios emolduram a passagem.
O friso dourado da praça liga as fontes ao medalhão central de marfim.
O centro verde do piso contrasta com as pedras frias e os cristais.
Canteiros simétricos recortam os caminhos ao redor do pátio de marfim.
A faixa de leitura cruza o piso noturno entre estantes e instrumentos.
Alvenaria escura, nichos e partículas luminosas guiam até o portão.
Fragmentos de muralha interrompem o ritmo da estrada de pedra.
A estrada rosada atravessa cinzas e fissuras incandescentes.
O caminho de madeira cruza a vegetação em torno de raízes e poças.
O cais de cedro apresenta tábuas cruzadas, barris e velas na água.
Barcos costeiros e ondulações cercam os caminhos cor de areia.
Os intervalos entre torres recebem bandeiras da guarda.
Rosetas de gelo de seis pontas ligam as duas margens dos canais.
O grande mostrador do eclipse é cercado por discos astronômicos.
Vitrais em arco e pisos de marfim alternam cristais e instrumentos.
O centro astral de dezesseis pontas contrasta com as flores rosadas.
Juncos, samambaias e mariposas acompanham os canais da várzea.
O mosaico verde contrasta com o cais de madeira e as velas distantes.
O quarto de Nara reúne cama, escrivaninha e bordado vermelho.
Frascos e ervas ladeiam o tapete verde da botica de Lysera.
A fornalha de Ciro ilumina o piso de pedra e a coleção de armas.
O mapa na parede orienta a mesa de Elis e a faixa violeta.
O altar de Liv recebe a luz dos vitrais sobre o corredor azul.
As bandejas de Benta ficam entre o leito e o armário de cozinha.
A carta náutica e a bancada de Damião ocupam o piso de cedro.
As prateleiras de Zahir ficam acima do balcão em pedra.
O salão de Célia combina uma estátua central, dourado e tecido vinho.
A bancada de Juno separa a cama das ervas do refúgio.""".splitlines()
before,after=[json.loads((root/k/'cenas.json').read_text()) for k in ('baseline','after')]
assert len(before)==len(after)==len(notes)==44
scenes=[]
md=['# Elarien em 44 vistas','', 'Abra [o comparador](catalogo.html) em um navegador ou clique nas imagens para ampliar. Mesma entrada e relógio de cena em perfis isolados. Posições de patrulha, partículas e fases dos ciclos podem variar. Cada captura mostra um enquadramento do canvas, sem a interface HTML.','']
for a,b,note in zip(before,after,notes):
    k=a['key']
    assert all(a.get(f)==b.get(f) for f in ['key','name','room','links','spawn','boss','w','h','props']),k
    assert [n['id'] for n in a['npcs']]==[n['id'] for n in b['npcs']]
    paths=[folder+'/'+k+'.webp' for folder in ['baseline','after']]
    assert (root/paths[0]).read_bytes()!=(root/paths[1]).read_bytes()
    scenes.append([k,a['name'],note,*paths])
    if k in ['village','room0']:
        md+=['## '+('Interiores' if a['room'] else 'Regiões e arenas'),'','| Lugar e detalhe | 3.0.4 | 3.0.5 |','|---|---|---|']
    md+=['| **'+a['name']+'**<br>'+note+' | '+' | '.join('[!['+k+']('+p+')]('+p+')' for p in paths)+' |']
    if k=='avesso':md+=['']
(root/'AMBIENTES.md').write_text('\n'.join(md)+'\n')
template="""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Elarien • Caderno de viagem</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:2.4vh 4vw;max-width:1420px;background:#0c1f25;color:#fff0d2;font:16px/1.4 system-ui}
header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:1em}
header{border-bottom:1px solid #496057;padding-bottom:1em}header strong{letter-spacing:.16em;color:#f3c474;font:600 13px/1.5 system-ui}small{color:#9bcbbd}
select,button{font:inherit;color:inherit;background:#183840;border:1px solid #42706b;padding:.55em .9em;border-radius:5px;cursor:pointer}button:hover{background:#295456}
nav{margin:1em 0}select{flex:1;min-width:0;font-weight:600}figure{margin:0;position:relative;aspect-ratio:1366/768;background:#172a2e;border:1px solid #916a45;overflow:hidden}
img{width:100%;height:100%;position:absolute;inset:0;image-rendering:pixelated}#old{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
i{position:absolute;inset:0 auto 0 var(--pos);width:2px;background:#ffdfa5;pointer-events:none}
i:after{content:'↔';position:absolute;top:48%;left:-17px;width:36px;height:36px;border-radius:50%;background:#ffdfa5;color:#222c31;font:24px/36px system-ui;text-align:center}
b{position:absolute;top:3%;background:#0c1f25e8;padding:.3em .65em;border-radius:4px;font-size:13px}
input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}figure:focus-within{outline:2px solid #eec26b}
p{margin:.85em 0;font-size:clamp(1em,1.55vw,1.28em)}footer{color:#93bcb4;font-size:.9em}
@media(max-width:630px){header,nav,footer{gap:.4em}select,button{padding:.5em}button span{display:none}header strong{font-size:.7em}footer{flex-wrap:wrap}b{font-size:.7em}body{padding:3vh 3vw}}
</style>
<header><strong>ELARIEN &nbsp;✦&nbsp; THE LIVING CANVAS</strong><small id="count"></small></header>
<nav><button id="back" aria-label="Anterior">← <span>Anterior</span></button><select id="list" aria-label="Ambiente"></select><button id="next" aria-label="Próximo"><span>Próximo</span> →</button></nav>
<figure style="--pos:40%"><img id="new" alt="Vista na 3.0.5"><img id="old" alt="Vista na 3.0.4"><i></i><b style="left:2%">3.0.4</b><b style="right:2%">3.0.5</b><input aria-label="Divisão entre versões" type="range" value="40"></figure>
<p id="caption" aria-live="polite"></p><footer>Arraste a divisória para comparar.<span>Capturas do jogo em Chromium</span></footer>
<script>
const places=DATA, el=id=>document.getElementById(id), list=el('list');
places.forEach(([key,title],i)=>list.add(new Option(title,i)));
function show(i){
  i=(i+places.length)%places.length;
  const [key,title,text,left,right]=places[i];list.value=i;
  el('count').textContent=String(i+1).padStart(2,'0')+' / '+places.length;
  el('caption').textContent=text;el('old').src=left;el('new').src=right;
}
list.onchange=()=>show(+list.value);
el('next').onclick=()=>show(+list.value+1);el('back').onclick=()=>show(+list.value-1);
document.querySelector('input').oninput=e=>e.target.parentNode.style.setProperty('--pos',e.target.value+'%');
show(0);
</script></html>"""
def write(path):
    path.write_text(template.replace('DATA',json.dumps(scenes,ensure_ascii=False)))
write(root/'catalogo.html')
if len(sys.argv)>1:
    for row in scenes:
        for i in (3,4):
            row[i]='data:image/webp;base64,'+base64.b64encode((root/row[i]).read_bytes()).decode()
    write(Path(sys.argv[1]))
print(len(scenes),'pares diferentes. Entradas, tamanhos, elenco, objetos e ligações preservados.')
