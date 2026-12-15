// Small CPU renderer for the same indexed meshes used by Three.js.
// Browser/Wasm ABI: RGBA8 textures, integer indices, column-major transforms.
typedef unsigned U;
typedef unsigned char Byte;
typedef struct {float x,y,z,u,v,r,g,b,nx,ny,nz;} In;
typedef struct {float x,y,z,u,v,r,g,b;} V;
#define MAXP 1300000
#define MAXV 520000
#define S 640
#define NEAR .079f
static float depths[MAXP], sunZ[S*S];
static U pixels[MAXP];
static Byte road[MAXP];
static V tmp[MAXV];
static int W,H,mood,shadow;
static float matrix[64],screenToSun[16];
static float *depth;
static float fogR,fogG,fogB,density;
static U *tex,*env;
static int ew,eh;
void sky(U *map,int w,int h){env=map;ew=w;eh=h;}
static int tw,th,flags;
static float alpha,cut;
static inline float min(float a,float b){return a<b?a:b;}
static inline float max(float a,float b){return a>b?a:b;}
static inline float clamp(float a){return min(255,max(0,a));}
static inline U rgb(float r,float g,float b){return 0xff000000u|((U)clamp(b)<<16)|((U)clamp(g)<<8)|(U)clamp(r);}
static inline float root(float v){return __builtin_sqrtf(v);}
static inline float fract(float v){return v-__builtin_floorf(v);}
static inline float mix(float a,float b,float t){return a+(b-a)*t;}
void *memset(void *s,int b,unsigned long n){Byte *p=s;while(n--)*p++=b;return s;}
void *memcpy(void *s,const void *q,unsigned long n){Byte *p=s;const Byte *a=q;while(n--)*p++=*a++;return s;}
float *uniforms(void){return matrix;}
float *shadowM(void){return screenToSun;}
U *begin(int w,int h,int weather,int sh){
 shadow=sh;W=sh?S:w;H=sh?S:h;mood=weather;
 if(W*H>MAXP||W<=0||H<=0)return 0;
 fogR=weather==1?243:weather?156:192;fogG=weather==1?190:weather?170:213;fogB=weather==1?142:weather?185:228;
 density=weather==1?.000021f:weather?.000042f:.000018f;
 if(mood==3){fogR=64;fogG=84;fogB=111;density=.000035f;}
 depth=sh?sunZ:depths;
 for(int k=0;k<W*H;k++)depth[k]=0;
 if(!sh)for(int k=0;k<W*H;k++){pixels[k]=0;road[k]=0;}
 return pixels;
}
static inline V lerp(V a,V b,float t){
 return (V){mix(a.x,b.x,t),mix(a.y,b.y,t),NEAR,mix(a.u,b.u,t),mix(a.v,b.v,t),
            mix(a.r,b.r,t),mix(a.g,b.g,t),mix(a.b,b.b,t)};
}
static inline V projected(V a){
 float iz=1/a.z;
 // Orthographic pass uses z = 2 - clip.z and unscaled xy.
 a.x=(a.x*(shadow?1:iz)+1)*(.5f*W);a.y=(1-a.y*(shadow?1:iz))*(.5f*H);
 a.z=shadow?a.z:iz;a.u*=a.z;a.v*=a.z;a.r*=a.z;a.g*=a.z;a.b*=a.z;
 return a;
}
static inline float filter(U a,U b,U c,U d,float x,float y,int k){
 return mix(mix((a>>k)&255,(b>>k)&255,x),mix((c>>k)&255,(d>>k)&255,x),y);
}
static inline void raster(V a,V b,V c){
 if(a.y>b.y){V t=a;a=b;b=t;}if(b.y>c.y){V t=b;b=c;c=t;}if(a.y>b.y){V t=a;a=b;b=t;}
 int y0=(int)max(0,__builtin_ceilf(a.y-.5f)), y1=(int)min(H,__builtin_ceilf(c.y-.5f));
 if(y1<=y0)return;
 float dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,area=dx*ey-ex*dy;
 if(__builtin_fabsf(area)<.12f)return;
 float s1=ex/ey,s2=dy>0?dx/dy:0,s3=c.y>b.y?(c.x-b.x)/(c.y-b.y):0;
 float iv=1/area, bx=ey*iv,by=-ex*iv,cx=-dy*iv,cy=dx*iv;
 float dz=bx*(b.z-a.z)+cx*(c.z-a.z);
 for(int y=y0;y<y1;y++){
  float py=(y+.5f)-a.y;
  float l=a.x+py*s1, r=py<dy?a.x+py*s2:b.x+(py-dy)*s3;
  int start=(int)max(0,__builtin_ceilf(min(l,r)-.5f)),end=(int)min(W,__builtin_ceilf(max(l,r)-.5f));
  if(start>=end)continue;
  float px=start+.5f-a.x,j=px*bx+py*by,k=px*cx+py*cy;
  float z=a.z+j*(b.z-a.z)+k*(c.z-a.z);
  for(int x=start,p=y*W+start;x<end;x++,p++,j+=bx,k+=cx,z+=dz){
   if(z<=depth[p])continue;
   if(shadow&&!cut){depth[p]=z;continue;}
   float iw=1/z, i=1-j-k;
   U col=0xffffffff;
   if(tw){
    float u=fract((a.u*i+b.u*j+c.u*k)*iw),v=fract((a.v*i+b.v*j+c.v*k)*iw);
    int sx=min(tw-1,(int)(u*tw)),sy=th-1-(int)min(th-1,(int)(v*th));
    col=tex[sx+sy*tw];
    if((col>>24)<cut)continue;
    if(!shadow&&sx<tw-1&&sy<th-1&&(!(flags&2)||(col>>24)>240)){
     int l=sx+sy*tw;
     U a1=tex[l+1],a2=tex[l+tw],a3=tex[l+tw+1];
     float du=fract(u*tw),dv=1-fract(v*th);
     U noise=(U)(u*74000)+(U)(v*87000)*869981;
     noise^=noise>>11;noise*=3194887;
     float f=(flags&32)?1+(((noise>>20)&255)-127.f)*.00057f:1;
     col=rgb(f*filter(col,a1,a2,a3,du,dv,0),f*filter(col,a1,a2,a3,du,dv,8),f*filter(col,a1,a2,a3,du,dv,16));
    }
   }
   if(shadow){depth[p]=z;continue;}
   float red=col&255,green=(col>>8)&255,blue=(col>>16)&255;
   if(flags&1){
    // Anti-shimmer blend to the average Blender albedo for distant samples.
    float m=min(.96f,.065f+iw*.022f), l=mood==2?.70f:1;
    red=mix(red,70,m)*l;green=mix(green,74,m)*l;blue=mix(blue,79,m)*l;
   }else{
    red*=iw*(a.r*i+b.r*j+c.r*k);green*=iw*(a.g*i+b.g*j+c.g*k);blue*=iw*(a.b*i+b.b*j+c.b*k);
   }
   // Clearcoat: reflected sky plus the visible skyline above the hood.
   if((flags&16)&&ew){
    float nx=(i*a.u+j*b.u+k*c.u)*iw, nz=(i*a.v+j*b.v+k*c.v)*iw;
    float m=nx*nx, u=(float)x/W-.5f, dy=(float)y/H-matrix[25];
    float q=.78f*dy+.21f*nz+.062f*m;
    int rx=(int)(W*(.5f+u*1.14f+nx*.165f)),ry=(int)(H*(matrix[25]-q));
    U s=rx>=0&&rx<W&&ry>0&&ry<y?pixels[ry*W+rx]:0;
    if(!s){
     int ex=(int)min(ew-1,ew*fract(matrix[26]+u*.24f+nx*.19f)),ey=(int)min(eh-1,max(0,eh*(.5f-q*.69f)));
     s=env[ey*ew+ex];
    }
    float fresnel=max(.07f,min(.47f,.36f-dy*.54f+.14f*m));
    float spec=1-min(.4f,m*.38f);
    red=mix(red*spec,s&255,fresnel);green=mix(green*spec,(s>>8)&255,fresnel);blue=mix(blue*spec,(s>>16)&255,fresnel);
   }
   if(flags&2){
    float q=alpha*(col>>24)/255;
    U old=pixels[p];
    if(q<.003f)continue;
    if((old>>24)<255){
     float oa=(old>>24)*(1-q)/255;
     float a=oa+q;
     pixels[p]=((U)(a*255)<<24)|(rgb(((old&255)*oa+red*q)/a,(((old>>8)&255)*oa+green*q)/a,(((old>>16)&255)*oa+blue*q)/a)&0xffffff);
     continue;
    }
    if(flags&64){
     pixels[p]=rgb((old&255)+red*q,((old>>8)&255)+green*q,((old>>16)&255)+blue*q);
     continue;
    }
    red=mix(old&255,red,q);green=mix((old>>8)&255,green,q);blue=mix((old>>16)&255,blue,q);
   }else{
    depth[p]=z;road[p]=(flags&1)|((flags&4)?2:0)|((flags&128)?4:0)|((flags&256)?8:0)|((flags&16)?16:0);
   }
   pixels[p]=rgb(red,green,blue);
  }
 }
}
static inline void tri(V a,V b,V c){
 if(shadow){
  if((a.x<-1&&b.x<-1&&c.x<-1)||(a.x>1&&b.x>1&&c.x>1)||(a.y<-1&&b.y<-1&&c.y<-1)||(a.y>1&&b.y>1&&c.y>1))return;
 }else{
  if((a.z<NEAR&&b.z<NEAR&&c.z<NEAR)||(a.z>650&&b.z>650&&c.z>650)||
     (a.x<-a.z&&b.x<-b.z&&c.x<-c.z)||(a.x>a.z&&b.x>b.z&&c.x>c.z)||
     (a.y<-a.z&&b.y<-b.z&&c.y<-c.z)||(a.y>a.z&&b.y>b.z&&c.y>c.z))return;
  if(a.z<NEAR||b.z<NEAR||c.z<NEAR){
   V old=c,list[3]={a,b,c},out[4];int n=0;
   for(int f=0;f<3;f++){
    V s=list[f];
    if((old.z<NEAR)!=(s.z<NEAR))out[n++]=lerp(old,s,(NEAR-old.z)/(s.z-old.z));
    if(s.z>=NEAR)out[n++]=s;
    old=s;
   }
   for(int j=2;j<n;j++)raster(projected(out[0]),projected(out[j-1]),projected(out[j]));
   return;
  }
 }
 raster(projected(a),projected(b),projected(c));
}
void draw(const In *in,int count,const U *ix,int len,U *map,int w,int h,int f,float op,float at){
 if(count>MAXV)return;
 float *m=matrix;
 flags=f;tex=map;tw=w;th=h;alpha=op;cut=at*255;
 for(int j=0;j<count;j++){
  const In v=in[j];
  V *p=tmp+j;
  p->x=m[0]*v.x+m[4]*v.y+m[8]*v.z+m[12];
  p->y=m[1]*v.x+m[5]*v.y+m[9]*v.z+m[13];
  p->z=shadow?2-(m[2]*v.x+m[6]*v.y+m[10]*v.z+m[14]):m[3]*v.x+m[7]*v.y+m[11]*v.z+m[15];
  if(shadow&&!cut)continue;
  p->u=v.u;p->v=v.v;
  if((f&1)||shadow)continue;
  if(f&16){p->u=v.nx;p->v=v.nz;}
  float ld=v.nx*m[16]+v.ny*m[17]+v.nz*m[18];
  float up=__builtin_fabsf(v.nx*m[19]+v.ny*m[20]+v.nz*m[21]);
  float direct=max(0,(f&8)?__builtin_fabsf(ld):ld);
  float coef=(f&4)?1:.73f+.109f*up+direct*(mood==2?.15f:.38f);
  p->r=root(v.r)*m[22]*coef;p->g=root(v.g)*m[23]*coef;p->b=root(v.b)*m[24]*coef;
 }
 for(int j=0;j+2<len;j+=3)tri(tmp[ix[j]],tmp[ix[j+1]],tmp[ix[j+2]]);
}
// Project the visible surface back to a small cached sunlight depth map.
// Bilinear comparison + distance fade avoids hard shadow borders.
static inline float shade(float x,float y,float w){
 float *m=screenToSun;
 float u=(m[0]*x+m[4]*y+m[8]*w+m[12]+1)*(.5f*S)-.5f;
 float v=(1-m[1]*x-m[5]*y-m[9]*w-m[13])*(.5f*S)-.5f;
 if(u<0||u>=S-1||v<0||v>=S-1)return 0;
 float z=2-(m[2]*x+m[6]*y+m[10]*w+m[14])+.00265f;
 int a=(int)u+(int)v*S;
 float p=mix(sunZ[a]>z,sunZ[a+1]>z,fract(u)),q=mix(sunZ[a+S]>z,sunZ[a+S+1]>z,fract(u));
 return mix(p,q,fract(v))*min(1,(54-w)*.06667f);
}
void finish(int lit,float horizon,float sunX){
 float ix=2.f/W,iy=2.f/H;
 for(int y=0;y<H;y++)for(int x=0,p=y*W;x<W;x++,p++){
  if(depths[p]==0)continue;
  float d=1/depths[p],s=lit&&d<54?shade(((x+.5f)*ix-1)*d,(1-(y+.5f)*iy)*d,d):0;
  U c=pixels[p];
  float r=(c&255)*(1-s*.34f),g=((c>>8)&255)*(1-s*.30f),b=((c>>16)&255)*(1-s*.235f);
  if(mood==1&&(road[p]&1)&&sunX>=0){
   float dx=(x-sunX)/W,dy=(y-horizon)/H;
   float t=1/(1+dx*dx*149);
   float lum=(.36f+((c&255)*.011f))*max(.34f,1-s*.72f);
   float gold=lum*(8+t*(40+80*t)/(1+14*dy*dy));
   r+=gold;g+=gold*.597f;b+=gold*.211f;
  }
  if(mood==2&&(road[p]&1)){
   int yy=(int)(2*horizon-y)+((c&15)>>1);
   U rc=yy>0&&yy<y?pixels[yy*W+x]:0;
   float t=min(.30f,.11f+d*.012f);
   r=mix(r,rc?rc&255:fogR,t);g=mix(g,rc?(rc>>8)&255:fogG,t);b=mix(b,rc?(rc>>16)&255:fogB,t);
  }
  // Depth differences paired across both sides of a pixel suppress halos
  // on a continuous slope while shading recesses and the base of walls.
  if(!(road[p]&2)&&d<60&&d>1.3f){
   int q=d<9?5:3;
   if(x>q&&x<W-q&&y>q&&y<H-q){
    float px=depths[p],ao=0;
    for(int j=0;j<4;j++){
     int delta=j==0?q:j==1?q*W:j==2?q*W+q:q*W-q;
     float a=(depths[p+delta]-px)*d*d, b=(depths[p-delta]-px)*d*d;
     float hi=max(a,b),lo=min(a,b);
     if(hi>0&&hi<1.38f)ao+=min(1,max(0,(hi+max(lo,-.28f)-.025f)*6))*(1-hi*.64f);
    }
    float att=1-.093f*ao;
    r*=att;g*=att;b*=att;
   }
  }
  if(mood==3){
   float X=((x+.5f)*ix-1+matrix[18])*d/matrix[16],Y=(1-(y+.5f)*iy+matrix[19])*d/matrix[17];
   float lateral=matrix[0]*X+matrix[4]*Y-matrix[8]*d+matrix[12];
   float z=matrix[2]*X+matrix[6]*Y-matrix[10]*d+matrix[14];
   if(road[p]&1){
    float ax=__builtin_fabsf(lateral);
    float rad=.89f+max(0,-z)*.24f;
    float beam=max(0,1-(ax-.55f)*(ax-.55f)/(rad*rad));
    beam=beam*beam*max(0,min(1,(-z-1.6f)*.42f))*matrix[20]*max(0,min(1,1.36f+z*.035f));
    float tail=1/(1+18*(ax-.61f)*(ax-.61f)+1.4f*(z-.55f*matrix[22])*(z-.55f*matrix[22]));
    float rough=(c&255)*.012f;
    float k=max(0,min(.95f,.48f+.31f*rough+(float)(c&7)*.021f));
    float reflR=0,reflG=0,reflB=0;
    int yy=(int)(2*horizon-y+((int)(c&15)-7)*.68f);
    int rx=x+(int)((c>>9)&3)-1;
    for(int j=-1;j<2;j++){
     int v=yy+j*3;
     U rc=v>0&&v<y&&rx>=0&&rx<W?pixels[v*W+rx]:0;
     reflR+=rc?(rc&255):53;reflG+=rc?((rc>>8)&255):72;reflB+=rc?((rc>>16)&255):102;
    }
    float f=.155f*k;
    r=r*(.24f+beam*.73f)+reflR*f+tail*(matrix[21]*95+27)*rough;
    g=g*(.34f+beam*.84f)+reflG*f+tail*7;
    b=b*(.424f+beam*.93f)+reflB*f+tail*4;
   }else if(road[p]&4){
    r*=.96f;g*=.83f;b*=.69f;
   }else if(!(road[p]&2)){
    float sky=(road[p]&8)?.62f:(road[p]&16)?.68f:.39f;
    float rear=road[p]&8?max(0,r-max(g,b)*1.25f):0;
    r=r*sky+rear*.8f;g*=sky+.078f;b*=sky+.216f;
   }
  }
  if(mood==1){
   float warm=max(0,1-s);
   r=r*(.973f+warm*.095f)+3;g=g*.992f+2;b=b*.965f+5;
  }
  float k=1/(1+d*d*density+(mood==1?.00175f:.0006f)*d);
  pixels[p]=rgb(mix(fogR,r,k),mix(fogG,g,k),mix(fogB,b,k));
 }
}
