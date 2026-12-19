import numpy as np, wave, struct, os
SR=44100; BASE=os.path.expanduser('~/workspace/games/rimba-strike/assets')
def save(name,x):
    x=np.clip(x,-0.98,0.98)
    if x.ndim==1: x=np.column_stack([x,x])
    with wave.open(f'{BASE}/{name}.wav','wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
        w.writeframes((x*32767).astype('<i2').tobytes())
    print(name,round(len(x)/SR,2),'s peak',round(float(np.abs(x).max()),3))
def tone(freq,dur,kind='square',vol=.2,slide=0):
    t=np.arange(int(SR*dur))/SR; f=freq*(1+slide*t/dur)
    ph=2*np.pi*np.cumsum(f)/SR
    if kind=='square': y=np.sign(np.sin(ph))*.7+np.sin(ph)*.3
    elif kind=='saw': y=2*(ph/(2*np.pi)%1)-1
    elif kind=='tri': y=2*np.abs(2*(ph/(2*np.pi)%1)-1)-1
    else: y=np.sin(ph)
    env=np.minimum(1,t*40)*np.exp(-t*2.2)
    return y*env*vol
def noise(dur,vol=.2,decay=8):
    t=np.arange(int(SR*dur))/SR
    return np.random.RandomState(7).randn(len(t))*np.exp(-t*decay)*vol
N=lambda m:440*2**((m-69)/12)
# ---- music 96s, 132bpm, sections ----
bpm=132; beat=60/bpm; bar=beat*4; bars=53; dur=bars*bar  # ~96.4s
x=np.zeros((int(SR*dur),2))
def add(y,start,pan=0):
    i=int(start*SR); j=min(len(x),i+len(y))
    if j<=i:return
    y=y[:j-i]; x[i:j,0]+=y*(1-max(0,pan)); x[i:j,1]+=y*(1+min(0,pan))
chords=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]  # Am F C G roots+midi
chords2=[(50,[50,53,57]),(57,[57,60,64]),(53,[53,57,60]),(52,[52,55,59])] # Dm Am F E bridge
mel=[69,72,76,72,74,72,69,67,69,72,76,79,76,74,72,74]
mel2=[74,72,69,72,76,74,72,69,67,69,71,74,72,71,69,0]
for b in range(bars):
    sec=0 if b<6 else 1 if b<18 else 2 if b<32 else 3 if b<40 else 4
    root,notes=(chords2 if sec==3 else chords)[b%4]
    t0=b*bar
    # bass 8ths
    for e in range(8):
        add(tone(N(root-12),beat*.48,'tri',.34),t0+e*beat/2)
    # pad
    if sec!=0:
        for n in notes: add(tone(N(n),bar*.98,'saw',.045),t0,pan=(n%3-1)*.4)
    # arp 16ths
    if sec in (0,2,4):
        for e in range(16):
            n=notes[e%3]+12; add(tone(N(n),beat*.24,'square',.075),t0+e*beat/4,pan=.35 if e%2 else -.35)
    # lead
    if sec in (1,2,4):
        seq=mel if (b//4)%2==0 else mel2
        for e in range(8):
            m=seq[(b%4)*4+e//2] if e%2==0 else 0
            if m: add(tone(N(m),beat*.92,'square',.16),t0+e*beat/2,pan=.15)
    if sec==3:
        for e in range(4):
            m=[62,65,69,65][e]; add(tone(N(m),beat*.95,'tri',.2),t0+e*beat,pan=-.1)
    # drums
    if sec>0:
        for e in range(4):
            add(tone(120,beat*.4,'sine',.5,slide=-.6),t0+e*beat)          # kick
            if e%2==1: add(noise(beat*.4,.16,14),t0+e*beat,pan=.1)        # snare
        for e in range(8): add(noise(beat*.12,.05,40),t0+e*beat/2,pan=-.2) # hats
    # jungle tom fills every 8 bars
    if b%8==7:
        for e in range(4): add(tone(180-e*25,beat*.4,'sine',.3,slide=-.3),t0+(2+e*.5)*beat,pan=(e-1.5)*.3)
x/=max(1e-6,np.abs(x).max()/0.92)
save('music-raw',x)
# ---- sfx ----
sting=np.zeros(int(SR*1.6))
for i,m in enumerate([57,60,64,69]):
    y=tone(N(m),1.2,'saw',.14); s=int(i*.13*SR); sting[s:s+len(y)]+=y[:len(sting)-s]
save('sting',sting)
save('click',tone(880,.09,'square',.18))
ch=np.zeros(int(SR*.8))
for i,m in enumerate([72,76,79,84]):
    y=tone(N(m),.5,'tri',.22); s=int(i*.11*SR); ch[s:s+len(y)]+=y[:len(ch)-s]
save('rescue',ch)
save('whistle',tone(2400,1.0,'sine',.16,slide=-.75))
save('shock',tone(90,.7,'sine',.6,slide=-.5)+noise(.7,.25,5))
save('throw',noise(.28,.12,6))
print('music dur',dur)
