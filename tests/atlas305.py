"""Inspeciona células endereçáveis sem alterar as folhas de distribuição."""
from pathlib import Path
from PIL import Image
from collections import defaultdict
import json,subprocess
js="""const fs=require('fs'),vm=require('vm');
console.log(JSON.stringify(vm.runInNewContext(['src/actors305.js','offline-list.js'].map(f=>fs.readFileSync(f,'utf8')).join('\\n')+
';[Object.values(actors305),contact305,files]')))"""
tracks,contacts,cache=json.loads(subprocess.check_output(['node','-e',js]))
pages=defaultdict(set)
ids=set()
for t in tracks:
    for f in t['frames']:
        box=tuple(f['rect'])
        assert f['id'] not in ids and box not in pages[t['sheet']] and f['duration']>0
        pages[t['sheet']].add(box)
        ids.add(f['id'])
assert len(contacts)==sum(len(t['frames']) for t in tracks if t['hero']=='lia')
for path,cols,rows,px in [('enemies/boar',5,5,128)]+[('enemies/poses%d'%i,16,15,128) for i in range(3)]+[('npcs/folk%d'%i,16,n,104) for i,n in enumerate([18,18,18,16])]:
    pages['assets/v3.0.5/'+path+'.webp']={(x*px,y*px,px,px) for y in range(rows) for x in range(cols)}
assert set(pages)=={p.as_posix() for p in Path('assets/v3.0.5').rglob('*.webp')}
edges=[]
for path,boxes in sorted(pages.items()):
    assert path in cache
    with Image.open(path) as im:
        alpha=im.getchannel('A')
        for x,y,w,h in sorted(boxes):
            assert x%w==0 and y%h==0 and x+w<=im.width and y+h<=im.height
            bounds=alpha.crop((x,y,x+w,y+h)).getbbox()
            assert bounds,(path,x,y)
            a,b,c,d=bounds
            if min(a,b,w-c,h-d)<1:edges.append((path,x,y,bounds))
        print(path,im.size,len(boxes),'células',Path(path).stat().st_size,'bytes')
print(sum(map(len,pages.values())),'células,',len(edges),'com tinta na borda')
assert not edges,edges[:10]
