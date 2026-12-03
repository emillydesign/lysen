/* Pétalas da LYSEN: desenho e movimento da última prévia aprovada. */
(() => {
  const canvas=document.querySelector('.hero-petals');if(!canvas)return;
  const brand=canvas.closest('.hero-brand'),hero=canvas.closest('.hero');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const source=new URL('logo-petals.png',document.currentScript.src);
  const ctx=canvas.getContext('2d');
  const parts=[{"id":0,"x":120,"y":80,"anchor":[0,0],"amplitude":0,"phase":0,"sx":0,"sy":0,"w":744,"h":435},{"id":1,"x":85,"y":573,"anchor":[0,0],"amplitude":0,"phase":0,"sx":746,"sy":0,"w":808,"h":388},{"id":2,"x":403,"y":327,"anchor":[512,614],"amplitude":1.9,"phase":0.35,"sx":1556,"sy":0,"w":380,"h":388},{"id":3,"x":356,"y":517,"anchor":[451,750],"amplitude":0.9,"phase":0.8,"sx":0,"sy":437,"w":371,"h":347},{"id":4,"x":316,"y":296,"anchor":[480,598],"amplitude":2.1,"phase":0,"sx":373,"sy":437,"w":337,"h":375},{"id":5,"x":198,"y":372,"anchor":[458,620],"amplitude":1.9,"phase":0.2,"sx":712,"sy":437,"w":361,"h":350},{"id":6,"x":501,"y":419,"anchor":[582,672],"amplitude":1.65,"phase":0.6,"sx":1075,"sy":437,"w":360,"h":345},{"id":7,"x":140,"y":471,"anchor":[386,708],"amplitude":1.6,"phase":0.4,"sx":1437,"sy":437,"w":336,"h":332},{"id":8,"x":267,"y":512,"anchor":[439,731],"amplitude":1.05,"phase":0.65,"sx":0,"sy":814,"w":303,"h":307},{"id":9,"x":510,"y":569,"anchor":[581,737],"amplitude":0.8,"phase":0.7,"sx":305,"sy":814,"w":291,"h":271},{"id":10,"x":219,"y":614,"anchor":[435,750],"amplitude":0.8,"phase":0.5,"sx":598,"sy":814,"w":281,"h":234},{"id":11,"x":392,"y":534,"anchor":[0,0],"amplitude":0,"phase":0,"sx":881,"sy":814,"w":205,"h":189}];
  parts.sort((a,b)=>a.id===0?1:b.id===0?-1:0);
  let ready=false,loading=false,failed=false,inView=true,raf=0,last=0,time=0,ratio=1;
  const image=new Image();
  function signal(){window.dispatchEvent(new Event('lysen:logo-ready'));}
  function stop(){cancelAnimationFrame(raf);raf=0;last=0;}
  function draw(){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(ratio,0,0,ratio,0,0);
    for(const part of parts){
      ctx.save();
      if(part.amplitude){
        const [ax,ay]=part.anchor;
        const angle=part.amplitude*1.55*Math.PI/180*Math.sin(time*1.04+part.phase);
        ctx.translate(ax,ay);ctx.rotate(angle);ctx.scale(1,1+Math.sin(time*.86+part.phase)*.005);ctx.translate(-ax,-ay);
      }
      ctx.drawImage(image,part.sx,part.sy,part.w,part.h,part.x,part.y,part.w,part.h);ctx.restore();
    }
  }
  function resize(){
    if(!ready)return;
    const width=canvas.getBoundingClientRect().width;
    const w=Math.max(489,Math.min(977,Math.round(width*Math.min(devicePixelRatio||1,1.5))));
    if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*1026/977);}
    ratio=canvas.width/977;draw();
  }
  function frame(now){
    if(!ready||failed||reduced.matches||!inView||document.hidden){stop();return;}
    if(now-last>=32){time+=last?Math.min((now-last)/1000,.08):0;last=now;draw();}
    raf=requestAnimationFrame(frame);
  }
  async function load(){
    if(ready||failed||loading||reduced.matches)return;
    loading=true;
    try{image.src=source.href;await image.decode();ready=true;resize();refresh();signal();}
    catch{failed=true;stop();brand.classList.remove('has-petals');signal();}
    finally{loading=false;}
  }
  function refresh(){
    const active=ready&&!failed&&!reduced.matches;
    brand.classList.toggle('has-petals',active);
    if(!active){stop();if(!ready&&!failed&&!reduced.matches&&inView&&!document.hidden)load();else if(reduced.matches||failed)signal();return;}
    if(inView&&!document.hidden){if(!raf){last=0;raf=requestAnimationFrame(frame);}}else stop();
  }
  if(!ctx){signal();return;}
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting&&entries[0].intersectionRatio>.01;refresh()},{threshold:[0,.01]}).observe(brand);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(brand);else addEventListener('resize',resize,{passive:true});
  reduced.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);refresh();
})();
