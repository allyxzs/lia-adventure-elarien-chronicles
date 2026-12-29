"""Inventário offline, origens e recortes da edição corrente. Rode na raiz."""
import csv,json,subprocess,sys,re
from pathlib import Path
from PIL import Image
js = """const fs=require('fs'),vm=require('vm');console.log(JSON.stringify(vm.runInNewContext(
  ['data/assets.js','data/atlas.js','offline-list.js'].map(p=>fs.readFileSync(p,'utf8')).join('\\n')+';[ASSET_LIST,atlas,files]')))"""
images, atlas, offline=json.loads(subprocess.check_output(['node','-e',js]))
names={path:key for key,path in images}
grids=dict(heroes='6×6',ancient='3×3',flora='4×4',greet='6×6',down='6×6',cast='6×4',strike='4×5',mare='4×4',beasts='6×6',lunges='6×6',emotion='6×6',moves='4×4',land='4×4',folk='6×6',extra='4×4',tiles='4×4',icons='8×8')
with open(sys.argv[1],'w',encoding='utf-8',newline='') as f:
    out=csv.writer(f,lineterminator="\n")
    out.writerow(['arquivo','bytes','largura','altura','id','série','origem em execução','x','y','w','h','grade','situação'])
    for p in sorted(Path('assets').rglob('*')):
        if not p.is_file():continue
        path=p.as_posix()
        w=h=''
        if p.suffix in ('.jpg','.png','.webp','.gif'):
            with Image.open(p) as img:w,h=img.size
        name=names.get(path,p.stem)
        packed=atlas.get(name) if path in names else None
        status='atlas' if packed else 'offline' if path in offline else 'origem fora do pacote offline'
        source='assets/v2/atlas%d.webp'%packed[0] if packed else path
        out.writerow([path,p.stat().st_size,w,h,name,re.sub(r'-[0-9]+$','',name),source,*(packed[1:] if packed else [0,0,w,h]),grids.get(p.stem,'') if p.parent.name in ('v2','v3') else '',status])
