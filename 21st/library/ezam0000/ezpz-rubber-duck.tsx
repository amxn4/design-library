'use client';
import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
/*
# Duck asset provenance

The duck geometry and painted texture derive from the SCEA Duck model, distributed in the Khronos glTF Sample Assets collection.

Source: https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Duck

Copyright 2005 Sony Computer Entertainment Inc. Licensed under the SCEA Shared Source License 1.0. Full terms are included in `licenses/SCEA.txt`. The model is not covered by this project's MIT code license. Original accompanying documentation is retained under `licenses`.

`src/assets/duck-original.glb` preserves the downloaded original. `src/assets/duck.glb` is the modified asset. Modifications: two passes of seam-aware Loop subdivision, smooth recomputed normals, and repackaging to glTF. `scripts/refine-duck.py` reproduces these changes with Python and NumPy. At runtime, `src/duck-model.ts` normalizes orientation and scale, adds a rubber material with configurable body color, and creates a body-compression morph with transformed normals. Original eye and bill paint is retained.

The interaction, buoyancy springs, audio synthesis, water shader and reflection integration are separately authored code. No generative AI was used for this duck.

Visual proportion references reviewed:

- https://schylling.com/product/rubber-duckies-yellow-classic/
- https://www.hobbyandtoycentral.com/products/classic-rubber-ducky
- https://toytooth.com/products/classic-yellow-rubber-ducky-by-schylling

Reference product photographs are not bundled or redistributed.

SCEA Shared Source License 1.0

Terms and Conditions:

    1. Definitions:

    "Software" shall mean the software and related documentation, whether in Source or Object Form, made available under this SCEA Shared Source license ("License"), that is indicated by a copyright notice file included in the source files or attached or accompanying the source files.

    "Licensor" shall mean Sony Computer Entertainment America, Inc. (herein "SCEA")

    "Object Code" or "Object Form" shall mean any form that results from translation or transformation of Source Code, including but not limited to compiled object code or conversions to other forms intended for machine execution.
    "Source Code" or "Source Form" shall have the plain meaning generally accepted in the software industry, including but not limited to software source code, documentation source, header and configuration files.

    "You" or "Your" shall mean you as an individual or as a company, or whichever form under which you are exercising rights under this License.
    2. License Grant.

    Licensor hereby grants to You, free of charge subject to the terms and conditions of this License, an irrevocable, non-exclusive, worldwide, perpetual, and royalty-free license to use, modify, reproduce, distribute, publicly perform or display the Software in Object or Source Form .
    3. No Right to File for Patent.
    In exchange for the rights that are granted to You free of charge under this License, You agree that You will not file for any patent application, seek copyright protection or take any other action that might otherwise impair the ownership rights in and to the Software that may belong to SCEA or any of the other contributors/authors of the Software.
    4. Contributions.

    SCEA welcomes contributions in form of modifications, optimizations, tools or documentation designed to improve or expand the performance and scope of the Software (collectively "Contributions"). Per the terms of this License You are free to modify the Software and those modifications would belong to You. You may however wish to donate Your Contributions to SCEA for consideration for inclusion into the Software. For the avoidance of doubt, if You elect to send Your Contributions to SCEA, You are doing so voluntarily and are giving the Contributions to SCEA and its parent company Sony Computer Entertainment, Inc., free of charge, to use, modify or distribute in any form or in any manner. SCEA acknowledges that if You make a donation of Your Contributions to SCEA, such Contributions shall not exclusively belong to SCEA or its parent company and such donation shall not be to Your exclusion. SCEA, in its sole discretion, shall determine whether or not to include Your donated Contributions into the Software, in whole, in part, or as modified by SCEA. Should SCEA elect to include any such Contributions into the Software, it shall do so at its own risk and may elect to give credit or special thanks to any such contributors in the attached copyright notice. However, if any of Your contributions are included into the Software, they will become part of the Software and will be distributed under the terms and conditions of this License. Further, if Your donated Contributions are integrated into the Software then Sony Computer Entertainment, Inc. shall become the copyright owner of the Software now containing Your contributions and SCEA would be the Licensor.
    5. Redistribution in Source Form

    You may redistribute copies of the Software, modifications or derivatives thereof in Source Code Form, provided that You:
        a. Include a copy of this License and any copyright notices with source
        b. Identify modifications if any were made to the Software
        c. Include a copy of all documentation accompanying the Software and modifications made by You
    6. Redistribution in Object Form

    If You redistribute copies of the Software, modifications or derivatives thereof in Object Form only (as incorporated into finished goods, i.e. end user applications) then You will not have a duty to include any copies of the code, this License, copyright notices, other attributions or documentation.
    7. No Warranty

    THE SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT ANY REPRESENTATIONS OR WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING, WITHOUT LIMITATION, ANY WARRANTIES OF TITLE, NON-INFRINGEMENT, MERCHANTABILITY, OR FITNESS FOR A PARTICULAR PURPOSE. YOU ARE SOLELY RESPONSIBLE FOR DETERMINING THE APPROPRIATENESS OF USING, MODIFYING OR REDISTRIBUTING THE SOFTWARE AND ASSUME ANY RISKS ASSOCIATED WITH YOUR EXERCISE OF PERMISSIONS UNDER THIS LICENSE.
    8. Limitation of Liability

    UNDER NO CIRCUMSTANCES AND UNDER NO LEGAL THEORY WILL EITHER PARTY BE LIABLE TO THE OTHER PARTY OR ANY THIRD PARTY FOR ANY DIRECT, INDIRECT, CONSEQUENTIAL, SPECIAL, INCIDENTAL, OR EXEMPLARY DAMAGES WITH RESPECT TO ANY INJURY, LOSS, OR DAMAGE, ARISING UNDER OR IN CONNECTION WITH THIS LETTER AGREEMENT, WHETHER FORESEEABLE OR UNFORESEEABLE, EVEN IF SUCH PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH INJURY, LOSS, OR DAMAGE. THE LIMITATIONS OF LIABILITY SET FORTH IN THIS SECTION SHALL APPLY TO THE FULLEST EXTENT PERMISSIBLE AT LAW OR ANY GOVERMENTAL REGULATIONS.
    9. Governing Law and Consent to Jurisdiction

    This Agreement shall be governed by and interpreted in accordance with the laws of the State of California, excluding that body of law related to choice of laws, and of the United States of America. Any action or proceeding brought to enforce the terms of this Agreement or to adjudicate any dispute arising hereunder shall be brought in the Superior Court of the County of San Mateo, State of California or the United States District Court for the Northern District of California. Each of the parties hereby submits itself to the exclusive jurisdiction and venue of such courts for purposes of any such action. In addition, each party hereby waives the right to a jury trial in any action or proceeding related to this Agreement.
    10. Copyright Notice for Redistribution of Source Code

Copyright 2005 Sony Computer Entertainment Inc.

Licensed under the SCEA Shared Source License, Version 1.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at:
http://research.scea.com/scea_shared_source_license.html

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.

*/
const duckUrl='https://raw.githubusercontent.com/ezam0000/ezpz-rubber-duck/82f2bbb/src/assets/duck.glb';

/** Modified SCEA Duck mesh. See licenses/SCEA.txt and THIRD_PARTY.md. */
export function createDuck(color:string,onError:()=>void,onReady:()=>void){
 const root=new T.Group();let mesh:T.Mesh|null=null,disposed=false,compression=0;
 const textures=new Set<T.Texture>();
 new GLTFLoader().load(duckUrl,gltf=>{
  if(disposed){gltf.scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();const m=o.material as T.MeshStandardMaterial;m.map?.dispose();m.dispose()}});return}
  gltf.scene.updateMatrixWorld(true);
  let source:T.Mesh|undefined;
  gltf.scene.traverse(o=>{if(o instanceof T.Mesh)source=o});
  if(!source){onError();return}
  const geometry=source.geometry.clone().applyMatrix4(source.matrixWorld);
  // Source faces +X; interaction convention faces +Z. Center the broad flotation body.
  geometry.rotateY(-Math.PI/2);geometry.computeBoundingBox();
  const box=geometry.boundingBox!,height=box.max.y-box.min.y,scale=1.93/height;
  geometry.translate(-(box.min.x+box.max.x)/2,-box.min.y,-(box.min.z+box.max.z)/2);
  geometry.scale(scale,scale,scale);geometry.translate(0,.085,0);
  const original=source.material as T.MeshStandardMaterial;
  const map=original.map!;textures.add(map);map.anisotropy=4;
  const material=new T.MeshPhysicalMaterial({map,color:'white',roughness:.40,metalness:0,clearcoat:.04,clearcoatRoughness:.4});
  const bodyColor=new T.Color(color);
  material.onBeforeCompile=shader=>{
   shader.uniforms.bodyColor={value:bodyColor};
   shader.fragmentShader='uniform vec3 bodyColor;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float yellowMask=smoothstep(.22,.48,diffuseColor.g)*smoothstep(.55,.8,diffuseColor.r)*(1.-smoothstep(.08,.22,diffuseColor.b));
    float moldShade=.78+.22*clamp(diffuseColor.g/.72,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,bodyColor*moldShade,yellowMask);
   `);
  };
  const deformed=geometry.clone(),p=deformed.attributes.position,normals=deformed.attributes.normal;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),belly=Math.exp(-(((y-.62)/.50)**2));
   p.setXYZ(i,x*(1+.15*belly),y-.28*T.MathUtils.smoothstep(y,.20,1.22),z*(1+.09*belly));
   const derivative=-2*(y-.62)/(.50*.50)*belly,t=T.MathUtils.clamp((y-.20)/1.02,0,1);
   const nx=normals.getX(i)/(1+.15*belly),nz=normals.getZ(i)/(1+.09*belly);
   const ny=(normals.getY(i)-x*.15*derivative*nx-z*.09*derivative*nz)/(1-.28*6*t*(1-t)/1.02);
   const length=Math.hypot(nx,ny,nz);normals.setXYZ(i,nx/length,ny/length,nz/length);
  }
  geometry.morphAttributes.position=[deformed.attributes.position.clone()];geometry.morphAttributes.normal=[deformed.attributes.normal.clone()];deformed.dispose();
  mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.morphTargetInfluences![0]=compression;root.add(mesh);onReady();
  source.geometry.dispose();original.dispose();
 },undefined,()=>{if(!disposed)onError()});
 return {root,deform(value:number){compression=value;if(mesh)mesh.morphTargetInfluences![0]=value},dispose(){disposed=true;textures.forEach(t=>t.dispose())}};
}


// Physical surface normals are derived from propagating, damped circular wave packets.
export function createWater(){
 const uniforms={tDiffuse:{value:null},color:{value:new T.Color()},textureMatrix:{value:new T.Matrix4()},time:{value:0},origin:{value:new T.Vector2()},events:{value:Array.from({length:8},()=>new T.Vector4(0,0,-100,0))},baseColor:{value:new T.Color('#a9d7d8')}};
 const shader={uniforms,vertexShader:`
 uniform mat4 textureMatrix;varying vec4 vUv;varying vec2 surface;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);surface=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}
 `,fragmentShader:`
 precision highp float;uniform sampler2D tDiffuse;varying vec4 vUv;varying vec2 surface;uniform float time;uniform vec2 origin;uniform vec4 events[8];uniform vec3 baseColor;
 float heightAt(vec2 p){
  float h=.004*sin(p.x*2.6+p.y*1.7+time*.65)+.003*sin(p.y*3.8-p.x*1.2-time*.43);
  for(int i=0;i<8;i++){
   vec4 e=events[i];float age=time-e.z;float d=length(p-e.xy);float r=d-age*1.65;
   float wave=sin(r*13.)*exp(-r*r*1.8)*exp(-age*.65)*e.w;
   if(age>0.&&age<7.)h+=wave;
  }
  return h;
 }
 void main(){
  float eps=.025;float h=heightAt(surface);
  vec3 n=normalize(vec3(-(heightAt(surface+vec2(eps,0.))-h)/eps,1.,-(heightAt(surface+vec2(0.,eps))-h)/eps));
  vec3 light=normalize(vec3(-.4,.9,.35));
  float diffuse=dot(n,light);float spec=pow(max(dot(n,normalize(vec3(-.12,1.,.14))),0.),180.);
  vec2 q=(surface-origin)/vec2(.90,1.0);float contact=exp(-dot(q,q)*1.7);
  vec3 color=baseColor*(.94+(diffuse-.87)*.35-contact*.25)+vec3(.78,.95,.92)*spec*.22;
  vec2 uv=vUv.xy/vUv.w+n.xz*.012;
  vec3 reflection=texture2D(tDiffuse,uv).rgb*.28;
  reflection+=(texture2D(tDiffuse,uv+vec2(.003,0.)).rgb+texture2D(tDiffuse,uv-vec2(.003,0.)).rgb+texture2D(tDiffuse,uv+vec2(0.,.003)).rgb+texture2D(tDiffuse,uv-vec2(0.,.003)).rgb)*.18;
  color=mix(color,reflection,.22);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
 `};
 const mesh=new Reflector(new T.PlaneGeometry(2000,2000),{shader,textureWidth:768,textureHeight:768,multisample:0,clipBias:.003});
 const material=mesh.material as T.ShaderMaterial;material.toneMapped=false;const live=material.uniforms;mesh.rotation.x=-Math.PI/2;mesh.position.y=.28;
 let index=0;
 return {mesh,dispose(){mesh.getRenderTarget().dispose()},update(time:number,x:number,z:number){live.time.value=time;live.origin.value.set(x,z)},ripple(x:number,z:number,time:number,strength=.035){live.events.value[index%8].set(x,z,time,strength);index++}};
}


export interface RubberDuckProps{color?:string;sound?:boolean;className?:string;initialYaw?:number}
/** Standalone direct-manipulation toy. No visible controls or typography. */
export function RubberDuck({color='#ffd000',sound=true,className='',initialYaw=-.52}:RubberDuckProps){
 const host=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const el=host.current!;let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})}catch{setFailed(true);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=.95;
  const canvas=renderer.domElement;el.appendChild(canvas);canvas.tabIndex=0;canvas.setAttribute('role','button');canvas.setAttribute('aria-label','Rubber duck. Hold to squeeze, drag to float, release to bounce. Space squeezes. Arrow keys move.');
  const scene=new T.Scene();scene.background=new T.Color('#a9d7d8');
  const camera=new T.PerspectiveCamera(32,1,.1,1000);
  const envGenerator=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=envGenerator.fromScene(room,.12);room.dispose();envGenerator.dispose();scene.environment=env.texture;scene.environmentIntensity=.5;
  const key=new T.DirectionalLight('#fff5d9',1.65);key.position.set(-3,6,5);scene.add(key,new T.HemisphereLight('#efffff','#739c94',.55));
  const {root:duck,deform,dispose:disposeDuck}=createDuck(color,()=>setFailed(true),wake);scene.add(duck);
  const water=createWater();scene.add(water.mesh);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=true,visible=!document.hidden,frame=0,last=0,time=0,accumulator=0;
  let compression=0,cv=0,heave=0,hv=0,roll=0,rv=0,pitch=0,pv=0;
  let x=0,z=0,vx=0,vz=0,targetX=0,targetZ=0,yaw=initialYaw,targetYaw=initialYaw,yawVelocity=0;
  let held=false,dragging=false,pointer:number|null=null,startX=0,startY=0,lastRipple=-2;
  let audio:AudioContext|null=null;
  const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-.28),intersection=new T.Vector3(),offset=new T.Vector3();
  function squeak(){if(!sound)return;try{audio??=new AudioContext();void audio.resume();const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(790,t);o.frequency.exponentialRampToValueAtTime(1320,t+.045);o.frequency.exponentialRampToValueAtTime(510,t+.2);f.type='bandpass';f.frequency.value=1600;f.Q.value=2;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.12,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(f).connect(g).connect(audio.destination);o.start(t);o.stop(t+.23)}catch{/* Audio is optional. */}}
  function emitRipple(strength=.035){water.ripple(x,z,time,strength);lastRipple=time}
  function press(){held=true;wake()}
  function release(){if(!held)return;held=false;dragging=false;hv+=.72+compression*.5;rv+=.16;pv-=.13;emitRipple(.055);squeak();wake()}
  function movementLimit(){return camera.aspect<.8?.40:1.25}
  function physics(dt:number){
   const compressTarget=held?(dragging?.22:.88):0;
   cv+=((compressTarget-compression)*105-cv*16)*dt;compression=T.MathUtils.clamp(compression+cv*dt,0,1);
   // The equilibrium drops under finger pressure and rises when the force is removed.
   const waterline=held?-.16*compression:0;
   hv+=((waterline-heave)*32-hv*5)*dt;heave+=hv*dt;
   if(dragging){vx+=((targetX-x)*28-vx*8)*dt;vz+=((targetZ-z)*28-vz*8)*dt}else{vx*=Math.exp(-1.8*dt);vz*=Math.exp(-1.8*dt)}
   x+=vx*dt;z+=vz*dt;
   // Soft bounds keep a tossed toy within reach on desktop and phones.
   if(Math.abs(x)>movementLimit()){vx-=Math.sign(x)*(Math.abs(x)-movementLimit())*32*dt}if(Math.abs(z)>.85){vz-=Math.sign(z)*(Math.abs(z)-.85)*16*dt}
   rv+=((-vx*.10-roll)*25-rv*5)*dt;roll+=rv*dt;pv+=((vz*.08-pitch)*22-pv*5)*dt;pitch+=pv*dt;
   yawVelocity+=((targetYaw-yaw)*12-yawVelocity*4)*dt;yaw+=yawVelocity*dt;
  }
  function tick(now:number){frame=0;if(!active||!visible)return;const elapsed=Math.min((now-last)/1000,.05);last=now;time+=elapsed;accumulator+=elapsed;while(accumulator>=1/120){physics(1/120);accumulator-=1/120}
   deform(compression);duck.position.set(x,heave+(reduced.matches?0:Math.sin(time*1.45)*.012),z);duck.rotation.set(pitch+(reduced.matches?0:Math.sin(time*.93)*.009),yaw,roll);
   if(Math.hypot(vx,vz)>.13&&time-lastRipple>.23)emitRipple(.013);
   if(!reduced.matches&&!held&&time-lastRipple>2.8)emitRipple(.018);
   water.update(time,x,z);renderer.render(scene,camera);
   if(!reduced.matches||held||Math.abs(hv)+Math.abs(cv)+Math.abs(vx)+Math.abs(vz)+Math.abs(yawVelocity)+Math.abs(rv)+Math.abs(pv)>.001)frame=requestAnimationFrame(tick);
  }
  function wake(){if(active&&visible&&!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;const distance=Math.max(6.0,2.8/(2*Math.tan(T.MathUtils.degToRad(16))*camera.aspect));camera.position.set(distance*.38,1.05+distance*.29,distance*.84);camera.lookAt(0,.95,0);camera.updateProjectionMatrix();wake()};
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(el);
  function setRay(e:PointerEvent){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ndc,camera)}
  const onDown=(e:PointerEvent)=>{if(pointer!==null)return;setRay(e);const hits=ray.intersectObject(duck,true);if(!hits.length){if(ray.ray.intersectPlane(plane,intersection)){water.ripple(intersection.x,intersection.z,time,.04);const distance=intersection.distanceTo(duck.position);hv+=.12/(1+distance);rv+=.04/(1+distance);wake()}return}
   pointer=e.pointerId;startX=e.clientX;startY=e.clientY;dragging=false;canvas.setPointerCapture(pointer);canvas.style.cursor='grabbing';ray.ray.intersectPlane(plane,intersection);offset.copy(intersection).sub(new T.Vector3(x,0,z));press();
  };
  const onMove=(e:PointerEvent)=>{setRay(e);if(e.pointerId!==pointer){canvas.style.cursor=ray.intersectObject(duck,true).length?'grab':'default';return}
   if(Math.hypot(e.clientX-startX,e.clientY-startY)>7)dragging=true;
   if(dragging&&ray.ray.intersectPlane(plane,intersection)){targetX=T.MathUtils.clamp(intersection.x-offset.x,-movementLimit(),movementLimit());targetZ=T.MathUtils.clamp(intersection.z-offset.z,-1.1,1.1);targetYaw=initialYaw+(targetX-x)*.45;wake()}
  };
  const onUp=(e:PointerEvent)=>{if(e.pointerId!==pointer)return;pointer=null;release();if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);canvas.style.cursor='grab'};
  const cancel=()=>{pointer=null;held=false;dragging=false;wake()};
  const keyDown=(e:KeyboardEvent)=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();press()}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();vx+=e.code==='ArrowLeft'?-.3:e.code==='ArrowRight'?.3:0;vz+=e.code==='ArrowUp'?-.3:e.code==='ArrowDown'?.3:0;targetYaw+=e.code==='ArrowLeft'?-.08:e.code==='ArrowRight'?.08:0;emitRipple(.02);wake()}};
  const keyUp=(e:KeyboardEvent)=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();release()}};
  const visibility=()=>{visible=!document.hidden;if(!visible){cancelAnimationFrame(frame);frame=0;held=false;dragging=false}else wake()};
  canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointermove',onMove);canvas.addEventListener('pointerup',onUp);canvas.addEventListener('pointercancel',onUp);canvas.addEventListener('lostpointercapture',cancel);canvas.addEventListener('blur',cancel);canvas.addEventListener('keydown',keyDown);canvas.addEventListener('keyup',keyUp);document.addEventListener('visibilitychange',visibility);resize();wake();
  return()=>{active=false;disposeDuck();water.dispose();cancelAnimationFrame(frame);resizeObserver.disconnect();document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointermove',onMove);canvas.removeEventListener('pointerup',onUp);canvas.removeEventListener('pointercancel',onUp);canvas.removeEventListener('lostpointercapture',cancel);canvas.removeEventListener('blur',cancel);canvas.removeEventListener('keydown',keyDown);canvas.removeEventListener('keyup',keyUp);const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();scene.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m))}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());env.dispose();renderer.dispose();canvas.remove();void audio?.close()};
 },[color,sound,initialYaw]);
 return <div className={'rubber-duck '+className} ref={host}><style>{`.rubber-duck{width:100%;height:100%;min-height:280px;position:relative;overflow:hidden}.rubber-duck canvas{display:block;width:100%;height:100%;touch-action:none;outline:none}.rubber-duck canvas:focus-visible{outline:2px solid #164c53;outline-offset:-5px}.rubber-duck .fallback{position:absolute;inset:0;margin:auto;width:240px;height:60px;font:18px/1.5 Arial;color:#164c53;text-align:center}`}</style>{failed?<p className="fallback">This browser cannot display the 3D duck</p>:null}</div>;
}
