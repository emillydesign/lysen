/* Luz e contorno de água: mantém o texto firme e o desenho leve. */
(() => {
  const button=document.querySelector('.hero-cta');if(!button)return;
  const canvas=button.querySelector('.hero-cta-art'),ctx=canvas?.getContext('2d');if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let w=0,h=0,inView=true,raf=0,last=0,time=0,hover=0,target=0,pointer=.5;
  function shape(t){
    const a=Math.sin(t*.9)*1.25,b=Math.sin(t*.73+.7)*1.1;
    ctx.beginPath();ctx.moveTo(31,6+a);
    ctx.bezierCurveTo(w*.27,2+a,w*.69,6-b,w-20,6-b);
    ctx.bezierCurveTo(w-3,6-b,w-1,h*.30,w-5,h*.52);
    ctx.bezierCurveTo(w-10,h-4,w-23,h-6,w-40,h-5);
    ctx.bezierCurveTo(w*.68,h-2+b,w*.28,h-3-a,23,h-6-a);
    ctx.bezierCurveTo(5,h-6-a,2,h*.69,5,h*.43);
    ctx.bezierCurveTo(8,13,17,6+a,31,6+a);ctx.closePath();
  }
  function draw(){
    ctx.clearRect(0,0,w,h);shape(time);
    const fill=ctx.createLinearGradient(0,0,w*.18,h);
    fill.addColorStop(0,'rgba(255,253,231,.91)');fill.addColorStop(.42,'rgba(240,243,216,.84)');fill.addColorStop(1,'rgba(206,226,203,.82)');
    ctx.fillStyle=fill;ctx.shadowColor=`rgba(247,244,213,${.08+hover*.10})`;ctx.shadowBlur=6+hover*3;ctx.fill();ctx.shadowBlur=0;
    ctx.save();ctx.clip();
    const x=((time*.12)%1)*(w+180)-90;
    const sheen=ctx.createLinearGradient(x-80,0,x+80,h);
    sheen.addColorStop(0,'rgba(255,255,241,0)');sheen.addColorStop(.43,'rgba(255,255,241,.06)');sheen.addColorStop(.5,'rgba(255,255,241,.31)');sheen.addColorStop(.58,'rgba(255,255,241,.09)');sheen.addColorStop(1,'rgba(255,255,241,0)');
    ctx.fillStyle=sheen;ctx.fillRect(0,0,w,h);
    if(hover>.01){const glow=ctx.createRadialGradient(w*pointer,h*.15,0,w*pointer,h*.15,w*.45);glow.addColorStop(0,`rgba(255,255,241,${hover*.30})`);glow.addColorStop(1,'rgba(255,255,241,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);}
    ctx.restore();
    shape(time);ctx.strokeStyle='rgba(247,244,213,.45)';ctx.lineWidth=.8;ctx.stroke();
    ctx.save();ctx.setLineDash([w*.20,(w+h)*2]);ctx.lineDashOffset=-time*62;ctx.strokeStyle=`rgba(255,255,235,${.8+hover*.15})`;ctx.lineWidth=1.35;ctx.shadowColor='rgba(247,244,213,.24)';ctx.shadowBlur=5;ctx.stroke();ctx.restore();
  }
  function stop(){cancelAnimationFrame(raf);raf=0;last=0;}
  function frame(now){
    if(!inView||document.hidden||reduced.matches){stop();return;}
    if(now-last>=32){time+=last?Math.min((now-last)/1000,.08):0;last=now;hover+=(target-hover)*.13;draw();}
    raf=requestAnimationFrame(frame);
  }
  function refresh(){if(inView&&!document.hidden&&!reduced.matches&&w){if(!raf){last=0;raf=requestAnimationFrame(frame);}}else{stop();if(reduced.matches){time=0;hover=0;draw();}}}
  function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();button.classList.add('is-fluid');refresh();}
  button.addEventListener('pointerenter',()=>target=1);button.addEventListener('pointerleave',()=>target=0);
  button.addEventListener('pointermove',e=>{const r=button.getBoundingClientRect();pointer=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));});
  button.addEventListener('focus',()=>target=1);button.addEventListener('blur',()=>target=0);
  if('IntersectionObserver' in window)new IntersectionObserver(e=>{inView=e[0].isIntersecting;refresh()},{threshold:0}).observe(button);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(button);else addEventListener('resize',resize,{passive:true});
  reduced.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);resize();
})();
