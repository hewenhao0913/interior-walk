(async()=>{
 const manifest=await fetch('scene.json').then(r=>r.json())
function reportProgress(n){
 $('progress').style.width=n+'%'
 $('loadLabel').textContent=n>=100?'拖曳環視　·　點地面行走　·　可自由切換房間':'正在載入 3D 空間　'+n+'%'
}
async function sceneData(){
 const r=await fetch('space.bin')
 if(!r.ok)throw Error('下載失敗')
 const reader=r.body.getReader(),parts=[]
 let bytes=0
 while(true){
  let {done,value}=await reader.read()
  if(done)break
  parts.push(value);bytes+=value.length;reportProgress(Math.min(70,Math.round(bytes/D.length*70)))
 }
 let slab=new Blob(parts)
 if(bytes!==D.length)throw Error('模型資料不完整')
 return new Response(slab.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function beginLoad(){
 D.raw=sceneData()
 $('share').onclick=async()=>{
  const url=location.href.split('#')[0]
  try{
   if(navigator.share)await navigator.share({title:document.title,url})
   else{await navigator.clipboard.writeText(url);$('copyMsg').hidden=false;setTimeout(()=>$('copyMsg').hidden=true,2000)}
  }catch(e){if(e.name!=='AbortError')prompt('複製看屋連結',url)}
 }
}
const $=id=>document.getElementById(id),D=manifest,M=D.map,icons={play:'M7 4 20 12 7 20z',
 cube:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5M12 12v10M8 5l9 5',map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',plan:'M3 3h18v18H3zM3 12h7m4 0h7M11 3v5m0 8v5',photo:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 8a1.5 1.5 0 1 0 0 .1',nav:'M21 3 3 10l8 3 3 8z',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7 7-7-7 7-7',x:'M5 5 19 19M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',wall:'M3 20V6l9-4 9 4v14l-9-4zM12 2v14',label:'M3 3h10l9 9-10 10-9-9zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',move:'M12 2v20m0-20L9 5m3-3 3 3M2 12h20m0 0-3-3m3 3-3 3M2 12l3-3m-3 3 3 3m7 7-3-3m3 3 3-3',focus:'M12 1v4m0 14v4M1 12h4m14 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',rail:'M5 17V5q7-5 14 0v12q0 2-2 2H7q-2 0-2-2M5 12h14M5 6h14M8 19l-3 3m11-3 3 3M8 15v.5m8-.5v.5',tree:'M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4',book:'M12 5q-5-3-10-1v15q5-2 10 1 5-3 10-1V4q-5-2-10 1v15',bag:'M5 7h14l2 14H3zM9 9V5a3 3 0 0 1 6 0v4',expand:'M5 19 19 5M9 5h10v10'}
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>{e.insertAdjacentHTML('afterbegin',ico(e.dataset.icon));if(e.title)e.setAttribute('aria-label',e.title)})
beginLoad()
$('hero').src=D.hero
const room=['客餐廳','弧窗餐廳','廚房','主臥','次臥','套房'],photo=['套房全景','窗邊收納','床鋪與衣櫃','入口與冰箱','衛浴']
let real=false,idx=0
function show(i,isReal=real){
 real=isReal;const list=real?photo:room;idx=(i+list.length)%list.length
 $('galleryTitle').textContent=real?'現場實拍':'室內模擬';$('counter').textContent=(idx+1)+' / '+list.length
 $('full').src=(real?D.real:D.views)[idx];$('full').alt=list[idx];$('caption').innerHTML=list[idx]+'<br><small>'+(real?'屋主提供的歷史照片，現況請以看屋時為準。':'Blender 材質渲染，家具與配色為配置示意。')+'</small>'
 if(!$('album').open)$('album').showModal()
}
$('real').onclick=()=>$('walk').click();$('close').onclick=()=>$('album').close()
$('prev').onclick=()=>show(idx-1);$('next').onclick=()=>show(idx+1)
$('album').onkeydown=e=>{if(e.key=='ArrowLeft')show(idx-1);if(e.key=='ArrowRight')show(idx+1)}
room.forEach((s,i)=>{let b=document.createElement('button');b.className='card';b.innerHTML='<img src="'+D.views[i]+'" alt=""><span>'+s+ico('expand')+'</span>';b.onclick=()=>show(i,false);$('renders').append(b)
 let p=document.createElement('button');p.className='spot';p.textContent=s;p.onclick=()=>show(i,false);$('spots').append(p)})
let page='home',draw3=()=>{},clamp=(x,m,M)=>Math.min(M,Math.max(m,x)),mobile=()=>innerWidth<=760
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{
 page=b.dataset.page;for(let id of ['home'])$(id).hidden=page!==id
 document.querySelectorAll('nav button').forEach(t=>t.classList.toggle('on',t.dataset.page===page))
 window.scrollTo(0,0);resize()
})
function gestures(el,drag,zoom,tap){
 const pts=new Map();let moved=false,start
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{if(e.target.closest('button'))return;el.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);start=e;moved=pts.size>1}
 el.onpointermove=e=>{
  let last=pts.get(e.pointerId);if(!last)return
  const len=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  if(!moved&&len(e,start)<4)return;moved=true
  if(pts.size===2){let b=[...pts.values()].find(x=>x.pointerId!==e.pointerId);zoom(clamp(len(e,b)/Math.max(1,len(last,b)),.7,1.4),e)}
  else drag(e.clientX-last.clientX,e.clientY-last.clientY,e.buttons===2||e.shiftKey)
  pts.set(e.pointerId,e)
 }
 el.onpointerup=e=>{if(!moved&&pts.has(e.pointerId)&&tap)tap(e);pts.delete(e.pointerId)}
 el.onpointercancel=e=>pts.delete(e.pointerId)
 el.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-170,170)*.0028),e)}
}
function resize(){draw3()}
window.addEventListener('resize',resize)
async function three(){
 const el=$('viewport'),hero=$('hero'),spots=$('spots')
 const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
 const T=D.online?await import('./three.module.js'):await import(url(atob(D.three).replaceAll('./three.core.js',url(atob(D.core)))))
 const raw=D.raw?await D.raw:Uint8Array.from(atob(D.glb),c=>c.charCodeAt(0)).buffer,n=new DataView(raw).getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,n)))
 const buf=i=>{let b=g.bufferViews[i];return new Uint8Array(raw,n+28+(b.byteOffset||0),b.byteLength)}
 const textures=await Promise.all(g.images.map(async a=>{
  let u=URL.createObjectURL(new Blob([buf(a.bufferView)],{type:a.mimeType})),t=await new T.TextureLoader().loadAsync(u)
  URL.revokeObjectURL(u);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,6,-6,.1,100),R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 R.setPixelRatio(Math.min(devicePixelRatio,matchMedia("(pointer:coarse)").matches?1.35:1.55));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true
 el.insertBefore(R.domElement,hero)
 const tint={oak:[.98,.98,.97],ashgrey:[.67,.68,.71],mist:[.71,.77,.86],duvet:[.96,.98,1.02]}
 const mats=g.materials.map(m=>{
 let p=m.pbrMetallicRoughness,c=p.baseColorFactor||[1,1,1,1],glass=c[3]<1
 return new T.MeshStandardMaterial({color:new T.Color(...(tint[m.name]||c)),map:p.baseColorTexture?textures[g.textures[p.baseColorTexture.index].source]:null,transparent:glass,depthWrite:!glass,opacity:c[3],side:T.DoubleSide,roughness:p.roughnessFactor,metalness:(p.metallicFactor??1)*.7})
 })
 function read(i){let a=g.accessors[i],b=buf(a.bufferView),cls=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array,5121:Uint8Array})[a.componentType];let values=new cls(raw,b.byteOffset+(a.byteOffset||0),a.count*({VEC3:3,VEC2:2,SCALAR:1})[a.type]);if(!a.step)return values
  const out=new Float32Array(values.length),d=a.step.length
  for(let q=0;q<out.length;q++)out[q]=a.start[q%d]+a.step[q%d]*values[q]
  return out}
 const groups={},bounds=[[],[],[],[]]
 for(let node of g.nodes){
  if(node.mesh==null)continue
  let typ=node.name.slice(0,2),rot=new T.Quaternion().fromArray(node.rotation||[0,0,0,1]),v=new T.Vector3(),tr=new T.Vector3().fromArray(node.translation||[0,0,0])
  for(let p of g.meshes[node.mesh].primitives){
   const softGI=D.seams[node.name]?Uint8Array.from(atob(D.seams[node.name]),c=>c.charCodeAt(0)):null
   let a=p.attributes,xyz=read(a.POSITION),normal=read(a.NORMAL),uv=a.TEXCOORD_0!=null?read(a.TEXCOORD_0):null,index=read(p.indices)
   let lmuv=read(a.TEXCOORD_1);let low=tr.y+g.accessors[a.POSITION].min[1],high=tr.y+g.accessors[a.POSITION].max[1]
   for(let layer of typ==='G_'?[3]:typ==='U_'?[2]:typ==='C_'?[1,2]:[0]){
    let bound=new T.Box3()
    let key=layer+'-'+p.material,o=groups[key]??={pos:[],nor:[],lm:[],gi:[],uv:[],idx:[],layer,mat:p.material},offset=o.pos.length/3
    for(let j=0;j<xyz.length;j+=3){
     v.fromArray(xyz,j).applyQuaternion(rot).add(tr)
     if(layer===1)v.y=low+(v.y-low)*(1.12-low)/(high-low)
     bound.expandByPoint(v);o.pos.push(v.x,v.y,v.z)
     v.fromArray(normal,j).applyQuaternion(rot);o.nor.push(v.x,v.y,v.z)
     if(softGI)o.gi.push(softGI[j],softGI[j+1],softGI[j+2],255);else o.gi.push(0,0,0,0)
     o.lm.push(lmuv[j/3*2],lmuv[j/3*2+1]);if(uv)o.uv.push(uv[j/3*2],uv[j/3*2+1])
    }
    for(let i of index)o.idx.push(offset+i)
    for(let side of [bound.min,bound.max])for(let dir of [bound.min,bound.max])for(let z of [bound.min,bound.max])bounds[layer].push(new T.Vector3(side.x,dir.y,z.z))
   }
  }
 }
 if(D.online)reportProgress(82)
 const atlas=await new T.TextureLoader().loadAsync(D.light)
 atlas.flipY=false;atlas.channel=1;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter
 const pbr=await Promise.all(D.pbr.map(pair=>Promise.all(pair.map(async u=>{
  const t=await new T.TextureLoader().loadAsync(u)
  t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }))))
 const indoor=mats.map((m,i)=>{
  const mat=m.clone(),name=g.materials[i].name
  if(name==='glass'){mat.opacity=.17;mat.color.setHex(0x8598a2);mat.envMapIntensity=.2;return mat}
  if(name==='light')return new T.MeshBasicMaterial({color:new T.Color(6,5.45,4.5)})
  mat.lightMap=atlas;mat.lightMapIntensity=7.22
  mat.customProgramCacheKey=()=>name==='wall'?'cove':'surfaces'
  mat.onBeforeCompile=sh=>{
   sh.vertexShader='attribute vec4 gi; varying vec4 bounce;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bounce=gi;')
   sh.fragmentShader='varying vec4 bounce;\n'+sh.fragmentShader
   if(name==='wall'){
    sh.vertexShader='varying vec3 surfPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surfPos=position;')
    sh.fragmentShader='varying vec3 surfPos;\n'+sh.fragmentShader.replace('#include <opaque_fragment>', 'if(surfPos.y>2.300 && surfPos.y<2.425 && surfPos.x<0.28 && surfPos.z>-0.65 && surfPos.z<1.53) outgoingLight=mix(outgoingLight,vec3(.91,.78,.64),0.17);\n#include <opaque_fragment>')
   }
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps).replace('vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );','vec4 lightMapTexel = texture2D( lightMap, vLightMapUv ); lightMapTexel.rgb = mix(lightMapTexel.rgb,bounce.rgb,bounce.a); lightMapTexel.rgb *= lightMapTexel.rgb;')
  }
  if(mat.map){mat.bumpMap=mat.map;mat.bumpScale=({oak:.014,cedar:.019,ash:.014,marble:.004,stone:.016,tile:.018,wall:.004,smoke:.006})[name]||.012}
  let ref=({oak:0,cedar:1,smoke:1,ashgrey:2,duvet:2})[name]
  if(ref!==undefined){
   mat.bumpMap=null;mat.normalMap=pbr[ref][0];mat.roughnessMap=pbr[ref][1]
   mat.roughness=ref===2?1:.69;let strength=ref===0?.36:ref===2?.29:.52;mat.normalScale.set(strength,-strength)
  }
  if(name==='screen'){mat.roughness=.26;mat.metalness=.68;mat.lightMapIntensity=.8;mat.color.setHex(0x333634)}
  mat.envMapIntensity=({screen:2.1,glass:1.1,steel:1.12,smoke:.31,oak:.18,tileblack:.21,marble:.3,white:.18,gold:1.0})[name]||.055
  return mat
 })
 let layers=[[],[],[],[]]
 for(let o of Object.values(groups)){
  let geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(o.pos,3));geom.setAttribute('normal',new T.Float32BufferAttribute(o.nor,3))
  if(o.uv.length)geom.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2))
  geom.setAttribute('gi',new T.Uint8BufferAttribute(o.gi,4,true))
  geom.setAttribute('uv1',new T.Float32BufferAttribute(o.lm,2));geom.setIndex(o.idx);let mesh=new T.Mesh(geom,mats[o.mat]);mesh.userData.id=o.mat;mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=true;scene.add(mesh);layers[o.layer].push(mesh);o.pos=o.nor=o.gi=o.lm=o.uv=o.idx=null
 }
 const sun=new T.DirectionalLight(0xfff5e6,2);sun.position.set(-5,13,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:38});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.016;sun.shadow.bias=-.0002;sun.shadow.radius=3
 const fill=new T.DirectionalLight(0xfffaf5,.65);fill.position.set(5,4,-8)
 const hemi=new T.HemisphereLight(0xfffaf3,0xd7d8d5,1.88);scene.add(sun,fill,hemi)
 const detailGroup=new T.Group()
 scene.add(detailGroup)
 function fixture(x,y,z,shape,material){
  const o=new T.Mesh(shape,material);o.position.set((x-900)/86.5,z,(y-540)/86.5);detailGroup.add(o);return o
 }
 for(let [a,b] of [[901,712],[1347,813],[1411,815],[686,790]]){
  fixture(a,b,.729,new T.CylinderGeometry(.021,.02,.004,32),new T.MeshStandardMaterial({color:0x77787a,roughness:.16,metalness:.8,envMapIntensity:1.3}))
 }
 const soft=document.createElement('canvas');soft.width=soft.height=128;const sc=soft.getContext('2d')
 const fade=sc.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#261606a6');fade.addColorStop(.58,'#2616065a');fade.addColorStop(1,'#26160600');sc.fillStyle=fade;sc.fillRect(0,0,128,128)
 const ao=new T.MeshBasicMaterial({map:new T.CanvasTexture(soft),transparent:true,opacity:.78,depthWrite:false})
 for(let [x,y,w,d,h] of [[768,625,303,135],[891,592,113,93],[887,520,89,61],[740,412,249,84],[476,564,240,183],[511,267,222,276],[1114,688,286,209],[1342,526,253,233],[697,883,98,84],[718,232,78,78],[1065,850,86,92,.117],[1406,627,74,64],[1070,467,158,48],[1020,278,47,52],[682,410,27,26,.417],[477,565,29,24,.812],[570,772,109,80]]){
  fixture(x,y,h||.002,new T.PlaneGeometry(w/86.5,d/86.5),ao).rotation.x=-Math.PI/2
 }
 let angle,tilt,zoom,x,y,mode,labels=false,frame=false,eye=-1
 const fp=new T.PerspectiveCamera(64,1,.025,60)
  const nav=D.walk,[rows,cols]=nav.size,bytes=Uint8Array.from(atob(nav.bits),a=>a.charCodeAt(0))
 const destinations=[
 ['客廳',849,462,489,548],['弧窗餐廳',649,541,364,561],['廚房',566,716,483,854],
 ['主臥',976,571,1115,745],['次臥',886,322,520,251],['獨立套房',1459,379,1328,554],
 ['工作陽台',742,709,687,873],['公共衛浴',824,807,906,728],['主臥衛浴',1268,807,1351,749],['套房衛浴',1483,776,1408,813],
 ['玄關',1107,376,1073,475],['大門外',1107,186,1107,419]]
 const keys=new Set(),sx=86.5,dist2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const point=i=>[(i%cols)*3,Math.floor(i/cols)*3]
 function cell(a,b){return Math.round(a/3)+Math.round(b/3)*cols}
 function free(i){return !!(bytes[i>>3]&(128>>(i&7)))}
 function nearest(a,b){
  let best=1e9,k=0
  for(let i=0;i<cols*rows;i++)if(free(i)){
   let d=(a-3*(i%cols))**2+(b-3*Math.floor(i/cols))**2;if(d<best){best=d;k=i}
  }
  return point(k)
 }
 function clearLine(p,q){
  const n=Math.ceil(dist2(p,q)/.9)+1
  for(let j=0;j<=n;j++)if(!free(cell(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n)))return false
  return true
 }
 function pathTo(p,q){
  const i=cell(...p),end=cell(...q),parent=new Int32Array(rows*cols).fill(-1),Q=new Int32Array(rows*cols)
  let tail=1;Q[0]=i;parent[i]=i
  for(let head=0;head<tail&&parent[end]<0;head++){
   const t=Q[head]
   for(let h of [1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1]){
    if(!free(t+h)||parent[t+h]>=0)continue
    if(Math.abs(h)!==1&&Math.abs(h)!==cols&&(!free(t+Math.sign(h)*cols)||!free(t+h-Math.sign(h)*cols)))continue
    parent[t+h]=t;Q[tail++]=t+h
   }
  }
  if(parent[end]===-1)return []
  let all=[],result=[],cur=p
  for(let t=end;t!==i;t=parent[t])all.push(point(t))
  for(let j=all.length-1;j>=0;){
   let n=0;while(n<j&&!clearLine(cur,all[n]))n++
   cur=all[n];result.push(cur);j=n-1
  }
  return result
 }
 let pos=[1107,165],trail=[],autoLook=false,finalLook=null,joy=[0,0],last=0,spin=0,walking=false,anim=0,freeLook=false
 const station=(a,b)=>b<320&&a>997&&a<1163?'大門外':a>1379&&b>701?'套房衛浴':a>1225&&b>701?'主臥衛浴':a>1225||a>1160&&b<407?'獨立套房':a>932&&b>486?'主臥':a>931?'玄關':b<375&&a>385?'次臥':a>791&&b>675?'公共衛浴':a>649&&b>675?'工作陽台':b>702?'廚房':a<651?'弧窗餐廳':'客廳'
 const heading=(p,q)=>Math.atan2(p[0]-q[0],p[1]-q[1])
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function straight(){tilt=-.17;zoom=1;draw()}
  // Eye and gaze positions are calibrated to the scaled plan. The tour stops at the rooms shown in the reference.
  const marks=[
 [0,1107,165,1107,449,-.13],[4.8,1103,339,1073,477,-.21],[7.3,1080,380,1154,446,-.21],
 [11,1004,436,551,554,-.11],[15,870,465,457,556,-.065],[19.8,743,485,430,600,-.082],
 [22.8,783,477,791,651,-.19],[25.8,964,449,986,603,-.155],[29,972,588,1101,733,-.13],
 [32,983,762,1104,875,-.19],[34,1071,795,1254,808,-.18],[37,1255,801,1360,770,-.34],
 [39.5,1277,788,1280,901,-.28],[42,1155,802,1065,722,-.24],[45,974,679,970,397,-.17],
 [48,969,440,866,360,-.1],[50.7,883,354,618,269,-.12],[54,811,306,543,237,-.15],
 [57.6,675,310,514,234,-.24],[60,696,309,756,185,-.14],[62.5,849,312,899,462,-.12],
 [66,855,477,492,551,-.08],[70.5,618,565,348,553,-.05],[73,586,599,422,543,-.26],
 [76,582,678,491,823,-.13],[79.8,539,799,455,873,-.22],[82.4,568,776,682,712,-.17],
 [85.8,731,709,695,866,-.44],[89.6,811,747,911,748,-.45],[91.7,816,768,890,870,-.50],
 [95.2,714,712,520,724,-.13],[98.7,604,659,749,408,-.1],[102.4,603,542,870,506,-.1]
 ]
 let timeline,playing=false,playTime=0
 function prepare(){
  if(timeline)return
  timeline=marks.map(([t,a,b,c,d,h])=>{const q=nearest(a,b);return {t,q,yaw:heading(q,[c,d]),h}})
  timeline.forEach((k,i)=>{
   const prev=timeline[i-1]
   if(!prev)return
   k.yaw=prev.yaw+wrap(k.yaw-prev.yaw)
   const seg=[prev.q,...pathTo(prev.q,k.q)]
   k.length=0;k.way=seg.map((p,j)=>{if(j)k.length+=dist2(seg[j-1],p);return [k.length,p]})
  })
 }
 function tourFrame(t){
  prepare()
  const i=Math.max(1,timeline.findIndex(k=>k.t>=Math.min(t,102.4))),a=timeline[i-1],b=timeline[i]
  let u=clamp((t-a.t)/(b.t-a.t),0,1),f=u*u*(3-2*u),r=(.78*f+.22*u)*b.length
  pos=b.q
  for(let j=1;j<b.way.length;j++){
   const [l,p]=b.way[j-1],[m,q]=b.way[j]
   if(r<=m){const k=(r-l)/Math.max(m-l,.0001);pos=[p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])];break}
  }
  angle=a.yaw+(b.yaw-a.yaw)*f;tilt=a.h+(b.h-a.h)*f
 }
 function playReference(){
  cancel();keys.clear();zoom=1;playTime=0;playing=true;$('arrive').hidden=true;$('film').hidden=true;$('stop').hidden=false;schedule()
 }
 $('film').onclick=playReference
 function initButtons(){
  if(mobile())$('floorMap').hidden=true
  $('cleanView').onclick=()=>{
   const clean=$('stage').classList.toggle('clean')
   $('cleanView').textContent=clean?'顯示操作':'隱藏操作'
   if(clean)release()
  }
  destinations.forEach(([n],i)=>$('rooms').add(new Option(n,i)))
  $('toRoom').onclick=()=>go(+$('rooms').value)
  $('exitRoom').onclick=()=>reset()
  $('restart').onclick=()=>enter()
  $('walk').hidden=false;$('walk').onclick=()=>enter()
  $('real').onclick=()=>{$('home').hidden&&document.querySelector('nav [data-page=home]').click();enter()}
  $('arrive').onclick=()=>go(0)
  $('fold').onclick=()=>{$('floorMap').hidden=!$('floorMap').hidden;drawFloor()}
  $('floorMap').onclick=e=>{
   let b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*600/b.width,y=(e.clientY-b.top)*390/b.height
   navigate(nearest(x/.422+203,y/.422+45),null,'指定位置')
  }
  $('stop').onclick=()=>{cancel();draw()}
 }
 function idleText(){return mobile()?'左下搖桿移動 · 拖曳轉頭 · 點地面行走':'點地面行走　·　拖曳環視　·　W A S D 移動'}
 function cancel(){
  playing=false;$('film').hidden=false;trail=[];finalLook=null;autoLook=false;walking=false;$('stop').hidden=true;$('help').textContent=idleText()
 }
 function navigate(target,look,name){
  cancel();$('film').hidden=true;$('arrive').hidden=true;trail=pathTo(pos,target);finalLook=look;autoLook=true;walking=true
  $('stop').hidden=false;$('help').textContent='前往'+name+'　·　可隨時停下環視';schedule()
 }
 function go(i){
  const [n,a,b,c,d]=destinations[i];$('rooms').value=i
  navigate(nearest(a,b),[c,d],n)
 }
 const map=$('floorMap'),mc=map.getContext('2d')
 function drawFloor(){
  if(map.hidden)return
  mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,600,390)
  mc.setTransform(.422,0,0,.422,-203*.422,-45*.422)
  for(let [rects,color] of [[nav.slabs,'#f2e8d6'],[nav.furn,'#d1bfa5'],[nav.walls,'#4f5d58']]){
   mc.fillStyle=color;for(let r of rects)mc.fillRect(...r)
  }
  if(trail.length){mc.beginPath();mc.moveTo(...pos);trail.forEach(q=>mc.lineTo(...q));mc.lineJoin='round';mc.strokeStyle='#167b69';mc.lineWidth=9;mc.stroke()
   mc.beginPath();mc.arc(...trail[trail.length-1],18,0,Math.PI*2);mc.fillStyle='#b65838';mc.fill()}
  mc.save();mc.translate(...pos);mc.rotate(-angle)
  mc.beginPath();mc.moveTo(0,0);mc.arc(0,0,130,-2.24,-.9);mc.closePath();mc.fillStyle='#1f6cc94d';mc.fill()
  mc.beginPath();mc.moveTo(0,-43);mc.lineTo(28,25);mc.lineTo(0,15);mc.lineTo(-28,25);mc.closePath();mc.fillStyle='#1b65c6';mc.fill();mc.strokeStyle='white';mc.lineWidth=7;mc.stroke();mc.restore()
 }
 let eyeLevel=1.515
  // Planar reflection passes. A world-space clip plane keeps the wall behind the glass out of view.
 const mirrors=[],refCamera=new T.PerspectiveCamera(),screenSize=new T.Vector2()
 const safeClip=new T.Plane(new T.Vector3(0,1,0),20)
 function panel(x,y,h,w,height,nx,nz,gain,base,range,zone){
  let normal=new T.Vector3(nx,0,nz)
  let material=new T.ShaderMaterial({
   uniforms:{frame:{value:null},viewSize:{value:screenSize},tint:{value:new T.Color(base)},gain:{value:gain}},
   vertexShader:'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
   fragmentShader:`uniform sampler2D frame;
    uniform vec2 viewSize;
    uniform vec3 tint;
    uniform float gain;
    void main(){
     vec2 st=gl_FragCoord.xy/viewSize;
     vec3 col=texture2D(frame,vec2(1.-st.x,st.y)).rgb;
     gl_FragColor=vec4(col*gain+tint,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(w,height),material)
  mesh.position.set((x-900)/sx,h,(y-540)/sx);mesh.rotation.y=Math.atan2(nx,nz);mesh.visible=false
  scene.add(mesh)
  mirrors.push({mesh,normal,range,zone,box:new T.Box3().setFromObject(mesh)})
 }
 const living=(x,y)=>x<1060&&y>369&&y<688
 panel(319.4,539,1.63,434/sx,1.115,1,0,.138,0x17202b,9,living)
 panel(744,401,1.209,146.5/sx,.943,0,1,.079,0x0e1316,5,living)
 panel(947.8,683,1.18,100/sx,.695,1,0,.12,0x0f151a,3.6,(x,y)=>x>937&&x<1230&&y>475)
 panel(1503.25,493,.915,102/sx,.704,-1,0,.12,0x0f151a,3.6,(x,y)=>x>1229&&y<704)
 for(const [x,y,k] of [[901,712,-1],[1347,813,-1],[1411,815,1],[686,790,1]])panel(x-20.94*k,y,1.478,58.6/sx,.844,k,0,.89,0x121312,2.7,(u,v)=>v>629&&(u-x)*k>-16&&(u-x)*k<167)
 const rTargets=[]
 function reflectGlass(){
  fp.updateMatrixWorld()
  R.getDrawingBufferSize(screenSize)
  const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(fp.projectionMatrix,fp.matrixWorldInverse))
  const active=[]
  mirrors.forEach(m=>m.mesh.visible=false)
  for(const item of mirrors){
   let {mesh,normal,range,zone,box}=item
   mesh.visible=false
   if(!zone(...pos)||fp.position.distanceTo(mesh.position)>range||!view.intersectsBox(box))continue
   const dist=fp.position.clone().sub(mesh.position).dot(normal)
   if(dist<.01)continue
   const i=active.length
   if(!rTargets[i]){
    const size=mobile()?512:1024
    rTargets.push(new T.WebGLRenderTarget(size,Math.round(size*.625),{type:R.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType}))
   }
   refCamera.copy(fp)
   refCamera.position.addScaledVector(normal,-2*dist)
   refCamera.up.set(0,1,0).applyQuaternion(fp.quaternion).reflect(normal)
   refCamera.lookAt(fp.getWorldDirection(new T.Vector3()).reflect(normal).add(refCamera.position))
   R.clippingPlanes=[new T.Plane(normal,-normal.dot(mesh.position)-.003)]
   R.setRenderTarget(rTargets[i]);R.render(scene,refCamera)
   mesh.material.uniforms.frame.value=rTargets[i].texture
   active.push(mesh)
  }
  R.setRenderTarget(null);R.clippingPlanes=[safeClip];active.forEach(m=>m.visible=true)
 }
 // Resolve the indoor scene in linear light. Reconstruct small-scale contact shadows
 // from camera depth, then apply a restrained glow, corner falloff and display transform.
 const finishScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const hdr=R.extensions.has('EXT_color_buffer_float'),renderBuffer=new T.WebGLRenderTarget(2,2,{
  depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),type:hdr?T.HalfFloatType:T.UnsignedByteType,
  samples:mobile()?0:4
 })
 const lens=new T.ShaderMaterial({
  defines:{SAMPLE_COUNT:mobile()?12:24},
  uniforms:{source:{value:renderBuffer.texture},depthTex:{value:renderBuffer.depthTexture},size:{value:screenSize},lensScale:{value:new T.Vector2()}},
  depthWrite:false,depthTest:false,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D source,depthTex;
  uniform vec2 size,lensScale;
  vec3 pointAt(vec2 uv){
    float z=texture2D(depthTex,uv).r;
    float d=1.5/(60.-59.975*z);
    return vec3((2.*uv-1.)*lensScale,-1.)*d;
  }
  vec3 tangentAt(vec2 uv,vec2 stepUV,vec3 P){
   vec3 high=pointAt(uv+stepUV)-P,low=P-pointAt(uv-stepUV);
   return abs(high.z)<abs(low.z)?high:low;
  }
  void main(){
   vec2 uv=gl_FragCoord.xy/size;
   vec2 pixel=1./size;
   vec3 P=pointAt(uv);
   vec3 rightV=tangentAt(uv,vec2(pixel.x,0.),P);
   vec3 upV=tangentAt(uv,vec2(0.,pixel.y),P);
   vec3 N=normalize(cross(rightV,upV));
   float shadow=0.;
   vec3 glow=vec3(0.);
   float scale=clamp(.15/-P.z/lensScale.y,.009,.125);
   float phi=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
   vec2 dir=vec2(cos(phi),sin(phi));
   for(int i=0;i<SAMPLE_COUNT;i++){
    float t=(float(i)+.5)/float(SAMPLE_COUNT);
    dir=mat2(-.7373689,.6754903,-.6754903,-.7373689)*dir;
    vec2 delta=dir*vec2(size.y/size.x,1.);
    vec3 diff=pointAt(uv+delta*(scale*t*t+pixel.y*1.2))-P;
    float d=length(diff);
    shadow+=max(0.,dot(N,diff)-.0018-.07*d)/max(d,.00001)*(1.-smoothstep(.045,.325,d));
    vec3 b=texture2D(source,uv+delta*t*t*.049).rgb;
    glow+=clamp(b-1.22,0.,4.)*(1.-t);
   }
   vec3 col=texture2D(source,uv).rgb;
   vec2 v=uv-.5;
   col=col*max(.30,1.-shadow*2.61/float(SAMPLE_COUNT))+glow*.264/float(SAMPLE_COUNT);
   col*=vec3(1.02,1.015,1.)*(1.04-.48*dot(v,v));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb=clamp((gl_FragColor.rgb-.40)*1.056+.395,0.,1.);
  }`
 })
 finishScene.add(new T.Mesh(new T.PlaneGeometry(2,2),lens))
 function photograph(){
  renderBuffer.setSize(screenSize.x,screenSize.y)
  lens.uniforms.lensScale.value.set(fp.aspect,1).multiplyScalar(Math.tan(fp.fov*Math.PI/360))
  R.setRenderTarget(renderBuffer);R.render(scene,fp)
  R.setRenderTarget(null);R.render(finishScene,quadCamera)
 }

 let reflected=null
 function useLighting(active){
  for(let arr of layers)for(let o of arr)o.material=(active?indoor:mats)[o.userData.id]
  layers[3].forEach(o=>o.visible=active);sun.intensity=active?.105:2;fill.intensity=active?.10:.65;hemi.intensity=active?.117:1.88;R.toneMapping=active?T.AgXToneMapping:T.NoToneMapping;R.toneMappingExposure=.69
  R.clippingPlanes=active?[safeClip]:[]
  mirrors.forEach(m=>m.mesh.visible=false)
  scene.background=active?new T.Color(0x263042):null
  R.shadowMap.enabled=!active;R.shadowMap.needsUpdate=true
  if(active&&!reflected){
   const target=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
   const probe=new T.CubeCamera(.03,34,target)
   probe.position.set(-1.8,1.49,0);probe.update(R,scene)
   const pm=new T.PMREMGenerator(R);reflected=pm.fromCubemap(target.texture);pm.dispose();target.dispose()
  }
  scene.environment=active?reflected.texture:null
 }
 function enter(){
  keys.clear();cancel();pos=[1107,165];mode='inside';angle=Math.PI;tilt=-.18;zoom=1
  $('rooms').value='0';$('arrive').hidden=false;$('pano').hidden=false;document.body.classList.add('touring')
  $('stage').classList.add('inside');layers[1].forEach(o=>o.visible=false);layers[2].forEach(o=>o.visible=true);useLighting(true)
  hero.hidden=true;R.domElement.hidden=false;spots.hidden=true;draw()
 }
 function leave(){
  $("stage").classList.remove("clean");$("cleanView").textContent="隱藏操作"
  keys.clear();cancel();joy=[0,0];cancelAnimationFrame(anim);anim=0;last=0;useLighting(false)
  $('stage').classList.remove('inside');$('pano').hidden=true;document.body.classList.remove('touring')
 }
 function renderWalk(w,h){
  fp.aspect=w/h;fp.fov=clamp((w<h?89:67)/zoom,35,105)
  fp.position.set((pos[0]-900)/sx,eyeLevel,(pos[1]-540)/sx)
  fp.rotation.set(tilt,angle,0,'YXZ');fp.updateProjectionMatrix();reflectGlass();photograph()
  $('where').textContent=station(...pos);drawFloor()
  if(pos[1]>312)$('arrive').hidden=true
 }
 function tapFloor(e){
  if(mode!=='inside')return
  if(playing)cancel()
  const b=el.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-2*(e.clientY-b.top)/b.height),fp)
  let hit=ray.intersectObjects(scene.children.filter(o=>o.visible),false).find(h=>h.object.isMesh)
  if(!hit)return
  const a=hit.point.x*sx+900,c=hit.point.z*sx+540
  let t=nearest(a,c)
  if(hit.point.y>.24){
   let delta=Math.hypot(a-pos[0],c-pos[1])
   if(delta<25)return
   t=nearest(a-(a-pos[0])*23/delta,c-(c-pos[1])*23/delta)
  }
  if(dist2(pos,t)>3)navigate(t,null,'指定位置')
 }
 const value=k=>Number(keys.has(k))
 function schedule(){if(!anim)anim=requestAnimationFrame(step)}
 function step(t){
  anim=0;if(mode!=='inside')return
  let dt=last?Math.min(.065,(t-last)/1000):.017;last=t
  if(playing){
   playTime=Math.min(102.4,playTime+dt);tourFrame(playTime)
   $('help').textContent='影片動線　'+Math.floor(playTime/60)+':'+String(Math.floor(playTime%60)).padStart(2,'0')+' / 1:42　·　拖曳可停止'
   if(playTime>=102.4){cancel();last=0}else schedule()
   draw();return
  }
  let forward=value('KeyW')+value('ArrowUp')-value('KeyS')-value('ArrowDown')-joy[1],right=value('KeyD')-value('KeyA')+joy[0]
  let speed=dt*115
  if(keys.size||joy[0]||joy[1]){
   angle+=dt*1.75*(value('ArrowLeft')-value('ArrowRight'))
   let k=speed/Math.max(1,Math.hypot(forward,right)),dx=k*(Math.cos(angle)*right-Math.sin(angle)*forward),dy=k*(-Math.sin(angle)*right-Math.cos(angle)*forward)
   let count=Math.ceil(speed)+1
   for(let j=0;j<count;j++){
    if(free(cell(pos[0]+dx/count,pos[1])))pos[0]+=dx/count
    if(free(cell(pos[0],pos[1]+dy/count)))pos[1]+=dy/count
   }
  }else if(walking){
   const goal=trail[0]||finalLook
   if(!goal){cancel()}else{
    let desired=heading(pos,goal),delta=wrap(desired-angle),gap=dist2(pos,goal)
    if(autoLook){
     angle+=clamp(delta,-dt*2.45,dt*2.45);tilt+=((-0.20)-tilt)*Math.min(dt*4,1)
    }
    if(trail.length&&(!autoLook||Math.abs(delta)<.72)){
     if(gap<=speed){pos=trail.shift().slice()}
     else pos=[pos[0]+(goal[0]-pos[0])*speed/gap,pos[1]+(goal[1]-pos[1])*speed/gap]
    }else if(!trail.length&&(!autoLook||Math.abs(delta)<.035))cancel()
   }
  }
  draw()
  if(walking||keys.size||joy[0]||joy[1])schedule();else last=0
 }
 const stick=$('stick')
 function stickMove(e){
  const b=stick.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2,r=b.width*.31,len=Math.max(Math.hypot(dx,dy),r)
  joy=[dx/len,dy/len];stick.firstElementChild.style.transform='translate('+joy[0]*r+'px,'+joy[1]*r+'px)';schedule()
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);cancel();stickMove(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickMove(e)}
 function release(){joy=[0,0];stick.firstElementChild.style.transform='none'}
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=release
 window.addEventListener('keydown',e=>{
  if(mode!=='inside')return
  if(e.key==='Escape'){if(walking||playing){cancel();draw()}else reset();return}
  if(e.code==='Space'&&(walking||playing)){e.preventDefault();cancel();draw();return}
  if(!/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code))return
  if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return
  e.preventDefault();cancel();keys.add(e.code);schedule()
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{keys.clear();release();if(mode==='inside'){cancel();draw()}})
 initButtons()

 function reset(m='cut'){
  if(mode==='inside')leave();layers[3].forEach(o=>o.visible=false)
  mode=m;angle=m==='above'?0:Math.atan2(5,18);tilt=m==='above'?1.57079:Math.atan2(25.58,Math.hypot(18,5));zoom=1;x=y=0
  layers[1].forEach(o=>o.visible=m!=='tall');layers[2].forEach(o=>o.visible=m==='tall')
  R.shadowMap.needsUpdate=true
  for(let id of ['above','cut','tall'])$(id).classList.toggle('on',id===mode)
  hero.hidden=mode!=='cut';draw()
 }
 const targets=[[749,540],[474,545],[500,820],[1095,675],[635,273],[1381,486]]
 function draw(){
  if(page!=='home')return
  let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
  let sz=new T.Vector2();R.getSize(sz);if(sz.x!==w||sz.y!==h)R.setSize(w,h,false)
  if(mode==='inside'){
   renderWalk(w,h);return
  }
  let factor=(mode==='above'?Math.max(16.2/w,10/h):Math.max(18/w,12/h))/zoom
  let center=new T.Vector3(0,.42,0)
  camera.position.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(32).add(center);camera.lookAt(center)
  if(mode!=='above'){
   camera.updateMatrixWorld()
   let dx=0,dy=0,p=new T.Vector3()
   for(let l of [0,mode==='tall'?2:1])for(let a of bounds[l]){
    p.copy(a).applyMatrix4(camera.matrixWorldInverse)
    dx=Math.max(dx,Math.abs(p.x));dy=Math.max(dy,Math.abs(p.y))
   }
   factor=Math.max(factor,2.06*dx/(w*zoom),2.06*dy/(h*zoom))
  }
  Object.assign(camera,{left:(-w/2-x)*factor,right:(w/2-x)*factor,top:(h/2+y)*factor,bottom:(-h/2+y)*factor});camera.updateProjectionMatrix();camera.updateMatrixWorld()
  R.domElement.hidden=!hero.hidden
  if(hero.hidden)R.render(scene,camera)
  spots.hidden=!labels
  if(labels)targets.forEach(([a,b],i)=>{let v=new T.Vector3((a-900)/86.5,.82,(b-540)/86.5).project(camera),st=spots.children[i].style;st.left=(v.x+1)*50+'%';st.top=(1-v.y)*50+'%'})
 }
 draw3=draw
 function refresh(){hero.hidden=true;if(!frame){frame=true;requestAnimationFrame(()=>{frame=false;draw()})}}
 function zoomIn(f){zoom=mode==='inside'?clamp(zoom*f,.68,1.9):clamp(zoom*f,.55,5);refresh()}
 gestures(el,(dx,dy,pan)=>{if(mode==='inside'){if(playing)cancel();autoLook=false;angle+=dx*.005;tilt=clamp(tilt+dy*.005,-1.46,1.39)}else if(pan||mode==='above'){x+=dx;y+=dy}else{angle-=dx*.009;tilt=clamp(tilt+dy*.008,.14,1.57)}refresh()},zoomIn,tapFloor)
 $('zin').onclick=()=>zoomIn(1.22);$('zout').onclick=()=>zoomIn(1/1.22)
 $('labels').onclick=()=>{labels=!labels;$('labels').classList.toggle('on',labels);draw()}
 for(let id of ['cut','above','tall'])$(id).onclick=()=>reset(id)
 $('reset').onclick=()=>mode==='inside'?straight():reset()
 reset();enter();window.modelReady=true
 if(D.online){
  $("front").onclick=()=>{$("welcome").hidden=true;draw()}
  $("living").onclick=()=>{$("welcome").hidden=true;pos=[854,475];angle=heading(pos,[465,558]);tilt=-.088;zoom=1.11;draw()}
  $("welcome").classList.add("ready");reportProgress(100)
  $("front").disabled=$("living").disabled=false
 }
}
three().catch(e=>{if(D.online){$('loadLabel').textContent='3D 載入失敗，請用新版 Safari 或 Chrome 重試';$('retry').hidden=false;}console.error(e);$('hint').textContent='3D 載入失敗，請用支援 WebGL 2 的瀏覽器';$('stage').querySelector('.toolbar').hidden=true;$('stage').querySelector('.seg').hidden=true;$('hint').style.display='flex'})
})().catch(e=>{console.error(e);document.getElementById('loadLabel').textContent='連線中斷，請重新載入';document.getElementById('retry').hidden=false})
