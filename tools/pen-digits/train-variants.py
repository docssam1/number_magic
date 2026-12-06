# Fine-tune the original CNN on public pen traces with an additional x class.
# Prepare .bin files with prepare-variants.cjs and place mnist.npz beside them.
# ORIGINAL_MODEL_JS is app/pen-digits-model.js from commit 33f9c130e.
# The exported model-11.json is the assigned app model's payload.
from pathlib import Path
import base64, json, math, os, sys
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

torch.set_num_threads(6)
torch.manual_seed(18)
if len(sys.argv) != 3:
    raise SystemExit("Usage: train-variants.py DATA_DIR ORIGINAL_MODEL_JS")
original_model = Path(sys.argv[2]).resolve()
os.chdir(sys.argv[1])

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.c1 = nn.Conv2d(1,8,5,padding=2)
        self.c2 = nn.Conv2d(8,16,5,padding=2)
        self.f1 = nn.Linear(16*7*7,64)
        self.f2 = nn.Linear(64,11)

    def forward(self,x):
        x=F.max_pool2d(F.relu(self.c1(x)),2)
        x=F.max_pool2d(F.relu(self.c2(x)),2)
        return self.f2(F.relu(self.f1(x.flatten(1))))

def dataset(name):
    d=np.fromfile(name+'.bin',dtype=np.uint8).reshape(-1,785)
    return torch.from_numpy(d[:,1:].copy()).reshape(-1,1,28,28), torch.from_numpy(d[:,0].copy()).long()

def augment(x):
    n=len(x)
    angle=(torch.rand(n)-.5)*.5
    c,s=torch.cos(angle),torch.sin(angle)
    wide=(.8+.4*torch.rand(n)); tall=(.78+.49*torch.rand(n)); shear=(torch.rand(n)-.5)*.28
    theta=torch.stack((torch.stack((c/wide,-s+shear,(torch.rand(n)-.5)*.18),1),
                       torch.stack((s,c/tall,(torch.rand(n)-.5)*.16),1)),1)
    grid=F.affine_grid(theta,x.shape,align_corners=False)
    x=F.grid_sample(x,grid,align_corners=False)
    variation=torch.rand(n,1,1,1)
    thin = torch.maximum(-F.max_pool2d(-x,3,1,1),x*.7)
    bold = F.max_pool2d(x,3,1,1)
    return torch.where(variation<.18,thin,torch.where(variation>.82,bold,x))

def export(model,epoch):
    data=bytearray()
    meta=[]
    for k, v in model.state_dict().items():
        v=v.numpy()
        scale=max(1e-8,np.abs(v).max()/127)
        meta.append({'k':k,'shape':list(v.shape),'off':len(data),'scale':float(scale)})
        data.extend(np.rint(v/scale).astype(np.int8).tobytes())
    Path(f'model-{epoch}.json').write_text(json.dumps({'meta':meta,'b64':base64.b64encode(data).decode()},separators=(',',':')))

d=np.load('mnist.npz')
mn=torch.from_numpy(d['x_train']).unsqueeze(1)
ym=torch.from_numpy(d['y_train']).long()
x,y=dataset('train')
cross=torch.where(y==10)[0]
testsets=[dataset(k) for k in ['test','uji']]
testsets.append((torch.from_numpy(d['x_test'][:5000]).unsqueeze(1),torch.from_numpy(d['y_test'][:5000]).long()))
net=Net()
payload = original_model.read_text().split('window.NM_PEN_DIGIT_MODEL=', 1)[1]
src = json.loads(payload.strip().removesuffix(';'))
buf=np.frombuffer(base64.b64decode(src['b64']),dtype=np.int8)
with torch.no_grad():
    for e in src['meta']:
        p=net.state_dict()[e['k']]
        mat=buf[e['off']:e['off']+math.prod(e['shape'])].astype(np.float32).reshape(e['shape'])*e['scale']
        p[:len(mat)].copy_(torch.from_numpy(mat))
    net.f2.bias[10]=-4
opt=torch.optim.AdamW(net.parameters(),lr=.0015)
for ep in range(12):
    i=torch.randperm(len(mn))[:14500]
    j=cross[torch.randint(len(cross),(1250,))]
    xb=torch.cat((x,x[j],mn[i])); yb=torch.cat((y,y[j],ym[i]))
    net.train()
    for ids in torch.randperm(len(xb)).split(144):
        loss=F.cross_entropy(net(augment(xb[ids].float()/255)),yb[ids])
        opt.zero_grad()
        loss.backward()
        opt.step()
    if ep in (4,8):opt.param_groups[0]['lr']*=.6
    net.eval()
    with torch.no_grad():
        quality=[]
        for tx,ty in testsets:
            z=torch.cat([net(n.float()/255) for n in tx.split(256)])
            label=z.argmax(1)
            quality.append(round(float((label==ty).float().mean()),4))
            if (ty==10).any():
                quality.append(round(float((label[ty==10]==10).float().mean()),4))
        print(ep,quality,flush=True)
        export(net,ep)
