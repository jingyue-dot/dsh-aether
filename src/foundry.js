// Right-handed, +Z toward the camera. Machine every ring from the same bevelled
// annular cross-section. Material numbers and motion groups travel with vertices.
export function machineParts(fine=true) {
  const {sin,cos,PI,hypot,min,max,ceil}=Math, tau=2*PI;
  const vertices=[], indices=[];
  const steel=0,carbon=1,bronze=2,chrome=3,black=4,lamp=5,amber=6,glass=7;
  let group=0;
  function face(a,b,c,d,mat,ao=1) {
    const u=b.map((x,i)=>x-a[i]), v=c.map((x,i)=>x-a[i]);
    let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
    const len=hypot(x,y,z); if(len<1e-10) return;
    x/=len;y/=len;z/=len;
    const base=vertices.length/9;
    for(const q of [a,b,c,d]) vertices.push(...q,x,y,z,mat,group,ao);
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  // Radial coordinates, including the angular chamfers at the parted ends.
  function band(r,R,z,h,mat,a=0,b=tau,bevel=.003,twist=0,ao=1) {
    const n=max(1,ceil((b-a)*(fine?44:22)*Math.min(1,R+.38)));
    const closed=b-a>tau-.00001;
    const e=min(bevel,(R-r)*.32,h*.48,(b-a)*r*.22);
    const point=(radius,ang,Z)=>[cos(ang)*radius,sin(ang)*radius,Z];
    function section(t) {
      const angle=a+(b-a)*t, inset=closed?0:e*(1-2*t);
      return [point(r,angle,z-h),point(r,angle,z-e),point(r+e,angle+inset/r,z),
        point(R-e,angle+twist+inset/R,z),point(R,angle+twist,z-e),point(R,angle+twist,z-h)];
    }
    let l=section(0);
    for(let i=1;i<=n;i++) {
      const k=section(i/n);
      for(let j=0;j<5;j++) face(l[j],l[j+1],k[j+1],k[j],mat,ao*(j===0||j===4?.44:1));
      l=k;
    }
    if(!closed) for(const q of [section(0),l]) {
      face(q[0],q[1],q[4],q[5],mat,ao*.51);face(q[1],q[2],q[3],q[4],mat,ao);
    }
  }
  function repeat(n,fn,shift=0) { for(let i=0;i<n;i++)fn(shift+i*tau/n,i,tau/n); }
  // A recessed socket and milled rim. The centre really sits below its lip.
  function socket(r,a,z,s) {
    const x=cos(a)*r,y=sin(a)*r;
    function pt(t,k,d){return [x+cos(t)*s*k,y+sin(t)*s*k,z+d*s];}
    repeat(6,(t,i,w)=>{
      face(pt(t,1,0),pt(t+w,1,0),pt(t+w,.75,.21),pt(t,.75,.21),chrome);
      face(pt(t,.75,.21),pt(t+w,.75,.21),pt(t+w,.42,.21),pt(t,.42,.21),steel);
      face(pt(t,.42,.21),pt(t+w,.42,.21),pt(t+w,0,.02),pt(t,0,.02),black);
    },a);
  }
  // Cast bulkhead, radial service trenches and bundles of conduits behind the drum.
  band(.018,5,-.49,.02,black);
  band(1,3.8,-.35,.08,carbon);
  repeat(12,(a,i,w)=>{
    band(1.08,3.55,-.17,.17,carbon,a+.02,a+w-.018,.025,.07);
    band(1.14,3.5,-.13,.08,steel,a+.07,a+w-.09,.014,.07,.52);
    band(1.24,3.15,-.076,.1,black,a+.12,a+w-.17,.012,.07);
    for(let j=0;j<4;j++) {
      const t=a+.13+j*.053;
      band(1.1,2.9,-.025,.055,j===1?bronze:steel,t,t+.031,.015,.08,.63);
    }
    for(let j=0;j<3;j++)band(1.26+j*.31,1.32+j*.31,.005,.12,carbon,a+.1,a+w-.12,.009,.007);
    band(1.28,2.35,-.085,.04,i%3?lamp:amber,a+.047,a+.053,.001,.054);
  },.12);
  band(.77,1.17,-.042,.30,steel);
  band(.86,1.14,.006,.057,black);
  band(1.025,1.052,.03,.04,bronze);
  repeat(96,(a,i,w)=>band(.93,1.019,.026,.042,i%4?carbon:steel,a,a+w*.7,.005,.017));
  // Six fixed yokes hold the rotor. Multiple planes give pronounced parallax.
  repeat(6,(a,i,w)=>{
    group=16+i;
    band(.879,1.34,.105,.22,carbon,a-.185,a+.185,.023);
    band(.907,1.29,.146,.05,steel,a-.147,a+.147,.012);
    band(.933,1.28,.151,.02,black,a-.075,a+.075,.003);
    for(const k of [-1,1]) {
      socket(1.005,a+k*.111,.146,.023);socket(1.226,a+k*.111,.146,.023);
      band(.974,1.22,.16,.013,bronze,a+k*.044-.008,a+k*.044+.008,.003);
    }
    band(1.05,1.184,.161,.01,amber,a-.006,a+.006,.001);
    band(.977,1.014,.067,.08,chrome,a+.21,a+w-.21,.006);
  },PI/6);
  group=0;
  // Stepped back plate, outer gimbal, worn titanium shoe plates and index lights.
  band(.2,.945,-.13,.25,black);
  group=1;
  band(.664,.911,.016,.14,carbon);
  band(.697,.872,.057,.064,steel);
  band(.852,.874,.063,.012,bronze);
  band(.883,.896,.079,.068,chrome);
  band(.671,.685,.048,.04,lamp);
  repeat(18,(a,i,w)=>{
    band(.707,.839,.111,.062,i%3?carbon:steel,a+.015,a+w-.015,.009,.035);
    band(.735,.818,.115,.01,black,a+.047,a+w-.073,.002,.026);
    if(i%3===0) {
      for(let j=0;j<5;j++)band(.744,.809,.124,.012,steel,a+.059+j*.041,a+.082+j*.041,.004,.026);
    } else {
      band(.749,.801,.119,.012,steel,a+.059,a+w-.085,.004,.02);
      band(.765,.777,.123,.008,i%2?lamp:amber,a+.078,a+w-.11,.001,.004);
    }
    socket(.778,a+w-.032,.112,.016);
    if(fine)for(let j=0;j<12;j++)band(.844,j%4?.85:.858,.066,.012,chrome,a+j*w/12,a+j*w/12+.004,.0005);
  });
  group=2;
  band(.471,.651,-.021,.07,bronze);
  band(.563,.608,-.012,.03,lamp);
  repeat(48,(a,i,w)=>{
    band(.48,.65,.07,.108,i%3?steel:chrome,a,a+w*.63,.007,.125);
    if(fine)band(.503,.624,.072,.006,carbon,a+.019,a+.046,.002,.087);
  });
  band(.64,.657,.098,.137,chrome);
  band(.623,.637,.087,.071,carbon);
  repeat(12,(a,i,w)=>band(.631,.636,.089,.008,lamp,a+.022,a+w-.064,.001));
  group=3;
  band(.361,.486,.06,.12,black);
  band(.397,.462,.088,.044,bronze);
  band(.454,.48,.104,.04,steel);
  band(.38,.392,.096,.028,lamp);
  repeat(12,(a,i,w)=>{
    band(.405,.471,.125,.04,carbon,a+.012,a+w-.012,.006,-.046);
    socket(.434,a+.037,.125,.013);
    band(.427,.44,.128,.008,steel,a+.088,a+w-.103,.003);
    band(.429,.436,.131,.006,i%3?lamp:amber,a+.1,a+w-.138,.001);
  });
  band(.348,.374,.101,.12,chrome);
  // Iris leaves extend behind a fixed mask. The motion group stores the blade azimuth.
  repeat(12,(a,i,w)=>{
    group=4+i;
    band(.014,.41,.039,.034,steel,a-.007,a+w+.007,.004,.51);
    band(.066,.38,.042,.006,carbon,a+.019,a+.07,.001,.429);
    band(.211,.371,.043,.007,bronze,a+.09,a+.105,.001,.205);
  });
  group=0;
  band(.272,.37,-.025,.122,black);
  band(.3,.315,-.018,.07,lamp);
  repeat(36,(a,i,w)=>band(.275,.324,-.004,.045,steel,a,a+w*.61,.002,.04));
  band(.243,.269,-.043,.09,bronze);
  band(.23,.243,-.058,.07,chrome);
  // Convex optical window. Surface normals are reconstructed analytically in the shader.
  repeat(84,(a,i,w)=>{
    const lens=(t,k)=>[.232*k*cos(t),.232*k*sin(t),-.129+.103*Math.sqrt(1-k*k)];
    for(let j=0;j<12;j++)face(lens(a,j/12),lens(a,(j+1)/12),lens(a+w,(j+1)/12),lens(a+w,j/12),glass);
  });
  // Submit the foreground first. Early depth rejection avoids shading the
  // bulkhead behind the rotor and the hidden face of the optical window.
  const ordered=new Uint32Array(indices.length);
  let at=0;
  for(let pass=0;pass<3;pass++) for(let i=0;i<indices.length;i+=6){
    const z=vertices[indices[i+2]*9+2];
    if((z>.06?0:z>-.1?1:2)!==pass) continue;
    for(let j=0;j<6;j++) ordered[at++]=indices[i+j];
  }
  return {vertices:new Float32Array(vertices),indices:ordered};
}
