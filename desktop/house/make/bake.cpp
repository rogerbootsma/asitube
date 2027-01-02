// The soft light of the flying house: how much of the sky above, of the horizon and of the clouds below reaches every
// patch, straight or by way of other things, and how much lamplight. g++ -O3 -march=native -pthread bake.cpp -o bake
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
struct V{float x,y,z;};
static inline V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,float k){return {a.x*k,a.y*k,a.z*k};}
static inline V operator*(V a,V b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline V norm(V a){return a*(1/std::sqrt(dot(a,a)+1e-20f));}
struct Tri{V a,e,f,n;int m;};struct Mat{V c,g;};
struct Node{V lo,hi;int at,n;};
std::vector<Tri> tris;std::vector<Mat> mats;std::vector<Node> nodes;std::vector<int> ord;
static inline float ax(const V&v,int k){return k==0?v.x:k==1?v.y:v.z;}
static V vmin(V a,V b){return {std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};}
static V vmax(V a,V b){return {std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};}
static float area(V lo,V hi){V d=hi-lo;return d.x*d.y+d.y*d.z+d.z*d.x;}
std::vector<V> lo_,hi_,mid_;
void split(int id,int from,int to){
  V lo={1e9,1e9,1e9},hi={-1e9,-1e9,-1e9},cl=lo,ch=hi;for(int i=from;i<to;i++){int t=ord[i];lo=vmin(lo,lo_[t]);hi=vmax(hi,hi_[t]);cl=vmin(cl,mid_[t]);ch=vmax(ch,mid_[t]);}
  nodes[id].lo=lo;nodes[id].hi=hi;nodes[id].at=from;nodes[id].n=to-from;if(to-from<=4)return;
  float best=1e30f;int bk=-1,bs=0;const int B=16;
  for(int k=0;k<3;k++){float w=ax(ch,k)-ax(cl,k);if(w<1e-6f)continue;int c[B]={0};V l[B],h[B];for(int b=0;b<B;b++){l[b]={1e9,1e9,1e9};h[b]={-1e9,-1e9,-1e9};}
    for(int i=from;i<to;i++){int t=ord[i],b=std::min(B-1,(int)((ax(mid_[t],k)-ax(cl,k))/w*B));c[b]++;l[b]=vmin(l[b],lo_[t]);h[b]=vmax(h[b],hi_[t]);}
    float R[B];V rl={1e9,1e9,1e9},rh={-1e9,-1e9,-1e9};int n=0;for(int b=B-1;b>0;b--){rl=vmin(rl,l[b]);rh=vmax(rh,h[b]);n+=c[b];R[b]=n?area(rl,rh)*n:0;}
    rl={1e9,1e9,1e9};rh={-1e9,-1e9,-1e9};n=0;for(int b=0;b<B-1;b++){rl=vmin(rl,l[b]);rh=vmax(rh,h[b]);n+=c[b];if(!n||n==to-from)continue;float s=area(rl,rh)*n+R[b+1];if(s<best){best=s;bk=k;bs=b;}}}
  if(bk<0)return;float w=ax(ch,bk)-ax(cl,bk);auto it=std::partition(ord.begin()+from,ord.begin()+to,[&](int t){return std::min(B-1,(int)((ax(mid_[t],bk)-ax(cl,bk))/w*B))<=bs;});int m=it-ord.begin();if(m==from||m==to)return;
  int l=nodes.size();nodes.push_back({});nodes.push_back({});nodes[id].at=l;nodes[id].n=0;split(l,from,m);split(l+1,m,to);
}
std::vector<Tri> T_;
static bool hit(V o,V d,float far,int&who,float&t,bool any){
  V q={1/d.x,1/d.y,1/d.z};int st[64],n=0;st[n++]=0;t=far;who=-1;
  while(n){const Node&b=nodes[st[--n]];float x0=(b.lo.x-o.x)*q.x,x1=(b.hi.x-o.x)*q.x,y0=(b.lo.y-o.y)*q.y,y1=(b.hi.y-o.y)*q.y,z0=(b.lo.z-o.z)*q.z,z1=(b.hi.z-o.z)*q.z;
    float a=std::max(std::max(std::min(x0,x1),std::min(y0,y1)),std::max(std::min(z0,z1),0.f)),c=std::min(std::min(std::max(x0,x1),std::max(y0,y1)),std::min(std::max(z0,z1),t));if(!(a<=c))continue;
    if(b.n){for(int i=b.at;i<b.at+b.n;i++){const Tri&r=T_[i];V p=cross(d,r.f);float det=dot(r.e,p);if(std::fabs(det)<1e-12f)continue;float k=1/det;V s=o-r.a;float u=dot(s,p)*k;if(u<0||u>1)continue;V z=cross(s,r.e);float v=dot(d,z)*k;if(v<0||u+v>1)continue;float h=dot(r.f,z)*k;if(h>1e-4f&&h<t){t=h;who=i;if(any)return true;}}}
    else{int near=b.at,far_=b.at+1;const Node&l=nodes[near],&r=nodes[far_];V cl=l.lo+l.hi,cr=r.lo+r.hi;if(dot(cl-cr,d)>0)std::swap(near,far_);st[n++]=far_;st[n++]=near;}}
  return who>=0;
}
struct Rng{unsigned long long s;float operator()(){s=s*6364136223846793005ULL+1442695040888963407ULL;unsigned x=(unsigned)((s>>22^s)>>(22+(s>>61)));return (x>>8)*(1/16777216.f);}};
static V cosine(V n,float a,float b){float r=std::sqrt(a),p=6.2831853f*b;V t=norm(std::fabs(n.x)>.7f?cross(n,{0,1,0}):cross(n,{1,0,0})),u=cross(n,t);return norm(t*(r*std::cos(p))+u*(r*std::sin(p))+n*std::sqrt(std::max(0.f,1-a)));}
static float ss(float a,float b,float x){float t=std::min(1.f,std::max(0.f,(x-a)/(b-a)));return t*t*(3-2*t);}
std::vector<int> lights;std::vector<float> cum;float all=0;
static V lamp(V p,V n,Rng&r){ // light of one spot on one lamp, over pi
  if(all<=0)return {0,0,0};float x=r()*all;int i=std::lower_bound(cum.begin(),cum.end(),x)-cum.begin();i=std::min(i,(int)lights.size()-1);const Tri&t=T_[lights[i]];float a=std::sqrt(r()),b=r();V q=t.a+t.e*(1-a)+t.f*(a*b),d=q-p;float l2=dot(d,d),l=std::sqrt(l2);d=d*(1/l);float c=dot(n,d);if(c<=0)return {0,0,0};
  float e=std::fabs(dot(t.n,d)),pw=(mats[t.m].g.x+mats[t.m].g.y+mats[t.m].g.z);int w;float h;if(hit(p,d,l-.012f,w,h,true)&&w!=lights[i]&&T_[w].m!=t.m)return {0,0,0};
  float k=c*e/std::max(l2,.0036f)/3.14159f*all/pw;return mats[t.m].g*std::min(k,60.f);
}
int main(int c,char**v){
  FILE*f=fopen(v[1],"rb");int h[3];if(fread(h,4,3,f)!=3)return 1;int nt=h[0],nm=h[1],np=h[2];int paths=c>3?atoi(v[3]):128;
  tris.resize(nt);mats.resize(nm);for(auto&m:mats)if(fread(&m,4,6,f)!=6)return 1;
  {std::vector<float> b(nt*10);if(fread(b.data(),4,b.size(),f)!=b.size())return 1;for(int i=0;i<nt;i++){float*q=&b[i*10];V a={q[0],q[1],q[2]},e={q[3],q[4],q[5]},g={q[6],q[7],q[8]};tris[i]={a,e-a,g-a,{0,0,0},(int)q[9]};tris[i].n=norm(cross(tris[i].e,tris[i].f));lo_.push_back(vmin(a,vmin(e,g)));hi_.push_back(vmax(a,vmax(e,g)));mid_.push_back((lo_[i]+hi_[i])*.5f);ord.push_back(i);}}
  std::vector<float> P(np*6);if(fread(P.data(),4,P.size(),f)!=P.size())return 1;fclose(f);
  nodes.reserve(nt*2+10);nodes.push_back({});split(0,0,nt);T_.resize(nt);for(int i=0;i<nt;i++)T_[i]=tris[ord[i]];
  for(int i=0;i<nt;i++){V g=mats[T_[i].m].g;float s=g.x+g.y+g.z;if(s>0){V x=cross(T_[i].e,T_[i].f);float a=.5f*std::sqrt(dot(x,x));all+=a*s;lights.push_back(i);cum.push_back(all);}}
  fprintf(stderr,"%d triangles, %d nodes, %d patches, %zu lamps\n",nt,(int)nodes.size(),np,lights.size());
  std::vector<float> out(np*8);std::atomic<int> next{0};
  auto work=[&]{for(;;){int s=next.fetch_add(256);if(s>=np)return;if(s%51200==0)fprintf(stderr,"%d%% ",(int)(100.*s/np));for(int i=s;i<std::min(np,s+256);i++){
    Rng r{(unsigned long long)i*9781+77};for(int k=0;k<4;k++)r();V n=norm({P[i*6+3],P[i*6+4],P[i*6+5]}),o=V{P[i*6],P[i*6+1],P[i*6+2]}+n*.006f;float up=0,mid=0,low=0,bad=0;V L={0,0,0};int side=std::max(1,(int)std::sqrt((float)paths)),N=side*side;
    for(int k=0;k<N;k++){V p=o,w={1,1,1},d=cosine(n,(k%side+r())/side,(k/side+r())/side);
      for(int b=0;b<5;b++){int who;float t;if(!hit(p,d,200,who,t,false)){float l=(w.x+w.y+w.z)/3,u=ss(0,.55f,d.y),q=ss(0,.35f,-d.y);up+=l*u;low+=l*q;mid+=l*(1-u-q);break;}
        const Tri&T=T_[who];V g=T.n;if(dot(g,d)>0){g=g*-1;if(!b&&t<.5f)bad+=1;}p=p+d*t+g*.0015f;w=w*mats[T.m].c;float m=std::max(w.x,std::max(w.y,w.z));if(b>1){if(r()>m)break;w=w*(1/m);}L=L+w*lamp(p,g,r);d=cosine(g,r(),r());}}
    V D={0,0,0};int M=N/2;for(int k=0;k<M;k++)D=D+lamp(o,n,r);L=L*(1.f/N)+D*(1.f/M);float*q=&out[i*8];q[0]=up/N;q[1]=mid/N;q[2]=low/N;q[3]=L.x;q[4]=L.y;q[5]=L.z;q[6]=bad/N;q[7]=0;}}};
  std::vector<std::thread> t;for(unsigned i=0;i<std::max(1u,std::thread::hardware_concurrency());i++)t.emplace_back(work);for(auto&x:t)x.join();
  f=fopen(v[2],"wb");fwrite(out.data(),4,out.size(),f);fclose(f);fprintf(stderr,"done\n");
}
