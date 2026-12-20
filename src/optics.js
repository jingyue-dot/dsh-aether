// The rotor, shutter and service bay share one draw call and depth buffer.
export const vertexOptics = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 part;
uniform vec4 pose, framing, motion, energy;
uniform vec2 focus;
out vec3 P,N,eye;
out vec2 stock;
flat out float material;
out float occlusion;
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
  vec3 pt=position,n=normal;
  float id=part.y;
  if(id>.5 && id<3.5){
    float a=id<1.5 ? motion.x : id<2.5 ? motion.y : motion.z;
    pt.xy=spin(a)*pt.xy; n.xy=spin(a)*n.xy;
    pt.z+=min(abs(a)*.16,.065);
  } else if(id>15.5){
    float az=(id-15.5)*1.04719755;
    float travel=.1*(1.-smoothstep(.16,.31,energy.x))+.34*smoothstep(.906,.994,energy.x);
    pt.xy+=travel*vec2(cos(az),sin(az));
    pt.z+=travel*.19;
  } else if(id>=3.5){
    float az=(id-3.5)*.523598776;
    pt.xy+=.342*motion.w*vec2(cos(az),sin(az));
    // Recess the leaf tips under the turbine instead of covering its light slots.
    pt.z-=.105*smoothstep(.35,.47,length(pt.xy));
    pt.xy=spin(.39*motion.w)*pt.xy;
    n.xy=spin(.39*motion.w)*n.xy;
  }
  P=pt; N=n; stock=position.xy; material=part.x; occlusion=part.z;
  vec3 q=pt-vec3(focus,0.);
  q.xy=spin(pose.z)*q.xy;
  q.xz=spin(pose.x)*q.xz;
  q.yz=spin(pose.y)*q.yz;
  vec3 cam=vec3(0.,0.,pose.w);
  cam.yz=spin(-pose.y)*cam.yz;
  cam.xz=spin(-pose.x)*cam.xz;
  cam.xy=spin(-pose.z)*cam.xy;
  eye=cam+vec3(focus,0.)-pt;
  float d=pose.w-q.z;
  gl_Position=vec4(q.xy*framing.xy*pose.w+framing.zw*d,d*.96-.22,d);
}`;

export const fragmentOptics = `#version 300 es
precision highp float;
in vec3 P,N,eye;
in vec2 stock;
flat in float material;
in float occlusion;
uniform vec3 spectrum;
uniform vec4 energy;
uniform vec2 screen;
out vec4 pixel;
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float sq(float t){return t*t;}
float shine(vec3 R,vec3 a,float gloss){return pow(max(dot(R,normalize(a)),0.),gloss);}
// ACES-style filmic shoulder; highlights roll towards white instead of clipping blue.
vec3 film(vec3 x){return sqrt(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.));}
vec3 crystal(float r,float p,vec3 V){
  float s=r/.232, a=atan(P.y,P.x), time=p*13.;
  vec2 u=P.xy*24.;
  float warp=noise(u*1.1+vec2(time,-time*.32));
  float flow=noise(u*2.4-vec2(warp*2.,time));
  float streak=sin(55.*s-6.*time+warp*6.+flow*2.);
  float veins=pow(1.-abs(streak),4.);
  float belt=exp(-sq((s-.64+.039*sin(9.*a+time)+.043*flow)*12.));
  float rays=pow(.5+.5*sin(a*57.+s*5.+time+3.*warp),5.);
  float center=.006/(.002+sq(s));
  vec3 n=normalize(vec3(P.xy,.52*sqrt(max(.0001,1.-s*s))));
  vec3 R=reflect(-V,n);
  float glass=shine(R,vec3(-.51,.46,1.),75.)+.65*shine(R,vec3(.6,.17,1.),135.);
  vec3 core=spectrum*(center*2.9+(.09+.94*belt+.68*veins+.26*rays)*(.38+flow));
  core+=vec3(1.,.94,.83)*(center+.2*belt*veins);
  return vec3(.008,.014,.021)+glass*vec3(.55,.71,.8)+core*energy.z*energy.w;
}
void main(){
  float p=energy.x, electric=energy.y, fire=energy.z, glow=energy.w;
  vec3 V=normalize(eye), n=normalize(N);
  if(dot(n,V)<0.)n=-n;
  float r=length(P.xy), a=atan(P.y,P.x);
  vec2 axis=P.xy/max(.001,r);
  float id=material;
  vec3 col;
  if(id>6.5){ col=crystal(r,p,V); }
  else if(id>4.5){
    float warm=step(5.5,id);
    float wave=.5+.5*cos(a*3.+p*18.-r*5.);
    float on=mix(electric*(.42+.6*wave)+fire*.45,.46+.47*wave,warm);
    col=mix(spectrum,vec3(1.,.255,.045),warm)*glow*on*1.8;
  }else{
    vec3 tint=vec3(.46,.54,.61);
    float polish=1.;
    if(id>.5){tint=vec3(.11,.148,.18);polish=.47;}
    if(id>1.5){tint=vec3(.65,.30,.13);polish=.94;}
    if(id>2.5){tint=vec3(.68,.75,.79);polish=1.5;}
    if(id>3.5){tint=vec3(.032,.044,.059);polish=.19;}
    // Grain follows the cut, not the screen. Fade the finest grooves at distance.
    float cut=length(stock),aa=1.-smoothstep(.0004,.0035,fwidth(cut));
    float brush=(noise(vec2(cut*1820.,stock.x*26.))-.5)*aa;
    float brushed=(noise(stock*251.)-.5)*.14+brush*.38;
    float scuff=smoothstep(.73,.91,noise(stock*vec2(29.,820.)))*aa;
    n=normalize(n+vec3(axis*(brushed*.27+scuff*.045),0.));
    vec3 R=reflect(-V,n);
    float f=pow(1.-clamp(dot(n,V),0.,1.),3.);
    vec3 key=normalize(vec3(-.46+.37*sin(p*8.),.69,.78));
    float sweep=dot(P.xy,vec2(.76,.65))-.75+1.47*smoothstep(.025,.46,p);
    float strip=exp(-sq(sweep*6.))+.16*exp(-sq((sweep-.27)*40.));
    float soft=shine(R,vec3(-.38,.42,1.),16.);
    float glint=shine(R,vec3(.7,-.55,.64),38.);
    float rim=shine(R,key,65.)+shine(R,vec3(.85,.15,-.5),22.);
    float anis=pow(abs(dot(axis,vec2(.88,.475))),13.);
    float diffuse=.024+.12*max(dot(n,key),0.)*(.24+.7*max(0.,axis.y));
    float lamps=.045+electric*.12+.75*strip+fire*.1;
    vec3 env=vec3(.68,.82,1.)*(diffuse+(.12*soft+.14*anis+.6*rim+.17*f)*polish);
    env+=vec3(1.,.47,.2)*(.075*max(axis.x,0.)+.7*glint)*polish;
    // Narrow reflected softboxes and grazing light across the chamfers.
    env+=vec3(.74,.89,1.)*polish*(.41*strip+.56*exp(-sq((R.x+.37*R.y+.18)*33.)))*(.14+soft);
    env+=spectrum*glow*(fire*.063/(.065+r*r)*(.4+max(dot(n,vec3(-axis,.2)),0.)*3.)
        +electric*(.09*exp(-abs(r-.57)*18.)+.07*exp(-abs(r-.38)*42.)));
    float depth=mix(.28,1.,smoothstep(-.16,.13,P.z));
    float cavity=1.-.63*smoothstep(1.03,1.72,r);
    // Contact shadows where the clamp feet overlap the rim. As they retract,
    // exposed metal catches the key light before the shot dissolves.
    float yoke=.1*(1.-smoothstep(.16,.31,p))+.34*smoothstep(.906,.994,p);
    float underFoot=smoothstep(.806,.89,r-yoke)*(1.-smoothstep(1.31,1.46,r-yoke));
    float side=abs(fract(a*.95492966)-.5);
    float contact=underFoot*(1.-smoothstep(.152,.235,side))*(1.-smoothstep(.066,.105,P.z));
    float seam=exp(-abs(r-.659)*62.)+exp(-abs(r-.477)*62.);
    float shade=(1.-contact*.84)*(1.-seam*.58*(1.-smoothstep(.02,.088,P.z)));
    col=tint*env*(.43+lamps)*occlusion*depth*cavity*shade*(1.+brushed+scuff*.27);
  }
  vec2 uv=gl_FragCoord.xy/screen-.5;
  float vignette=1.-.87*smoothstep(.09,.59,length(uv));
  float grain=hash(gl_FragCoord.xy+floor(p*157.))-.5;
  col*=vignette*(.63+smoothstep(0.,.11,p)*.66);
  pixel=vec4(film(col)+grain*.026,1.);
}`;
