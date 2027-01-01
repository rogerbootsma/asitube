"""Turn the red fox (Peter Gostev, MIT) into the white nine-tailed fox: body, coat, marks. Tails are grown in the browser."""
import sys,json,subprocess,gzip
sys.path.insert(0,'/home/claude/fox')
from data import *
rng=np.random.default_rng(9)
def anc(i):
    while i>=len(NAMES): i=PAR[i]
    return i
A=np.array([anc(i) for i in range(nj)])
tail={i for i in range(nj) if NAMES[A[i]].startswith('Brush')}
istail=np.array([i in tail for i in range(nj)])
def table(d,base=0.):
    o=np.full(len(NAMES),float(base))
    for k,v in d.items():
        for n,i in J.items():
            if n==k or (n[2:]==k and n[:2] in('FL','FR','HL','HR')) : o[i]=v
    return o[A]
GIRTH=table(dict(Hips=.13,Loin=.10,Rib=.13,Chest=.21,Withers=.23,Throat=.22,Nape=.17,Skull=.03,Jaw=.0,LipL=.0,LipR=.0,Blade=.15,Arm=.16,Elbow=.15,Wrist=.22,Foot=.24,Toe=.2,Thigh=.14,Knee=.13,Hock=.16))
for n in ('HLFoot','HRFoot','HLToe','HRToe'): GIRTH[J[n]]=.2
LEN=table(dict(Hips=2.0,Loin=2.1,Rib=2.1,Chest=3.0,Withers=4.6,Throat=6.0,Nape=5.0,Skull=1.25,Jaw=2.3,EarL=1.1,EarR=1.1,EarTipL=.9,EarTipR=.9,Blade=2.6,Arm=1.9,Elbow=1.5,Wrist=1.35,Foot=1.35,Toe=1.3,Thigh=1.9,Knee=1.7,Hock=1.4),1.)
# bone ends for the girth axis
END={i:None for i in range(len(NAMES))}
for i in range(len(NAMES)):
    ch=[c for c in range(len(NAMES)) if PAR[c]==i]
    main={'Hips':'Loin','Chest':'Withers','Skull':'NasalBridge'}.get(NAMES[i])
    END[i]=REST[J[main]] if main else (REST[ch[0]] if ch else REST[i]+np.array([0,0,1.]))
Ea=np.array([END[A[i]] for i in range(nj)]);Sa=REST[A]
def fatten(p,j,w):
    c=np.zeros_like(p);g=np.zeros(len(p))
    for k in range(4):
        jj=j[:,k].astype(int);a=Sa[jj];d=Ea[jj]-a
        t=np.clip(((p-a)*d).sum(1)/((d*d).sum(1)+1e-6),0,1)[:,None]
        c+=w[:,k:k+1]*(a+d*t);g+=w[:,k]*GIRTH[jj]
    return c+(p-c)*(1+g[:,None])
# --- red marks: tapered capsules in head space, mirrored
def cone(p,a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);d=b-a
    t=np.clip(((p-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def chain(p,pts): return np.min([cone(p,a[:3],b[:3],a[3],b[3]) for a,b in zip(pts,pts[1:])],0)
from scipy.spatial import cKDTree
_v=np.array(V[:,:3]);_pt=np.array(V[:,10]).astype(int);_hd=(_pt==0)&(np.arange(nv)<25110)&(_v[:,2]>30)&(_v[:,0]>-.05)
_hv=_v[_hd];_tree=cKDTree(_hv)
def onskin(pts,n=7):
    """Resample a tapered stroke and let every point lie on the skin."""
    pts=np.array(pts,float);u=np.linspace(0,len(pts)-1,n*(len(pts)-1)+1);q=np.stack([np.interp(u,np.arange(len(pts)),pts[:,c]) for c in range(4)],1)
    from scipy.interpolate import PchipInterpolator as Pc
    q=np.stack([Pc(np.arange(len(pts)),pts[:,c])(u) for c in range(4)],1)
    d,i=_tree.query(q[:,:3],k=4);q[:,:3]=_hv[i].mean(1)
    if abs(pts[:,0]).max()<1e-6: q[:,0]=0
    return [tuple(r) for r in q]
_rim=_v[(_pt==4)&(_v[:,2]<38)&(_v[:,1]>34)&(_v[:,0]>0)];_lid=cKDTree(_rim)
LINES=[onskin(x) for x in ([(3.4,36.15,35.8,.19),(3.85,36.55,35.2,.17),(4.35,37.1,34.5,.02)],[(2.1,35.75,36.95,.15),(1.82,35.3,37.4,.11),(1.66,34.85,37.8,.01)])]
def marks(p,ear):
    """Distance to the dark line: the lid edge, a wing outside, a corner inside."""
    q=p.copy();q[:,0]=abs(q[:,0]);d=np.full(len(q),9.)
    near=(q[:,2]>33)&(q[:,1]>34)&(q[:,1]<38.5)
    d[near]=_lid.query(q[near])[0]-.19
    for st in LINES: d[near]=np.minimum(d[near],chain(q[near],st))
    return d
LIP=[3.25, 31.63, 35.08]
EB=np.array([4.1,38.76,31.6]);ET=np.array([7.93,47.03,31.3]);EH=np.linalg.norm(ET-EB);EA=(ET-EB)/EH
def sculpt(p,ear):
    """Taller pointed ears, slimmer muzzle, slanted eyes."""
    g=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    sg=np.where(p[:,0]<0,-1.,1.);q=p.copy();q[:,0]*=sg
    h=(q-EB)@EA;u=h/EH;l=q-EB-h[:,None]*EA
    e=EB+(h*(1+.20*g(0,1,u)))[:,None]*EA+l*(1.06-.52*g(.35,1.02,u))[:,None]+np.array([-.9,0,0])*g(.2,1.1,u)[:,None]
    k=np.clip(ear,0,1)[:,None];q=q*(1-k)+e*k
    m=g(36.3,41.5,q[:,2]);q[:,0]*=1-.15*m;q[:,1]=33.2+(q[:,1]-33.2)*(1-.07*m)
    n=g(42.0,43.2,q[:,2])[:,None];c=np.array([0,33.7,43.3]);q=q*(1-n)+(c+(q-c)*.86)*n
    G=np.array([2.158,35.807,35.443]);o=np.array([2.89,36.36,36.47]);v=q-G;r=np.linalg.norm(v,axis=1)
    w=np.exp(-((q-o)**2).sum(1)/1.9**2);v2=v.copy();v2[:,1]+=w*(.50*(q[:,0]-2.75)-.20*(q[:,1]-36.3));v2*=(r/np.maximum(np.linalg.norm(v2,axis=1),1e-6))[:,None]
    q=np.where((r<4)[:,None],G+v2,q)
    # the corners of the mouth turn up a little
    lc=np.array(LIP);q[:,1]+=.42*np.exp(-(((q-lc)/np.array([1.5,1.1,2.0]))**2).sum(1))
    q[:,0]*=sg;return q
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def oct(n):
    n=n/(np.abs(n).sum(1,keepdims=True)+1e-9);x,y,z=n.T
    t=np.clip(-z,0,None);x=x+np.where(x<0,t,-t);y=y+np.where(y<0,t,-t);return np.stack([x,y],1)
i8=lambda a:np.clip(np.round(a*127),-127,127).astype(np.int8)
u8=lambda a:np.clip(np.round(a*255),0,255).astype(np.uint8)
isear=np.array([NAMES[a].startswith('Ear') for a in A])
ishead=np.array([NAMES[a] in('Skull','Jaw','LipL','LipR','LidUL','LidUR','LidLL','LidLR','BuccalL','BuccalR','LowerLip','NasalBridge') for a in A])
isleg=np.array([NAMES[a][:2] in('FL','FR','HL','HR') for a in A])
# ---------------- skin
VP=np.array(V[:,:3]);Vj=np.array(V[:,11:15]).astype(int);Vw=np.array(V[:,15:19]);part=np.array(V[:,10]).astype(int)
brush=np.zeros(nv,bool);brush[182858:182858+55*121]=True
brush|=(istail[Vj]*Vw).sum(1)>.6
f=np.array(F);keep=~brush[f].any(1)&(part[f[:,0]]!=9);f=f[keep]
earw=(isear[Vj]*Vw).sum(1);earv=earw>.35
VS=np.where((part==3)[:,None],VP,sculpt(VP,earw));P2=fatten(VS,Vj,Vw);N0=np.array(V[:,3:6])
rgb=np.array(V[:,6:9])/255.;ao=np.array(V[:,9])
m=1-smooth(-.05,.07,marks(VP,earv))
col=np.zeros((nv,3))
lum=rgb.mean(1)
coat=np.isin(part,[0,1]);col[coat]=[.80,.755,.735];col[part==1]=[.34,.25,.24]
inner=(np.arange(nv)>=71544)&(np.arange(nv)<81334)&(N0[:,2]>.12);col[inner]=[.90,.58,.60]
col[coat]=col[coat]*(1-m[coat,None])+np.array([.05,.045,.05])*m[coat,None]
for k,tint in ((2,[.9,.95,1.05]),(4,[.55,.5,.52]),(10,[1.25,1.25,1.35])): col[part==k]=rgb[part==k]**1.6*np.array(tint)
col[part==5]=rgb[part==5]**1.3*1.1;col[part==6]=rgb[part==6]**1.5*np.array([1.1,.95,1.]);col[part==8]=rgb[part==8]**1.8*.7
TARGET={0:30000,1:300,2:7000,3:5000,4:2600,5:3600,6:1500,8:1600,10:1400}
json.dump({k:v for k,v in TARGET.items()},open('target.json','w'))
fp=part[f[:,0]]
order=np.argsort(fp,kind='stable');f=f[order];fp=fp[order]
np.concatenate([P2,N0*1.0,col],1).astype('<f4').tofile('in.v');f.astype('<u4').tofile('in.f');fp.astype('<u4').tofile('in.p')
subprocess.run(['node','simplify.mjs'],check=True)
f=np.fromfile('out.f','<u4').reshape(-1,3)
used,inv=np.unique(f,return_inverse=True);f=inv.reshape(-1,3)
def weights(j,w):
    b=np.floor(w*255+.5).astype(int);b[np.arange(len(b)),w.argmax(1)]+=255-b.sum(1);return j.astype(np.uint8),b.astype(np.uint8)
# joints that only carry the old tail are not needed
LIM=(P2.min(0).min(),P2.max(0).max());Q=32767/70
vj,vb=weights(Vj[used],Vw[used])
rest_eye=np.zeros(len(used),np.uint8)
SKIN_LATER=lambda short:[np.round(P2[used]*Q).astype('<i2'),i8(oct(N0[used])),np.stack([part[used].astype(np.uint8),u8(np.where(part[used]==0,np.maximum(ao[used],.88),ao[used]))],1),u8(np.sqrt(np.clip(col[used],0,1))),vj,vb,u8(short)]
SP=np.array(S[:,:3]);Sj=np.array(S[:,17:21]).astype(int);Sw=np.array(S[:,21:25]);D=np.array(S[:,3:6]);Bd=np.array(S[:,6:9]);Sn=np.array(S[:,9:12])
ts=(istail[Sj]*Sw).sum(1);L=np.linalg.norm(D,axis=1)
ok=(ts<.35)&(L>.02)
head=(ishead[Sj]*Sw).sum(1);ear=(isear[Sj]*Sw).sum(1);leg=(isleg[Sj]*Sw).sum(1)
q=SP.copy();q[:,0]=abs(q[:,0])
gain=(LEN[Sj]*Sw).sum(1)
cheek=np.exp(-((q-[4.3,33.6,33.4])**2/np.array([1.6,2.4,2.4])**2).sum(1))*head
crown=np.exp(-((q-[2.6,39.4,32.])**2/np.array([1.4,1.5,1.8])**2).sum(1))*head
bib=smooth(27.5,22.5,SP[:,1]+.35*(20-SP[:,2]))*smooth(11,17,SP[:,2])*(1-head)*(1-leg)*(SP[:,1]>15)
bib=np.maximum(bib,smooth(.1,-.7,Sn[:,1])*smooth(15,20,SP[:,2])*(1-head)*(1-ear)*(1-leg))
muzzle=smooth(37.4,39.6,SP[:,2])*head
gain=gain*(1+2.0*cheek+.5*crown+.35*bib);gain=gain*(1-muzzle)+1.02*muzzle
gain*=1+.34*(rng.random(nh)-.5)
earin=ear*smooth(.05,.5,Sn[:,2]);gain*=1+1.3*earin*smooth(42.5,39.5,SP[:,1])
L2=L*gain
mane=((np.isin(A,[J['Withers'],J['Throat'],J['Nape']]).astype(float)[Sj])*Sw).sum(1);cap=(3.2+6.6*mane+3.2*bib)*(1-head)*(1-leg)+2.4*leg+(3.0+3.2*cheek)*head*(1-muzzle)+.6*muzzle;cap=np.where(ear>.12,2.0,cap);chin=smooth(.05,-.5,Sn[:,1])*smooth(30.5,34,SP[:,2])*np.clip(head+mane,0,1);cap=np.minimum(cap,cap*(1-chin)+1.9*chin)
eyed=np.linalg.norm(q-np.array([2.89,36.36,36.47]),axis=1);cap=np.where((head>.5)&(eyed<2.6),np.minimum(cap,.16+.62*smooth(1.0,2.6,eyed)),cap)
top=head*smooth(36.5,38.5,SP[:,1])*(1-np.clip(ear*3,0,1))*(1-cheek);cap=cap*(1-top)+np.minimum(cap,1.15)*top
L2=np.minimum(L2,cap*(.82+.3*rng.random(nh)))
gain=L2/np.maximum(L,1e-5)
Dn=D/np.maximum(L,1e-5)[:,None]
under=smooth(.15,-.55,Sn[:,1])*mane;lift=(.26*under+.08*(1-head)*(1-.6*leg)+.12*mane+.05*head+.22*cheek)*(1-muzzle)
Dd=Dn+Sn*lift[:,None];Dd/=np.linalg.norm(Dd,axis=1,keepdims=True)
# the throat and chest flow down and back in long waves
fl=np.clip(mane+.8*bib,0,1)*(1-head);Dd+=np.array([0,-.05,-.30])*fl[:,None];Dd-=Sn*(np.minimum(0,(Dd*Sn).sum(1)-.14))[:,None];Dd/=np.linalg.norm(Dd,axis=1,keepdims=True)
# longer hair hangs a little
D2=Dd*L2[:,None];B2=Bd*gain[:,None]*.9+Sn*(L2*.10*(1-muzzle))[:,None]
SP2=fatten(sculpt(SP,ear),Sj,Sw)
mk=np.where(head>.5,1-smooth(-.06,.05,marks(SP,ear>.35)+.05*(rng.random(nh)-.5)),0.)
sl=np.array(S[:,12:15]).mean(1)/255.
shade=.90+.10*rng.random(nh)-.05*(sl<.25)*(1-head)
shade=np.where(earin>.4,shade*.97,shade)
wgt=np.where(head>.5,1.,np.where(leg>.5,.72,1.05))
# keep more of the eye and lip region
wgt*=np.where(head>.5,.6+1.2*np.exp(-((q-[2.16,35.8,36.2])**2).sum(1)/6)+.5*muzzle,1)
wgt*=np.where(ear>.5,1.7,1)*np.clip(L2/.5,.35,2.2)**.6
wgt*=1-.72*earin*smooth(40.5,42.5,SP[:,1])*smooth(.3,.75,Sn[:,2])
wgt*=1+.9*mane
wgt[~ok]=0
# --- hair where the original has none because the head used to cover it
ff=np.array(F);ff=ff[(part[ff[:,0]]==0)&~brush[ff].any(1)&((ff[:,0]>=189513)|(VP[ff[:,0],2]<35.5))&(earw[ff[:,0]]<.05)]
cen=VP[ff].mean(1);sel=(cen[:,2]>12)&(cen[:,1]>24)&(cen[:,1]<36.5);ff=ff[sel];cen=cen[sel]
ht=cKDTree(SP[ok]);okid=np.flatnonzero(ok);dn,_=ht.query(cen);bare_=dn>.22;ff=ff[bare_]
area=np.linalg.norm(np.cross(VP[ff[:,1]]-VP[ff[:,0]],VP[ff[:,2]]-VP[ff[:,0]]),axis=1)/2
nx=int(area.sum()*190);print('bare area',area.sum().round(1),'cm2, new hairs',nx)
t=rng.choice(len(ff),nx,p=area/area.sum());uv=rng.random((nx,2));fl=uv.sum(1)>1;uv[fl]=1-uv[fl]
bc=np.stack([1-uv.sum(1),uv[:,0],uv[:,1]],1);tri=ff[t]
xp=(VP[tri]*bc[:,:,None]).sum(1);xn=(N0[tri]*bc[:,:,None]).sum(1);xn/=np.linalg.norm(xn,axis=1,keepdims=True)
xk=tri[np.arange(nx),bc.argmax(1)]
dm_=np.tile(np.array([0,-.30,-1.]),(nx,1))+np.array([1.,0,0])*(np.sign(xp[:,:1])*.12);dm_-=xn*((dm_*xn).sum(1,keepdims=True)-.30);dm_/=np.linalg.norm(dm_,axis=1,keepdims=True)
xl=(5.0+3.2*rng.random(nx))*(1-.62*smooth(28.5,33.5,xp[:,2]))
def app(a,b): return np.concatenate([a,b.astype(a.dtype)])
SP2=app(SP2,fatten(xp,Vj[xk],Vw[xk]));Sj=app(Sj,Vj[xk]);Sw=app(Sw,Vw[xk]);D2=app(D2,dm_*xl[:,None]);B2=app(B2,xn*(xl*.1)[:,None]);L2=app(L2,xl)
S16=np.array(S[:,16]);S16=np.maximum(S16,.90*np.clip(head,0,1)*(1-ear));WID=app(np.array(S[:,15]),np.full(nx,.021));AOS=app(S16,np.full(nx,.9));Sn=app(Sn,xn);mk=app(mk,np.zeros(nx));shade=app(shade,.9+.1*rng.random(nx));ok=app(ok,np.ones(nx,bool));wgt=app(wgt,np.full(nx,5.));nh=len(SP2)
tipm=SP2+D2;longh=np.flatnonzero(ok&(L2>1.1));LK=np.zeros(nh)
cw=rng.random(len(longh))<np.clip(.055/np.maximum(L2[longh],1)**1.15,0,.05);cen_=longh[cw];ctree=cKDTree(SP2[cen_]);print('locks',len(cen_))
dd_,ii_=ctree.query(SP2[longh]);cid=cen_[ii_];kk=(.10+.72*smooth(1.6,4.8,L2[longh]))*(1-.0*L2[longh])*np.exp(-(dd_/(.42*L2[longh]+.12))**2)*(.75+.25*rng.random(len(longh)))
goal=SP2[cid]+D2[cid]*np.minimum(1.12,L2[longh]/L2[cid]*1.06)[:,None]
D2[longh]+=(goal-tipm[longh])*kk[:,None];lockv=rng.random(nh)[cid]
shade[longh]=np.clip(shade[longh]*(1+.16*(lockv-.5)*smooth(1.1,2.5,L2[longh])),0,1);L2=np.linalg.norm(D2,axis=1)
def pick(n,w):
    k=-np.log(rng.random(nh)+1e-12)/np.maximum(w,1e-12);k[w<=0]=np.inf;return np.argpartition(k,n)[:n]
NG=int(sys.argv[1]) if len(sys.argv)>1 else 234000
ids=pick(NG,wgt);rng.shuffle(ids)
kt=cKDTree(SP2[ids]);dd,ii=kt.query(P2[used],k=8);ml=np.where(dd<1.2,L2[ids][ii],np.nan);ml=np.nanmean(np.where(np.isfinite(ml),ml,np.nan),1);ml=np.nan_to_num(ml,nan=0.)
short=1-smooth(1.5,3.6,ml);short[part[used]>1]=0;skin=SKIN_LATER(short)
# whiskers as single fibres
wh=[]
for line in open(G+'build/39/model.raw.charts.csv'):
    s,a,b,n=line.strip().split(',')
    if n!='Vibrissae': continue
    s,a,b=int(s),int(a),int(b);r=VP[s:s+(a+1)*(b+1)].reshape(b+1,a+1,3)[:,:a].mean(1);r=r-r[0]+P2[s:s+a].mean(0)
    wh.append((r[0],r[-1]-r[0],r[b//2]*2-r[0]*2-(r[-1]-r[0]),Vj[s],Vw[s]))
chunks=[];first=52000
def record(i):
    j,w=weights(Sj[i],Sw[i]);l=np.linalg.norm(D2[i],axis=1)
    bl=B2[i]/np.maximum(l,1e-4)[:,None]
    return [np.round(SP2[i]*Q).astype('<i2'),i8(D2[i]/l[:,None]),u8(np.sqrt(l/12)),i8(np.clip(bl,-1,1)),u8(np.clip(WID[i]/.06,0,1)),i8(oct(Sn[i])),u8(AOS[i]),u8(mk[i]),u8(shade[i]),j,w]
def morton(i):
    g=((SP2[i]-SP2[i].min(0))/120*1023).astype(np.int64);o=np.zeros(len(i),np.int64)
    for b in range(10):
        for c in range(3): o|=((g[:,c]>>b)&1)<<(3*b+c)
    return i[np.argsort(o,kind='stable')]
def planes(cols,delta):
    out=[]
    for n,c in enumerate(cols):
        c=c.reshape(len(c),-1)
        for k in range(c.shape[1]):
            v=c[:,k]
            if n==0:
                d=np.diff(v.astype(np.int32),prepend=0).astype('<i2');z=((d.astype(np.int32)<<1)^(d.astype(np.int32)>>15)).astype('<u2');b=z.view(np.uint8).reshape(-1,2);out+=[b[:,0].tobytes(),b[:,1].tobytes()]
            elif n in delta: out.append(np.diff(v.view(np.uint8),prepend=np.uint8(0)).astype(np.uint8).tobytes())
            else: out.append(v.view(np.uint8).tobytes())
    return b''.join(out)
W=np.array([x[3] for x in wh]);WW=np.array([x[4] for x in wh]);r=np.array([x[0] for x in wh]);d=np.array([x[1] for x in wh]);b=np.array([x[2] for x in wh])
d*=1.12;l=np.linalg.norm(d,axis=1);j,w=weights(W.astype(int),WW);nw=len(wh)
whisk=[np.round(r*Q).astype('<i2'),i8(d/l[:,None]),u8(np.sqrt(l/12)),i8(np.clip(b*1.12/l[:,None],-1,1)),u8(np.full(nw,.9)),i8(oct(d/l[:,None])),u8(np.ones(nw)),u8(np.zeros(nw)),np.zeros(nw,np.uint8),j,w]
parts=[];counts=[]
bounds=[0,26000,first]
while bounds[-1]<len(ids): bounds.append(min(len(ids),bounds[-1]+52000))
blocks=[planes(whisk,())]+[planes(record(morton(ids[a:b])),{2,}) for a,b in zip(bounds,bounds[1:])]
sizes=[nw]+[b-a for a,b in zip(bounds,bounds[1:])]
# skin is ordered by part, indices as varints of deltas
def varint(ix):
    o=bytearray();p=0
    for v in ix.reshape(-1).tolist():
        d=v-p;p=v;z=(d<<1)^(d>>63)
        while z>127: o.append(z&127|128);z>>=7
        o.append(z)
    return bytes(o)
idx=varint(f)
# poses
def local(k,sym=False): return np.concatenate([k[:,:3],k[:,3:]],1).astype('<f4')
sit=local(K[0]);stand=local(K[1000])
head_={'joints':nj,'names':NAMES,'vertices':len(used),'triangles':len(f),'index':len(idx),'whiskers':nw,'coat':sizes[1:],'scale':1/Q,'credit':'Fox body after London Fox by Peter Gostev, MIT License'}
# eyes: centre, axis, radius
ce=[]
for s,g in ((25110,'GlobeL'),(39885,'GlobeR')):
    c=REST[J[g]];pole=P2[s:s+145];ring=P2[s:s+7975];
    gl=int(Vj[s,0]);ce.append((gl,c.tolist()))
    dd=ring-c;print('eye',g,c,'joint',gl,'r',np.linalg.norm(dd,axis=1).min(),np.linalg.norm(dd,axis=1).max(),'first row dir',(pole.mean(0)-c)/np.linalg.norm(pole.mean(0)-c),'spread',np.ptp(pole,axis=0),'last',(P2[s+7975-145:s+7975].mean(0)-c))
base=json.dumps(head_).encode();base=base+b' '*(-len(base)%4)
body=b''.join([np.array([len(base)],'<u4').tobytes(),base,np.concatenate([REST,PAR[:,None]],1).astype('<f4').tobytes(),sit.tobytes(),stand.tobytes(),planes(skin,()),idx])
import os
os.makedirs('out',exist_ok=True)
g=lambda b:gzip.compress(b,9,mtime=0)
a=g(body+blocks[0]+blocks[1]+blocks[2]);open('out/fox.bin','wb').write(a)
c=g(b''.join(blocks[3:]));open('out/fox-coat.bin','wb').write(c)
print('skin',len(used),len(f),'guides',sizes,'files',len(a),len(c))
