/* EYE CARE section background: only the elements of the reference clip —
   a mint core with a soft halo, thin light streaks shooting outward, and a few sparse small dots, on deep navy-purple. */
document.querySelectorAll('#home-eyecare-product, #home-split .split-eye').forEach(function(sec){
  const cv=document.createElement('canvas');cv.className='streak-field';cv.setAttribute('aria-hidden','true');sec.prepend(cv);
  const ctx=cv.getContext('2d');const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let W=0,H=0,DPR=1,cx=0,cy=0,D=0,running=false,visible=false,raf=0;
  const rnd=(a,b)=>a+Math.random()*(b-a);let streaks=[],dots=[];
  function halo(x,y,r,col,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
  function newStreak(T){return{a:rnd(0,Math.PI*2),off:rnd(.02,.35),speed:rnd(.45,.9),len:rnd(.12,.3),w:rnd(.7,1.2),born:T,life:rnd(.9,1.8)}}
  function build(T){streaks=[];const n=Math.round(Math.min(14,Math.max(7,W/120)));for(let i=0;i<n;i++)streaks.push(newStreak(T-rnd(0,1.6)));dots=[];const m=Math.round(Math.min(26,Math.max(10,W*H/60000)));for(let i=0;i<m;i++)dots.push({x:rnd(0,1),y:rnd(0,1),s:rnd(.8,1.6),ph:rnd(0,6.28),tw:rnd(.5,1.4),col:Math.random()<.85?'255,255,255':'160,255,205'})}
  function size(){const r=sec.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);const img=sec.querySelector('.product-landing-image img, .split-media img');if(img){const ir=img.getBoundingClientRect();cx=ir.left+ir.width/2-r.left;cy=ir.top+ir.height*.45-r.top}else{cx=W*.72;cy=H*.5}D=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy));build(performance.now()/1000)}
  function frame(now){const T=now/1000;ctx.clearRect(0,0,W,H);
    const bg=ctx.createRadialGradient(cx,cy,0,cx,cy,D);bg.addColorStop(0,'rgba(22,46,92,.75)');bg.addColorStop(.45,'rgba(20,24,70,.45)');bg.addColorStop(1,'rgba(21,0,48,0)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    // core: solid mint dot with a soft halo
    const pulse=.9+.1*Math.sin(T*2.2);halo(cx,cy,34*pulse,'140,255,200',.35);halo(cx,cy,16,'190,255,225',.6);ctx.fillStyle='rgba(150,255,195,1)';ctx.beginPath();ctx.arc(cx,cy,9,0,Math.PI*2);ctx.fill();
    // streaks
    for(let i=0;i<streaks.length;i++){let s=streaks[i];let age=T-s.born;if(age>s.life){s=streaks[i]=newStreak(T);age=0}const p=age/s.life;const head=D*(s.off+p*s.speed);const tail=Math.max(D*s.off*.5,head-D*s.len);const a=Math.sin(p*Math.PI)*.7;const ca=Math.cos(s.a),sa=Math.sin(s.a);const hx=cx+ca*head,hy=cy+sa*head,tx=cx+ca*tail,ty=cy+sa*tail;const lg=ctx.createLinearGradient(tx,ty,hx,hy);lg.addColorStop(0,'rgba(200,230,240,0)');lg.addColorStop(.5,'rgba(210,235,245,'+(a*.6).toFixed(3)+')');lg.addColorStop(1,'rgba(225,240,250,'+a.toFixed(3)+')');ctx.strokeStyle=lg;ctx.lineWidth=s.w;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(hx,hy);ctx.stroke()}
    // sparse small dots
    for(const d of dots){const tw=.3+.7*(.5+.5*Math.sin(T*d.tw+d.ph));ctx.fillStyle='rgba('+d.col+','+(.75*tw).toFixed(3)+')';ctx.beginPath();ctx.arc(d.x*W,d.y*H,d.s,0,Math.PI*2);ctx.fill()}
    if(running)raf=requestAnimationFrame(frame)}
  function start(){if(running||reduce.matches)return;running=true;raf=requestAnimationFrame(frame)}
  function stop(){running=false;cancelAnimationFrame(raf)}
  function still(){running=false;frame(performance.now())}
  new ResizeObserver(()=>{size();if(!running)still()}).observe(sec);
  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;if(visible&&!reduce.matches)start();else stop()}),{rootMargin:'120px'}).observe(sec);
  reduce.addEventListener?.('change',()=>{if(reduce.matches){stop();still()}else if(visible)start()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(visible&&!reduce.matches)start()});
  size();still();
});
