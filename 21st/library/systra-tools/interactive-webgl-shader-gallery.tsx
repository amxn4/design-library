"use client"
import * as React from "react"

type GalleryProps = {
  initial?: 0 | 1 | 2 | 3 | 4 | 5
  imageUrl?: string
  credit?: string
  className?: string
}

export function MaterialShaderGallery({initial=5,imageUrl,credit="",className}: GalleryProps) {
  const host=React.useRef<HTMLDivElement>(null)
  React.useEffect(()=>{
    const root=host.current!
    root.innerHTML=layout
    const $=(key:string):any=>root.querySelector(key.startsWith("#")?'[data-id="'+key.slice(1)+'"]':key)
    $(".credit").textContent=credit
    const canvas=$("canvas") as HTMLCanvasElement
    const buttons=Array.from(root.querySelectorAll<HTMLButtonElement>("nav button"))
    let raf=0,disposed=false
    const gl=canvas.getContext("webgl2",{alpha:false,preserveDrawingBuffer:true})!
    if(!gl){$('aside').textContent='Open this page in a browser with WebGL 2.';return}
    function compile(type:number,src:string){const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
    const vs=compile(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}')
    const programs=sources.map(src=>{let p=gl.createProgram()!;gl.attachShader(p,vs);gl.attachShader(p,compile(gl.FRAGMENT_SHADER,src));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p})
    const tex=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([36,19,17,255]))
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
    let aspect=1,original=false,version=0
    function loadPhoto(url:string){
     const img=new Image(), token=++version
     const release=()=>{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}
     img.onload=()=>{
       release();if(token!==version)return
       const max=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)),ratio=Math.min(1,max/Math.max(img.width,img.height))
       let src:HTMLImageElement|HTMLCanvasElement=img
       if(ratio<1){src=document.createElement('canvas');src.width=Math.round(img.width*ratio);src.height=Math.round(img.height*ratio);src.getContext('2d')!.drawImage(img,0,0,src.width,src.height)}
       aspect=src.width/src.height
       gl.bindTexture(gl.TEXTURE_2D,tex)
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
       gl.generateMipmap(gl.TEXTURE_2D)
       $('aside').textContent=''
     }
     img.onerror=()=>{release();if(disposed||token!==version)return;$('aside').textContent='Unable to load image.'}
     img.crossOrigin="anonymous"; img.src=url
    }
    $('#choose').onclick=()=>$('#photo').click()
    $('#photo').onchange=(e:any)=>{const file=e.target.files[0];if(file)loadPhoto(URL.createObjectURL(file));e.target.value=''}
    function compare(flag:boolean){original=flag;$('#compare').setAttribute('aria-pressed',flag);$('#compare').textContent=flag?'Show glass':'Original'}
    $('#compare').onclick=()=>compare(!original)
    let frost=0
    function finish(v:number){
     compare(false)
     $('#frost').value=v
     $('#clear').setAttribute('aria-pressed',v===0)
     $('#frosted').setAttribute('aria-pressed',v===1)
    }
    $('#clear').onclick=()=>finish(0)
    $('#frosted').onclick=()=>finish(1)
    $('#frost').oninput=(e:any)=>finish(+e.target.value)
    $('#flutes').oninput=$('#amount').oninput=()=>compare(false)
    loadPhoto(imageUrl || portrait)
    
    let index=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0,x=0,y=0,X=0,Y=0,power=0,target=0
    let audioCtx:AudioContext|undefined,enabled=false
    const layers:GainNode[]=[]
    function mixAudio(){
     if(!audioCtx)return
     for(const [i,layer] of layers.entries()){
       const level=enabled&&!document.hidden&&playing&&i===[0,1,2,1,1,1][index]?Number($('#volume').value):0
       layer.gain.setTargetAtTime(level,audioCtx.currentTime,.19)
     }
    }
    async function toggleSound(){
     const btn=$('#sound')
     try{
       if(!audioCtx){
        const ctx=audioCtx=new AudioContext()
        const buffer=ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate)
        for(let c=0;c<2;c++){
          const data=buffer.getChannelData(c)
          for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
        }
        for(const [i,hz] of [245,105,465].entries()){
          const gain=ctx.createGain(),noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
          filter.frequency.value=hz
          noise.buffer=buffer;noise.loop=true;noise.connect(filter).connect(gain)
          gain.gain.value=0;gain.connect(ctx.destination);layers.push(gain);noise.start()
          const lfo=ctx.createOscillator(),depth=ctx.createGain()
          depth.gain.value=hz*.39;lfo.frequency.value=.073+i*.024
          lfo.connect(depth).connect(filter.frequency);lfo.start()
          for(const f of [1,1.005,1.5]){
           const tone=ctx.createOscillator(),amp=ctx.createGain()
           tone.frequency.value=[73,110,146][i]*f;amp.gain.value=.022
           tone.connect(amp).connect(gain);tone.start()
          }
        }
       }
       await audioCtx.resume()
       if(disposed)return
       enabled=!enabled;btn.setAttribute('aria-pressed',String(enabled))
       icon('sound',enabled?'Mute':'Enable sound')
       $('#volumeRow').hidden=!enabled;mixAudio()
     }catch{$('aside').textContent='Audio unavailable'}
    }
    $('#sound').onclick=toggleSound
    $('#volume').oninput=mixAudio
    document.addEventListener('visibilitychange',mixAudio)
    
    const trail=new Float32Array(18)
    let active=false
    const wakes=new Float32Array(40)
    let cursor=0,stamp=-1,px=0,py=0
    function select(i:number){index=(i+6)%6;active=false;X=Y=x=y=target=power=0;trail.fill(0);$('#lighting').hidden=index!==5;wakes.fill(0);stamp=-1;mixAudio();$('#glass').hidden=index!==2;compare(false);buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));time=0}
    buttons.forEach((b,i)=>b.onclick=()=>select(i));select(initial)
    function size(){let d=Math.min(2,devicePixelRatio,2400/Math.max(canvas.clientWidth,canvas.clientHeight));canvas.width=Math.round(canvas.clientWidth*d);canvas.height=Math.round(canvas.clientHeight*d);gl.viewport(0,0,canvas.width,canvas.height)}
    const observer=new ResizeObserver(size);observer.observe(canvas);size()
    canvas.onpointermove=canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect(),k=2/Math.min(r.width,r.height);X=(e.clientX-r.left-r.width/2)*k;Y=(r.top+r.height/2-e.clientY)*k;target=1
     if(!playing)return
     if(index>=4){if(!active){
      for(let i=0;i<18;i+=2){trail[i]=X;trail[i+1]=Y}
      active=true
    };return}
     if(index!==0)return
     const now=performance.now(),distance=Math.hypot(X-px,Y-py),tap=e.type==='pointerdown'
     if(tap||stamp<0||(now-stamp>50&&distance>.027)){
       wakes.set([X,Y,0,tap?1.65:stamp<0?.55:Math.min(1,.32+distance*2.7)],cursor)
       cursor=(cursor+4)%40;stamp=now;px=X;py=Y
     }
    }
    canvas.onpointerup=e=>{if(e.pointerType==='touch')canvas.onpointerleave()};canvas.onpointerleave=canvas.onpointercancel=()=>{stamp=-1;target=0;if(index>=4)active=false;else X=Y=0}
    function frame(now:number){const dt=Math.min(.06,(now-last)/1000);last=now;if(playing)time+=dt*Number($('#tempo').value)
    const k=playing?1-Math.exp(-8*dt):0;x+=(X-x)*k;y+=(Y-y)*k;power+=(target-power)*k
    const p=programs[index],u=(n:string)=>gl.getUniformLocation(p,n);gl.useProgram(p);
    if(index>=4){
    if(playing){
    const follow=dt/(dt+.05)
    for(let i=0;i<18;i+=2){
      trail[i]+=((i?trail[i-2]:X)-trail[i])*(i?follow:1-Math.exp(-dt*32))
      trail[i+1]+=((i?trail[i-1]:Y)-trail[i+1])*(i?follow:1-Math.exp(-dt*32))
    }
     }
     gl.uniform2fv(u('trail[0]'),trail)
     gl.uniform2f(u('pointer'),trail[0],trail[1])
     gl.uniform1f(u('power'),power)
    }
    if(index===0){
     if(playing)for(let i=2;i<40;i+=4)if((wakes[i]+=dt)>1.65)wakes[i+1]=0
     gl.uniform4fv(u('wakes[0]'),wakes)
    }
    if(index===5)gl.uniform1f(u('exposure'),+$('#exposure').value);gl.uniform1f(u('flutes'),+$('#flutes').value);gl.uniform1f(u('grit'),+$('#grit').value);gl.uniform1i(u('portrait'),0);frost+=(+$('#frost').value-frost)*(1-Math.exp(-dt*13));gl.uniform1f(u('matte'),frost);gl.uniform1f(u('photoAspect'),aspect);gl.uniform1f(u('amount'),original?0:Number($('#amount').value));gl.uniform2f(u('res'),canvas.width,canvas.height);if(index<4){gl.uniform2f(u('pointer'),x,y);gl.uniform1f(u('power'),power);}gl.uniform1f(u('time'),time);gl.drawArrays(gl.TRIANGLES,0,3);raf=requestAnimationFrame(frame)}
    raf=requestAnimationFrame(frame)
    const paths:Record<string,string>={"Pause": "M8 5v14M16 5v14", "Play": "M6 4l13 8-13 8Z", "Enable sound": "M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5", "Mute": "M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12", "Settings": "M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0", "Save PNG": "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4", "Hide controls": "M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5", "Show controls": "M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5"}
    function icon(id:string,name:string){
     const b=$('#'+id)
     b.title=name;b.setAttribute('aria-label',name)
     b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
    }
    const sync=()=>icon('play',playing?'Pause':'Play');sync()
    icon('save','Save PNG');icon('sound','Enable sound');icon('adjust','Settings')
    
    $('#play').onclick=()=>{playing=!playing;sync();mixAudio()}
    $('#save').onclick=()=>{const a=document.createElement('a');a.download=buttons[index].textContent+'.png';a.href=canvas.toDataURL();a.click()}
    
    const panel=(open:boolean)=>{$('#settings').hidden=!open;$('#adjust').setAttribute('aria-expanded',open)}
    function clean(v:boolean){panel(false);$('main').classList.toggle('clean',v);icon('full',v?'Show controls':'Hide controls')}
    clean(false)
    $('#adjust').onclick=()=>panel($('#settings').hidden)
    $('#full').onclick=()=>clean(!$('main').classList.contains('clean'))
    canvas.addEventListener('pointerdown',()=>{root.focus({preventScroll:true});panel(false)})
    root.onkeydown=(e:any)=>{
     if(e.key==='Escape')clean(false)
     if(e.target.tagName==='INPUT')return
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))
      if(buttons.includes(e.target))buttons[index].focus()
     }
    }
    
    return ()=>{
     disposed=true; version++; cancelAnimationFrame(raf);observer.disconnect()
     document.removeEventListener('visibilitychange',mixAudio)
     root.onkeydown=null
     audioCtx?.close()
     gl.useProgram(null)
     programs.forEach(program=>gl.deleteProgram(program))
     gl.deleteTexture(tex)
     gl.getExtension("WEBGL_lose_context")?.loseContext()
     root.replaceChildren()
    }
  },[initial,imageUrl,credit])
  return <div ref={host} tabIndex={0} className={className} style={{width:"100%",outlineOffset:"-2px"}} />
}

const sources=[
`#version 300 es
precision highp float;
uniform vec2 res, pointer;
uniform vec4 wakes[10];
uniform float time, power;
uniform sampler2D portrait;
uniform float photoAspect,amount,matte,flutes,grit;
out vec4 color;
vec3 shade(vec2 uv,vec2 p,float t){
vec2 q=p*vec2(1.,1.24);
float w=t*.83;
q+=.084*vec2(sin(q.y*2.7+w),cos(q.x*2.3-.76*w));
float l=0.;
for(int layer=0;layer<2;layer++){
 float j=float(layer);
 vec2 z=q*(1.24+j*.82)+j*8.;
 vec2 slope=vec2(0.);
 vec3 curve=vec3(0.);
 for(int i=0;i<11;i++){
   float k=float(i);
   float angle=k*2.4+.42*sin(k*7.81)+.12*sin(.22*w+k);
   vec2 dir=vec2(cos(angle),sin(angle));
   float freq=4.1+k*.99;
   float phase=dot(z,dir)*freq+w*sqrt(freq)*.56+k*23.63;
   float amp=.69/(1.+.055*k);
   slope+=amp*cos(phase)*dir/freq;
   curve+=amp*sin(phase)*vec3(dir.x*dir.x,dir.y*dir.y,dir.x*dir.y);
 }
 float det=(1.+curve.x)*(1.+curve.y)-curve.z*curve.z;
 float blur=.053+.062*j+.036*(1.-smoothstep(-1.,1.,p.y));
 blur+=min(.085,.14*fwidth(det)); float fold=sqrt(det*det+blur*blur);
 float light=.155/(.48+fold*2.52)+.18*exp(-fold*9.);
 l+=light*(1.-j*.63);
 q+=slope*.96;
}
vec2 sea=p+q*.17;
float sun=smoothstep(-1.48,1.43,sea.y*.64+sea.x*.69+.13*sin(2.4*q.x+w*.4));
float rays=sea.x*.76-sea.y*.35+.048*sin(q.x*4.+.55*w)+.035*sin(q.y*5.-w);
float shaft=pow(.5+.5*cos(rays*8.+w*.24),3.)*.024+.009*sin(rays*17.-w*.36);
vec3 base=mix(vec3(.018,.075,.175),vec3(.46,.651,.835),sun);
vec3 light=vec3(.88,.975,1.)*(l-.087)*(.95+.74*sun);
light+=shaft*(.38+.62*sun)+.023*sin(q.x*3.1+q.y*2.2+.22*w);
return base+light/(1.+max(light,vec3(0.))*.87);
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-.5)*2.*res/min(res.x,res.y);
 vec2 delta=p-pointer;
 
 float crest=0.;
 vec2 shift=vec2(0.);
 for(int i=0;i<10;i++){
   vec4 pulse=wakes[i];
   if(pulse.w<=0.)continue;
   vec2 d=p-pulse.xy;
   float radius=length(d);
   float age=pulse.z;
   float s=radius-.86*age;
   float a=pulse.w*exp(-2.55*age-43.*s*s)*smoothstep(0.,.065,radius);
   shift+=d/max(radius,.001)*a*cos(37.*s);
   crest+=a*sin(37.*s);
 }
 p+=.067*shift-.41*power*delta*exp(-9.*dot(delta,delta));

 
 vec3 rgb=shade(uv,p,time)+crest*.077;
 vec3 hash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
 hash+=dot(hash,hash.yzx+33.33);
 float grain=(fract((hash.x+hash.y)*hash.z)-.5)*grit;
 color=vec4(rgb+grain*.044,1.);
}`,
`#version 300 es
precision highp float;
uniform vec2 res, pointer;
uniform float time, power;
uniform sampler2D portrait;
uniform float photoAspect,amount,matte,flutes,grit;
out vec4 color;
vec3 shade(vec2 uv,vec2 p,float t){
float w=.28*t;
vec2 q=mat2(.963,.27,-.27,.963)*p;
float y=q.y;
float x=q.x+.117*sin(w)+.036*pointer.y*y+.045*y*y+.065*sin(y*1.2+w*.45);
float grain=0.;
for(int i=0;i<3;i++){
  float s=float(i);
  vec2 k=vec2(q.x*(2.+s*4.),y*(246.+s*211.));
  vec2 a=floor(k);
  vec2 f=smoothstep(vec2(0.),vec2(1.),fract(k));
  vec4 h=fract(sin(dot(a,vec2(3.43,17.1))+vec4(0.,3.43,17.1,20.53))*3156.7);
  grain+=(mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5)*(.029+.007*s);
}
x+=pointer.x*.11; float a=x+.52,b=x-1.08;
float broad=.36*exp(-a*a*1.72)+.32*exp(-b*b*1.45);
float light=.055*exp(-a*a*9.)+.051*exp(-b*b*7.)+.026*exp(-pow(abs(x+.39+.043*sin(y+w)),2.)*52.);
float v=.29+broad+light-.052*sin(y*.94+.8*x)+.03*cos(2.2*y+x);
vec3 metal=mix(vec3(.87,.914,.964),vec3(1.,.964,.914),smoothstep(-1.2,.9,q.y+.24*x));
return metal*(v+grain*(.62+v))+.028;
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-.5)*2.*res/min(res.x,res.y);
 vec2 delta=p-pointer;
 
 
 vec3 rgb=shade(uv,p,time);
 vec3 hash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
 hash+=dot(hash,hash.yzx+33.33);
 float grain=(fract((hash.x+hash.y)*hash.z)-.5)*grit;
 color=vec4(rgb+grain*.044,1.);
}`,
`#version 300 es
precision highp float;
uniform vec2 res, pointer;
uniform float time, power;
uniform sampler2D portrait;
uniform float photoAspect,amount,matte,flutes,grit;
out vec4 color;
vec3 shade(vec2 uv,vec2 p,float t){
vec2 scale=res/min(res.x,res.y);
vec2 pos=(uv-.5)*scale;
float ratio=res.x/res.y;
vec2 fit=vec2(min(1.,ratio/photoAspect),min(1.,photoAspect/ratio));
vec2 st=(uv-.5)*fit+.5;
vec3 clear=textureLod(portrait,st,0.).rgb;
if(amount<.001)return clear;
float focus=1.-smoothstep(.07,.335,length(pos-.5*pointer));
float strength=amount*(1.-power*focus);
float w=.21*t;
float period=1./max(12.,flutes);
float phase=pos.x/period+.075*sin(w)+.12*pointer.x;
float n=fract(phase)*2.-1.;
float pixel=min(.26,2./(period*min(res.x,res.y)));
float theta=asin(n*.936);
float transmitted=asin(sin(theta)/1.517);
float slope=tan(theta-transmitted);
float edge=pow(abs(n),18.);
float shift=period*(.78*slope+.032*n);
vec2 ray=fit/scale*vec2(shift,.0008*n*sin(w+5.*pos.y));
vec2 center=st-strength*ray;
float frost=matte*(1.-power*focus);
float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
vec2 dir=vec2(cos(seed*6.283),sin(seed*6.283));
vec2 scatter=fit/scale*(.009*frost*frost+.001*frost);
float level=max(0.,log2(max(1.,max(scatter.x,scatter.y)*float(textureSize(portrait,0).y)*.73)));
vec3 col=vec3(0.);
if(frost<.001)col=textureLod(portrait,center,0.).rgb;else for(int i=0;i<8;i++){
 vec2 ofs=dir*sqrt((float(i)+.5)/8.)*scatter;
 col+=textureLod(portrait,center+ofs,level).rgb*.125;
 dir=mat2(-.737,.675,-.675,-.737)*dir;
}
float key=.74+.075*sin(w+pos.y*1.65)+.07*pointer.x;
float sweep=exp(-pow(abs((pos.x-.45*sin(.71*w)+pos.y*.31)*3.),2.));
float fresnel=.042+.85*pow(1.-cos(theta),5.);
float beam=(n+key)/(.034+pixel*.38+.05*frost);
float spec=.205*exp(-beam*beam)+.075*pow(max(0.,-n),5.);
float seam=1.-smoothstep(.0,.024+pixel,1.-abs(n));
vec3 reflected=mix(vec3(.12,.16,.22),vec3(.97,.986,1.),smoothstep(-.4,.51,pos.y-.44*n+.2*sin(w)));
col*=1.-strength*(.056*n+.096*edge+.11*seam);
col=mix(col,reflected,fresnel*strength);
col+=vec3(.99,.985,1.)*spec*strength*(.62+1.05*sweep);
col+=vec3(.12,.19,.24)*strength*pow(max(0.,n),12.)*(.25+.75*sweep);
col=mix(col,vec3(.89,.898,.90),.16*frost);
col+=frost*(seed-.5)*.032;
return mix(clear,col,smoothstep(0.,.11,strength));
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-.5)*2.*res/min(res.x,res.y);
 vec2 delta=p-pointer;
 p-=power*.155*delta*exp(-2.*dot(delta,delta));
 p+=pointer*.085;
 vec3 rgb=shade(uv,p,time);
 vec3 hash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
 hash+=dot(hash,hash.yzx+33.33);
 float grain=(fract((hash.x+hash.y)*hash.z)-.5)*grit;
 color=vec4(rgb+grain*.044*min(1.,amount*5.),1.);
}`,
`#version 300 es
precision highp float;
uniform vec2 res, pointer;
uniform float time, power;
uniform sampler2D portrait;
uniform float photoAspect,amount,matte,flutes,grit;
out vec4 color;
vec3 shade(vec2 uv,vec2 p,float t){
float w=.28*t;
vec2 q=mat2(.963,.27,-.27,.963)*p;
float y=q.y;
float x=q.x+.117*sin(w)+.036*pointer.y*y+.045*y*y+.065*sin(y*1.2+w*.45);
float grain=0.;
for(int i=0;i<3;i++){
  float s=float(i);
  vec2 k=vec2(q.x*(2.+s*4.),y*(246.+s*211.));
  vec2 a=floor(k);
  vec2 f=smoothstep(vec2(0.),vec2(1.),fract(k));
  vec4 h=fract(sin(dot(a,vec2(3.43,17.1))+vec4(0.,3.43,17.1,20.53))*3156.7);
  grain+=(mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5)*(.029+.007*s);
}
x+=pointer.x*.11; float a=x+.52,b=x-1.08;
float broad=.36*exp(-a*a*1.72)+.32*exp(-b*b*1.45);
float light=.055*exp(-a*a*9.)+.051*exp(-b*b*7.)+.026*exp(-pow(abs(x+.39+.043*sin(y+w)),2.)*52.);
float v=.29+broad+light-.052*sin(y*.94+.8*x)+.03*cos(2.2*y+x);
float m=v+grain*(.62+v);
vec3 gold=mix(vec3(.21,.125,.061),vec3(.895,.727,.444),smoothstep(.17,.83,m));
gold+=vec3(.095,.17,.32)*smoothstep(.54,.91,m);
return gold+.026*sin(y+x)*vec3(.5,.8,1.);
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-.5)*2.*res/min(res.x,res.y);
 vec2 delta=p-pointer;
 
 
 vec3 rgb=shade(uv,p,time);
 vec3 hash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
 hash+=dot(hash,hash.yzx+33.33);
 float grain=(fract((hash.x+hash.y)*hash.z)-.5)*grit;
 color=vec4(rgb+grain*.044,1.);
}`,
`#version 300 es
precision highp float;
uniform vec2 res, pointer;
uniform vec2 trail[9];
uniform float time, power;
uniform sampler2D portrait;
uniform float photoAspect,amount,matte,flutes,grit;
out vec4 color;
vec3 shade(vec2 uv,vec2 p,float t){
float w=t*.38;
vec2 q=p*1.52;
q+=.47*sin(q.yx*1.78+vec2(w,-w*.7)+vec2(.9,2.1));
for(int i=0;i<4;i++){
 float j=float(i);
 q=mat2(.8,.6,-.6,.8)*q;
 q+=.78/(1.+j*1.6)*sin(q.yx*(1.9+j*2.)+vec2(.67,-.55)*w+j*2.15);
}
vec2 slope=sin(2.4*q+vec2(w,-w*.65))+.32*cos(q.yx*4.8+.65*w);
vec3 n=normalize(vec3(slope,1.));
vec3 r=reflect(vec3(0.,0.,-1.),n);
float h=r.y*.82+.39*r.x+.36*r.z;
float aa=min(.14,.43*fwidth(h));
float v=.054+.22*smoothstep(-.86,.12,h)-.216*smoothstep(.08-aa,.14+aa,h);
v+=.42*smoothstep(.35,.68,h)-.34*smoothstep(.71-aa,.75+aa,h);
v+=.42*exp(-abs(h+.68)/(.039+aa))/(1.+18.*aa)+.28*exp(-abs(h-.125)/(.021+aa))/(1.+29.*aa);
v+=.48*pow(max(0.,dot(r,normalize(vec3(.85,.24,.31)))),19.);
v+=.085*pow(max(0.,dot(r,normalize(vec3(-.62,.08,.77)))),6.);
return vec3(.91,.957,1.03)*v+.02+pow(v,3.)*.21;
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-.5)*2.*res/min(res.x,res.y);
 vec2 delta=p-pointer;
 
 // Trace the material back along the smoothed pointer path.
 vec2 q=p;
 for(int i=0;i<8;i++){
   vec2 stepDir=trail[i]-trail[i+1];
   vec2 d=q-trail[i];
   float weight=exp(-2.2*dot(d,d))*(.92-.075*float(i));
   q-=weight*stepDir*inversesqrt(1.+3.*dot(stepDir,stepDir));
 }
 p=mix(p,q,power)-power*(.105*pointer+.14*delta*exp(-1.6*dot(delta,delta)));

 
 vec3 rgb=shade(uv,p,time);
 vec3 hash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
 hash+=dot(hash,hash.yzx+33.33);
 float grain=(fract((hash.x+hash.y)*hash.z)-.5)*grit;
 color=vec4(rgb+grain*.044,1.);
}`,
`#version 300 es
precision highp float;
uniform vec2 res, pointer;
uniform float exposure;
uniform vec2 trail[9];
uniform float time, power;
uniform sampler2D portrait;
uniform float photoAspect,amount,matte,flutes,grit;
out vec4 color;
vec3 shade(vec2 uv,vec2 p,float t){
float w=t*.38;
vec2 q=p*1.52;
q+=.47*sin(q.yx*1.78+vec2(w,-w*.7)+vec2(.9,2.1));
for(int i=0;i<4;i++){
 float j=float(i);
 q=mat2(.8,.6,-.6,.8)*q;
 q+=.78/(1.+j*1.6)*sin(q.yx*(1.9+j*2.)+vec2(.67,-.55)*w+j*2.15);
}
vec2 slope=sin(2.4*q+vec2(w,-w*.65))+.32*cos(q.yx*4.8+.65*w);
vec3 n=normalize(vec3(slope,1.));
vec3 r=reflect(vec3(0.,0.,-1.),n);
float h=r.y*.82+.39*r.x+.36*r.z;
float aa=min(.14,.43*fwidth(h));
float v=.054+.22*smoothstep(-.86,.12,h)-.216*smoothstep(.08-aa,.14+aa,h);
v+=.42*smoothstep(.35,.68,h)-.34*smoothstep(.71-aa,.75+aa,h);
v+=.42*exp(-abs(h+.68)/(.039+aa))/(1.+18.*aa)+.28*exp(-abs(h-.125)/(.021+aa))/(1.+29.*aa);
v+=.48*pow(max(0.,dot(r,normalize(vec3(.85,.24,.31)))),19.);
v+=.085*pow(max(0.,dot(r,normalize(vec3(-.62,.08,.77)))),6.);
float fill=.5+.5*dot(r,normalize(vec3(-.7,.45,.5)));
float tone=clamp(v+.054*fill+.08*exposure,.0,1.);
vec3 au=mix(vec3(.205,.118,.043),vec3(.959,.78,.462),smoothstep(.0,.345,tone));
au=mix(au,vec3(1.,.98,.891),smoothstep(.285,.68,tone));
return au;
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-.5)*2.*res/min(res.x,res.y);
 vec2 delta=p-pointer;
 
 // Trace the material back along the smoothed pointer path.
 vec2 q=p;
 for(int i=0;i<8;i++){
   vec2 stepDir=trail[i]-trail[i+1];
   vec2 d=q-trail[i];
   float weight=exp(-2.2*dot(d,d))*(.92-.075*float(i));
   q-=weight*stepDir*inversesqrt(1.+3.*dot(stepDir,stepDir));
 }
 p=mix(p,q,power)-power*(.105*pointer+.14*delta*exp(-1.6*dot(delta,delta)));

 
 vec3 rgb=shade(uv,p,time);
 vec3 hash=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
 hash+=dot(hash,hash.yzx+33.33);
 float grain=(fract((hash.x+hash.y)*hash.z)-.5)*grit;
 color=vec4(rgb+grain*.044,1.);
}`]
const layout=`<style>
.systra{--ink:#fdfcf9;--pad:clamp(16px,2.4vw,36px);position:relative;isolation:isolate;width:100%;height:100vh;height:100dvh;min-height:294px;background:#282521;overflow:hidden;font:500 14px/1.3 "Geist","Helvetica Neue",Arial,sans-serif;letter-spacing:-.012em;color:var(--ink);container-type:inline-size}
.systra [data-id=settings][hidden]{display:none}.systra *{box-sizing:border-box}
.systra [hidden]{display:none!important}
.systra canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.systra button{display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:transparent;color:inherit;font:inherit;letter-spacing:inherit;border:0;border-radius:100px;padding:0 15px;height:42px;white-space:nowrap;transition:background .18s,color .18s}
.systra button:hover{background:#ffffff21}
.systra :focus-visible{outline:2px solid currentColor;outline-offset:2px}
.systra .pane{display:flex;align-items:center;border:1px solid #ffffff36;background:#171613bd;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 4px 24px #10090012;border-radius:100px;padding:5px}
.systra nav{width:max-content;position:absolute;bottom:var(--pad);left:50%;transform:translateX(-50%);gap:2px}
.systra nav button:before{content:"";width:20px;height:20px;border-radius:50%;background:var(--chip) center/cover;box-shadow:0 0 0 1px #ffffff38 inset}
.systra button[aria-pressed=true]:not(.icon),.systra button[aria-expanded=true]{background:#faf9f6;color:#201f1d}
.systra .tools{position:absolute;top:var(--pad);right:var(--pad);padding:4px}
.systra .icon{width:39px;height:39px;padding:0}
.systra svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.systra .credit{position:absolute;left:var(--pad);bottom:calc(var(--pad) + 18px);font-size:13px;font-weight:500;letter-spacing:-.018em;color:#fffc;pointer-events:none;text-shadow:0 1px 5px #0007}
.systra .panel{position:absolute;top:calc(var(--pad) + 56px);right:var(--pad);border-radius:20px;display:block;width:min(310px,100% - 2 * var(--pad));max-height:calc(100% - var(--pad) - 65px);padding:14px 20px;overflow:auto;z-index:2;background:#181815ed;font-size:13px;letter-spacing:0}
.systra label,.systra .pair{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:42px}
.systra input{width:56%;margin:0;accent-color:#fff;cursor:pointer}
.systra .pair input{flex:1;min-width:32px}
.systra .pair button{font-size:13px;min-height:34px;height:auto;padding:8px 11px;background:#ffffff14}
.systra aside{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none}
.systra.clean :is(.credit,nav,.panel,.tools button:not(#full)){display:none}
.systra.clean .tools{opacity:.42}
.systra.clean .tools:hover,.systra.clean .tools:focus-within{opacity:1}
@container(max-width:1090px){.systra .credit{top:calc(var(--pad) + 15px);bottom:auto}.systra nav button{padding:0 10px;font-size:13px}}
@container(max-width:810px){.systra nav.pane{display:grid;grid-template-columns:repeat(3,1fr);border-radius:26px;width:min(475px,100% - 24px)}.systra nav button{padding:0 4px;gap:5px}.systra nav button:before{width:15px;height:15px}}
@container(max-width:405px){.systra nav button{font-size:12px;padding:0 1px}.systra nav button:before{display:none}.systra .icon{width:35px}}
@container(max-width:345px){.systra nav button{font-size:11px}.systra .icon{width:32px}}
@media(prefers-reduced-motion:reduce){.systra button{transition:none}}
</style>
<main class="systra" aria-label="Shader gallery">
<canvas aria-label="Interactive shader"></canvas>
<span class="credit"></span>
<nav class="pane" aria-label="Materials"><button type="button" style="--chip:url(data:image/jpeg;base64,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)">Underwater</button><button type="button" style="--chip:url(data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCABQAFADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAABQYHBAMCAf/EADEQAAIBAgUDAQcEAgMAAAAAAAECEQADBAUGEiExQVFhEyJxgZGh0SMyYsFC4ZKx8P/EABkBAQEBAQEBAAAAAAAAAAAAAAMCBQEEAP/EABoRAAMBAQEBAAAAAAAAAAAAAAABAhESAzH/2gAMAwEAAhEDEQA/AH3SeBm4sDaD2aqjpXLzbKvs2/yUSKRdI4NpQQefJ/NVHSmH2KiMAAek8V4qk9Coa8iwaAKwuKCe4NFcxwKLhTuj9vHrXnJsJuRVNtXHgiTWrPLFu3goIZRHAiR/qhqRlRJ9dYc7nlI54LGfvUm1bbhmLW5HlarmtgN9zb15+dS3VNncWBIB+JrqWHG9JvnKEuQYYDoGH/ooSLW5oMD4GmTOMMockoG58TQoYRblz3YPoeKolrT7l1iSAbkR3FOGn8MQoYEGOpU80u5dgT7QfpE/y6005JhXUghRHcmvjo56MsXbQQIWUeD0qqaWtkW1DopB7z+KnOjMKpZZeQfDVUtK2bdtVBII9QQa9tQzyKxuyTCgoCCQP+VdNQvcs4QhpIjuBXXKtqIGHI7Vj1NdtrYYMWt8GB1HyoKgVUS7XHsbzN7kdYipdqi28t731qmavuhi8orAdCo5qcaiZSTuHFQ5K3RIzCySx5I/6oa2EZn/AGfb8Udx1tXuGHP0rNawSM24bvWF4+1S1h3WeMpwbBwQfj4ppyjBOAGNueOCB1oZlmXsXUi6PnTPleDuIAVaPQ9PrXC/ow6JCIiQIBiO4qqaVMKqwsdg3+qmeibMlShQz6lTVR07btrbUsnjlhNbLhMzFQ3YC1aFreqFfOwgig2sHQWSN7AR3BEUVwV5UsSy9uCpBFLOsMxlWAuHie0UNeYk2TnVl1xcaXDQTB6fcUhZ7fG47lPx606amxwdmBQEeT3pKzj2TkjcUM8Ecj7UDgVUmLeOCXGLSJ8gVzwuGO7cBB8qYNbL+GJeQynzIBrrhsA5fd7NWHfbINE5LVGnKsM7OA8n1bvTLl+EYWxtLAR2ND8pwoAG1WB7gimPA4csoAEN9KNyWmbdHWAQpU8R0PUVStPFLdpZImO1IWk7CIilrcHjlelPuSOps7VABjuCK3+UZHTDDtct2iwYHjtSZq7MHIfpI8mmTM8YLGHIIA469qnuqMxY3nY3BR1GCTQs59jWuFtwH1pWzK9uY+7E9DFGM6xiXCTuEk96XcZfuI0FZHp1oKgVUcramSGcP6CiGXIWIng9iw5ofafD3bn6gVWPUsKOZRYUMo3fCDQuBFWBXKMNcaA4g+vNHcLgXUCLhUx54rHlq7oBQfGYNHbFm3dtbAy8dFahqBVRs03h0VF92KbMENqgezAEdSR/VAcky02lXbIHkGjYItW93tAeOsVuoyNZl1Hjmw9ghX4jpP8AdTnU2PLltwPI802arzTYjCZEdjU5z3MVLMu8g+GHFRSRcsC5tfDMx59OfxQlr6kwJj4/1XfMcSWYl7fzWsG4XGk8+D0NA5GVBDBFrrgLtaOx70wZPh7QYE2mQz/j0pcy+28gngTwQYNNeRB9qzfMeo6VDlMtMZcqsBkCwWjpPNFRaQW/fWOOJP5rDliMyCUJ8Fetbna9atQLhYDs5miqClR//9k=)">Titanium</button><button type="button" style="--chip:url(data:image/jpeg;base64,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)">Glass</button><button type="button" style="--chip:url(data:image/jpeg;base64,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)">Gold</button><button type="button" style="--chip:url(data:image/jpeg;base64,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)">Liquid Chrome</button><button type="button" style="--chip:url(data:image/jpeg;base64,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)">Liquid Gold</button></nav>
<div class="tools pane"><button type="button" class="icon" data-id="play"></button><button type="button" class="icon" data-id="sound"></button><button type="button" class="icon" data-id="adjust"></button><button type="button" class="icon" data-id="save"></button><button type="button" class="icon" data-id="full"></button></div>
<div class="panel pane" data-id="settings" hidden>
<label>Speed <input data-id="tempo" type="range" min=".1" max="2" step=".1" value=".7"></label>
<label>Grain <input type="range" min="0" max="1.8" data-id="grit" value=".78" step=".01"></label>
<label data-id="lighting">Light <input data-id="exposure" type="range" min="-1" max="1" value="0" step=".01"></label>
<label data-id="volumeRow" hidden>Volume <input type="range" data-id="volume" min="0" max="1" value=".46" step=".01"></label>
<div data-id="glass" hidden>
<label>Ribs <input type="range" data-id="flutes" min="12" max="42" step="1" value="24"></label>
<label>Refraction <input data-id="amount" type="range" min="0" max="1.3" step=".01" value=".55"></label>
<div class="pair"><button type="button" data-id="clear" aria-pressed="true">Clear</button><input data-id="frost" type="range" min="0" max="1" step=".01" value="0" aria-label="Frost"><button type="button" data-id="frosted" aria-pressed="false">Frosted</button></div>
<div class="pair"><button type="button" data-id="compare">Original</button><button type="button" data-id="choose">Choose image</button><input data-id="photo" type="file" accept="image/*" hidden></div></div>
</div><aside role="status"></aside></main>
`
const portrait="data:image/webp;base64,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"
