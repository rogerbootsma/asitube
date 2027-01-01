import numpy as np
G='/home/claude/work/gen/'
p=G+'build/39/model.raw'
h=np.fromfile(p,'<u4',8);_,_,nv,nt,nh,nj,vs,hs=map(int,h)
V=np.memmap(p,'<f4','r',offset=32,shape=(nv,vs));_ts=32+nv*vs*4
F=np.memmap(p,'<u4','r',offset=_ts,shape=(nt,3));S=np.memmap(p,'<f4','r',offset=_ts+nt*12,shape=(nh,hs))
_d=open(G+'motion.bin','rb').read()
B=np.frombuffer(_d,'<f4',count=nj*4).reshape(nj,4);PAR=B[:,3].astype(int);REST=B[:,:3]
K=np.frombuffer(_d,'<f4',count=1240*nj*7,offset=nj*16).reshape(1240,nj,7)
NAMES='Root Hips Loin Rib Chest Withers Throat Nape Skull Jaw TongueBase TongueMid TongueTip LipL LipR LidUL LidUR LidLL LidLR GlobeL GlobeR EarL EarR EarTipL EarTipR FLBlade FLArm FLElbow FLWrist FLFoot FLToe FRBlade FRArm FRElbow FRWrist FRFoot FRToe HLThigh HLKnee HLHock HLFoot HLToe HRThigh HRKnee HRHock HRFoot HRToe Brush0 Brush1 Brush2 Brush3 Brush4 Brush5 Brush6 Brush7 Brush8 Brush9 Brush10 Brush11 UpperArcade LowerArcade NasalBridge TongueBaseL TongueBaseR TongueMidL TongueMidR TongueTipL TongueTipR BuccalL BuccalR LowerLip'.split()
J={n:i for i,n in enumerate(NAMES)}
def qm(q):
    x,y,z,w=np.moveaxis(q,-1,0)
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def world(k):
    R=qm(k[:,3:]);W=np.zeros((nj,3,3));P=np.zeros((nj,3))
    for i in range(nj):
        a=PAR[i]
        if a<0: W[i]=R[i];P[i]=k[i,:3]
        else: W[i]=W[a]@R[i];P[i]=P[a]+W[a]@k[i,:3]
    return W,P
def skin(W,P,x,j,w):
    o=np.zeros_like(x)
    for c in range(4):
        jj=j[:,c].astype(int);o+=w[:,c:c+1]*(np.einsum('nij,nj->ni',W[jj],x-REST[jj])+P[jj])
    return o
