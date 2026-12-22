"""Schult die Erkennung der Champions im Tab-Foto und schreibt bilder/portraits.json.

Eingabe ist der Ordner aus portraits_holen.py (bogen.png, liste.json). Aus jedem Porträt werden viele gestörte
Fassungen gemacht: schief, unscharf, dunkel, mit Farbstich, bei Gegnern abgedunkelt mit Fragezeichen. Gelernt wird,
welche Zahlen einen Champion trotzdem sicher von allen anderen unterscheiden, und wie es aussieht, wenn dort gar
kein Porträt sitzt. rahmen.npz enthält Ring, Stufe und Fragezeichen aus der Übersicht im Spiel.
Aufruf: python werkzeug/portraits_lernen.py ORDNER
"""
import glob,os,pathlib,sys
HIER=pathlib.Path(__file__).resolve().parent;APP=HIER.parent;ROH=sys.argv[1] if len(sys.argv)>1 else 'roh'
import cv2,json,numpy as np,time,re,base64,sys
R=ROH+'/';S=64;D=128
bogen=cv2.cvtColor(cv2.imread(R+'bogen.png'),cv2.COLOR_BGR2RGB);L=json.load(open(R+'liste.json'))
raus=re.compile(r'certaindeath|whirlingdeath|trueshot|tobacco')
idx=[i for i,(n,f) in enumerate(L) if not raus.search(f)]
icons=[cv2.resize(bogen[i//40*S:i//40*S+S,i%40*S:i%40*S+S],(D,D),interpolation=cv2.INTER_CUBIC).astype(np.float32) for i in idx]
namen=[L[i][0] for i in idx];CH=sorted(set(namen));cls=np.array([CH.index(n) for n in namen]);NI=len(icons)
F={k:v.astype(np.float32) for k,v in np.load(HIER/'rahmen.npz').items()};n=F['team'].shape[0];c=(n-1)/2;o0=int(round(c-D/2+.5))
yy,xx=np.mgrid[0:D,0:D];u=(xx+.5)/D-.5;v=(yy+.5)/D-.5
KREIS=np.clip((.47-np.hypot(u,v))*D/3,0,1);
for s in (-1,1): KREIS=np.minimum(KREIS,np.clip((np.hypot(u-s*.375,v-.41)-.225)*D/3,0,1))
KREIS=KREIS[...,None].astype(np.float32)
def maske(G,gegner):
    yy,xx=np.mgrid[0:G,0:G];u=(xx+.5)/G;v=(yy+.5)/G
    m=(np.hypot(u-.5,v-.5)<=.44)&~((v>.62)&((u<.36)|(u>.64)))
    if gegner: m&=~((u>.34)&(u<.66)&(v>.22)&(v<.76))
    return m
rng=np.random.default_rng(1);U=rng.uniform
def bau(b,gegner,frage):
    r=F['gegner' if gegner else 'team'].copy()
    k=KREIS;t=r[o0:o0+D,o0:o0+D];t[:]=t*(1-k)+(b*.49+7 if frage else b)*k
    if frage: a=F['alpha'][...,None];r=r*(1-a)+F['frage']*a
    return r
def zieh(bilder,G,gegner,schub,groesse,dreh=5,blur=(.3,1.5),rausch=9,frage=None,mal=1):
    """eine Störung für alle Bilder. schub: (kleinster, größter) Abstand von der Mitte in Durchmessern"""
    fr=gegner and (U()<.8 if frage is None else frage)
    s=mal*D/G*(1+U(-groesse,groesse));a=np.deg2rad(U(-dreh,dreh));w=U(0,6.283);r=U(*schub)*D
    co,si=np.cos(a)*s,np.sin(a)*s;M=np.float32([[co*(1+U(-.05,.05)),-si,0],[si,co,0]]);z=np.array([(G-1)/2]*2);M[:,2]=np.array([c+r*np.cos(w),c+r*np.sin(w)])-M[:,:2]@z
    sig=D/G*U(*blur);col=U(.8,1.2,3);gam=U(.75,1.35);hell=U(.35,1.4);auf=U(0,18);gy,gx=np.mgrid[0:G,0:G]
    st=1+U(0,.12)*np.sin(gx*U(-2,2)+gy*U(-2,2)+U(0,6))[...,None]
    o=np.empty((len(bilder),G,G,3),np.float32)
    for i,b in enumerate(bilder): o[i]=cv2.warpAffine(cv2.GaussianBlur(bau(b,gegner,fr),(0,0),sig),M,(G,G),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
    o=255*(np.clip(o/255,0,1)**gam)*hell*col*st+auf+rng.normal(0,U(1,rausch),o.shape)
    return np.clip(o,0,255).astype(np.float32)
def vek(o,m):
    x=o[:,m];x=x-x.mean(1,keepdims=True);x=x.reshape(len(x),-1);return x/(np.linalg.norm(x,axis=1,keepdims=True)+1e-6)
BILDCHEN=[cv2.cvtColor(b,cv2.COLOR_BGR2RGB).astype(np.float32) for p in sorted(glob.glob(str(APP/'bilder/items/*.png'))+glob.glob(str(APP/'bilder/riot/*.webp'))) if 'champions' not in p and (b:=cv2.imread(p)) is not None]
def tafel():
    """nachgestellter Hintergrund: dunkle Tafel mit Items, Zahlen und Linien, dazu buntes Gelände"""
    w,h=960,540;o=np.empty((h,w,3),np.float32);o[:]=[U(4,16),U(14,30),U(20,38)]
    r=cv2.resize(rng.normal(0,1,(9,16,3)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);g=cv2.resize(rng.normal(0,1,(68,120,3)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    y0=int(U(.55,.8)*h);o[y0:]=(np.array([U(60,150),U(70,140),U(90,160)])+r*40+g*22)[y0:]
    for _ in range(130):
        b=BILDCHEN[rng.integers(len(BILDCHEN))];k=int(U(14,44));b=cv2.resize(b,(k,k),interpolation=cv2.INTER_AREA)*(1 if U()<.6 else .45);x,y=int(U(0,w-k)),int(U(0,h-k));o[y:y+k,x:x+k]=b
    o=np.ascontiguousarray(np.clip(o,0,255).astype(np.uint8))
    for _ in range(70): cv2.putText(o,str(rng.integers(0,99))+rng.choice(['','/1/0',' Gold','/3']),(int(U(0,w)),int(U(0,h))),cv2.FONT_HERSHEY_DUPLEX,U(.3,.8),(U(150,255),)*3 if U()<.7 else (230,200,90),1,cv2.LINE_AA)
    for _ in range(14):
        c=(U(80,160),U(70,140),U(40,90))
        if U()<.5: cv2.line(o,(int(U(0,w)),int(U(0,h))),(int(U(0,w)),int(U(0,h))),c,int(U(1,4)),cv2.LINE_AA)
        else: cv2.circle(o,(int(U(0,w)),int(U(0,h))),int(U(6,30)),c,int(U(1,4)),cv2.LINE_AA)
    return cv2.GaussianBlur(o,(0,0),U(.5,1.2)).astype(np.float32)
def hinten(k,G):
    """zufällige Stellen, die kein Porträt sind"""
    o=[];T=[tafel() for _ in range(max(3,k//400))]
    while len(o)<k:
        t=T[len(o)%len(T)];hh,ww=t.shape[:2];d=U(16,60);x,y=U(d/2,ww-d/2),U(d/2,hh-d/2);f=d/G;a=np.deg2rad(U(-6,6))
        M=np.float32([[f*np.cos(a),-f*np.sin(a),0],[f*np.sin(a),f*np.cos(a),0]]);z=np.array([(G-1)/2]*2);M[:,2]=np.array([x,y])-M[:,:2]@z
        p=cv2.warpAffine(t,M,(G,G),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
        o.append(255*(np.clip(p/255,0,1)**U(.75,1.35))*U(.5,1.3)*U(.8,1.2,3)+rng.normal(0,U(1,6),p.shape))
    return np.clip(np.stack(o),0,255).astype(np.float32)
def wahl(k): return [icons[i] for i in rng.choice(NI,k,replace=False)]
def lerne(G,gegner,K,A=26,lam=.05,neg=90,M=800,nah=.04,gr=.045,fern=None):
    m=maske(G,gegner);mu=0;Sw=0
    for _ in range(A):
        x=vek(zieh(icons,G,gegner,(0,nah),gr),m).astype(np.float64);mu=mu+x;Sw=Sw+x.T@x
    mu/=A;Sw=Sw/(A*NI)-mu.T@mu/NI
    N=np.concatenate([vek(zieh(wahl(120),G,gegner,(.1,.3) if i%3 else (.3,.6),gr),m) for i in range(neg)]+[vek(hinten(neg*60,G),m)]+[vek(zieh(wahl(120),G,gegner,(0,.3),gr,mal=[U(.5,.78),U(1.3,1.9)][i%2]),m) for i in range(neg//3)])
    Sw+=np.eye(len(Sw))*lam*np.trace(Sw)/len(Sw);w,V=np.linalg.eigh(Sw);W=V/np.sqrt(w)@V.T
    Y=mu@W;ym=Y.mean(0);YN=(N@W-ym)
    B=(Y-ym).T@(Y-ym)/NI+.5*YN.T@YN/len(N);ew,ev=np.linalg.eigh(B);v=ev[:,::-1][:,:K]
    P=W@v;off=ym@v;C=mu@P-off;C/=np.linalg.norm(C,axis=1,keepdims=True)
    Z=N@P-off;Z/=np.linalg.norm(Z,axis=1,keepdims=True)
    _,_,Q=cv2.kmeans(Z.astype(np.float32),M,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,40,1e-4),2,cv2.KMEANS_PP_CENTERS)
    Q/=np.linalg.norm(Q,axis=1,keepdims=True)
    return dict(G=G,m=m,P=P,C=np.concatenate([C,Q]),off=off,K=K,cls=np.concatenate([cls,np.full(M,len(CH))]))
def werte(M,x):
    y=x@M['P']-M['off'];y/=np.linalg.norm(y,axis=1,keepdims=True)+1e-9
    s=(y@M['C'].T).astype(np.float32);o=np.full((len(x),len(CH)+1),-1.,np.float32);np.maximum.at(o.T,M['cls'],s.T);return o
def pruefe(M,gegner,nah=.03,gr=.03,fern=(.12,.5),n=5,**k):
    ok=[];vr=[];sr=[];vf=[];nf=[]
    for _ in range(n):
        s=werte(M,vek(zieh(icons,M['G'],gegner,(0,nah),gr,**k),M['m']));o=np.argsort(-s,1);b=o[:,0];i=np.arange(len(s));v=s[i,b]-s[i,o[:,1]];r=b==cls
        ok.append(r.mean());vr+=list(v[r]);sr+=list(s[i,b][r]);vf+=list(v[~r&(b<len(CH))])
        s=werte(M,vek(zieh(wahl(400),M['G'],gegner,fern,gr,**k),M['m']));o=np.argsort(-s,1);i=np.arange(len(s));v=s[i,o[:,0]]-s[i,o[:,1]];nf+=list(np.where(o[:,0]<len(CH),v,0))
    vr,vf,nf=map(np.array,(vr,vf,nf));N=NI*n
    s=werte(M,vek(hinten(1500,M['G']),M['m']));o=np.argsort(-s,1);i=np.arange(len(s));hf=np.where(o[:,0]<len(CH),s[i,o[:,0]]-s[i,o[:,1]],0)
    return f'Hintergrund ab 0.1: {np.mean(hf>.1)*100:.1f}% | {np.mean(ok)*100:.1f}% richtig, s5%={np.percentile(sr,5):.2f}'+''.join(f' | {t}: {(vr>t).sum()/N*100:.1f}% da, {(vf>t).sum()/N*100:.2f}% falsch, daneben {np.mean(nf>t)*100:.1f}%' for t in (.05,.1,.15))
FG=12;FENSTER=1.35
MF=np.ones((FG,FG),bool)
def pos(k,gegner): return vek(np.concatenate([zieh(wahl(100),FG,gegner,(0,.085),.07,dreh=8,mal=FENSTER) for _ in range(k)]),MF)
def neg(k,gegner):
    a=[zieh(wahl(100),FG,gegner,(.2,.6),.1,dreh=8,mal=FENSTER) for _ in range(k)]
    a+=[zieh(wahl(100),FG,gegner,(0,.4),.05,dreh=8,mal=FENSTER*[U(.45,.72),U(1.35,1.7)][i%2]) for i in range(k//2)]
    return vek(np.concatenate(a+[hinten(k*100,FG)]),MF)
def lerne_finder(gegner):
    X=np.concatenate([pos(120,gegner),neg(120,gegner)]);y=np.r_[np.ones(12000),np.zeros(len(X)-12000)];w=np.where(y>0,1.5,1.)
    for runde in range(3):
        A=np.c_[X,np.ones(len(X))];W=w[:,None];H=(A*W).T@A+np.eye(A.shape[1])*3;b=np.linalg.solve(H,(A*W).T@(2*y-1))
        N=neg(80,gegner);s=N@b[:-1]+b[-1];h=N[s>-.35]
        if runde<2: X=np.concatenate([X,h]);y=np.r_[y,np.zeros(len(h))];w=np.r_[w,np.full(len(h),1.5)]
    p=pos(20,gegner)@b[:-1]+b[-1];n=neg(30,gegner)@b[:-1]+b[-1]
    print('Gegner' if gegner else 'Team','richtig',np.percentile(p,[1,5,50]).round(2),'daneben',np.percentile(n,[50,95,99]).round(2),flush=True)
    return b
def pack(M,gegner):
    P=M['P'];ps=np.abs(P).max(0);C=M['C'];cs=np.abs(C).max();yy,xx=np.nonzero(M['m']);b=lambda a:base64.b64encode(a.tobytes()).decode()
    return dict(g=M['G'],k=M['K'],m=[int(y*M['G']+x) for y,x in zip(yy,xx)],off=[round(float(o),5) for o in M['off']],ps=[float(f'{p/32000:.6g}') for p in ps],cs=float(f'{cs/127:.6g}'),p=b(np.round(P/ps*32000).astype('<i2')),c=b(np.round(C/cs*127).astype(np.int8)))
if __name__=='__main__':
    out=dict(champions=CH,wer=[int(c) for c in cls],modelle=[])
    for geg in (False,True):
        M=lerne(20,geg,48);print('Gegner' if geg else 'Team',pruefe(M,geg,n=2,fern=(.1,.35)),flush=True);out['modelle'].append(pack(M,geg))
    e=lambda b:dict(w=base64.b64encode(np.round(b[:-1]/np.abs(b[:-1]).max()*32000).astype('<i2').tobytes()).decode(),s=float(f'{np.abs(b[:-1]).max()/32000:.6g}'),b=round(float(b[-1]),4))
    out['finder']=dict(g=FG,fenster=FENSTER,team=e(lerne_finder(False)),gegner=e(lerne_finder(True)))
    ziel=APP/'bilder/portraits.json';json.dump(out,open(ziel,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'));print(len(icons),'Porträts,',len(CH),'Champions,',os.path.getsize(ziel)//1024,'KB')
