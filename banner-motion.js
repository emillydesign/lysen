/* LYSEN: movimento aprovado na prévia 2. Sem vídeo ou bibliotecas externas. */
(() => {
  const canvas=document.querySelector('.hero-background');
  if(!canvas)return;
  const hero=canvas.closest('.hero');
  const assetRoot=new URL('.',document.currentScript.src);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const mobile=matchMedia('(max-width:760px)');
  let gl,program,ready=false,failed=false,loading=false,inView=true,raf=0,lastDraw=0,elapsed=0;
  let timeLocation,movingLocation,scaleLocation,offsetLocation;
  const vertexSource="attribute vec2 p;varying vec2 uv;uniform vec2 cropScale;uniform vec2 cropOffset;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);uv=uv*cropScale+cropOffset;gl_Position=vec4(p,0.,1.);}";
  const fragmentSource="precision highp float;varying vec2 uv;uniform sampler2D photo;uniform sampler2D masks;uniform sampler2D softPhoto;uniform sampler2D flowTex;uniform float time;uniform float moving;\nvec3 pic(vec2 p){return texture2D(photo,clamp(p,vec2(.001),vec2(.999))).rgb;}\nfloat ell(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.65,1.,length((p-c)/r));}\nvoid main(){vec2 p=uv;vec3 mask=texture2D(masks,p).rgb;vec3 base=pic(p);float t=time;\n// Surface flow remains inside the lake; rocks and lilies are excluded by the mask.\nvec2 ripple=vec2(sin(p.y*110.-t*1.1+sin(p.x*17.))*2.65,sin(p.y*155.-t*1.45+p.x*23.)*1.85)/vec2(1672.,941.);\nvec3 water=pic(p+ripple);float glint=sin(p.y*640.-t*2.2+sin(p.x*45.))*sin(p.x*170.+t*.4);water+=vec3(.015,.023,.026)*glint*smoothstep(.18,.65,dot(base,vec3(.3,.5,.2)));\nvec3 c=mix(base,water,mask.g*moving);\n// A seamless detail texture travels down from the crest, with gradual acceleration.\nfloat crest=190.-clamp(p.x*1672.-1110.,0.,180.)*.31;\nfloat distanceDown=max(0.,p.y*941.-crest);\nfloat travel=log(1.+distanceDown*.0035)/.0035;\nvec2 flowUV=vec2(clamp((p.x*1672.-1054.)/256.,.002,.998),fract((travel-t*43.)/256.));\nvec3 detail=(texture2D(flowTex,flowUV).rgb-.5)/1.8;\nvec3 stream=texture2D(softPhoto,p).rgb+detail*1.18;\nc=mix(c,stream,mask.r*.96*moving);\n// Foliage moves less than two pixels, independently of the waterfall.\nvec2 leaf=vec2(sin(t*.66+p.y*12.)*4.8,sin(t*.54+p.x*9.)*1.75)/vec2(1672.,941.);c=mix(c,pic(p+leaf),mask.b*moving);\n// The floating flower and its pad rock gently together, anchored to the water.\nfloat lily=ell(p,vec2(.748,.818),vec2(.146,.088));float small=ell(p,vec2(.414,.728),vec2(.038,.028));float tiny=ell(p,vec2(.527,.69),vec2(.025,.023));float f=max(lily,max(small,tiny));\nvec2 bob=vec2(sin(t*.61)*3.2,sin(t*.76)*3.8)/vec2(1672.,941.);c=mix(c,pic(p-bob*f),f*moving);\n// Slow canopy light: illumination changes without moving the rocks or adding layers.\nfloat canopy=sin(p.x*8.+p.y*5.-t*.34)*.065+sin(p.x*5.-p.y*7.+t*.24)*.035;\nfloat shaft=exp(-pow((p.x-(.72-p.y*.17+sin(t*.19)*.045))*4.,2.));\nc*=1.+canopy;\nc+=vec3(.013,.023,.029)*shaft*(.5+.5*sin(t*.22));\ngl_FragColor=vec4(c,1.);}";
  function stop(){cancelAnimationFrame(raf);raf=0;lastDraw=0;}
  function fallback(){failed=true;ready=false;stop();canvas.classList.remove('is-ready');hero.classList.remove('is-hero-active');window.dispatchEvent(new Event('lysen:scene-fallback'));}
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error('Shader indisponível');}
    return s;
  }
  async function texture(file,unit,name){
    const image=new Image();image.src=new URL(file,assetRoot).href;await image.decode();
    if(failed)return;
    gl.activeTexture(gl.TEXTURE0+unit);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
    gl.uniform1i(gl.getUniformLocation(program,name),unit);
  }
  function resize(){
    if(!ready||failed)return;
    const width=hero.clientWidth,height=hero.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(devicePixelRatio||1,1.5,1920/width,1080/height);
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);
    const cover=Math.max(width/1672,height/941);
    const sx=width/(1672*cover),sy=height/(941*cover);
    gl.uniform2f(scaleLocation,sx,sy);
    gl.uniform2f(offsetLocation,(1-sx)*(mobile.matches?.72:.5),(1-sy)*.5);
    draw();
  }
  function draw(){gl.uniform1f(timeLocation,elapsed);gl.uniform1f(movingLocation,1);gl.drawArrays(gl.TRIANGLES,0,6);}
  function frame(now){
    if(!ready||failed||!inView||document.hidden||reduced.matches){stop();return;}
    if(now-lastDraw>=32){elapsed+=lastDraw?Math.min((now-lastDraw)/1000,.08):0;lastDraw=now;draw();}
    raf=requestAnimationFrame(frame);
  }
  async function initialize(){
    if(loading||ready||failed||reduced.matches)return;
    loading=true;
    try{
      gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
      if(!gl){fallback();return;}
      program=gl.createProgram();
      gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));
      gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL indisponível');
      gl.useProgram(program);
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
      const position=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
      timeLocation=gl.getUniformLocation(program,'time');movingLocation=gl.getUniformLocation(program,'moving');
      scaleLocation=gl.getUniformLocation(program,'cropScale');offsetLocation=gl.getUniformLocation(program,'cropOffset');
      await Promise.all([texture('banner2.webp',0,'photo'),texture('banner-motion-mask.png',1,'masks'),texture('banner-motion-soft.webp',2,'softPhoto'),texture('banner-motion-flow.png',3,'flowTex')]);
      if(failed)return;
      ready=true;resize();refresh();window.dispatchEvent(new Event('lysen:scene-ready'));
    }catch{fallback();}finally{loading=false;}
  }
  function refresh(){
    hero.classList.toggle('is-hero-active',ready&&!failed&&inView&&!document.hidden&&!reduced.matches);
    if(reduced.matches||failed){stop();canvas.classList.remove('is-ready');window.dispatchEvent(new Event('lysen:scene-fallback'));return;}
    if(!ready){if(inView&&!document.hidden)initialize();return;}
    canvas.classList.add('is-ready');
    if(inView&&!document.hidden){if(!raf){lastDraw=0;raf=requestAnimationFrame(frame);}}
    else stop();
  }
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting&&entries[0].intersectionRatio>.01;refresh();},{threshold:[0,.01]}).observe(hero);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(hero);
  else addEventListener('resize',resize,{passive:true});
  mobile.addEventListener('change',resize);
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
})();
