"""New eyes for the white fox: almond openings, smooth lids, a painted line and the fur around them.
Everything is built for her left eye in the resting head and mirrored."""
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def un(v): return v/np.linalg.norm(v,axis=-1,keepdims=True)
def aim(yaw,pitch): y,p=np.radians([yaw,pitch]);return np.array([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)])
R0=1.379                       # eyeball of the original
R=1.66                         # hers
GAZE=aim(29,11)                # where a resting eye looks
LOOK=aim(36,13)                # where the opening faces
H=un(np.cross([0,1.,0],LOOK));U=np.cross(LOOK,H)
HALF=1.40;SLANT=np.radians(19);OFF=np.array([.02,.03])
RING=128;ROWS=30;FAN=12
def edges(x):
    """Upper and lower lid over the width, x from -1 (nose) to 1 (temple)."""
    e=np.clip(1-x*x,0,1)
    return .63*e**.84*(1-.18*x),-.59*e**.95*(1+.30*x)
def rim(n=RING):
    # evenly spaced along the line, corners included
    x=np.cos(np.linspace(0,np.pi,2001));up=np.stack([x,edges(x)[0]/HALF],1);lo=np.stack([x[::-1],edges(x[::-1])[1]/HALF],1)
    p=np.concatenate([up,lo[1:]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
    half=s[2000];a=np.linspace(0,half,n//2+1)[:-1];b=half+np.linspace(0,s[-1]-half,n//2+1)[:-1]
    # closer together at the corners, where the line bends
    w=lambda a:a[0]+(a-a[0])*1.0
    q=np.r_[a,b];return np.stack([np.interp(q,s,p[:,0]),np.interp(q,s,p[:,1])],1)*HALF
def spin(p,a): c,s=np.cos(a),np.sin(a);return np.stack([p[...,0]*c-p[...,1]*s,p[...,0]*s+p[...,1]*c],-1)
def sphere(r2,rad):
    # past its steep side the ball falls away for good
    r=np.sqrt(r2);a=.93*rad;h=np.sqrt(rad*rad-a*a);return np.where(r<a,np.sqrt(np.maximum(rad*rad-r2,1e-9)),h-a/h*(r-a))
def smax(a,b,k): h=np.clip(.5+.5*(a-b)/k,0,1);return b*(1-h)+a*h+k*h*(1-h)
class Eye: pass
def build(P,N,part,skullish,center0,lid=None):
    """P,N: skin of the head in rest. Returns the patch and where old skin has to go."""
    e=Eye();c=center0.copy()
    loc=lambda p,c:np.stack([(p-c)@H,(p-c)@U,(p-c)@LOOK],-1)
    base=skullish&(part==0)&(P[:,0]>-.3)&(lid<.25)&((N@LOOK)>.15)
    def fit(c):
        q=loc(P[base],c);r=np.hypot(q[:,0]/1.12,q[:,1]);s=(r>2.45)&(r<3.8)&(q[:,2]>-1.9);q=q[s]
        # only the outermost layer of skin counts
        g=np.round(q[:,:2]/.16).astype(int);k=g[:,0]*1000+g[:,1];o=np.lexsort((-q[:,2],k));first=np.r_[True,np.diff(k[o])>0];q=q[o[first]]
        q=q[np.hypot(q[:,0]-OFF[0],q[:,1]-OFF[1])>2.2];
        # inner layers that show through a gap would dent the face
        for _ in range(4):
            x,y=q[:,0]/3,q[:,1]/3;A_=np.stack([x**i*y**j for i in range(5) for j in range(5-i)],1);r_=q[:,2]-A_@np.linalg.lstsq(A_,q[:,2],rcond=None)[0];q=q[r_>-max(.30,2.2*r_.std())]
        e.fit=q;return RBFInterpolator(q[:,:2],q[:,2],kernel='thin_plate_spline',smoothing=.25)
    # both corners are repeated, so that the rows fan out around them without a gap
    r_=rim(RING-2*FAN);h_=len(r_)//2;r_=np.concatenate([np.repeat(r_[:1],FAN,0),r_[:h_],np.repeat(r_[h_:h_+1],FAN,0),r_[h_:]])
    edge=spin(r_,SLANT)+OFF
    F0=fit(center0);face=lambda c:(lambda p:F0(p)-(c-center0)@LOOK)
    # move the ball along its view until the lids lie just over the face
    for _ in range(3):
        F=face(c);gap=(F(edge)-sphere((edge**2).sum(1),R+.05));c=c+LOOK*np.median(gap+.10)
    e.c=c;F=face(c);e.face=F;print('eyeball',center0,'->',c.round(3),'gap',gap.min().round(2),np.median(gap).round(2),gap.max().round(2))
    # rings from the edge outwards, in the plane
    ang=np.unwrap(np.arctan2(edge[:,1]-OFF[1],edge[:,0]-OFF[0]));_i=np.arange(RING)
    _a=np.interp(np.arange(RING+1),np.r_[0,RING],[ang[0],ang[0]+np.sign(ang[RING//2]-ang[0])*2*np.pi])[:RING];ang=ang*.35+_a*.65
    out=np.stack([np.cos(ang)*2.95,np.sin(ang)*2.55],1)+OFF
    t=np.linspace(0,1,ROWS)**1.7
    uv=edge[None]*(1-t[:,None,None])+out[None]*t[:,None,None]
    # leave the line at right angles first
    nrm=np.roll(edge,-1,0)-np.roll(edge,1,0);nrm=np.stack([nrm[:,1],-nrm[:,0]],1);ln_=np.linalg.norm(nrm,axis=1);nrm/=np.maximum(ln_,1e-9)[:,None];nrm*=np.sign((nrm*(edge-OFF)).sum(1)+1e-12)[:,None]
    g_=np.arctan2(nrm[:,1],nrm[:,0]);N_=RING
    for a0 in (0,N_//2):
        i0=(a0-2)%N_;i1=(a0+FAN+2)%N_;x0=g_[i0];dx=(g_[i1]-x0+np.pi)%(2*np.pi)-np.pi
        # the fan opens to the outside of the corner
        mid=x0+dx/2;c_=edge[a0]-OFF
        if np.cos(mid)*c_[0]+np.sin(mid)*c_[1]<0: dx=dx-np.sign(dx)*2*np.pi
        for k_ in range(1,FAN+4): g_[(i0+k_)%N_]=x0+dx*k_/(FAN+4)
    nrm=np.stack([np.cos(g_),np.sin(g_)],1)
    d=t*2.0;b=np.clip(1-d/.9,0,1)**2
    uv=uv*(1-b[:,None,None])+(edge[None]+nrm[None]*d[:,None,None])*b[:,None,None]
    tree=cKDTree(spin(rim(1024),SLANT)+OFF)
    u=uv.reshape(-1,2);dist=tree.query(u)[0]
    e.tree=tree
    r2=(u**2).sum(1);S=sphere(r2,R+.045);f=F(u)
    # a soft brow over the upper lid, highest towards the nose
    s=spin(u-OFF,-SLANT);e.s=s;x=s[:,0]/HALF;up=edges(np.clip(x,-1,1))[0]
    brow=np.exp(-((s[:,1]-up-.62-.10*x)/.40)**2)*np.exp(-((x+.15)/1.15)**4)
    w=smax(S,f+.17*brow,.16);k=sm(0,.42,dist);w=S*(1-k)+w*k
    pos=c+u[:,:1]*H+u[:,1:]*U+w[:,None]*LOOK
    e.uv=u;e.dist=dist;e.pos=pos;e.brow=brow
    idx=np.arange(ROWS*RING).reshape(ROWS,RING);a=idx[:-1];nxt=np.roll(idx,-1,1)
    tri=np.concatenate([np.stack([a,nxt[:-1],idx[1:]],-1).reshape(-1,3),np.stack([nxt[:-1],nxt[1:],idx[1:]],-1).reshape(-1,3)])
    nn=np.cross(pos[tri[:,1]]-pos[tri[:,0]],pos[tri[:,2]]-pos[tri[:,0]])
    if (nn@LOOK).mean()<0: tri=tri[:,[0,2,1]];nn=-nn
    vn=np.zeros_like(pos);[np.add.at(vn,tri[:,k],nn) for k in range(3)];vn=un(vn)
    # a dark wet edge that folds in to the ball
    q=edge*1.0;ins=[]
    for shrink,rad in ((.045,R+.012),(.13,R-.06)):
        z=q-nrm*shrink;ins.append(c+z[:,:1]*H+z[:,1:]*U+sphere((z**2).sum(1),rad)[:,None]*LOOK)
    ip=np.concatenate([pos[:RING]]+ins);ii=np.arange(3*RING).reshape(3,RING);b0=np.roll(ii,-1,1)
    it=np.concatenate([np.stack([ii[:-1],ii[1:],b0[:-1]],-1).reshape(-1,3),np.stack([b0[:-1],ii[1:],b0[1:]],-1).reshape(-1,3)])
    e.tri=tri;e.nrm=vn;e.ipos=ip;e.itri=it;e.inrm=un(np.tile(vn[:RING],(3,1))*.5+np.repeat([[0],[0],[0]],RING,0)+LOOK*.3)
    return e
def lids(s,dist):
    """How much each point follows the upper and the lower lid."""
    x=np.clip(s[:,0]/HALF,-1,1);hi,lo=edges(x);mid=(hi+lo)*.5;tall=(hi-lo)/1.40
    near=(1-sm(.10,1.15,dist))*np.where(abs(s[:,0])<HALF,1,np.exp(-((abs(s[:,0])-HALF)/.25)**2))
    up=sm(-.02,.02,s[:,1]-mid);return near*up*tall,near*(1-up)*tall
def line(s,dist):
    """The dark line, in centimetres outside its edge: fine below, full above, drawn out at both corners."""
    x=s[:,0]/HALF;hi,lo=edges(np.clip(x,-1,1));up=sm(-.05,.05,s[:,1]-(hi+lo)*.5);k=np.clip((x+1)/2,0,1)
    w=up*(.12+.17*k**1.3)+(1-up)*(.05+.075*k**2)
    d=dist-w
    def stroke(a,b,ra,rb,bend=0):
        a=np.array(a);b=np.array(b);v=b-a;t=np.clip(((s-a)@v)/(v@v),0,1);p=a+t[:,None]*v;p[:,1]+=bend*np.sin(t*np.pi)
        return np.linalg.norm(s-p,axis=1)-(ra+(rb-ra)*t)
    d=np.minimum(d,stroke([HALF-.18,.07],[HALF+.92,.40],.20,.010,-.05))      # wing
    d=np.minimum(d,stroke([-HALF+.22,-.01],[-HALF-.60,-.40],.17,.010,.02))    # tear line to the nose
    return d
def grow(e,rng,n):
    """Short fur on the lids and around them. It runs back from the nose and parts around the eye."""
    a=np.linalg.norm(np.cross(e.pos[e.tri[:,1]]-e.pos[e.tri[:,0]],e.pos[e.tri[:,2]]-e.pos[e.tri[:,0]]),axis=1)
    t=rng.choice(len(a),n,p=a/a.sum());b=rng.random((n,2));f=b.sum(1)>1;b[f]=1-b[f];b=np.stack([1-b.sum(1),b[:,0],b[:,1]],1)
    tr=e.tri[t];at=lambda v:(v[tr]*(b if v.ndim==1 else b[:,:,None])).sum(1)
    p=at(e.pos);m=un(at(e.nrm));d=at(e.dist);s=at(e.s);uv=at(e.uv);ln=line(s,d)
    q,i=e.tree.query(uv);away=uv-e.tree.data[i];away=un(away+1e-9);away3=un(away[:,:1]*H+away[:,1:]*U)
    flow=un(p-np.array([0,33.2,44.0]));flow+=np.array([0,.10,0])
    tang=lambda v:v-m*(v*m).sum(1,keepdims=True)
    flow=un(tang(flow));away3=un(tang(away3))
    k=(1-sm(.5,1.9,d))[:,None];into=np.minimum(0,(flow*away3).sum(1,keepdims=True))
    f=flow-away3*into*k*1.15+away3*.42*k;f=un(f+rng.normal(0,.05,(n,3)))
    # no hair crosses the line: near it, all of them run along it or away from it
    o=.02;ln_=lambda w:line(spin(w-OFF,-SLANT),e.tree.query(w)[0]);g=un(np.stack([ln_(uv+[o,0])-ln_(uv-[o,0]),ln_(uv+[0,o])-ln_(uv-[0,o])],1)+1e-9);g3=un(tang(g[:,:1]*H+g[:,1:]*U))
    f=un(f+g3*(np.maximum(0,.16-(f*g3).sum(1))*(1-sm(.30,.75,ln)))[:,None])
    L=(.09+.26*sm(.0,.5,ln)+.42*sm(.35,1.7,d))*(.8+.4*rng.random(n))
    dr=un(tang(f)+m*((.13+.05*rng.random(n))*(.25+.75*sm(.05,.55,ln)))[:,None])
    return dict(p=p,n=m,D=dr*L[:,None],B=m*(L*.10)[:,None],L=L,line=ln,dist=d,s=s,keep=ln>.045,tri=tr,b=b)

def ball(rows=34,ring=72,reach=1.28):
    """The visible cap of an eyeball with a radius of one."""
    a=np.linspace(0,reach,rows+1)[1:];t=np.arange(ring)/ring*2*np.pi
    p=[LOOK[None]]+[np.cos(x)*LOOK+np.sin(x)*(np.cos(t)[:,None]*H+np.sin(t)[:,None]*U) for x in a];p=np.concatenate(p)
    i=1+np.arange(rows*ring).reshape(rows,ring);n=np.roll(i,-1,1)
    tri=np.concatenate([np.stack([np.zeros(ring,int),i[0],n[0]],1),np.stack([i[:-1],i[1:],n[:-1]],-1).reshape(-1,3),np.stack([n[:-1],i[1:],n[1:]],-1).reshape(-1,3)])
    return p,p,tri
