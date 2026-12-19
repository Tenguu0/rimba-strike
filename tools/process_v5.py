from PIL import Image
import numpy as np, os, glob
BASE=os.path.expanduser('~/workspace/games/rimba-strike')
RAW=BASE+'/assets-raw-v5'
def find(pat): return sorted(glob.glob(RAW+'/'+pat))[0]
def key_magenta(im):
    a=np.asarray(im.convert('RGB')).astype(np.int32)
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    d=np.sqrt((r-255)**2+g**2+(b-255)**2)
    alpha=np.clip((d-70)/110*255,0,255).astype(np.uint8)
    out=np.dstack([a.astype(np.uint8),alpha])
    m=(alpha>0)&(alpha<255)
    out[m,0]=np.minimum(out[m,0],out[m,1]+45); out[m,2]=np.minimum(out[m,2],out[m,1]+45)
    return Image.fromarray(out,'RGBA')
def key_black(im):
    a=np.asarray(im.convert('RGB')).astype(np.int32)
    lum=a.max(axis=2)
    alpha=np.clip((lum-14)/46*255,0,255).astype(np.uint8)
    out=np.dstack([a.astype(np.uint8),alpha])
    return Image.fromarray(out,'RGBA')
def cells(path,cols,rows):
    im=key_magenta(Image.open(path)); W,H=im.size; res=[]
    for row in range(rows):
        for col in range(cols):
            c=im.crop((col*W//cols,row*H//rows,(col+1)*W//cols,(row+1)*H//rows))
            bbox=c.getbbox(); res.append(c.crop(bbox) if bbox else c)
    return res
def save(fr,name,canvas,target_h):
    scale=target_h/fr.height
    w,h=max(1,round(fr.width*scale)),max(1,round(fr.height*scale))
    if w>canvas[0]-6:
        s=(canvas[0]-6)/w; w,h=round(w*s),round(h*s)
    r=fr.resize((w,h),Image.LANCZOS)
    out=Image.new('RGBA',canvas,(0,0,0,0))
    out.alpha_composite(r,((canvas[0]-w)//2,canvas[1]-h-3))
    out.save(f'{BASE}/assets/{name}.png',optimize=True); print(name,out.size,'src',fr.size)
# logo emblem (black key) + poster
logo=key_black(Image.open(find('*logo-emblem*')))
bbox=logo.getbbox(); logo=logo.crop(bbox); logo.thumbnail((720,720),Image.LANCZOS)
logo.save(BASE+'/assets/logo-emblem.png',optimize=True); print('logo-emblem',logo.size)
poster=Image.open(find('*key-art*')).convert('RGB'); poster.thumbnail((1280,1280),Image.LANCZOS)
poster.save(BASE+'/assets/poster.jpg',quality=86); print('poster',poster.size)
boss2=cells(find('*ccb72762*'),4,1)
for fr,name in zip(boss2,['boss2','boss2-fire','boss2-mortar','boss2-damaged']):
    save(fr,name,(300,320),306)
extra=cells(find('*57bbe1a5*'),4,2)
save(extra[0],'hero-grenade',(220,196),188)
save(extra[1],'soldier2',(200,176),168)
save(extra[2],'soldier3',(200,176),168)
save(extra[3],'pow-tied',(200,176),150)
save(extra[4],'pow-free',(200,176),170)
save(extra[5],'grenade',(84,84),78)
save(extra[6],'mortar',(64,96),90)
save(extra[7],'medcrate',(190,154),140)
# terrain detail strips from poster/bg crops (parallax foreground silhouettes are drawn in-engine from bg)
for src,name in [('bg-jungle.jpg','bg-jungle'),('bg-city.jpg','bg-city')]:
    im=Image.open(BASE+'/assets/'+src); print(name,im.size)
