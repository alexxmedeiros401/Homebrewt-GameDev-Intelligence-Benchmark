/* Same camera and box meshes for display and the object-ID visibility pass. */
'use strict'
function yardStage(canvas,measure=false){
 const T=globalThis.IceLib
 const gpu=new T.WebGLRenderer({canvas,antialias:!measure,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-6.1875,6.1875,5.5,-5.5,.1,80)
 const size=measure?1:Math.min(2,Math.max(1,globalThis.devicePixelRatio||1))
 gpu.setPixelRatio(size);gpu.setSize(720,640,false);gpu.outputColorSpace=T.SRGBColorSpace
 gpu.setClearColor(measure?0x000000:0x0B1928,1)
 const solid=new T.MeshBasicMaterial({vertexColors:true})
 const lit=measure?solid:new T.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:.08,flatShading:true})
 const block=new T.BoxGeometry().toNonIndexed()
 const p=block.getAttribute('position').array,norm=block.getAttribute('normal').array
 const capacity=63*16*2+256,tint=new T.Color()
 function group(material){
   const g=new T.BufferGeometry()
   const xyz=new T.Float32BufferAttribute(new Float32Array(capacity*p.length),3)
   const rgb=new T.Float32BufferAttribute(new Float32Array(capacity*p.length),3)
   const normals=new Float32Array(capacity*norm.length)
   for(let i=0;i<capacity;i++)normals.set(norm,i*norm.length)
   g.setAttribute('position',xyz);g.setAttribute('color',rgb);g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   const mesh=new T.Mesh(g,material)
   mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=!measure&&material===lit;scene.add(mesh)
   let used=0
   function box(x,y,z,w,h,d,color){
     if(used>=capacity)throw Error('Geometry capacity')
     const at=used++*p.length
     tint.set(color)
     for(let i=0;i<p.length;i+=3){
       const a=at+i
       xyz.array[a]=x+p[i]*w;xyz.array[a+1]=y+p[i+1]*h;xyz.array[a+2]=z+p[i+2]*d
       rgb.array[a]=tint.r;rgb.array[a+1]=tint.g;rgb.array[a+2]=tint.b
     }
   }
   function ready(){
     for(const a of [xyz,rgb]){
       a.clearUpdateRanges()
       if(used){a.addUpdateRange(0,used*p.length);a.needsUpdate=true}
     }
     g.setDrawRange(0,used*p.length/3);used=0
   }
   return {box,ready}
 }
 const matte=group(lit),signal=group(solid)
 if(!measure){
   const sun=new T.DirectionalLight(0xffebcc,2.35)
   sun.position.set(-2,11,7);sun.castShadow=true
   Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:38})
   sun.shadow.camera.updateProjectionMatrix()
   sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;sun.shadow.bias=-.0003
   const fill=new T.DirectionalLight(0x79bcff,1.15);fill.position.set(6,6,-4)
   scene.add(new T.HemisphereLight(0xd6eaff,0x6f829e,1.7),sun,fill)
   gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap
 }
 function draw(rows,s,kit){
   const entries=Port.features(rows,s)
   if(!measure){
     matte.box(4,-.37,3,9.23,.48,7.23,0x1d3149)
     signal.box(4,-.167,3,9.26,.047,7.26,0x3584ac)
     for(let i=0;i<63;i++)matte.box(i%9,-.081,i/9|0,.98,.162,.98,i%2===0?0x304560:0x344c66)
   }
   entries.forEach(([k,tile],j)=>{
     for(const [x,y,z,w,h,d,c] of kit[k]){
       const cue=c===Port.palette[k]
       const color=measure?(cue?(j+1)<<16:0x000000):c
       ;(cue?signal:matte).box(tile%9+x,y,(tile/9|0)+z,w,h,d,color)
     }
   })
   matte.ready();signal.ready()
   return entries
 }
 const pix=new Uint8Array(720*640*4),ctx=gpu.getContext()
 function view(k){
   const dir=k?-1:1
   cam.position.set(4+dir*4,15.4,3+dir*7);cam.lookAt(4,.4,3);cam.updateProjectionMatrix()
   gpu.render(scene,cam)
 }
 function counts(length){
   ctx.readPixels(0,0,720,640,ctx.RGBA,ctx.UNSIGNED_BYTE,pix)
   const arr=Array(length).fill(0)
   for(let i=0;i<pix.length;i+=4){
     if(pix[i]!==0){
       if(pix[i]>length)throw Error('Unexpected cue index')
       arr[pix[i]-1]++
     }
   }
   if(ctx.isContextLost()||ctx.getError()!==ctx.NO_ERROR)throw Error('WebGL read error')
   return arr
 }
 return {view,draw,counts,dispose(){gpu.dispose()}}
}
