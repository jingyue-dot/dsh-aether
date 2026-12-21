// A transparent optical pass keeps typography at display resolution even when
// the automatic preset reduces the size of the 3D buffer.
export function createHud(canvas,opts,t) {
  const c=canvas.getContext('2d'),{sin,cos,PI,min,max,exp}=Math, tau=PI*2;
  const astral=createAstral(c,opts);
  const clamp=v=>min(1,max(0,v));
  const [accent,blue]={ice:['#bcedff','#469eff'],solar:['#ffdead','#ff823a'],violet:['#e6d9ff','#9266ff']}[opts.theme];
  const welcome=greeting(opts,t,new Date().getHours()), labels=scenes.map(k=>t(k));
  let seed=819;
  const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const motes=Array.from({length:Math.round((opts.quality==='low'?76:215)*opts.density)},()=>[random(),random(),random(),random()]);
  function glow(x,y,rx,ry,color,strength,angle=0){
    if(strength<.002)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.28,color+'76');g.addColorStop(.69,color+'16');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.globalAlpha=clamp(strength*opts.glow);c.fillRect(-1,-1,2,2);c.restore();
  }
  function line(x,y,X,Y,color,alpha,width=1){
    c.globalAlpha=clamp(alpha);c.lineWidth=width;c.strokeStyle=color;
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function text(str,x,y,size,alpha,maxWidth,align='center',color='#f4f9ff',family='system-ui,"Microsoft YaHei",sans-serif'){
    c.font=`500 ${size}px ${family}`;c.fillStyle=color;c.textAlign=align;
    c.globalAlpha=clamp(alpha);c.fillText(str,x,y,maxWidth);
  }
  // Compatibility cut for clients without a depth buffer. Draw onto the glass
  // instead of trying to request a second context type on a WebGL canvas.
  function backup({x,y,r,p,w,h,motion,electric,fire,focus}){
    c.fillStyle='#03070c';c.fillRect(0,0,w,h);c.save();
    c.translate(x-r*focus[0],y+r*focus[1]);c.rotate(-.19*(1-min(p*2,1)));
    const metal=c.createLinearGradient(-r,-r,r,r);
    ['#020506','#263341','#8b989e','#101820','#07090d','#726153','#242d35','#05070a'].forEach((color,i)=>metal.addColorStop(i/7,color));
    for(const [R,width,n,a] of [[1.5,.85,12,0],[.91,.17,18,motion[0]],[.69,.18,48,motion[1]],[.49,.099,12,motion[2]],[.364,.05,1,0]]){
      for(let i=0;i<n;i++){
        const u=a+i*tau/n,v=u+tau/n*.96;
        for(const [d,k,color] of [[0,width,metal],[.025,.006,'#040813'],[-.026,.008,i%4?accent:'#ffb065']]){
          c.beginPath();c.arc(0,0,(R+d)*r,u,v);c.lineWidth=k*r;c.strokeStyle=color;c.globalAlpha=d<0?.12+electric*.6:.8;c.stroke();
        }
      }
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      c.save();c.rotate(a+.3*motion[3]);c.translate(motion[3]*.32*r,0);
      c.beginPath();c.moveTo(0,0);c.arc(0,0,.34*r,-.01,tau/12);c.closePath();
      c.fillStyle=metal;c.fill();c.lineWidth=1;c.strokeStyle='#04080c';c.stroke();c.restore();
    }
    glow(0,0,r*.28,r*.28,accent,fire*1.5);c.restore();
  }
  return s=>{
    const {w,h,x,y,r,p,burst,hit,electric,fire}=s;
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);
    c.save();c.textBaseline='middle';
    if(s.flat)backup(s);
    const ignition=clamp((p-.53)*10), reveal=clamp((p-.73)*17);
    c.globalCompositeOperation='lighter';
    // Raking light across the chamber. The out-of-focus dust moves at different
    // speeds across the lens, with hot fragments emitted only at impact.
    glow(.25*w,.13*h,.49*w,.18*h,'#88bad8',.116+.043*sin(p*12),.46);
    glow(.87*w,.64*h,.42*w,.18*h,'#e89050',.063+.06*hit,-.59);
    glow(x,y,r*1.42,r*1.32,blue,(.09*electric+.11*fire)*clamp(p*3));
    for(const [a,b,d,v] of motes){
      const u=(a+.13*p*d+.014*sin(p*9+b*21))%1, z=(b+1-.195*d*p)%1;
      const size=(.35+1.5*d*d)*max(.7,h/1000);
      if(v>.946)glow(w*u,h*z,size*5,size*5,accent,.13*d);
      else{
        c.globalAlpha=(.07+v*.32)*(.61+.35*sin(a*19+p*17));c.fillStyle=v<.31?'#ffb67f':accent;
        c.fillRect(w*u,h*z,size,size);
      }
    }
    for(const [when,distance,angle] of [[.31,.84,2.83],[.43,.63,.29],[.52,.47,2.38],[.72,.23,0]]){
      const age=(p-when)*8; if(age<0||age>.96)continue;
      const flare=exp(-age*6.5),big=when===.72;
      const X=x+cos(angle)*r*distance,Y=y+sin(angle)*r*distance;
      if(!big)glow(X,Y,r*.45,r*.19,'#ffa650',.61*flare,angle);
      for(let j=0;j<motes.length*(big?.48:.23);j++){
        const [a,b,d,v]=motes[j],q=age-v*.083;if(q<0)continue;
        const theta=big?a*tau:angle+(a-.5)*2.66;
        const k=r*q*(.45+d*1.24),length=r*(.004+.051*d)*exp(-q*4);
        const U=(big?x:X)+cos(theta)*k,V=(big?y:Y)+sin(theta)*k+q*q*r*.45;
        line(U,V,U+cos(theta)*length,V+sin(theta)*length,big?accent:b<.55?'#ff9b46':'#ffe3ad',(.42+b)*exp(-q*4),.45+b*1.4);
      }
    }
    if(ignition){
      glow(x,y,r*.66,r*.66,blue,.39*fire);
      glow(x,y,r*(.142+burst*.22),r*(.142+burst*.22),accent,fire);
      glow(x,y,r*2.13,r*.038,blue,.48*fire);
      glow(x,y,r*1.47,r*.0056,accent,.53*fire+.2*burst);
      for(let i=0;i<7;i++){
        const d=(i-3)*r*.34;if(!d)continue;
        glow(x+d,y+d*.11,r*.046*(i+1),r*.041*(i+1),i%2?blue:'#ffbd79',burst*.12);
      }
      const wave=clamp((p-.718)/.102);
      if(wave>0&&wave<1){
        const R=r*(.24+wave*1.47),g=c.createRadialGradient(x,y,R*.7,x,y,R);
        g.addColorStop(0,blue+'00');g.addColorStop(.9,accent+'5a');g.addColorStop(1,accent+'00');
        c.globalAlpha=.55*(1-wave);c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
      }
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    const center=skyFrame(w,h), settle=clamp((p-.74)/.10);
    const mix=settle*settle*(3-2*settle);
    astral({...s,x:x+(center.x-x)*mix,y:y+(center.y-y)*mix,r:min(r,h*.43)*(1-mix)+center.r*mix,wall:false});
    c.save();c.translate(w*.5,h*.94);c.scale(w*.44,h*.36);
    const fade=c.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'#020509f7');fade.addColorStop(.44,'#020508cb');fade.addColorStop(1,'#02050800');
    c.fillStyle=fade;c.fillRect(-1,-1,2,2);c.restore();
    const scene=sceneAt(p);
    const inscription='"演示镇魂行楷",SlideTownsoul,KaiTi,"Songti SC",STSong,SimSun,Georgia,serif';
    const response=s.pulse>0&&!s.prompt&&(p<.73||s.stage===2);
    if(response)text(t(s.stage===2?'opening':'awake'),w*.5,h*.855,Math.max(16,h*.0255),Math.min(1,s.pulse*3),w*.83,'center','#ffe1a7',inscription);
    if(opts.hud && h>360){
      const opacity=clamp((p-.04)*11)*(1-reveal);
      if(!s.prompt&&!response)text(labels[scene],w*.5,h*.855,max(17,h*.0255),opacity,w*.78,'center','#ffe0a0',inscription);
    }
    if(reveal){
      const font=min(w*.082,h*.065,87), gap=font*(.96+.33*reveal);
      for(let i=0;i<6;i++)text('AETHER'[i],w*.5+gap*(i-2.5),h*(.776+.019*(1-reveal)),font,reveal,gap,'center','#ffebc2',inscription);
      const alpha=clamp((p-.764)*19)*(s.stage===2?clamp((s.since-1.15)*6):1);
      text(welcome,w*.5,h*.853,max(13,min(27,h*.0265)),alpha,w*.87,'center',accent,inscription);
    }
    c.restore();
  };
}
