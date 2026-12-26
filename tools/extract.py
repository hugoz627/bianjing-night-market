"""从本地 CC0 数据离线提取头颈及一只手。仅使用 Python 标准库。"""
from pathlib import Path
from math import sqrt
import sys, json, hashlib, struct, base64

root = Path(sys.argv[1])
files = {}
def read(name):
    data = (root/name).read_bytes()
    files[name] = hashlib.sha256(data).hexdigest()
    assert b"CC0" in data[:1200] or json.loads(data)["license"] == "CC0"
    return data.decode()

base, faces = [], []
for line in read("base.obj").splitlines():
    if line.startswith("v "):
        base.append(list(map(float, line.split()[1:])))
    if line.startswith("g "):
        group = line.split()[1]
    if line.startswith("f ") and group == 'body':
        faces.append([int(a.split('/')[0])-1 for a in line.split()[1:]])

skeleton = json.loads(read("default.mhskel"))
weights = json.loads(read("default_weights.mhw"))["weights"]
def point(key):
    indices = skeleton["joints"][key]
    return [sum(mesh[i][j] for i in indices)/len(indices) for j in range(3)]

def sub(a,b):
    return [i-j for i,j in zip(a,b)]
def dot(a,b):
    return sum(i*j for i,j in zip(a,b))
def unit(a):
    return [i/sqrt(dot(a,a)) for i in a]
def cross(a,b):
    return [a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3] for i in range(3)]

def encode(values):
    return base64.b64encode(struct.pack('<'+'h'*len(values),*values)).decode()

# 各形变统一到眼球中心平面，长度量化到 0.01 毫米。
styles=[]
for name,scale in [('male-young',101),('female-young',107),('male-old',101),('female-old',107)]:
    mesh=[p[:] for p in base]
    for line in read("asian-"+name+".target").splitlines():
        if line and not line.startswith('#'):
            i,*d=line.split()
            mesh[int(i)]=[a+float(b) for a,b in zip(mesh[int(i)],d)]
    x,y,z=point('eye.L____head')
    styles.append([[a*scale,(b-y)*scale,(c-z)*scale+70] for a,b,c in mesh[:13380]])
    if name=='male-young':
        origin=point('wrist.L____head')
        forward=unit(sub(point('finger3-1.L____head'),origin))
        palm=unit(cross(forward,sub(point('finger2-1.L____head'),point('finger5-1.L____head'))))
        thumb=cross(palm,forward)
        def relative(pt):
            return [dot(sub(pt,origin),axis)*90 for axis in [thumb,palm,forward]]
        hand=[relative(pt) for pt in mesh[:13380]]
        joints=[relative(point(f'finger{i}-{j}.L____{end}')) for i in range(1,6)
                for j,end in [(1,'head'),(2,'head'),(3,'head'),(3,'tail')]]

def crop(shapes, predicate):
    quads=[q for q in faces if all(predicate(*shapes[0][i]) for i in q)]
    keys=sorted(set(sum(quads,[])))
    indices={v:i for i,v in enumerate(keys)}
    print("Vertices, quads",len(keys),len(quads))
    return keys,dict(f=encode([indices[i] for q in quads for i in q]),
                     p=[encode([round(x*100) for i in keys for x in shape[i]]) for shape in shapes])

keys,head=crop(styles,lambda x,y,z:y>-188 and abs(x)<108)
# 保留下颌和颅骨的共同影响，将三节颈骨的权重合成颈部弯曲渐变。
parts=[[] for i in range(13380)]
for bone,pairs in weights.items():
    for i,w in pairs:
        if i<len(parts):
            parts[i].append((bone,w))
def bend(i):
    return sum(v*({'neck03':0.69,'neck02':0.33,'neck01':0.08}.get(b,0 if b.startswith(('spine','clavicle','shoulder')) else 1)) for b,v in parts[i])
head['neck']=encode([round(1000*bend(i)) for i in keys])
head['anchors']={i:keys.index(i) for i in [0,1,3,18,44,63,294,317,466,474,493,495,491,227]}
keys,handData=crop([hand],lambda x,y,z:-75<z and abs(x)<103 and abs(y)<105)
handData['j']=encode([round(x*100) for q in joints for x in q])
def influences(i):
    return [[(int(b[6])-1)*3+int(b[8])-1,round(w*1000)] for b,w in parts[i] if b.startswith('finger') and w>.001]
handData['w']=[influences(i) for i in keys]
if files != json.loads(Path('tools/hm08.json').read_text()):
    raise ValueError("Asset checksum mismatch")
out=Path('src/anatomy.json')
out.write_text(json.dumps(dict(head=head,hand=handData),separators=(',',':'))+'\n')
