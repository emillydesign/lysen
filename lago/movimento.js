const $=q=>document.querySelector(q),main=$('main'),bg=$('#pond'),atlas=$('#plants'),water=$('#water'),garden=$('#garden'),c=garden.getContext('2d'),hero=$('.hero'),pause=$('#toggle'),cta=$('.invitation'),home=$('.home')
const {sin,cos,PI,sqrt,min,max,abs,exp,random}=Math,TAU=2*PI
let W,H,D,S,X,Y,n,tex,gl,program,objects=[],motes=[],t=0,then=0,mouseX=0,mouseY=0,mx=0,my=0
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches

// Articulated dorsal meshes in a transparent underwater render target.
let swimPass
function setupKoi(){
 const g=gl,screen=g.getParameter(g.ARRAY_BUFFER_BINDING),fish=g.createProgram()
 function compile(type,src){
 const sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh)
 if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
 g.attachShader(fish,sh)
 }
 compile(g.VERTEX_SHADER,`precision highp float;
 attribute vec4 bone;attribute vec2 station;
 uniform vec2 bounds;uniform vec4 param;uniform vec3 atlasRow;
 varying vec2 texcoord;varying vec3 lighting;
 void main(){
 float s=station.x, v=station.y;
 float r=param.x,beat=param.y,depth=param.z,bank=param.w;
 vec2 across=vec2(-bone.w,bone.z);
 float girth=.093*(1.-.76*smoothstep(.36,.82,s))*sqrt(max(.0,1.-pow(max(.0,1.-s/.205),2.)));
 float f=smoothstep(.074,.105,abs(v))*(1.-smoothstep(.264,.31,s))*smoothstep(.12,.178,s);
 float tail=smoothstep(.785,.955,s);
 float stroke=sin(beat*.53+sign(v)*.44-13.*s+abs(v)*9.);
 float lateral=v*(1.-f*(.13+.11*stroke)-tail*(.05+.06*cos(beat-6.8)));
 float rib=clamp(v/max(.008,girth),-1.,1.);
 float z=girth*sqrt(max(0.,1.-rib*rib))*.96;
 z+=f*(.019*stroke-.022)+tail*.009*sin(beat-6.9+v*4.);
 float roll=bank+.082*sin(beat-4.1*s);
 float side=lateral*cos(roll)-z*sin(roll);
 float up=z*cos(roll)+lateral*sin(roll);
 vec2 pos=bone.xy+r*(side*across+bone.zw*f*(.008+.011*stroke)+vec2(.038,-.08)*up);
 gl_Position=vec4(2.*pos/bounds-1.,-up,1.);
 texcoord=vec2(14.+s*1227.,clamp(atlasRow.x+v*1227.,atlasRow.y,atlasRow.z))/1254.;
 float sideLight=dot(across,vec2(-.6,-.8))*rib;
 lighting=vec3(.88+up*1.58+.115*sideLight+.045*f*stroke,depth,1.-f*.31-tail*.19);
 }`)
 compile(g.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D scales;
 varying vec2 texcoord;varying vec3 lighting;
 void main(){
 vec4 skin=texture2D(scales,texcoord);
 if(skin.a<.12)discard;
 float depth=lighting.y;
 float a=smoothstep(.12,.95,skin.a)*lighting.z*(.984-.31*depth-.186*smoothstep(.42,.95,depth));
 vec3 pigment=skin.rgb*lighting.x*vec3(1.08-.38*depth,1.-.16*depth,.95-.06*depth);
 pigment+=vec3(.005,.063,.084)*(.55+depth);
 gl_FragColor=vec4(pigment*a,a);
 }`)
 g.bindAttribLocation(fish,0,'bone');g.bindAttribLocation(fish,1,'station');g.linkProgram(fish)
 if(!g.getProgramParameter(fish,g.LINK_STATUS))throw Error(g.getProgramInfoLog(fish))
 const loc=k=>g.getUniformLocation(fish,k)
 const params=loc('param'),bounds=loc('bounds'),row=loc('atlasRow')
 function texture(unit){
 g.activeTexture(g.TEXTURE0+unit);const obj=g.createTexture();g.bindTexture(g.TEXTURE_2D,obj)
 for(let dim of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,dim,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return obj
 }
 texture(6);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,$('#koi'))
 const layer=texture(7),fb=g.createFramebuffer()
 g.uniform1i(g.getUniformLocation(program,'swimmers'),7)
 g.useProgram(fish);g.uniform1i(loc('scales'),6)
 let w=0,h=0
 const cols=72,rows=32,verts=new Float32Array((cols+1)*(rows+1)*6),faces=[]
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 let a=i*(rows+1)+j,b=a+rows+1
 faces.push(a,b,a+1,b,a+1,b+1)
 }
 const ib=g.createBuffer(),vb=g.createBuffer()
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),g.STATIC_DRAW)
 const shoal=[
 {id:0,length:.238,row:[236,3,438],deep:.19},
 {id:1,length:.176,row:[638,441,844],deep:.38},
 {id:2,length:.217,row:[1051,846,1252],deep:.30},
 {id:3,length:.187,row:[1051,846,1252],deep:.46},
 {id:4,length:.21,row:[236,3,438],deep:.24},
 {id:5,length:.181,row:[638,441,844],deep:.39}]
 function swim(o){
 const k=o.id,phase=2.3*k,swell=.5+.5*sin(t*(.215+.014*k)+phase+.53*sin(.114*t+phase))
 const depth=o.deep-.098+.19*swell+(.27+.105*(k%2))*swell**3
 function track(time){
 const a=3.39+k*TAU/6+.056*time+.142*sin(.094*time+phase)+.031*sin(.365*time+phase)
 const rx=.744+.029*sin(.165*time+phase),ry=.392+.015*cos(.133*time+phase)
 const x=rx*cos(a)+.028*cos(3*a)+.018*sin(.184*time+phase)
 const sideBend=(.5+.5*cos(.086*time+phase))*(.5+.5*sin(.18*time+phase))
 const y=ry*sin(a)+.013*sin(3*a)+.025*sin(2*a+.102*time+phase)+.027*cos(phase+.063*time)
 return [W*(.5+x),H*(.5+y*(1-.34*sideBend*Math.exp(-(((Math.abs(x)-.4)/.17)**2))))]
 }
  const [cx,cy]=track(t),[xx,yy]=track(t+.08),[bx,by]=track(t-.08)
 const vx=(xx-bx)/.16,vy=(yy-by)/.16
 const ax=(xx+bx-2*cx)/.0064,ay=(yy+by-2*cy)/.0064
 const heading=Math.atan2(-vy,-vx)
 const r=S*o.length*(1.05-.172*depth)
 const pace=t*(3.84+(k%3)*.31)+phase+sin(t*.73+phase)*1.26
 const effort=.49+.22*cos(.73*t+phase)+.21*min(1,Math.hypot(vx,vy)/45)+.072*sin(t*1.55+phase)
 const curve=1.24*Math.tanh((vx*ay-vy*ax)*r/(1.24*Math.pow(max(13,Math.hypot(vx,vy)),3)))
 let x=cx-W*px*.32-cos(heading)*r*.29
 let y=cy-H*py*.035-sin(heading)*r*.29
 let cursor=0,prevX=0,prevY=0
 for(let i=0;i<=cols;i++){
 const u=i/cols
 const wave=effort*(.043+.59*u*u+.16*u**5)*sin(pace-7.15*u)
 const angle=heading+wave-curve*(u-.29)*.86
 const dx=cos(angle),dy=sin(angle)
 if(i){x+=r*(dx+prevX)/2/cols;y+=r*(dy+prevY)/2/cols}
 prevX=dx;prevY=dy
 for(let j=0;j<=rows;j++){
 verts[cursor++]=x;verts[cursor++]=y;verts[cursor++]=dx;verts[cursor++]=dy
 verts[cursor++]=u;verts[cursor++]=(j/rows-.5)*.37
 }
 }
 finWake(k,x,y,Math.atan2(prevY,prevX),pace,depth,r)
 g.uniform4f(params,r,pace,depth,.115*curve);g.uniform3fv(row,o.row)
 g.bufferData(g.ARRAY_BUFFER,verts,g.DYNAMIC_DRAW);g.drawElements(g.TRIANGLES,faces.length,g.UNSIGNED_SHORT,0)
 }
 swimPass=()=>{
 g.bindFramebuffer(g.FRAMEBUFFER,fb)
 if(w!==water.width||h!==water.height){
 w=water.width;h=water.height
 g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,layer)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,layer,0)
 }
 g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)
 g.useProgram(fish);g.uniform2f(bounds,W,H)
 g.bindBuffer(g.ARRAY_BUFFER,vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib)
 g.enableVertexAttribArray(1);g.vertexAttribPointer(0,4,g.FLOAT,false,24,0);g.vertexAttribPointer(1,2,g.FLOAT,false,24,16)
 for(const o of shoal)swim(o)
 g.disableVertexAttribArray(1);g.bindFramebuffer(g.FRAMEBUFFER,null)
 g.useProgram(program);g.bindBuffer(g.ARRAY_BUFFER,screen);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.activeTexture(g.TEXTURE1)
 }
 g.activeTexture(g.TEXTURE1);g.useProgram(program)
}

function setup(){
 gl=water.getContext('webgl',{alpha:false,antialias:false})
 if(!gl)return
 program=gl.createProgram()
 function attach(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 attach(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=vec2(.5+.5*p.x,.5-.5*p.y);gl_Position=vec4(p,0.,1.);}')
 attach(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;uniform sampler2D noiseMap,surface;uniform vec2 crop,delta,view;uniform float clock,power;
uniform sampler2D tree,sunlight,skyMap,swimmers;
 // Only the bright cloud in the open sky contributes to this travelling layer.
 float cloudAt(vec2 q){
 q.x=fract(q.x);

 vec2 st=vec2(.638,.292)+(q-vec2(.5,.5))*vec2(.64,.63);
 vec3 sampleSky=texture2D(skyMap,st).rgb;
 vec2 edge=abs((st-vec2(.638,.292))/vec2(.115,.151));
 float feather=1.-smoothstep(.42,1.,length(edge));
 float coverage=smoothstep(.31,.95,min(sampleSky.r,sampleSky.b));
 if(sampleSky.b<.76 && feather>0.){
 vec3 clear=texture2D(skyMap,clamp(st,vec2(.588,.229),vec2(.666,.35))).rgb;
 coverage=smoothstep(.31,.95,clear.r);
 }
 return .83*feather*coverage;
 }
 vec4 bough(vec2 local,float phase,float tilt){
 float breeze=.027*sin(clock*1.12+phase)+.009*sin(clock*1.93+phase*3.);
 float hinge=tilt+breeze;
 vec2 p=mat2(cos(hinge),-sin(hinge),sin(hinge),cos(hinge))*local+vec2(0.,.57);
 float arm=smoothstep(.10,.96,p.x);
 float twig=sin(clock*1.74+phase+4.*p.y-2.*p.x);
 p+=arm*vec2(.009*twig,.018*twig+.009*sin(clock*2.37+9.*p.y));
 float flutter=sin(clock*3.15+phase+31.*p.x+7.*sin(9.*p.y))+sin(47.*p.y-clock*2.66);
 p+=arm*vec2(.0018,.0024)*flutter;
 if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)return vec4(0.);
 vec4 canopy=texture2D(tree,p);
 float ink=dot(canopy.rgb,vec3(.23,.65,.12));
 vec3 wash=mix(vec3(.025,.119,.15),vec3(.25,.56,.39),smoothstep(.10,.53,ink));
 wash=mix(wash,vec3(.78,.83,.44),smoothstep(.48,.91,ink));
 canopy.rgb=mix(canopy.rgb*vec3(.55,.83,.92),wash,.67)*(.84+.06*twig+.052*flutter+.095*sin(17.*p.x-12.*p.y+clock*.81));
 return canopy;
 }
 vec2 field(vec2 point){
 vec2 f=fract(point);
 return texture2D(noiseMap,(floor(point)+f*f*(3.-2.*f)+.5)/256.).rg-.5;
 }
 vec2 gradientAt(vec2 st){
 vec4 s=texture2D(surface,st);
 return (s.rg-128./255.)+(s.ba-128./255.)/256.;
 }
 vec2 softGradient(vec2 st){
 vec2 p=st/delta-.5;
 vec2 f=fract(p),r=1.-f;
 vec2 a=r*r*r/6.,d=f*f*f/6.;
 vec2 b=(4.-6.*f*f+3.*f*f*f)/6.;
 vec2 c=(4.-6.*r*r+3.*r*r*r)/6.;
 vec2 w=a+b;
 vec2 lo=(floor(p)-.5+b/w)*delta;
 vec2 hi=(floor(p)+1.5+d/(c+d))*delta;
 return mix(mix(gradientAt(hi),gradientAt(vec2(lo.x,hi.y)),w.x),
 mix(gradientAt(vec2(hi.x,lo.y)),gradientAt(lo),w.x),w.y);
 }
 void main(){
 float edge=smoothstep(.115,.41,length((uv-.5)*vec2(1.13,1.)));
 float radiance=.75*mix(.29,1.,edge);
 vec2 world=uv+view*(.57/.093);
 vec2 slope=softGradient(uv)*power;
 vec2 v=world/delta;
 float gust=.7*sin(9.*world.x+4.*world.y-clock*.61)+.3*sin(16.*world.x-7.*world.y-clock*.97);
 vec2 ray=(uv-.5)*crop*vec2(1.778,1.)+view*vec2(6.1,3.8);
 // A travelling wind field modulates several wave lengths with independent phases.
 vec2 flowUV=world*crop*vec2(1.778,1.)-vec2(.041,0.)*clock;
 vec2 stream=v+slope*15.;
 vec2 swellField=field(flowUV*vec2(3.1,5.3));
 vec2 st=flowUV+.019*swellField+.0007*slope;
 float bend=sin(dot(st,vec2(31.,12.))-clock*.66);
 float swell=sin(dot(st,vec2(46.,-19.))-clock*.83+.38*bend);
 float crosswave=sin(dot(st,vec2(57.,36.))-clock*.72);
 float ripple=sin(dot(st,vec2(87.,-8.))-clock*.56+.67*crosswave);
 float grain=sin(dot(st,vec2(122.,44.))-clock*.4+.53*swell);
 vec2 cap=field(st*vec2(29.,18.)+clock*.029)+.46*field(st*vec2(65.,37.)-clock*.054);
 vec2 wind=vec2(.17*bend+.15*swell+.10*crosswave+.078*ripple+.047*grain,.064*bend-.066*swell+.076*crosswave-.016*ripple+.021*grain);
 float shelter=smoothstep(-.65,.83,gust+.55*swellField.y);
 vec2 normal=(wind+.16*cap)*(.48+.54*shelter)+slope*3.8;
 vec2 tilt=normal+.08*cap;
 vec2 a=ray;
 vec2 veil=field(a*1.85);
 vec2 canopyNoise=field(a*3.3+veil*.64);
 float gold=exp(-3.8*length(a-vec2(-.76,.21)));
 float cool=exp(-3.5*length(a-vec2(.51,-.21)));
 float azure=exp(-5.*abs(a.y+.46*a.x+.12*sin(a.x*5.)+veil.y*.3));
 vec3 waterColor=mix(vec3(.19,.422,.579),vec3(.476,.752,.86),clamp(.45+canopyNoise.x*.22-veil.y*.68,0.,1.));
 vec2 skyUV=.5+vec2(.746,-.746)*((uv-.5)*crop+view*1.24);
 // The cloud banks travel east. Keep wind ripples and pointer wakes independent.
 // Broad swells and fine wavelets change the direction of reflected rays.
 vec2 surfacePt=flowUV+.016*swellField+.0016*slope;
 vec2 wavelet=field(surfacePt*vec2(13.,38.)+vec2(.05,-.155)*clock);
 vec2 lace=field(surfacePt*vec2(31.,92.)+wavelet*.58+vec2(.16,.23)*clock);
 vec2 fine=field(surfacePt*vec2(52.,171.)+lace*.47+vec2(.09,-.27)*clock);
 float crestSlope=.68*wavelet.y+.29*lace.x+.116*fine.y+.55*wind.y;
 vec2 facets=vec2(wind.x+.19*wavelet.x+.075*lace.y,crestSlope)*(.58+.52*shelter);
 vec2 skyShift=facets*vec2(.011,.027);
 vec2 shimmer=vec2(skyShift.x,-skyShift.y)+slope*vec2(.0342,.0912);
 vec2 air=skyUV+shimmer-vec2(.0044*clock,0.);
 vec2 q=air*vec2(6.2,10.1);
 vec2 vapor=field(q);
 vec2 draft=air+vapor*.023;
 float clouds=cloudAt(vec2(draft.x+.142,draft.y-.204));
 clouds+=.84*cloudAt(vec2(draft.x-.138,.805-draft.y));
 clouds+=.69*cloudAt(vec2(draft.x+.566,draft.y-.024));
 float wisp=vapor.r+.51*field(q*2.13+vapor*.47).r+.245*field(q*4.6).r+.126*field(q*9.31).r+.068*field(q*19.5).r;
 float density=clamp(.78*clouds+.55*smoothstep(.01,.52,wisp)+.13*smoothstep(-.29,.35,wisp),0.,1.);
 // Refraction affects the submerged fish before the sky and tree reflections.
 vec2 fishUV=uv+delta*(tilt*1.48+facets*vec2(.41,1.13)+vec2(.06*grain,.04*ripple)+slope*2.8);
 vec2 blur=delta*.20;
 vec4 koi=.52*texture2D(swimmers,fishUV)+.12*(texture2D(swimmers,fishUV+blur)+texture2D(swimmers,fishUV-blur)+texture2D(swimmers,fishUV+vec2(blur.x,-blur.y))+texture2D(swimmers,fishUV+vec2(-blur.x,blur.y)));
 waterColor=waterColor*(1.-koi.a)+koi.rgb*vec3(.989,1.,1.02);
 density=mix(.32,density*.63,.52+.48*edge);
 float incidence=smoothstep(-.33,.41,facets.y-.42*facets.x+.046*grain);
 vec3 openSky=mix(vec3(.288,.566,.783),vec3(.985,.994,1.),density);
 vec3 reflected=openSky*vec3(.97,.99,1.);
 float weightSky=.236+.063*gold+.045*cool+.137*incidence;
 waterColor=mix(waterColor,reflected,clamp(weightSky*(1.-.48*koi.a),.10,.51));
 waterColor+=(vec3(.121,.096,.058)*gold+vec3(.052,.044,.028))*(1.-.65*koi.a);
 // Each bank has its own unshared area. Use one silhouette per pixel.
 vec2 camera=view/.093;
 vec2 p=uv+camera*.455+skyShift*.69+delta*((normal-slope*3.8)*vec2(.36,.61)+slope*vec2(3.382,5.7)+vec2(.04*grain,.055*ripple));
 // Match the reflected canopy's world scale on portrait displays.
 float shape=min(1.,crop.x*1.26);
 float driftY=camera.y*.455*(1.-shape);
 float above=(p.y-driftY)/shape;
 float below=(1.-p.y+driftY)/shape;
 float right=step(.5,p.x);
 float x=min(p.x,1.-p.x);
 // Whole reflected branches. Each origin lies beyond the camera travel.
 // Allow room for the full wind excursion; never mask individual tips.
 vec2 topRoot=mix(vec2(-.540,-.135),vec2(-.523,-.062),right);
 vec2 topSize=mix(vec2(.924,1.300),vec2(.865,1.278),right);
 vec2 lowRoot=mix(vec2(-.554,-.074),vec2(-.543,-.149),right);
 vec2 lowSize=mix(vec2(.890,1.267),vec2(.933,1.312),right);
 vec4 upper=bough((vec2(x,above)-topRoot)/topSize,.47+right*2.5,mix(.095,-.026,right));
 vec4 lower=bough((vec2(x,below)-lowRoot)/lowSize,2.73+right*3.,mix(.028,.117,right));
 vec3 tintLeaves=vec3(.056,.101,.224);
 float reflectance=(.184+.145*incidence+.018*bend)*(1.-.39*koi.a);
 waterColor=mix(waterColor,upper.rgb+tintLeaves,upper.a*reflectance);
 waterColor=mix(waterColor,lower.rgb+tintLeaves,lower.a*reflectance);
 // Fine glints along moving wave fronts, seen against the dark reflection.
 vec2 lightUV=.5+ray*vec2(.38,.66)+delta*(tilt*.57+slope*4.)+.021*field(ray*4.7+clock*.042);
 float focus=texture2D(sunlight,lightUV).r;
 float halo=texture2D(sunlight,lightUV+vec2(.0009,.0016)).r;
 float streak=max(0.,focus-.15)*.8+max(0.,halo-.16)*.2;
 float patch=smoothstep(-.36,.45,canopyNoise.y+veil.x*.55+.16*gust);
 vec3 tint=mix(vec3(.64,.84,1.),vec3(1.,.94,.61),gold);
 float broken=smoothstep(.02,.44,.52*field(ray*vec2(11.,19.)+clock*.11).g+.33*field(ray*vec2(24.,48.)-clock*.13).x+.22*patch+.14*gust);
 float ribbon=pow(streak,1.35)*broken;
 waterColor+=radiance*tint*ribbon*(.11+.19*patch+.27*gold+.15*cool+.34*koi.a);
 // Broken skylight across foliage, open water and submerged backs alike.
 float glancing=facets.y-.29*facets.x+.048*lace.y+.021*fine.x;
 float silver=smoothstep(.18,.43,glancing)*(.42+.58*shelter);
 float pinpoint=smoothstep(.336,.49,glancing+.095*fine.y);
 waterColor+=radiance*(vec3(.73,.92,1.)*silver*(.132+.055*patch+.13*koi.a)+vec3(1.,.978,.875)*pinpoint*.30);
 waterColor+=vec3(.052,.066,.075)*glancing;

 float seam=dot(wind+cap*.21,vec2(-.93,.36));
 waterColor+=radiance*vec3(.84,.92,.69)*smoothstep(.25,.53,seam)*broken*(.068+.24*gold);
 float facing=dot(tilt,vec2(-.58,-.82));
 float crest=smoothstep(.38,.95,facing);
 float fleck=sin(dot(stream,vec2(.52,1.38))+grain*1.7+bend-clock*1.28);
 float micro=dot(field(flowUV*vec2(113.,254.)+tilt*.62),vec2(.23,.31));
 float touch=smoothstep(.008,.075,length(slope));
 float shine=mix(facing+.032*grain+.3*micro,1.12*facing+.067*grain+.09*fleck+.8*micro,touch);
 float glint=smoothstep(.68,1.04,shine);
 float sunFlash=smoothstep(.95,1.23,shine);
 vec3 light=vec3(.68,.85,1.)*(.034*max(facing,0.)+crest*.055)+vec3(1.,.99,.84)*(glint*.27+sunFlash*.728)*(.16+.96*gold+.32*cool+.17*azure);
 float wake=dot(slope,vec2(-.58,-.82));
 vec3 color=waterColor*(1.+.116*facing+.016*gust+.58*wake)+light+vec3(.30,.421,.54)*max(0.,wake);
 gl_FragColor=vec4(color,1.);}`)
 gl.bindAttribLocation(program,0,'p');gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('shader');gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 let pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
 gl.activeTexture(gl.TEXTURE4+1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(let dim of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dim,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,$('#sky'));gl.uniform1i(gl.getUniformLocation(program,'skyMap'),5)
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(let dim of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dim,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,$('#tree'));gl.uniform1i(gl.getUniformLocation(program,'tree'),3)
 ;['noiseMap','surface'].forEach((name,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);if(!i){
 const data=new Uint8Array(256*256*4)
 let seed=717
 for(let j=0;j<data.length;j++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;data[j]=seed>>>24}
 for(let dim of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dim,gl.REPEAT)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
 }gl.uniform1i(gl.getUniformLocation(program,name),i)})
 prepareLight()
}
let lightPass
function prepareLight(){
 const screenBuffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
 const lens=gl.createProgram()
 function shader(stage,src){
 const sh=gl.createShader(stage);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(lens,sh)
 }
 shader(gl.VERTEX_SHADER,`precision highp float;
 attribute vec2 p; uniform float time; varying float energy;
 vec2 flow=vec2(0.);vec3 jac=vec3(1.,1.,0.);
 void wave(vec2 dir,float k,float amount,float phase,vec2 st){
 float f=k*dot(dir,st)+phase;
 flow+=dir*sin(f)*(amount/k);
 jac+=vec3(dir.x*dir.x,dir.y*dir.y,dir.x*dir.y)*amount*cos(f);
 }
 void main(){
 vec2 ext=vec2(17.6,9.9);
 vec2 u=p*ext;

 wave(vec2(.99,.14),5.1,.47,-.74*sin(time*.79+p.y*5.),u);
 wave(vec2(-.47,.883),6.7,.51,1.13*cos(time*.57+p.x*4.)+1.1,u);
 wave(vec2(.68,.733),8.8,.40,1.06*sin(time*.81)+4.6,u);
 wave(vec2(.29,-.957),9.6,.31,-time*.53,u);
 wave(vec2(.94,-.341),13.5,.22,time*.68+2.,u);
 wave(vec2(.83,.558),17.4,.13,-time*.62,u);
 wave(vec2(-.32,.947),22.3,.096,time*.53,u);
 float det=abs(jac.x*jac.y-jac.z*jac.z);
 energy=.217/(.187+det);
 gl_Position=vec4(2.*(p+flow/ext)-1.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision mediump float; varying float energy;void main(){gl_FragColor=vec4(energy);}`)
 gl.bindAttribLocation(lens,0,'p');gl.linkProgram(lens)
 if(!gl.getProgramParameter(lens,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(lens))
 const grid=[],indices=[],cols=336,rows=190
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 grid.push(i/cols*1.08-.04,j/rows*1.08-.04)
 if(i&&j){let k=j*(cols+1)+i;indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)}
 }
 const vertices=gl.createBuffer(),faces=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(grid),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 gl.activeTexture(gl.TEXTURE4);let texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1600,900,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(let dim of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dim,gl.CLAMP_TO_EDGE)
 const frame=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE1);gl.bindBuffer(gl.ARRAY_BUFFER,screenBuffer)
 gl.uniform1i(gl.getUniformLocation(program,'sunlight'),4)
 const time=gl.getUniformLocation(lens,'time')
 lightPass=()=>{
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,1600,900);gl.useProgram(lens)
 gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 gl.uniform1f(time,t);gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,water.width,water.height)
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,screenBuffer);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 }
}
let plantProgram,quad,mesh,units={},maps=[],count=0
function plantSetup(){
 if(!gl)return
 quad=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
 const prog=gl.createProgram()
 function stage(type,source){
 const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader)
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
 gl.attachShader(prog,shader)
 }
 stage(gl.VERTEX_SHADER,`precision highp float;
 attribute vec2 p; uniform vec2 screen,center;uniform float size,angle,radius,clock,wind,bob;
 varying vec2 uv;varying float shine;
 void main(){
 uv=p+.5;
 float d=length(p),a=atan(p.y,p.x+.00001);
 float flex=smoothstep(.06,max(.07,radius*.94),d)*(1.-smoothstep(radius*.94,radius+.034,d));
 float lift=wind*(.79+.25*cos(a+angle))+.32*sin(2.03*clock-6.*d+angle+1.7*cos(a*3.));
 float h=flex*lift;
 float pitch=.034*wind+.023*bob;
 float cs=cos(angle),sn=sin(angle);
 vec2 q=mat2(cs,sn,-sn,cs)*p;
 q.y*=mix(.968,1.,1.-smoothstep(.64,1.05,screen.x/screen.y))+pitch*.4;
 float edge=smoothstep(.28,.45,d);
 float curl=sin(9.*q.x+4.*q.y-clock*1.64+wind)*edge;
 q+=vec2(.016,.004)*h+vec2(pitch*q.y*.36,.0055*curl);
 q.y-=.009*flex*sin(4.*a+angle+clock*1.48)*wind;
 shine=h*.065+wind*.021+pitch*q.x+.081*curl;
 gl_Position=vec4((center+size*q)/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 }`)
 stage(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D plant;uniform float clock,angle,wind;varying vec2 uv; varying float shine;
 void main(){
 vec4 leaf=texture2D(plant,uv,-.17);
 float leafGreen=smoothstep(.015,.11,leaf.g-leaf.r);
 leaf.rgb=mix(leaf.rgb,leaf.rgb*vec3(.74,.86,.86)+vec3(.052,.078,.144)*leaf.a,leafGreen);
 vec2 offset=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*vec2(.011+.003*wind,.021+.004*wind);
 float shade=.29*texture2D(plant,uv-offset,3.1).a+.19*texture2D(plant,uv-offset*.4,1.6).a;
 float rim=texture2D(plant,uv+offset*.42,1.5).a;
 float sparkle=pow(max(0.,sin(gl_FragCoord.x*.087+sin(gl_FragCoord.y*.15+clock)-clock*2.61)),5.);
 vec4 waterline=vec4(vec3(.032,.102,.175)*shade,shade);
 waterline+=vec4(.64,.82,.93,.72)*rim*(.13+.32*sparkle);
 gl_FragColor=vec4(leaf.rgb*(1.+shine),leaf.a)+waterline*(1.-leaf.a);
 }`)
 gl.bindAttribLocation(prog,0,'p');gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 const pts=[],N=32
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let i of [0,1,2,2,1,3])pts.push((x+i%2)/N-.5,(y+(i>>1))/N-.5)
 count=pts.length/2;mesh=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW)
 gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
 for(const tile of groups){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=512
 const ctx=sheet.getContext('2d'),s=436/max(tile.width,tile.height)
 ctx.drawImage(tile,256-s*tile.width/2,256-s*tile.height/2,s*tile.width,s*tile.height)
 const map=gl.createTexture();maps.push(map);gl.bindTexture(gl.TEXTURE_2D,map)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D)
 }
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 gl.activeTexture(gl.TEXTURE1);gl.bindBuffer(gl.ARRAY_BUFFER,quad)
 for(const key of ['center','screen','size','angle','wind','bob','radius','clock','plant'])units[key]=gl.getUniformLocation(prog,key)
 plantProgram=prog
}
function paintPlant(o,x,y,bob,angle){
 gl.useProgram(plantProgram);gl.bindBuffer(gl.ARRAY_BUFFER,mesh)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,maps[o.i]);gl.uniform1i(units.plant,2)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 gl.uniform2f(units.center,x,y);gl.uniform2f(units.screen,W,H)
 gl.uniform1f(units.size,o.r*512/436);gl.uniform1f(units.angle,angle);gl.uniform1f(units.clock,t)
 gl.uniform1f(units.wind,o.wind);gl.uniform1f(units.bob,bob);gl.uniform1f(units.radius,[.336,.26,.235,.02,.02,.02,.02,.02,.02,.344][o.i])
 gl.drawArrays(gl.TRIANGLES,0,count)
 gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE1);gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
}
const groups=[]
const masks=[],Nmask=192
function makeMask(tile){
 const n=Nmask,can=document.createElement('canvas');can.width=can.height=n
 const ctx=can.getContext('2d'),s=148/max(tile.width,tile.height)
 ctx.drawImage(tile,96-tile.width*s/2,96-tile.height*s/2,tile.width*s,tile.height*s)
 const data=ctx.getImageData(0,0,n,n).data
 function distance(inside){
 const f=new Float32Array(n*n)
 for(let j=0;j<f.length;j++)f[j]=(data[4*j+3]>126)===inside?0:500
 for(const step of [1,-1]){
 for(let j=step===1?n+1:f.length-n-2;j>=n+1&&j<f.length-n-1;j+=step){
 const k=j-step*n
 f[j]=min(f[j],f[j-step]+1,f[k]+1,f[k-step]+1.414,f[k+step]+1.414)
 }}
 return f
 }
 const out=distance(true),ins=distance(false)
 for(let j=0;j<out.length;j++)out[j]-=ins[j]
 return out
}
function sample(f,x,y){
 const i=Math.floor(x),j=Math.floor(y),k=j*Nmask+i,u=x-i,v=y-j
 return (1-v)*((1-u)*f[k]+u*f[k+1])+v*((1-u)*f[k+Nmask]+u*f[k+Nmask+1])
}
function contact(o,p,x,y){
 const scale=148/p.r,cs=p.cs,sn=p.sn
 let depth=0,nx=0,ny=0
 const f=masks[p.i]
 for(let j=-2;j<=2;j++){
 const dx=x+o.tx*j*o.r*.365,dy=y+o.ty*j*o.r*.365
 const u=96+(dx*cs+dy*sn)*scale,v=96+(dy*cs-dx*sn)*scale/(W<H?1:.968)
 if(u<2||u>189||v<2||v>189)continue
 const depthHere=(abs(j)===2?.14:abs(j)===1?.277:.34)*o.r-sample(f,u,v)/scale
 if(depthHere<=depth)continue
 const a=sample(f,u+1,v)-sample(f,u-1,v),b=(sample(f,u,v+1)-sample(f,u,v-1))/(W<H?1:.968)
 const d=Math.hypot(a,b)
 if(d<.001)continue
 nx=(a*cs-b*sn)/d;ny=(b*cs+a*sn)/d;depth=depthHere
 }
 return depth?[depth,nx,ny]:null
}
function prepare(){
 const zones=[[0,0,512,504],[512,0,512,504],[1024,0,512,504],[0,512,512,512],[1024,512,512,512],[0,512,512,512],[38,893,365,344],[430,898,387,327],[870,896,363,335],[512,512,512,512]]
 for(const [x,y,w,h] of zones){
 const tile=document.createElement('canvas');tile.width=w;tile.height=h
 const z=tile.getContext('2d')
 z.drawImage(groups.length<6||groups.length===9?atlas:$('#petals'),-x,-y)
 if(groups.length>=6&&groups.length<9){
 const petal=document.createElement('canvas');petal.width=82;petal.height=76
 const ctx=petal.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(tile,0,0,82,76)
 groups.push(petal)
 }else {masks[groups.length]=makeMask(tile);groups.push(tile)}
 }
}
function resize(){
 const oldW=W,oldH=H
 if(W===main.clientWidth&&H===main.clientHeight)return
 W=main.clientWidth;H=main.clientHeight;S=min(W,H);D=min(devicePixelRatio,2,3840/max(W,H))
 water.width=garden.width=W*D;water.height=garden.height=H*D;c.setTransform(D,0,0,D,0,0)
 let step=max(2,max(W,H)/512);X=Math.round(W/step);Y=Math.round(H/step);n=X*Y;fx=new Float32Array(n);fy=new Float32Array(n);tex=new Uint8Array(n*4);tex.fill(128);if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,X,Y,0,gl.RGBA,gl.UNSIGNED_BYTE,tex)
 if(gl){gl.viewport(0,0,water.width,water.height);let aspect=W/H*9/16
 for(let [k,x,y] of [['crop',min(1,aspect),min(1,1/aspect)],['delta',1/X,1/Y]])gl.uniform2f(gl.getUniformLocation(program,k),x,y)}
 objects=[]
 for(let lane=0;lane<4;lane++){
 const pitch=max(.36*S,min([.43,.45,.468,.42][lane]*W,.93*S)),count=Math.ceil((2.14*W+1.6*S)/pitch/2)*2
 const row=[-.405,.18,.817,1.409][lane]
 const offset=[.19,.79,.116,.76][lane]*W
 for(let j=-count/2;j<count/2;j++){
 const k=objects.length,id=(j+count)*5+lane
 const flower=j%2===0,i=flower?[2,1,0,9,0,2,9,1][(lane+Math.floor((j+count)/2)*3+8-(count/2*3)%8)%8]:[3,4,5,4][id%4]
 const r=S*(W<H?1.075:1)*(flower?.282+.039*cos(id*2.25):.16+.053*sin(id*.81))
 const span=pitch*count,lo=-.57*W-.64*S
 const speed=S*[.014,.015,.018,.016][lane]
 const x=lo+((offset+j*pitch+(flower?.014:.119)*pitch*sin(j*4.79+lane*3.61)+t*speed-lo)%span+span)%span
 const o={x,y:row*H,r,i,k,span,lo,speed,row,rad:r*(i===4?.555:.50),dx:0,dy:0,vx:0,vy:0,flowX:0,flowY:0,turn:0,roll:0}
 o.pad=!flower;o.lateral=0;o.phase=id*2.09
 if(i===4){
 o.r=.145*S;o.rad=.071*S
 for(const sign of [-1,1]){
 const r=S*(sign<0?.091:.076),k=objects.length
 const x2=lo+((x+sign*min(pitch*.39,S*(sign<0?.181:.267))-lo+span)%span)
 objects.push({...o,k,x:x2,i:sign<0?3:5,r,rad:.48*r,lateral:sign*.042,phase:id*3.2+sign*1.62})
 }
 }
 o.k=objects.length;objects.push(o)
 }
 }
 seedLeaves(oldW,oldH);draw()
}
let pointer=null,acc=0,fx,fy,patches=[],mileage=0
const thread={dots:[],distance:0,spacing:74,last:-1,index:0}
function airTrail(x,y,ax,ay,len){
 thread.distance+=len
 if(thread.distance<thread.spacing||t-thread.last<.18)return
 const i=++thread.index
 thread.distance=0
 thread.last=t
 thread.spacing=66+29*(1+sin(i*4.27))
 const back=min(len*.82,10)+5,side=5.5*sin(i*2.43)
 const a=x-back*ax-side*ay,b=y-back*ay+side*ax
 if(underPad(a,b))return
 const size=min(3.65,max(1.85,S*(.0039+.0011*sin(i*1.73))))
 thread.dots.push({x:(a+px*.32*W)/W,y:(b+py*.035*H)/H,born:t,life:.84+.145*sin(i*3.76),size:size/S,seed:i,cursor:true})
 if(i%5===2)thread.dots.push({x:(a-ax*7+ay*3)/W+px*.32,y:(b-ay*7-ax*3)/H+py*.035,born:t+.062,life:.66,size:size*.62/S,seed:i+2,cursor:true})
}
function wake(x,y,dx,dy,dt){

 const len=Math.hypot(dx,dy),ax=dx/len,ay=dy/len
 const strength=Math.min(1,len/(Math.max(7,dt)*.94))
 const step=5
 const start=step-mileage
 for(let i=start;i<=len;i+=step){
 const u=x-dx*(1-i/len),v=y-dy*(1-i/len)
 patches.push({x:u,y:v,ax,ay,born:t,s:strength})
 }
 airTrail(x,y,ax,ay,len)
 mileage=(mileage+len)%step
 stirLeaves(x,y,ax,ay,len)
 for(let o of objects){
 const rx=o.cx-px*W*.57-x,ry=o.cy-py*H*.57-y
 const along=min(len,max(0,-rx*ax-ry*ay))
 const reach=o.rad+min(63,S*.078)
 const d=Math.hypot(rx+along*ax,ry+along*ay)/reach
 if(d>=1)continue
 const drag=(1-d**3)**2*min(len,.9*reach)*(.84+.16*strength)
 o.flowX+=ax*drag;o.flowY+=ay*drag
 o.turn+=drag*(ax*ry-ay*rx)/reach
 }
}
function settle(o){
 o.x+=o.speed/60*(1+.13*breeze(o.x,o.y))
 if(o.x>o.lo+o.span)o.x-=o.span
 const cap= min(1,16/max(.001,Math.hypot(o.flowX,o.flowY)))
 const push=(o.pad?.135:.088)*cap
 const drag=o.pad?.895:.913
 o.vx=drag*o.vx+(1-drag)*(o.flowX*push-.019*o.dx)
 o.vy=drag*o.vy+(1-drag)*(o.flowY*push-.019*o.dy)
 o.dx+=o.vx;o.dy+=o.vy
 const maxTravel=S*(o.pad?.087:.065)
 const damp=min(1,maxTravel/max(.001,Math.hypot(o.dx,o.dy)))
 o.dx*=damp;o.dy*=damp
 o.torque=.86*(o.torque||0)+.14*min(10,max(-10,o.turn))
 o.roll=.977*o.roll+o.torque*(o.pad?.001:.00064)
 o.flowX*=.64;o.flowY*=.64;o.turn*=.64
}
let height,velocity,nextV
function surface(){
 if(!height||height.length!==n){
 height=new Float32Array(n);velocity=new Float32Array(n);nextV=new Float32Array(n);fx.fill(0);fy.fill(0)
 }
 if(!patches.length)return
 const scale=X/W
 for(const p of patches.splice(0)){

 const phase=p.x*.035+p.y*.046+t*2
 const width=scale*(12+3*p.s+1.4*sin(phase))
 const x=p.x*scale,y=p.y*scale
 const rad=3*width
 const force=(.155+.161*p.s)*scale/width
 for(let j=max(1,Math.floor(y-rad));j<min(Y-1,y+rad);j++){
 for(let i=max(1,Math.floor(x-rad));i<min(X-1,x+rad);i++){
 const l=(i-x)/width,h=(j-y)/width
 const side=h*p.ax-l*p.ay,along=l*p.ax+h*p.ay
 const d=along*along+side*side
 velocity[j*X+i]-=force*(exp(-.65*d)+.36*exp(-3*(along*along+(side-.84*cos(phase))**2)))
 }
 }
 }
}
// The pointer alone excites the interactive wake.
function advance(){
 if(!height)return
 for(let i=X;i<n-X;i++){
 if(i%X===0||i%X===X-1){nextV[i]=0;continue}
 let lap=height[i-1]+height[i+1]+height[i-X]+height[i+X]-4*height[i]
 let visc=velocity[i-1]+velocity[i+1]+velocity[i-X]+velocity[i+X]-4*velocity[i]
 nextV[i]=.938*velocity[i]+.31*lap+.058*visc
 }
 ;[velocity,nextV]=[nextV,velocity]
 for(let i=X;i<n-X;i++)height[i]=.994*height[i]+velocity[i]
 for(let i=X;i<n-X;i++){
 const a=height[i+1]-height[i-1],b=height[i+X]-height[i-X]
 const scale=.46/sqrt(.38+a*a+b*b)
 fx[i]=a*scale;fy[i]=b*scale
 }
}
function resetPointer(){pointer=null;mileage=0;thread.distance=0;mouseX=mouseY=0;rest()}
function glide(e){
 if(e.isPrimary===false)return
 const x=e.clientX,y=e.clientY,now=e.timeStamp
 if(!enabled&&e.pointerType==='mouse')edge(x,y,e.target)
 if(paused){pointer=null;return}
 mouseX=2*x/W-1;mouseY=2*y/H-1
 if(pointer){
 let dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy),dt=now-pointer.time
 if(d<.6)return
 if(dt>100)mileage=0
 if(dt>500)thread.distance=0
 if(d<S*.62)wake(x,y,dx,dy,min(85,max(1,dt)))
 }
 pointer={x,y,time:now}
}
const shimmer=document.createElement('canvas')
const ctx=shimmer.getContext('2d')
let foam
function softWater(){
 if(shimmer.width!==X||shimmer.height!==Y||!foam){shimmer.width=X;shimmer.height=Y;foam=ctx.createImageData(X,Y)}
 for(let k=X;k<n-X;k++){
 if(!fx[k]&&!fy[k]){foam.data[k*4+3]=0;continue}
 const slope=-.63*fx[k]-.89*fy[k]
 let p=k*4;foam.data[p]=slope>0?164:0;foam.data[p+1]=slope>0?197:19;foam.data[p+2]=slope>0?190:17;foam.data[p+3]=min(65,abs(slope)*275*gain)
 }
 ctx.putImageData(foam,0,0);c.imageSmoothingQuality="high";c.drawImage(shimmer,0,0,W,H)
}

const leaves=Array.from({length:52},(_,k)=>({k,vx:0,vy:0,spin:0,angle:k*2.4}))
function seedLeaves(oldW,oldH){
 for(const o of leaves){
 const k=o.k
 o.vert=false;o.dir=1
 o.r=max(8,S*(.016+.013*(.5+.5*sin(k*9.27))))
 o.speed=S*(.041+.025*(.5+.5*cos(k*1.83)))/60
 o.lane=[-.43,-.12,.066,.235,.74,.927,1.16,1.46][(k*3+Math.floor(k/8))%8]+.045*sin(13*k)
 if(oldW&&oldH){o.wx*=W/oldW;o.wy*=H/oldH;continue}
 let f=2.18*((k*.618034+.31)%1)-.59
 o.wx=W*(o.vert?o.lane:f);o.wy=H*(o.vert?f:o.lane)
 o.vx=o.vy=0
 }
}
function stirLeaves(x,y,ax,ay,len){
 const reach=min(96,max(54,S*.115))
 for(const o of leaves){
 const rx=o.x-x,ry=o.y-y
 const along=min(len,max(0,-rx*ax-ry*ay))
 const u=rx+along*ax,v=ry+along*ay
 const weight=1-(u*u+v*v)/(reach*reach)
 if(weight<=0)continue
 const push=weight*weight*min(len,reach*.72)*.035
 o.pxForce=(o.pxForce||0)+push*(ax+u/reach)
 o.pyForce=(o.pyForce||0)+push*(ay+v/reach)
 o.twist=(o.twist||0)+push*(ax*ry-ay*rx)/reach*.014
 }
}

function driftLeaves(){
 for(const o of leaves){
 const {k,vert,dir,r}=o
 const cross=vert?o.wx:o.wy
 const aim=(o.lane+.058*sin(t*.46+k)+(o.lane<.5?-1:1)*.112*exp(-(((o.wx/W-.5)/.245)**4)))*(vert?W:H)
 const wind=breeze(o.wx,o.wy)
 const forward=dir*o.speed*(1+.055*sin(t*.84+k)+.26*wind)
 const side=o.speed*(.10+.51*sin(o.wx/W*9+o.lane*7-t*.51)+.36*breeze(o.wx,o.wy))+max(-.28,min(.28,(aim-cross)*.003))
 const drift=enabled?1-.93*min(1,Math.hypot(liquid.x,liquid.y)*2.7):1
 o.vx=.91*o.vx+.09*drift*(vert?side:forward)
 o.vy=.91*o.vy+.09*drift*(vert?forward:side)
 if(o.extra&&t-o.entry<o.carry){
  const carry=(o.carry>1.1?.137:.083)*(1-(t-o.entry)/o.carry)
  o.vx+=carry*o.enterX;o.vy+=carry*o.enterY
 }
 const impulse=min(.22,.34/max(.001,Math.hypot(o.pxForce||0,o.pyForce||0)))
 o.vx+=impulse*(o.pxForce||0);o.vy+=impulse*(o.pyForce||0)
 o.spin=min(.037,max(-.037,o.spin+impulse*(o.twist||0)))
 o.pxForce=(o.pxForce||0)*.78;o.pyForce=(o.pyForce||0)*.78;o.twist=(o.twist||0)*.78
 const limit=max(1,Math.hypot(o.vx,o.vy)/2.35)
 o.vx/=limit;o.vy/=limit
 o.wx+=o.vx;o.wy+=o.vy
 o.angle+=o.spin+.006*breeze(o.wx,o.wy)+.003*sin(k*4.2);o.spin*=.932
 const bx=.65*W+S*.32+4*r,by=.65*H+S*.32+4*r
 if(o.wx< -bx||o.wx>W+bx||o.wy< -by||o.wy>H+by){
 if(vert){o.wx=W*o.lane;o.wy=dir>0?-by+1:H+by-1}
 else{o.wx=dir>0?-bx+1:W+bx-1;o.wy=H*o.lane}
 o.vx=o.vy=0
 }
 }
}
function separateFloaters(){
 for(let i=1;i<leaves.length;i++){
 const a=leaves[i]
 for(let j=0;j<i;j++){
 const b=leaves[j],x=a.wx-b.wx,y=a.wy-b.wy
 if(abs(x)>a.r+b.r||abs(y)>a.r+b.r)continue
 const gap=a.r*(.33+.55*abs(x*a.tx+y*a.ty)/(Math.hypot(x,y)||1))+b.r*(.33+.55*abs(x*b.tx+y*b.ty)/(Math.hypot(x,y)||1))
 if(abs(x)>=gap||abs(y)>=gap)continue
 const d=Math.hypot(x,y)
 if(d>=gap)continue
 const nx=d?x/d:1,ny=d?y/d:0
 const push=(gap-d)*.501
 a.wx+=nx*push;a.wy+=ny*push;b.wx-=nx*push;b.wy-=ny*push
 const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
 if(v>=0)continue
 const imp=-v*.63
 a.vx+=nx*imp;a.vy+=ny*imp;b.vx-=nx*imp;b.vy-=ny*imp
 const twist=max(-.02,min(.02,((a.vy-b.vy)*nx-(a.vx-b.vx)*ny)*.008))
 a.spin+=twist;b.spin-=twist
 }
 }
}
function breeze(x,y){return .7*sin(9*x/W+4*y/H-t*.61)+.3*sin(16*x/W-7*y/H-t*.97)}
function spacePads(){
 for(let pass=0;pass<12;pass++){
 let moved=false
 for(let i=0;i<objects.length;i++){
 const p=objects[i]
 for(let j=0;j<i;j++){
 const q=objects[j],x=p.cx-q.cx,y=p.cy-q.cy,gap=p.rad+q.rad+1
 if(abs(x)>=gap||abs(y)>=gap)continue
 const d=Math.hypot(x,y)
 if(d>=gap)continue
 const nx=x/(d||1),ny=y/(d||1),m=q.r*q.r/(p.r*p.r+q.r*q.r)
 const depth=gap-d,impact=min(0,(p.vx-q.vx)*nx+(p.vy-q.vy)*ny)
 p.cx+=nx*m*depth;p.cy+=ny*m*depth
 q.cx-=nx*(1-m)*depth;q.cy-=ny*(1-m)*depth
 p.vx-=nx*m*impact*1.38;p.vy-=ny*m*impact*1.38
 q.vx+=nx*(1-m)*impact*1.38;q.vy+=ny*(1-m)*impact*1.38
 moved=true
 }
 }
 if(!moved)break
 }
}
// O caminho se abre aos poucos conforme a câmera se aproxima dos serviços.
const serviceBounds={width:0,height:0}
function avoidPlants(){
 const view=max(0,min(1,(px-.20)/.72))
 const weight=view*view*(3-2*view)
 const halfWidth=min(W*.43,serviceBounds.width*.44)
 const halfHeight=min(H*.37,serviceBounds.height*.54)+.024*S
 for(const p of objects){
 const a=p.k*2.46+t*.65
 const central=exp(-(((p.x/W-.5)/.263)**6))
 const direction=p.row<.5?-1:1
 p.y=H*(p.row+direction*((.067+.015*min(1,S/H))*central+.024*sin(p.x/W*6.28+p.k*1.43)*(1-.76*central)))
 if(p.row>0&&p.row<1){
 const bound=H*.249+p.rad+.017*S
 const distance=abs(p.y-H*.5),a=max(0,min(1,(.248*W+p.rad-abs(p.x-W*.5))/(W*.066)))
 p.y+=direction*max(0,bound-distance)*a*a*(3-2*a)
 }
 const flow=breeze(p.x,p.y)
 const lag=.7*sin(9*p.x/W+4*p.y/H-t*1.34+.68)+.3*sin(16*p.x/W-7*p.y/H-t*2.07+.94)
 const sway=sin(t*.78-p.x/W*5-p.y/H*2)
 p.wind=flow
 p.cx=p.x+p.dx+S*(.006*sway+.003*lag+.003*sin(a*.61))
 p.cy=p.y+p.dy+S*(.010*cos(t*.78-p.x/W*5-p.y/H*2)+.006*lag+.005*cos(a*.94))
 if(p.pad){
 p.cx+=S*(.024*sin(t*.39+p.phase)+min(.072,.028*W/H)*cos(t*.106+p.phase*2.4))
 p.cy+=S*(p.lateral+.026*cos(t*.61+p.phase))
 }
 if(weight>0&&p.row>0&&p.row<1){
  const edge=abs(p.cx-W*1.07)-halfWidth
  const taper=max(0,min(1,1-edge/(p.rad+.12*S)))
  const shift=halfHeight+p.rad-abs(p.cy-H*.5)
  // A curva suave preserva o balanço e usa a mesma posição para as colisões.
  p.cy+=direction*weight*taper*taper*(3-2*taper)*.5*(shift+Math.hypot(shift,.025*S))
 }
 p.turnAngle=(p.pad?.19*sin(t*.44+p.phase):0)+.054*sway+.035*lag+.018*cos(a*.65)
 p.rotation=(p.i<3||p.i===9?.27*sin(p.k*3.54):p.k*1.76)+p.turnAngle+p.roll
 p.cs=cos(p.rotation);p.sn=sin(p.rotation)
 }
 spacePads()
 for(const o of leaves){
 const theta=o.angle+.048*sin(t*.52+o.k)-.719
 o.tx=cos(theta);o.ty=sin(theta)
 }
 for(let pass=0;pass<9;pass++){
 separateFloaters()
 for(const o of leaves){
 for(const p of objects){
 const x=o.wx-p.cx,y=o.wy-p.cy
 const limit=p.r*.65+o.r
 if(abs(x)>limit||abs(y)>limit)continue
 const hit=contact(o,p,x,y)
 if(!hit)continue
 const [depth,nx,ny]=hit
 o.wx+=nx*depth;o.wy+=ny*depth
 const inward=(o.vx-p.speed/60)*nx+o.vy*ny
 if(inward<0){
 const turn=Math.sign(o.vy*nx-o.vx*ny)||o.dir
 const slide=-inward*.48*turn
 o.vx-=1.16*inward*nx+slide*ny;o.vy+=slide*nx-1.16*inward*ny
 const cap=max(1,Math.hypot(o.vx,o.vy)/max(.9,S*.0025))
 o.vx/=cap;o.vy/=cap
 o.spin=max(-.055,min(.055,o.spin+slide*.024))
 }
 }
 }
 }
 for(const o of leaves){
 o.x=o.wx-px*W*.57;o.y=o.wy-py*H*.57
 }
}
function floaters(){
 avoidPlants()
 for(const o of leaves){
 const {x,y,k,r}=o
 if(x< -2*r||x>W+2*r||y< -2*r||y>H+2*r)continue
 const lift=.5+.5*sin(k+t*1.3)
 c.save();c.translate(x,y);c.rotate(o.angle+.048*sin(t*.52+k))
 c.scale(1,(W<H?.991:.924)+.018*lift)
 c.shadowColor='rgba(0,29,29,.44)';c.shadowBlur=.15*r*D
 c.shadowOffsetX=r*.06*D;c.shadowOffsetY=r*(.10+.06*lift)*D
 c.globalAlpha=1
 const tile=groups[[6,8,7,6,8,6,7][k%7]]
 c.drawImage(tile,-r*.79,-r*.73,r*1.58,r*1.46)
 c.restore()
 }
}
function sunlight(){
 c.save();c.globalCompositeOperation='source-atop'
 const dx=sin(t*.41)*S*.07-px*W*.22,dy=cos(t*.31)*S*.06-py*H*.22
 const l=c.createLinearGradient(dx,dy,W+dx,H*.65+dy)
 for(let j=0;j<=20;j++){
 const light=.5+.5*sin(j*2.4+t*.48+sin(j*.7))
 l.addColorStop(j/20,'rgba(0,48,51,'+(.012+.093*light)+')')
 }
 c.fillStyle=l;c.fillRect(0,0,W,H)
 for(const p of objects){
 const x=p.cx-px*W*.57,y=p.cy-py*H*.57
 if(x< -p.r||x>W+p.r||y< -p.r||y>H+p.r)continue
 const radius=p.r*.21
 for(let h=0;h<3;h++){
 const phase=h*2.12+p.k*1.31
 const u=x+p.r*(.34*cos(phase)+.085*sin(.75*t+phase))
 const v=y+p.r*(.33*sin(phase)+.08*cos(.71*t-phase))
 const sun=c.createRadialGradient(u,v,0,u,v,radius)
 sun.addColorStop(0,'rgba(255,250,185,'+(.046+.033*cos(t*.82+phase))+')')
 sun.addColorStop(1,'rgba(255,250,185,0)')
 c.fillStyle=sun;c.fillRect(u-radius,v-radius,radius*2,radius*2)
 }
 }
 c.restore()
}

// Water displaced by a tail flick feeds the same surface as a pointer stroke.
const trails=Array.from({length:6},()=>({dots:[],last:-1}))
function finWake(k,x,y,dir,pace,depth,r){
 const queue=trails[k]
 if(queue.last===t||paused)return
 const elapsed=queue.last<0?0:min(.045,t-queue.last)
 queue.last=t
 const dx=cos(dir),dy=sin(dir),scale=X/W
 const flick=sin(pace-6.9)
 const power=elapsed*1.26*(1-depth)*flick
 if(x>-50&&x<W+50&&y>-50&&y<H+50){
 const width=max(2.2,r*scale*.046),cx=x*scale,cy=y*scale
 const rad=Math.ceil(width*2.85)
 for(let j=max(1,Math.floor(cy)-rad);j<min(Y-1,cy+rad);j++)
 for(let i=max(1,Math.floor(cx)-rad);i<min(X-1,cx+rad);i++){
 const along=((i-cx)*dx+(j-cy)*dy)/width,side=((j-cy)*dx-(i-cx)*dy)/width
 const d=.61*along*along+side*side
 if(d<7)velocity[j*X+i]+=power*side*exp(-.76*d)
 }
 }
 const turn=Math.floor((pace-6.9)/PI)
 if(queue.turn!==turn&&elapsed>0){
 const n=turn+k*17
 if(sin(n*7.187)>-.31){
 for(let j=0;j<(sin(n*4.87)>.36?2:1);j++){
 const offset=sin(n*8.3+j*3.1)*r*.048
 queue.dots.push({x:(x+dx*j*r*.047-dy*offset)/W+px*.32,y:(y+dy*j*r*.047+dx*offset)/H+py*.035,
 born:t,life:1.48+.36*cos(n*9.23+j),size:.0027+.0035*(.5+.5*sin(n*56.4+j*4.6)),seed:n+j})
 }
 }
 }
 queue.turn=turn
}
function underPad(x,y){
 for(const p of objects){
 const dx=x-(p.cx-px*W*.57),dy=y-(p.cy-py*H*.57)
 if(abs(dx)>p.r*.56||abs(dy)>p.r*.56)continue
 const scale=148/p.r,u=96+(dx*p.cs+dy*p.sn)*scale,v=96+(dy*p.cs-dx*p.sn)*scale/.968
 if(u>=1&&u<190&&v>=1&&v<190&&sample(masks[p.i],u,v)<2)return true
 }
 return false
}
function bubbles(){
 c.save()
 for(const q of [...trails,thread,liquid]){
 while(q.dots.length&&t-q.dots[0].born>1.9)q.dots.shift()
 for(const b of q.dots){
 const u=(t-b.born)/b.life
 if(u<0||u>=1)continue
 const x=(b.x-px*.32)*W+S*u*((b.cursor?.013:.034)+.004*sin(b.seed+u*4))
 const y=(b.y-py*.035)*H-S*u*(b.cursor?.018+.005*sin(b.seed):.019+.012*cos(b.seed))
 if(x< -6||x>W+6||y< -6||y>H+6||underPad(x,y))continue
 const r=max(1.3,b.size*S)*(.63+.52*u)
 c.globalAlpha=(b.cursor?.83:.87)*sin(PI*u)**.66
 c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=.82
 c.strokeStyle='rgba(235,251,255,.84)';c.stroke()
 c.fillStyle='rgba(35,98,146,.16)';c.fill()
 c.beginPath();c.arc(x-.31*r,y-.37*r,.32*r,0,TAU);c.fillStyle='#fffde3';c.fill()
 c.beginPath();c.arc(x,y,r*.77,.23,1.26);c.strokeStyle='#c3ebff';c.stroke()
 }
 }
 c.restore()
}
// Brief, local reflections of the sun.
function sunFlecks(){
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<7;j++){
 const lap=t*(.146+.009*j)+.618*j,n=Math.floor(lap)+j*7
 const u=lap-Math.floor(lap)
 if(u>.185)continue
 const a=sin(PI*u/.185)**3
 const x=W*(.5+.415*sin(n*34.17))-px*W*.13+u*24
 const y=H*(.5+.436*cos(n*17.07))-py*H*.13+u*5
 if(abs(x/W-.5)<.19&&abs(y/H-.5)<.23)continue
 const r=max(4,min(10,S*.013))*(.7+.31*sin(n*5.8))
 c.save();c.translate(x,y);c.rotate(.18*sin(n));c.globalAlpha=.36*a
 c.drawImage(glow,-r*1.85,-r*1.85,r*3.7,r*3.7)
 c.globalAlpha=.63*a;c.fillStyle='#fff6d2'
 c.beginPath()
 c.moveTo(-1.36*r,0)
 for(const [a,b] of [[0,-.72],[1.36,0],[0,.72],[-1.36,0]])c.quadraticCurveTo(0,0,a*r,b*r)
 c.fill();c.restore()
 }
 c.restore()
}

function draw(){
 if(page==='inicio'||Math.hypot(px,py)<.9)window.paintLysen?.(t,breeze(W*.5,H*.36))
 surface()
 if(gl){
 for(let k=X+1;k<n-X-1;k++){
 const x=32896+max(-30400,min(30400,fx[k]*51000))
 const y=32896+max(-30400,min(30400,fy[k]*51000))
 tex[k*4]=x>>8;tex[k*4+1]=y>>8;tex[k*4+2]=x&255;tex[k*4+3]=y&255}

 swimPass()
 lightPass()
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,X,Y,gl.RGBA,gl.UNSIGNED_BYTE,tex)
 gl.uniform1f(gl.getUniformLocation(program,'power'),gain);gl.uniform1f(gl.getUniformLocation(program,'clock'),t);gl.uniform2f(gl.getUniformLocation(program,'view'),px*.093,py*.093);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }else bg.style.transform='scale(1.285) translate('+(-px*9.3)+'%,'+(-py*9.3)+'%)'
 c.clearRect(0,0,W,H);c.imageSmoothingQuality='medium'
 position();if(!gl)softWater();floaters();bubbles()
 for(let o of objects){
 let {x,y,r,i,k}=o,a=k*2.46+t*.65
 let xx=o.cx-px*W*.57,yy=o.cy-py*H*.57
 if(xx< -r||xx>W+r||yy< -r||yy>H+r)continue
 let bob=o.roll*9+o.vy*.54
 if(plantProgram){paintPlant(o,xx,yy,bob,(i<3||i===9?.27*sin(k*3.54):k*1.76)+o.turnAngle+o.roll);continue}
 c.save();c.translate(xx,yy+2*bob)
 c.rotate((i<3?.31*sin(k*3.54):k*1.76)+o.turnAngle+o.roll)
 c.scale(1,(W<H?1:.976)+.003*o.wind)
 c.shadowColor='rgba(0,28,25,.52)';c.shadowBlur=r*.031*D
 c.shadowOffsetY=r*(.019+.005*sin(t+k))*D;c.shadowOffsetX=r*.009*D
 const tile=groups[i],s=r/max(tile.width,tile.height)
 c.drawImage(tile,-tile.width*s/2,-tile.height*s/2,tile.width*s,tile.height*s)
 c.restore()
 }
 sunlight();sunFlecks();c.globalCompositeOperation='lighter'
 for(let m of motes){let x=((m.x-px*.24+1)%1)*W+24*sin(t*m.s+m.f),y=((m.y-py*.24)*H-t*m.v%H+H)%H+10*cos(m.f+t*.52),a=(.5+.5*sin(m.f+t*m.s*3))**3
 a*=min(1,max(0,(max(abs(x/W-.5)/.15,abs(y/H-.5)/.22)-.76)*2.5));if(a<.005)continue
 c.globalAlpha=a*.405;c.drawImage(glow,x-m.r,y-m.r,m.r*2,m.r*2)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
 hero.style.setProperty('--x',-mx*7+'px');hero.style.setProperty('--y',-my*5+'px')
}
const glow=document.createElement('canvas');glow.width=glow.height=64;let g=glow.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32)
;['#ffffed','#faffb6dd','#e4ff7e40','#dbff6000'].forEach((v,i)=>grad.addColorStop([0,.1,.27,1][i],v));g.fillStyle=grad;g.fillRect(0,0,64,64)
for(let i=0;i<27;i++)motes.push({x:random(),y:random(),s:.3+random()*.55,v:3+random()*10,r:3+random()*12,f:random()*TAU})
function tick(now){
 if(paused||document.hidden)return
 request=requestAnimationFrame(tick)
 let dt=min(.05,max(0,(now-then)/1000));then=now;t+=dt;acc+=dt;camera(dt,now)
 let follow=1-exp(-dt*3);mx+=(mouseX-mx)*follow;my+=(mouseY-my)*follow
 while(acc>=1/60){acc-=1/60;advance();slosh();driftLeaves();for(let o of objects)settle(o)}
 draw()
}
const services=[
 ['Marcas','Criação e redesign de identidades visuais, incluindo logotipos, paletas de cores, tipografia e elementos gráficos.',
 'M14 23C18 16 30 4 35 4Q38 7 20 28ZM18 19L24 24M14 23C5 22 10 31 3 33C11 37 19 34 20 28M5 34C15 39 25 29 35 33'],
 ['Sites','Criação e reformulação de sites, landing pages e conceitos de interfaces, com foco em estética, funcionalidade e experiência do usuário.',
 'M5 8Q8 5 20 6L31 6Q37 6 37 12V28Q37 34 31 34H9Q3 34 3 28V13Q3 10 5 8ZM3 14H37M9 10H9.5M14 10H14.5M8 27Q14 18 20 24T32 22M29 19H29.5'],
 ['Artes gráficas','Criação e edição de materiais digitais e impressos, como publicações para redes sociais, cardápios, convites e embalagens.',
 'M8 29Q3 29 4 24L7 8Q8 3 13 4L29 7Q32 8 31 11M12 18Q12 13 17 13H32Q37 13 37 18V31Q37 36 32 36H17Q12 36 12 31ZM12 30Q18 18 25 27T37 25M30 20a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0Z'],
 ['Sob medida','Projetos personalizados de design, incluindo fontes, ícones, cursores, ilustrações e outras soluções desenvolvidas sob demanda.',
 'M20 15C13 12 14 3 20 3C27 3 26 12 20 15ZM25 19C28 10 38 11 37 17C36 23 29 22 25 19ZM23 24C32 22 36 32 30 35C24 38 22 29 23 24ZM17 24C19 33 11 39 7 34C3 29 10 24 17 24ZM15 19C9 25 0 20 3 14C6 9 13 13 15 19ZM22 20a2 2 0 1 0-4 0 2 2 0 1 0 4 0Z']
]
function serviceIcon(path){
 return '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
}
const pages={"designer":"<small>Sobre a designer</small><h2>Oi, sou a <i>Emilly.</i></h2><p>Sou a designer por trás da Lysen, um estúdio independente onde arte, design e tecnologia se encontram.</p><a class=\"pill\" target=\"_top\" href=\"./#sobre\">Conheça o estúdio</a>","portfolio":"<small>Processo criativo</small><h2>Design<br><i>com IA.</i></h2><p>Eu conduzo a direção criativa de cada projeto. Uso inteligência artificial para explorar ideias, testar caminhos visuais e desenvolver sites.</p><a class=\"pill\" target=\"_top\" href=\"./#processo\">Conhecer o processo</a>","contato":"<small>Contato</small><h2>Qual é a sua<br><i>ideia?</i></h2><p>Me conte o que você imagina para o seu projeto, mesmo que ainda seja só um esboço.</p><a class=\"pill\" target=\"_top\" href=\"./#contato\">Vamos conversar</a>"}
const overview='Soluções em design gráfico e digital para marcas, negócios e projetos pessoais. Conheça os serviços disponíveis e encontre o plano ideal para você.'
pages.planos='<div class="studio-group"><h2>Serviços e planos</h2>'+
 '<div class="studio-list" role="group" aria-label="Áreas de design">'+
 services.map(([name,,path])=>'<button type="button" aria-controls="service-info"><span class="service-icon">'+serviceIcon(path)+'<i aria-hidden="true"></i></span>'+name+'</button>').join('')+
 '</div><a class="studio-action" target="_top" draggable="false">'+
 '<div class="studio-copy" id="service-info" aria-live="polite" aria-atomic="true">'+
 [overview,...services.map(([,copy])=>copy)].map(copy=>'<p>'+copy+'</p>').join('')+'</div></a></div>'
let page='inicio',request,px=0,py=0,gx=0,gy=0,lock=false,hold=null,holdSince=0,start=null,stamp=0
const map={inicio:[0,0],designer:[-1,0],planos:[1,0],portfolio:[0,-1],contato:[0,1]}
const rooms={inicio:hero}
for(let key of Object.keys(pages)){

 let panel=document.createElement('section');panel.style.visibility='hidden';panel.innerHTML=pages[key];panel.tabIndex=-1;panel.inert=true;panel.setAttribute('aria-label',key==='portfolio'?'Processo criativo':key);main.insertBefore(panel,$('footer'));rooms[key]=panel
}
const studio=rooms.planos
studio.classList.add('studio')
studio.setAttribute('aria-label','Serviços e planos')
const choices=studio.querySelectorAll('button')
const info=studio.querySelector('.studio-copy')
const action=studio.querySelector('.studio-action')
const touchHint=cta.querySelector('.plan-hint')
for(const paragraph of info.querySelectorAll('p')){
 paragraph.append(document.createTextNode('\u00a0'),touchHint.cloneNode(true))
}
const serviceGroup=studio.querySelector('.studio-group')
function measureServices(){
 serviceBounds.width=serviceGroup.offsetWidth
 serviceBounds.height=serviceGroup.offsetHeight
}
measureServices()
if(window.ResizeObserver)new ResizeObserver(measureServices).observe(serviceGroup)
else window.addEventListener('resize',measureServices)
let selectedService=-1
function selectService(index){
 selectedService=index
 choices.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 info.querySelectorAll('p').forEach((p,i)=>p.setAttribute('aria-hidden',i!==index+1))
 action.href=index<2?'./#planos':'./#contato'
 action.setAttribute('aria-label',index<2?'Ver planos e preços':'Pedir orçamento')
 action.setAttribute('aria-describedby','service-info')

}
choices.forEach((button,i)=>button.onclick=()=>selectService(selectedService===i?-1:i))
selectService(-1)
function position(){
 for(let [key,el] of Object.entries(rooms)){
 let [u,v]=map[key],a=u-px,b=v-py,d=Math.hypot(a,b)
 el.style.visibility=d>1.04?'hidden':'visible'
 const ease=enabled?min(1,max(0,(d-.38)/.44)):1
 let opacity=max(0,min(1,(1.04-d)*2.15))
 if(enabled)opacity=min(opacity,max(0,(.705-d)*2.44))
 el.style.opacity=String(opacity*opacity*(3-2*opacity))
 const travel=.31+.69*ease*ease*(3-2*ease)
 el.style.transform='translate3d('+a*travel*W*.94+'px,'+b*travel*H*.94+'px,0) scale('+(1-.1*min(1,d))+')'
 }
}
function rest(){hold=null;[gx,gy]=map[page]}
let tiltPage=false,tiltTransition=false
function openPage(key,focus=false,byTilt=false){
 if(key==='planos'&&page!==key){selectService(-1);studio.scrollTop=0}
 if(key!=='inicio'&&rooms[key]){
  const panel=rooms[key]
  panel.style.touchAction=panel.scrollHeight>panel.clientHeight+1?'pan-y':'none'
 }
 tiltTransition=byTilt
 tiltPage=byTilt&&key!=='inicio'
 if(enabled){
  pending=''
  // The return hold has already confirmed any axis close to its neutral position.
  readyX=byTilt&&abs(rawX)<11&&abs(tx)<11 ? .16 : 0
  readyY=byTilt&&abs(rawY)<11&&abs(ty)<11 ? .16 : 0
 }
 page=key;rest();lock=true;stamp=performance.now()
 for(let [k,el] of Object.entries(rooms))el.inert=k!==key
 if(paused){vxCam=vyCam=0;px=leadX=gx;py=leadY=gy;draw()}
 if(focus){position();(key==='inicio'?cta:rooms[key]).focus({preventScroll:true})}
}
function direction(dx,dy){
 let [u,v]=map[page]
 if(dx*u+dy*v<0)return 'inicio'
 if(dx)return dx<0?'designer':'planos'
 return dy<0?'portfolio':'contato'
}
function edge(x,y,target){
 const a=x/W*2-1,b=y/H*2-1,m=max(abs(a),abs(b))
 if(lock){
 if(performance.now()-stamp>380&&m<.70)lock=false
 else return
 }
 if(target.closest('button,footer,section,.invitation')||m<.62||paused||document.hidden){rest();return}
 let dest=abs(a)>abs(b)?direction(Math.sign(a),0):direction(0,Math.sign(b))
 if(dest===page){rest();return}
 let distance=Infinity
 for(const p of objects)distance=min(distance,Math.hypot(p.cx-px*W*.57-x,p.cy-py*H*.57-y)-p.rad)
 const near=distance<50,free=min(1,max(0,(distance-15)/90))
 let progress=min(1,(m-.62)/.38)
 let travel=(page==='inicio'?.15:.09)*progress*progress*(3-2*progress)*(.08+.92*free*free*(3-2*free))
 gx=map[page][0]+(map[dest][0]-map[page][0])*travel
 gy=map[page][1]+(map[dest][1]-map[page][1])*travel
 if(m<(near?.956:.87))hold=null
 else if(hold!==dest){hold=dest;holdSince=performance.now()}
}
let vxCam=0,vyCam=0,leadX=0,leadY=0
function camera(dt,now){
 // A missing sensor reading must never finish a gesture.
 if(enabled&&last&&now-last>320){
  last=0;pending='';rest()
  tx=ty=rawX=rawY=0
 }
 if(pending!==indicated){
  indicated=pending
  tilt.classList.toggle('holding',!!pending&&pending!=='inicio')
 }
 if(hold&&now-holdSince>280)openPage(hold)
 const mobileTransition=lock&&(tiltTransition||mobileMotion)
 const w=mobileTransition?4.45:enabled?7.3:lock?8.15:7.45,k=exp(-dt*w)
 const cx=vxCam+w*(leadX-gx),cy=vyCam+w*(leadY-gy)
 px=gx+((px-gx)+w*dt*(leadX-gx+.5*cx*dt))*k
 py=gy+((py-gy)+w*dt*(leadY-gy+.5*cy*dt))*k
 leadX=gx+(leadX-gx+cx*dt)*k;leadY=gy+(leadY-gy+cy*dt)*k
 vxCam=(vxCam-w*cx*dt)*k;vyCam=(vyCam-w*cy*dt)*k
 if(lock&&now-stamp>(mobileTransition?1760:1100))lock=false
}
const gain=.70
function statusUI(){
 main.classList.toggle('still',paused)
 pause.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(paused?'<path style="fill:currentColor" d="M7 4 20 12 7 20Z"/>':'<g fill="currentColor" stroke="none"><rect x="5" y="3" width="5" height="18" rx="2.5"/><rect x="14" y="3" width="5" height="18" rx="2.5"/></g>')+'</svg>'
 pause.title=paused?'Retomar movimento':'Pausar movimento';pause.setAttribute('aria-label',pause.title)
}
// Calibração e movimento locais. Nenhuma leitura sai do aparelho.
const tilt=$('#tilt'),note=$('#note')
const mobileMotion=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0
let active=true,enabled=false,zero=null,tx=0,ty=0,pending='',since=0,last=0,watch,msg
let indicated="",rawX=0,rawY=0,quietUntil=0,kickAt=-1000,gravity=null
function notify(text){
 note.textContent=text;clearTimeout(msg)
 msg=setTimeout(()=>note.textContent='',3900)
}
let readyX=0,readyY=0
const references=new Map()
function suspendPose(){
 gravity=null;pending='';readyX=readyY=0
 tx=ty=rawX=rawY=0;quietUntil=0;last=0;rest()
}
function neutral(){
 references.clear();readyX=readyY=0
 zero=null;gravity=null;tx=ty=0;tiltPage=false;
 liquid.x=liquid.y=liquid.vx=liquid.vy=liquid.energy=0;pending='';rest()
}
function disable(){
 enabled=false;clearTimeout(watch);removeEventListener('deviceorientation',orient)
 removeEventListener('devicemotion',motion)
 tilt.setAttribute('aria-pressed','false');neutral()
}
// Movimento da água em passos de 1/60 s, independente da câmera.
const liquid={x:0,y:0,vx:0,vy:0,energy:0,next:0,seed:0,dots:[]}
function toss(x,y,strength,now){
 pending='';quietUntil=now+370
 if(now-kickAt<100)return
 kickAt=now
 const a=Math.atan2(y,x),kick=min(.115,strength*.093)
 liquid.vx+=kick*cos(a);liquid.vy+=kick*sin(a)
 if(liquid.energy<=.16)nextLeaf=min(nextLeaf,t+.06)
 liquid.energy=min(1,liquid.energy+strength*.46)
}
// Keep the quiet flow sparse. Extra petals enter from upstream during a shake.
const baseLeafCount=leaves.length
let nextLeaf=0,arrival=0
function inviteLeaf(dx,dy,shaking){
 nextLeaf=t+(shaking?.32+.11*(.5+.5*cos(arrival*1.65)):1.15)
 const vert=abs(dy)>abs(dx),side=++arrival%2
 const across=(side?.81:.19)+.115*sin(arrival*2.31)
 const r=max(9,S*(.021+.006*cos(arrival*1.77)))
 const x=vert?across*W:dx>0?-r*1.6:W+r*1.6
 const y=vert?(dy>0?-r*1.6:H+r*1.6):across*H
 const wx=x+px*W*.57,wy=y+py*H*.57
 if(underPad(x,y)||leaves.some(o=>Math.hypot(o.wx-wx,o.wy-wy)<3*r)){
  if(shaking)nextLeaf=t+.115
  return
 }
 let o=leaves.find(p=>p.extra&&(p.x< -4*r||p.x>W+4*r||p.y< -4*r||p.y>H+4*r))
 if(!o){
  if(leaves.length>=baseLeafCount+(shaking?7:3))return
  o={k:leaves.length,extra:true};leaves.push(o)
 }
 Object.assign(o,{wx,wy,x,y,r,angle:arrival*2.4,spin:0,vx:dx*1.45,vy:dy*1.45,
  pxForce:0,pyForce:0,twist:0,vert:false,dir:1,speed:S*.047/60,lane:y<H*.5?.13:.87,
  enterX:dx,enterY:dy,entry:t,carry:shaking?1.45:1.1})
}
function slosh(){
 const f=liquid
 if(!enabled)return
 const dx=Math.tanh(tx/10),dy=Math.tanh(ty/10)
 f.vx=.885*f.vx+.018*(.58*dx-f.x)
 f.vy=.885*f.vy+.018*(.58*dy-f.y)
 const cap=max(1,Math.hypot(f.vx,f.vy)/.14)
 f.vx/=cap;f.vy/=cap
 f.x+=f.vx;f.y+=f.vy
 f.energy*=.979
 const speed=Math.hypot(f.x,f.y)
 const pulse=min(1,f.energy+Math.hypot(f.vx,f.vy)*7)
 if(speed+f.energy<.005)return
 const shaking=f.energy>.16
 if(speed>(shaking?.075:.29)&&t>=nextLeaf&&page==='inicio'&&!lock)inviteLeaf(f.x/speed,f.y/speed,shaking)
 for(const p of objects){
  const w=p.phase+t*2.6,weight=p.pad?1.05:.68
  p.flowX+=weight*(2.15*f.x+1.05*f.energy*cos(w))
  p.flowY+=weight*(2.15*f.y+1.05*f.energy*sin(w))
  p.turn+=weight*(1.8*(f.x*sin(w)-f.y*cos(w))+.9*f.energy*sin(w))
 }
 for(const o of leaves){
  const w=o.k*2.4+t*2.15,scale=.168+.021*cos(w)
  o.vx+=scale*(f.x+.52*f.energy*sin(w))
  o.vy+=scale*(f.y+.52*f.energy*cos(w))
  o.spin+=.0012*(f.x*sin(w)-f.y*cos(w)+f.energy*cos(w))
 }
 for(const b of f.dots){
  b.x+=(f.x+.31*f.energy*sin(b.seed+t))*.0021*S/W
  b.y+=(f.y+.31*f.energy*cos(b.seed+t))*.0021*S/H
 }
 if(t<f.next||pulse<.09)return
 f.next=t+.39-.18*pulse
 const i=++f.seed
 const visible=leaves.filter(o=>o.x>12&&o.x<W-12&&o.y>12&&o.y<H-12)
 const leaf=visible[i%visible.length]
 const x=leaf?leaf.x-16*f.x+9*sin(i):(.5+.42*sin(3.8*i))*W
 const y=leaf?leaf.y-16*f.y+9*cos(i):(.5+.4*cos(2.3*i))*H
 if(underPad(x,y))return
 const count=pulse>.45&&i%3!==0?2:1
 for(let j=0;j<count;j++){
  const seed=i*4.21+j*2.8
  f.dots.push({x:(x+j*9*cos(seed))/W+px*.32,y:(y+j*8*sin(seed))/H+py*.035,
   born:t+j*.085,life:1.36+.29*sin(seed),size:(2.35+.85*cos(seed)+.62*pulse)/S,seed})
 }
}
const rotationAngle=()=>screen.orientation?.angle??window.orientation??0
function motion(e){
 if(!enabled||paused||!active||document.hidden||start||!zero||performance.now()-e.timeStamp>200)return
 const a=e.acceleration,withGravity=!Number.isFinite(a?.x)
 const value=withGravity?e.accelerationIncludingGravity:a
 if(!Number.isFinite(value?.x)||!Number.isFinite(value.y))return
 let {x,y,z}=value
 z=z||0
 if(withGravity){
  if(!gravity){gravity=[x,y,z];return}
  x-=gravity[0];y-=gravity[1];z-=gravity[2]
  gravity[0]+=.16*x;gravity[1]+=.16*y;gravity[2]+=.16*z
 }
 const speed=Math.hypot(x,y,z),threshold=withGravity?6:4.8
 const r=rotationAngle()*PI/180
 if(speed<threshold){
  // Ignore sensor noise, but let a gentle translation carry the floating leaves.
  if(!withGravity&&speed>1.15){
   const scale=.0016*min(2,max(.45,(e.interval||16.7)/16.7))
   liquid.vx+=scale*(x*cos(r)-y*sin(r))
   liquid.vy-=scale*(x*sin(r)+y*cos(r))
  }
  return
 }
 toss(x*cos(r)-y*sin(r),-x*sin(r)-y*cos(r),min(1.2,speed/10),performance.now())
}
// Coordinate axes of the screen, in the device orientation reference frame.
function screenBasis(alpha,b,g){
 if(!Number.isFinite(alpha))return null
 const a=alpha*PI/180,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cg=cos(g),sg=sin(g)
 return {
  right:[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg],
  up:[-sa*cb,ca*cb,sb],
  normal:[ca*sg+sa*sb*cg,sa*sg-ca*sb*cg,cb*cg]
 }
}
function dot3(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function orient(e){
 if(!enabled||paused||!active||document.hidden||start||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
 const now=performance.now(),rotation=rotationAngle()
 if(now-e.timeStamp>200){pending='';return}
 // The projected gravity vector is continuous across the beta/gamma wrap at vertical.
 const beta=e.beta*PI/180,gamma=e.gamma*PI/180
 const basis=screenBasis(e.alpha,beta,gamma)
 const lateral=cos(beta)*sin(gamma)
 const pitch=Math.atan2(sin(beta),cos(beta)*cos(gamma))
 if(!zero||zero.rotation!==rotation){
  clearTimeout(watch);suspendPose()
  if(!references.has(rotation)){
   references.set(rotation,{lateral,pitch,rotation,basis})
   readyX=readyY=.16
  }
  zero=references.get(rotation)
 }
 const gap=last?now-last:Infinity
 const dt=gap>320?16:max(1,gap)
 if(gap>320){pending='';rest()}
 last=now
 let b,g
 if(zero.basis&&basis){
  // Measure the new screen normal in the original screen frame, even upright.
  const depth=dot3(basis.normal,zero.basis.normal)
  b=Math.atan2(-dot3(basis.normal,zero.basis.up),max(.01,depth))*180/PI
  g=Math.atan2(dot3(basis.normal,zero.basis.right),max(.01,depth))*180/PI
 }else{
  b=Math.atan2(sin(pitch-zero.pitch),cos(pitch-zero.pitch))*180/PI
  g=(Math.asin(lateral)-Math.asin(zero.lateral))*180/PI/max(.32,min(abs(cos(zero.pitch)),abs(cos(pitch))))
 }
 const a=rotation*PI/180
 const x=g*cos(a)+b*sin(a),y=b*cos(a)-g*sin(a)
 const dx=x-rawX,dy=y-rawY
 rawX=x;rawY=y
 const rate=Math.hypot(dx,dy)*1000/dt
 if(gap>=7&&gap<=320&&rate>280&&Math.hypot(dx,dy)>3.9)toss(dx,dy,min(1.15,rate/395),now)
 trackPose(min(.12,dt/1000),now)
}
// Count only fresh, consecutive readings from the same gesture.
function trackPose(dt,now){
 const f=1-exp(-dt/.096)
 const shaking=now<quietUntil
 const blend=shaking?.32*f:f
 tx+=blend*(rawX-tx);ty+=blend*(rawY-ty)
 if(shaking){
  pending=''
  gx+=(map[page][0]-gx)*f*.22;gy+=(map[page][1]-gy)*f*.22
  return
 }
 // Re-arm each axis separately. An offset on one axis cannot block the other.
 if(readyX<.16)readyX=abs(rawX)<11?readyX+dt:0
 if(readyY<.16)readyY=abs(rawY)<11?readyY+dt:0
 if(now-stamp<320&&lock)return
 const ax=readyX>=.16?abs(tx):0,ay=readyY>=.16?abs(ty):0
 const m=max(ax,ay),horizontal=ax>ay
 const dest=horizontal?(tx<0?'designer':'planos'):(ty<0?'portfolio':'contato')
 // Pequenas inclinações afetam só a água. A câmera antecipa a direção dominante.
 const holding=pending===dest
 const clearAxis=min(ax,ay)<m*(holding?.98:.86)
 const live=horizontal?rawX*Math.sign(tx):rawY*Math.sign(ty)
 const deliberate=clearAxis&&m>=(holding?10:13)&&live>9
 const [u,v]=map[page]
 let target=''
 if(page==='inicio'){
  const p=clearAxis?min(1,max(0,(m-10)/8)):0
  const peek=p*p*(3-2*p)
  gx=horizontal?.044*peek*Math.sign(tx):0
  gy=horizontal?0:.026*peek*Math.sign(ty)
  if(deliberate)target=dest
 }else if(tiltPage){
  // Inclinação em direção ao centro traz o lago de volta, sem exigir o lado oposto.
  const along=tx*u+ty*v
  const progress=min(1,max(0,(14-along)/13))
  const retreat=.065*progress*progress*(3-2*progress)
  gx=u*(1-retreat)
  gy=v*(1-retreat)
  if(along<9&&rawX*u+rawY*v<10)target='inicio'
 }else if(deliberate){
  target=direction(horizontal?Math.sign(tx):0,horizontal?0:Math.sign(ty))
 }
 if(!target||target===page){pending='';return}
 if(pending!==target){
  pending=target;since=now
 }else if(now-since>=(target==='inicio'?280:860)){
  openPage(target,false,true)
 }
}
function enable(manual=false){
 if(enabled||paused||!window.DeviceOrientationEvent)return
 enabled=true;neutral();tilt.setAttribute('aria-pressed','true')
 addEventListener('deviceorientation',orient)
 addEventListener('devicemotion',motion)
 watch=setTimeout(()=>{
  if(zero)return
  disable()
  if(manual)notify('Sensor indisponível. Deslize para explorar.')
  else if(window.DeviceOrientationEvent.requestPermission)notify('Toque no ícone de celular para permitir a inclinação.')
 },manual?4500:2000)
}
let optedOut=false
try{optedOut=localStorage.getItem('lysen-motion')==='off'}catch{}
function remember(off){
 optedOut=off
 try{localStorage.setItem('lysen-motion',off?'off':'on')}catch{}
}
tilt.onclick=async()=>{
 if(enabled&&(!window.DeviceOrientationEvent?.requestPermission||zero)){
  disable();remember(true);notify('Inclinação desativada');return
 }
 if(paused){notify('Retome a animação para usar a inclinação.');return}
 disable();tilt.disabled=true
 try{
  const sensor=window.DeviceOrientationEvent
  if(!sensor)throw Error()
  if(sensor.requestPermission&&await sensor.requestPermission()!=='granted')throw Error()
  remember(false);enable(true)
  notify('Mantenha a inclinação para abrir uma seção.')
 }catch{disable();notify('Inclinação indisponível. Deslize para explorar.')}
 finally{tilt.disabled=false}
}
addEventListener('orientationchange',suspendPose)
function sync(){
 start=null
 active=parent===window||!document.referrer.startsWith(location.origin+"/")||parent.document.querySelector('#lago').getBoundingClientRect().bottom>innerHeight*.55
 resetPointer();suspendPose();run()
}
if(parent!==window&&location.origin!=='null'&&document.referrer.startsWith(location.origin+'/')){
 const frame=parent.document.querySelector('#lago')
 new parent.IntersectionObserver(sync,{threshold:[0,.55,1]}).observe(frame)
 parent.addEventListener('hashchange',sync)
}

function visit(hash){if(parent.location.hash===hash)parent.document.querySelector(hash)?.scrollIntoView();else parent.location.hash=hash}
function run(){cancelAnimationFrame(request);if(W&&active&&!paused&&!document.hidden){then=performance.now();request=requestAnimationFrame(tick)}}
Promise.all([$('#koi').decode(),$('#sky').decode(),$('#tree').decode(),atlas.decode(),$('#petals').decode()]).then(()=>{
 try{setup();if(gl)setupKoi()}catch(e){console.warn(e);gl=null;water.hidden=true}
 prepare();try{plantSetup()}catch(e){console.warn(e)}resize();statusUI();run();window.addEventListener('resize',resize)
 if(mobileMotion&&!optedOut)enable()
 document.onvisibilitychange=sync
 pause.onclick=()=>{paused=!paused;resetPointer();suspendPose();if(!paused&&mobileMotion&&!optedOut)enable();if(paused){vxCam=vyCam=0;px=leadX=gx;py=leadY=gy;draw()}statusUI();run()}
 let press=null
 function trackPress(e){
  if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press.dragged=true
 }
 main.onpointermove=e=>{trackPress(e);glide(e)}
 main.onpointerdown=e=>{
 if(!e.isPrimary)return
 const onLogo=cta.contains(e.target)
 const pressedLink=onLogo?cta:action.contains(e.target)?action:null
 press=pressedLink?{id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false}:null
 if(e.pointerType==='mouse'||(!pressedLink&&e.target.closest('button,a')))return
 const panel=e.target.closest('section')
 start={x:e.clientX,y:e.clientY,id:e.pointerId,scroll:panel&&panel.scrollHeight>panel.clientHeight+1}
 pending='';pointer=null
 const capture=pressedLink||main
 capture.setPointerCapture(e.pointerId)
 if(!panel){glide(e);if(!paused)wake(e.clientX,e.clientY,5,1,22)}
 }
 main.onpointerup=e=>{
 trackPress(e)
 if(!start||start.id!==e.pointerId)return
 const dx=start.x-e.clientX,dy=start.y-e.clientY,scroll=start.scroll
 start=null;resetPointer()
 const horiz=abs(dx)>abs(dy)
 if(!horiz&&scroll)return
 if(max(abs(dx),abs(dy))<min(70,max(40,S*.115)))return
 const dest=horiz?direction(Math.sign(dx),0):direction(0,Math.sign(dy))
 if(dest!==page)openPage(dest)
 }
 main.onpointerleave=e=>{if(!start&&e.pointerType==='mouse')resetPointer()}
 main.onlostpointercapture=main.onpointercancel=e=>{
  if(start&&e.pointerId===start.id){start=null;resetPointer()}
 }
 main.onclick=e=>{
 if(e.detail&&press?.dragged&&e.target.closest('.invitation,.studio-action')){e.preventDefault();return}
 const link=e.target.closest('a.pill,.invitation,.studio-action');if(link&&parent!==window){e.preventDefault();visit(link.hash);return}let el=e.target.closest('[data-page]');if(el)openPage(el.dataset.page,true)}
 home.onclick=()=>{
  if(page==='inicio'&&enabled){
   neutral();notify('Centro ajustado à posição do celular.')
  }else suspendPose()
  openPage('inicio',true)
 }
 document.onkeydown=e=>{let dest={ArrowLeft:'designer',ArrowRight:'planos',ArrowUp:'portfolio',ArrowDown:'contato',Escape:'inicio',Home:'inicio'}[e.key];if(dest&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openPage(dest,true)}}
})
