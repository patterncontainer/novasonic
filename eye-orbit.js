/* Eye orbit: Tromatz-style core motion behind the EYE CARE device.
   Phase 1 light streaks fly into a glowing core; phase 2 rings unfold with orbiting dots and drifting particles. */
document.querySelectorAll('#home-ion-intro .ion-landing-image, #home-split .split-ion .split-media').forEach(function(host){
  const cv=document.createElement('canvas');cv.className='eye-orbit';cv.setAttribute('aria-hidden','true');host.prepend(cv);
  const ctx=cv.getContext('2d');const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let W=0,H=0,DPR=1,cx=0,cy=0,R=0,running=false,visible=false,raf=0;const t0=performance.now();
  const rnd=(a,b)=>a+Math.random()*(b-a);const ss=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const CYCLE=10;let parts=[],streaks=[];
  function build(){parts=[];const n=Math.round(Math.min(110,Math.max(45,W*H/6500)));for(let i=0;i<n;i++)parts.push({x:rnd(0,1),y:rnd(0,1),vx:rnd(-.008,.008),vy:rnd(-.012,-.002),s:rnd(.8,2.4),ph:rnd(0,6.28),tw:rnd(.8,2)});
    streaks=[];for(let i=0;i<14;i++)streaks.push({a:rnd(0,Math.PI*2),d:rnd(.6,1.6),t:rnd(0,2.2),len:rnd(.18,.45),w:rnd(.6,1.2)})}
  function size(){const r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);const img=host.querySelector('img');const ir=img?img.getBoundingClientRect():r;cx=ir.left+ir.width/2-r.left;cy=ir.top+ir.height*0.48-r.top;R=Math.min(W,H)*0.40;build()}
  function ring(rad,alpha,dash){if(rad<=0||alpha<=0.003)return;ctx.beginPath();ctx.setLineDash(dash||[]);ctx.lineWidth=1;ctx.strokeStyle='rgba(150,235,205,'+alpha.toFixed(3)+')';ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}
  const sprites={};function sprite(col){if(sprites[col])return sprites[col];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba('+col+',1)');gr.addColorStop(.4,'rgba('+col+',.35)');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return sprites[col]=c}
  function glow(x,y,r,col,a){if(a<=0.005||r<=0)return;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(sprite(col),x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
  function frame(now){
    const T=(now-t0)/1000,t=T%CYCLE;ctx.clearRect(0,0,W,H);
    const bg=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.9);bg.addColorStop(0,'rgba(30,70,110,.45)');bg.addColorStop(.5,'rgba(25,30,85,.22)');bg.addColorStop(1,'rgba(21,0,48,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='lighter';
    const open=ss(t,2.2,3.6)*(1-ss(t,CYCLE-0.9,CYCLE));   // rings phase
    const pre=1-ss(t,2.4,3.0);                          // streak phase
    // core glow (always, pulses)
    const pulse=.85+.15*Math.sin(T*2.2);glow(cx,cy,R*.28,'120,255,190',.55*pulse);glow(cx,cy,R*.09,'200,255,225',.9*pulse);
    // phase 1: light streaks rushing to the core
    if(pre>0.01){for(const s of streaks){const lt=((t+s.t)%2.4)/2.4;const dist=R*s.d*(1-lt);const x=cx+Math.cos(s.a)*dist,y=cy+Math.sin(s.a)*dist;const tx=x+Math.cos(s.a)*R*s.len,ty=y+Math.sin(s.a)*R*s.len;const a=Math.sin(lt*Math.PI)*.8*pre;const lg=ctx.createLinearGradient(x,y,tx,ty);lg.addColorStop(0,'rgba(220,255,240,'+a.toFixed(3)+')');lg.addColorStop(1,'rgba(220,255,240,0)');ctx.strokeStyle=lg;ctx.lineWidth=s.w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke()}}
    // phase 2: rings unfold
    if(open>0.01){const k=.6+.4*open;
      ring(R*.55*k,.5*open);ring(R*.78*k,.25*open,[1,5]);
      ctx.save();ctx.translate(cx,cy);ctx.rotate(T*.12);ctx.translate(-cx,-cy);ring(R*1.0*k,.25*open,[2,7]);ctx.restore();
      ring(R*1.22*k,.25*open);
      // ripple
      const rp=(T*.25)%1;ring(R*(.55+rp*.9)*k,(1-rp)**2*.35*open);
      // orbiting dots
      const dots=[[.55,.55,0,'150,255,200'],[.55,.55,Math.PI,'150,255,200'],[1.22,-.3,.6,'255,255,255'],[1.22,-.3,2.4,'255,255,255'],[1.22,-.3,4.3,'150,255,200'],[.78,.4,1.2,'255,255,255']];
      for(const [rr,sp,off,col] of dots){const a=T*sp+off;const x=cx+Math.cos(a)*R*rr*k,y=cy+Math.sin(a)*R*rr*k;glow(x,y,9,col,.95*open);ctx.fillStyle='rgba('+col+','+(.95*open).toFixed(3)+')';ctx.beginPath();ctx.arc(x,y,1.8,0,Math.PI*2);ctx.fill()}
    }
    // drifting particles (white), stronger while rings are open
    const pa=.25+.75*open;for(const p of parts){p.x+=p.vx*.016;p.y+=p.vy*.016;if(p.y<-.05){p.y=1.05;p.x=Math.random()}if(p.x<-.05)p.x=1.05;if(p.x>1.05)p.x=-.05;const tw=.45+.55*(.5+.5*Math.sin(T*p.tw+p.ph));glow(p.x*W,p.y*H,p.s*3,'255,255,255',.85*tw*pa)}
    ctx.globalCompositeOperation='source-over';
    if(running)raf=requestAnimationFrame(frame);
  }
  function start(){if(running||reduce.matches)return;running=true;raf=requestAnimationFrame(frame)}
  function stop(){running=false;cancelAnimationFrame(raf)}
  function still(){running=false;frame(t0+5000)}
  new ResizeObserver(()=>{size();if(!running)still()}).observe(host);
  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;if(visible&&!reduce.matches)start();else stop()}),{rootMargin:'120px'}).observe(host);
  reduce.addEventListener?.('change',()=>{if(reduce.matches){stop();still()}else if(visible)start()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(visible&&!reduce.matches)start()});
  size();still();
});
