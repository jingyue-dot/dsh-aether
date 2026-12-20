export function shotAt(p,w,h) {
  const {min,max,sin,exp}=Math;
  const ramp=(a,b)=>{const k=min(1,max(0,(p-a)/(b-a)));return k*k*(3-2*k);};
  const kick=a=>p<a?0:exp(-(p-a)*82);
  const out=ramp(.037,.53), settle=ramp(.51,.81), ignite=ramp(.711,.729);
  const hit=kick(.31)+kick(.43)+kick(.52)+2*kick(.72);
  const radius=min(w*.439,h*.395)*(1+2.67*(1-out)**1.35+.17*(1-settle)+.049*ramp(.8,1));
  const x=w*.5+hit*sin(p*530)*h*.003, y=h*(.50-.069*out+.004*hit*sin(376*p));
  // Camera starts close enough to see the machining marks. Lens axis settles
  // exactly on the optical centre before the flare from the final ignition.
  return {w,h,p,x,y,r:radius,burst:kick(.72),hit,
    pose:[-.57*(1-out)+.08*(1-settle),.48*(1-out)-.16*(1-settle),-.365*(1-out)+.036*(1-settle),2.12+out*1.17],
    focus:[(.665-.39*p)*(1-out),(.294+.29*p)*(1-out)],
    motion:[-1.31*(1-ramp(.087,.31)),2.39*(1-ramp(.166,.43)),-1.81*(1-ramp(.302,.52)),ramp(.52,.714)],
    electric:ramp(.08,.126)*(.51+.49*ramp(.31,.54)),
    fire:.18*ramp(.535,.703)+ignite*(.52+.63*kick(.72)+.035*sin(72*p))};
}

export function outputSize(w,h,dpr,quality) {
  const [limit,scale]={low:[1300000,1],auto:[3600000,1.6],high:[5600000,2],ultra:[8294400,2.5]}[quality];
  const ratio=Math.min(scale,Math.max(quality==='ultra'?1.3:1,dpr),Math.sqrt(limit/(w*h)),8192/Math.max(w,h));
  return [Math.max(1,Math.floor(w*ratio)),Math.max(1,Math.floor(h*ratio))];
}

export function createRenderer(canvas,opts) {
  const glass=canvas.nextElementSibling;
  const low=opts.quality==='low'||(opts.quality==='auto'&&(navigator.hardwareConcurrency||8)<=4);
  let gl;
  try { gl=canvas.getContext('webgl2',{alpha:false,antialias:!low,depth:true,stencil:false,preserveDrawingBuffer:false}); }
  catch { gl=null; }
  const resources=[];
  let active=false, drawModel, scale=1, slow=0, last=0;
  function release(){while(resources.length)resources.pop()();}
  function setup(){
    const program=gl.createProgram(); resources.push(()=>gl.deleteProgram(program));
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexOptics],[gl.FRAGMENT_SHADER,fragmentOptics]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const mesh=machineParts(!low), count=mesh.indices.length;
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    resources.push(()=>gl.deleteVertexArray(vao));
    for(const [target,data] of [[gl.ARRAY_BUFFER,mesh.vertices],[gl.ELEMENT_ARRAY_BUFFER,mesh.indices]]){
      const buf=gl.createBuffer(); resources.push(()=>gl.deleteBuffer(buf));
      gl.bindBuffer(target,buf);gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
    }
    const u=Object.fromEntries(['pose','motion','focus','framing','screen','energy','spectrum'].map(k=>[k,gl.getUniformLocation(program,k)]));
    gl.uniform3fv(u.spectrum,{ice:[.095,.655,1],solar:[1,.348,.052],violet:[.49,.245,1]}[opts.theme]);
    gl.enable(gl.DEPTH_TEST);gl.clearColor(.008,.017,.028,1);
    return s=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4fv(u.pose,s.pose);gl.uniform4fv(u.motion,s.motion);gl.uniform2fv(u.focus,s.focus);
      gl.uniform4f(u.framing,s.r*2/s.w,s.r*2/s.h,s.x*2/s.w-1,1-s.y*2/s.h);
      gl.uniform2f(u.screen,canvas.width,canvas.height);
      gl.uniform4f(u.energy,s.p,s.electric,s.fire,opts.glow);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
    };
  }
  if(gl)try{drawModel=setup();active=true;}catch(error){
    release();console.warn('[AETHER] WebGL 2 setup failed; using compatibility mode.',error);
  }
  function draw(p) {
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    const [W,H]=outputSize(w,h,window.devicePixelRatio||1,low?'low':opts.quality);
    if(glass.width!==W||glass.height!==H){glass.width=W;glass.height=H;}
    if(active && gl.isContextLost()) active=false;
    if(!active) gl?.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(active && opts.quality==='auto') {
      if(last && (p-last)*opts.duration>.042)slow++;else slow=Math.max(0,slow-1);
      if(slow>=5 && scale>.69){scale*=.81;slow=0;}
      last=p;
    }
    const s=shotAt(p,w,h);
    if(active){
      const X=Math.max(1,Math.round(W*scale)),Y=Math.max(1,Math.round(H*scale));
      if(canvas.width!==X||canvas.height!==Y){canvas.width=X;canvas.height=Y;}
      drawModel(s);
    }
    s.flat=!active;
    return s;
  }
  return {draw,dispose(){
    if(gl){gl.useProgram(null);gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);release();}
    canvas.width=canvas.height=glass.width=glass.height=1;
  }};
}
