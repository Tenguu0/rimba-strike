from PIL import Image
from scipy import ndimage
import numpy as np, os
BASE=os.path.expanduser('~/workspace/games/rimba-strike')
def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.int32)
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    # magenta distance
    d=np.sqrt((r-255)**2+g**2+(b-255)**2)
    alpha=np.clip((d-60)/90*255,0,255).astype(np.uint8)
    out=np.dstack([a.astype(np.uint8),alpha])
    # despill magenta fringe
    m=(alpha>0)&(alpha<255)
    out[m,0]=np.minimum(out[m,0],out[m,1]+40); out[m,2]=np.minimum(out[m,2],out[m,1]+40)
    return Image.fromarray(out,'RGBA')
def cells(path,cols,rows):
    im=key(Image.open(path)); W,H=im.size; res=[]
    for row in range(rows):
        for col in range(cols):
            c=im.crop((col*W//cols,row*H//rows,(col+1)*W//cols,(row+1)*H//rows))
            a=np.asarray(c).copy(); lab,n=ndimage.label(a[:,:,3]>20)
            if n>1:
                sizes=ndimage.sum(a[:,:,3]>20,lab,range(1,n+1)); keep=np.argmax(sizes)+1
                a[lab!=keep,3]=0; c=Image.fromarray(a,'RGBA')
            bbox=c.getbbox(); res.append(c.crop(bbox) if bbox else c)
    return res
def save(frames,names,canvas,target_h,ref_idx,recolor_red=False):
    ref=frames[ref_idx].height; scale=target_h/ref
    for fr,name in zip(frames,names):
        w,h=max(1,round(fr.width*scale)),max(1,round(fr.height*scale))
        if w>canvas[0]-8:
            s=(canvas[0]-8)/w; w,h=round(w*s),round(h*s)
        r=fr.resize((w,h),Image.LANCZOS)
        if recolor_red:
            a=np.asarray(r).copy(); R,G,B,A=a[:,:,0].astype(int),a[:,:,1].astype(int),a[:,:,2].astype(int),a[:,:,3]
            m=(R>110)&(R>G*1.7)&(R>B*1.5)&(A>40)
            a[m,0]=30; a[m,1]=110; a[m,2]=105
            r=Image.fromarray(a,'RGBA')
        out=Image.new('RGBA',canvas,(0,0,0,0))
        out.alpha_composite(r,((canvas[0]-w)//2,canvas[1]-h-4))
        out.save(f'{BASE}/assets/{name}.png'); print(name,out.size,'src',fr.size)
hero=cells(f'{BASE}/assets-raw/media-generation-using-the-character-in-the-fir-0-6f7e3a0a-1207-4f48-8cdb-8ac73dcb53b2.webp',4,3)
save(hero,['hero-run0','hero-run1','hero-run2','hero-run3','hero-idle','hero-shoot','hero-jump','hero-fall','hero-crouch','hero-diag','hero-up','hero-death'],(360,320),300,4)
enemy=cells(f'{BASE}/assets-raw/media-generation-using-the-enemy-soldier-in-the-0-f36c9a27-0269-4c37-97c5-03915eeea39f.webp',4,2)
save(enemy[:4],['soldier0','soldier1','soldier-kneel','soldier-death'],(340,300),270,0,recolor_red=True)
save(enemy[4:],['boss','boss-fire','boss-stomp','boss-damaged'],(440,400),380,0)
