/* Hand-built for this puzzle. No GL assets or texture fetches. */
'use strict'
function frostStage(host,inspect){
 const T=globalThis.IceLib
 const {square,lit,spent}=Frost
 const PI=Math.PI
 const canvas=host.querySelector('canvas')
 let gl
 try{
   gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 }catch{ return schematic(host) }
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,0.1,90)
 gl.setPixelRatio(Math.min(2,window.devicePixelRatio||1));gl.outputColorSpace=T.SRGBColorSpace
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false
 const sun=new T.DirectionalLight(0xfff6e2,2.4)
 sun.position.set(-6,13,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{near:.5,far:38,left:-8,right:8,top:8,bottom:-8})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.019;sun.shadow.bias=-.0003
 const rim=new T.DirectionalLight(0x84cfff,1.2);rim.position.set(2,3,-5)
 scene.add(new T.HemisphereLight(0xd8f3ff,0x6684a4,1.68),sun,rim)
 const baseMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:.07,flatShading:true})
 const raw=new T.MeshBasicMaterial({vertexColors:true})
 // Bake repeated parts into one mesh per material and moving assembly.
 const cache=new Map()
 function geom(key,f){ if(!cache.has(key)){const src=f(),g=src.index?src.toNonIndexed():src;g.deleteAttribute('uv');cache.set(key,g);if(src!==g)src.dispose()}return cache.get(key)}
 function kit(){
   const parts=[[],[]], c=new T.Color(), d=new T.Object3D()
   function part(g,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,flat=0){
      const h=g.clone()
      d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.set(sx,sy,sz);d.updateMatrix()
      h.applyMatrix4(d.matrix);c.set(col)
      const n=h.getAttribute('position').count,attr=new Float32Array(n*3)
      for(let i=0;i<n;i++)c.toArray(attr,i*3)
      h.setAttribute('color',new T.Float32BufferAttribute(attr,3))
      parts[flat].push(h)
   }
   const cube=geom('box',()=>new T.BoxGeometry())
   function box(x,y,z,w,h,l,col,rot=0,flat=0,pitch=0,roll=0){part(cube,x,y,z,w,h,l,col,pitch,rot,roll,flat)}
   function bevel(x,y,z,w,h,l,col,r=.06){
     part(geom([w,h,l,r].join(),()=>new T.RoundedBoxGeometry(w,h,l,1,r)),x,y,z,1,1,1,col)
   }
   function drum(x,y,z,rad,h,col,n=12,top=rad,flat=0,rot=0){
     const ratio=Math.round(top/rad*100)/100
     part(geom('c'+n+':'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),x,y,z,rad,h,rad,col,0,rot,0,flat)
   }
   function rock(x,y,z,w,h,l,col,rot=0){part(geom('rock',()=>new T.DodecahedronGeometry(1,0)),x,y,z,w,h,l,col,.12,rot,.07)}
   function done(shadow=true){
     const g=new T.Group()
     parts.forEach((a,i)=>{
       if(!a.length)return
       const m=new T.Mesh(T.mergeGeometries(a),i?raw:baseMat)
       a.forEach(p=>p.dispose())
       m.castShadow=shadow&&!i;m.receiveShadow=!i;g.add(m)
     })
     return g
   }
   return {part,box,bevel,drum,rock,done}
 }
 const ocean=0x0e4860,basalt=0x26445e,shade=0x132e43,navy=0x143849,snow=0xf3fcff,mint=0x45ffb8,amber=0xffbd40,red=0xf1451c
 let root,land,vehicle,board,flags,rails,shadow,brakes,posts,marks,decor,trackGroup,snowfield,trail,turn,span,water
 let seed=2517
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const at=i=>[i%board.W-(board.W-1)/2,Math.floor(i/board.W)-(board.H-1)/2]
 function label(text,bg,fg,size=.37){
   const c=document.createElement('canvas');c.width=c.height=96
   const ctx=c.getContext('2d')
   ctx.fillStyle=bg;ctx.beginPath();ctx.arc(48,48,42,0,PI*2);ctx.fill()
   ctx.strokeStyle='#e9f7ff';ctx.lineWidth=5;ctx.stroke()
   ctx.font='bold 57px Arial';ctx.textAlign='center';ctx.fillStyle=fg;ctx.fillText(text,48,68)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false}))
   s.scale.setScalar(size);s.renderOrder=12
   return s
 }
 function rover(){
   const {box,drum,bevel,done}=kit()
   // Twin snow tracks, spring arms, armored orange cabin, window seals, radio and skis.
   for(const a of [-1,1]){
     bevel(a*.295,.135,0,.177,.245,.82,0x152633,.06)
     bevel(a*.292,.22,.01,.175,.105,.615,0x912c19,.022)
     for(let n=0;n<7;n++){
       const z=-.334+n*.11
       box(a*.304,.14,z,.19,.175,.042,0x486077)
     }
     box(a*.296,.267,.015,.165,.048,.62,red)
     box(a*.303,.295,-.23,.175,.02,.073,snow)
     box(a*.29,.19,.406,.11,.076,.03,0xfb4e27,0,1)
   }
   bevel(0,.245,0,.51,.21,.76,0xb53214,.055)
   bevel(0,.34,-.18,.5,.18,.42,0xff571c,.04)
   bevel(0,.395,.085,.47,.31,.45,0x122d42,.065)
   box(0,.427,-.141,.37,.115,.031,0x4f9cbd,0,0,-.15)
   for(let a of [-1,1])box(.235*a,.423,.05,.024,.12,.21,0x4b91b3)
   bevel(0,.555,.075,.53,.095,.464,0xff6222,.042)
   box(0,.609,.075,.095,.015,.311,0xfff4c0)
   box(0,.612,.075,.313,.016,.09,0xfff4c0)
   box(0,.28,-.402,.57,.106,.074,0x253946)
   for(let a of [-1,1]){
     box(.179*a,.324,-.415,.135,.083,.068,0xfffcbb,0,1)
     box(.235*a,.345,.294,.051,.24,.04,red)
   }
   box(0,.201,-.444,.67,.077,.09,shade)
   box(0,.21,-.498,.44,.061,.019,amber)
   drum(.196,.628,.263,.016,.34,shade,6);drum(.196,.815,.263,.037,.052,0xff4519,8,.032,1)
   for(let i=-1;i<=1;i++)box(.08*i,.443,-.266,.038,.013,.129,shade)
   return done(false)
 }
 function clear(g){
   if(!g)return
   g.traverse(x=>{
     if(x.isSprite){x.material.map.dispose();x.material.dispose()}
     else if(x.geometry){
       x.geometry.dispose()
       if(x.material!==baseMat&&x.material!==raw) x.material.dispose()
     }
   })
   g.removeFromParent()
 }
 function forest(k,x,y,z,h){
   const {drum}=k
   drum(x,y+.22*h,z,.049*h,h*.52,0x805038,6)
   for(let i=0;i<3;i++){
      const a=.29-i*.057,b=y+(i*.185+.415)*h
      drum(x,b,z,h*a,h*.415,0x19616b,7,.018*h,0,x)
      drum(x,b+.061*h,z,h*a*.94,h*.394,i?0xe0f6ff:0xb1dce7,7,.003*h,0,x)
   }
 }
 function terrain(){
   const k=kit(),{box,drum,rock,bevel}=k
   const half=board.W/2
   for(let i=0;i<board.cells.length;i++){
     const [x,z]=at(i), ch=board.cells[i]
     box(x,-.36,z,1,.51,1,0x277a99)
     box(x,-.115,z,1,.114,1,0x468fab)
     // Two bevel widths distinguish an ice surface from the snow shelf.
     bevel(x,-.065,z,.982,.13,.982,[0x8cdaea,0x86d5ed,0x92dbec,0x84cfe4][Math.floor(rand()*4)],.034)
     for(let m=0;m<2;m++){
       const a=x+(rand()-.5)*.72,b=z+(rand()-.5)*.64
       box(a,.002+m*.001,b,.05+rand()*.133,.002,.012,0xc3f9ff,-.4)
     }
     if(ch==='#'){
       const h=.4+rand()*.11
       drum(x,.12,z,.55,.26,basalt,8,.453,0,PI/8)
       rock(x,.29,z,.579,h,.557,0x40647f,rand()*7)
       rock(x-.01,.38,z,.53,h*.87,.534,snow,rand()*.36)
       if(rand()<.66){
         forest(k,x-.05,.63,z-.03,.54+rand()*.24)
         rock(x+.31,.233,z+.26,.154,.18,.133,0x9bbdcd)
       }else{
         rock(x-.14,.603,z+.026,.245,.234,.294,0xd3e8f1,rand())
         rock(x-.131,.71,z+.034,.208,.151,.231,snow)
       }
     }else if(ch==='S'){
       drum(x,.03,z,.465,.077,navy,8,.422,0,PI/8);drum(x,.082,z,.37,.036,0x2b6b74,8,.37,0,PI/8)
       for(const a of [-1,1]){
         box(x+a*.125,.106,z,.065,.016,.35,snow,0,1)
         for(const b of [-1,1])box(x+.336*a,.081,z+.337*b,.11,.092,.1,0x45ffbc,0,1)
       }
       box(x,.106,z,.3,.018,.06,snow,0,1)
     }else if('ABC'.includes(ch)){
       drum(x,.038,z,.429,.084,shade,10,.4)
       drum(x,.092,z,.335,.048,0x7295a7,10)
       for(let l=0;l<4;l++)box(x+.278*Math.cos(l*PI/2),.134,z+.278*Math.sin(l*PI/2),.084,.11,.084,0xf7f2e0)
     }else if('xy'.includes(ch)){
       drum(x,.022,z,.368,.048,basalt,8,.353,0,PI/8)
       for(const a of [-1,1])box(x,.054,z,.52,.019,.055,0x718a9c,a*PI/4)
     }
   }
   for(const side of [0,1,2,3]){
     const u=side%2===0, sign=side<2?-1:1
     for(let j=0;j<board.W;j++){
       const m=j-half+.5,w=half+.06,x=u?m:w*sign,z=u?w*sign:m
       box(x,-.11,z,u?1:.165,.23,u?.165:1,0x5499ba)
       box(x,.024,z,u?.985:.174,.08,u?.174:.985,0xd5eff8)
       if(j%2===0||j===board.W-1){
         box(x,.104,z,.149,.153,.15,shade)
         box(x,.185,z,.123,.035,.132,0xffcd64,0,1)
       }
       for(let a=0;a<3;a++){
         const off=rand()*.818-.41
         drum(x+(u?off:0),-.302,z+(u?0:off),.035,.36+rand()*.52,0x6dcfe3,5,.139)
       }
     }
   }
   const islands=kit()
   for(let j=0;j<54;j++){
     const s=j%2?1:-1,far=j%7===0
     const x=(far?(rand()-.5)*(half*2+1):(half+1+rand()*4)*s)
     const z=far?(half+1.3+rand()*1.4)*s:(rand()-.5)*(half+3)*2.3
     const rad=.111+rand()**2*.655
     if(Math.abs(x)<half+.94&&Math.abs(z)<half+.94)continue
     islands.rock(x,-.917,z,rad,.44*rad,rad*1.38,0x327a9b,x)
     islands.rock(x,-.841,z,rad*.95,.46*rad,rad*1.28,0xd0ecfa,x)
     if(rad>.565)forest(islands,x,-.59,z,rad*1.27)
   }
   for(let j=0;j<290;j++){
     const x=(rand()-.5)*24,z=(rand()-.5)*16
     if(Math.abs(x)<half&&Math.abs(z)<half)continue
     islands.box(x,-.946,z,.055+rand()*.407,.008,.018+rand()*.019,[0x14617c,0x13647f,0x30899d][j%3],.01,1)
   }
   root.add(k.done(),islands.done(false))
 }
 function buildFlags(){
   posts={};brakes={}
   for(const ch of 'ABCxy'){
     const [x,z]=at(board.cells.indexOf(ch))
     if('xy'.includes(ch)){
       const k=kit()
       k.drum(0,.067,0,.342,.063,0x643abc,8,.282,0,PI/8)
       k.drum(0,.12,0,.262,.041,0x9d57ff,8,.252,1,PI/8)
       for(const a of [-1,1])k.box(0,.154,0,.381,.021,.081,snow,a*PI/4,1)
       const brake=k.done(false)
       brake.position.set(x,0,z);root.add(brake);brakes[ch]=brake
     }else{
       posts[ch]=[]
       for(let l=0;l<3;l++){
         const col=[amber,mint,0x7697a5][l], k=kit()
         k.drum(0,.173,0,.302,.137,shade,8,.231)
         k.drum(0,.246,0,.236,.05,col,10,.229,1)
         k.drum(0,.338,0,.173,.161,basalt,10,.124)
         k.drum(0,.491,0,.141,.215,col,10,.14,1)
         k.drum(0,.632,0,.172,.066,navy,10,.092)
         const p=k.done(false)
         const marker=label(l===1?'✓':ch,['#683908','#04593f','#43546b'][l],['#ffdf8c','#a4ffbc','#e4e4ee'][l],.413)
         marker.position.y=.708;p.add(marker)
         p.position.set(x,0,z)
         root.add(p);posts[ch].push(p)
       }
     }
   }
 }
 function install(id){
   clear(rails)
   rails=new T.Group()
   for(const no of id||''){
     const [i,j]=board.edges[Number(no)],[ax,az]=at(i),[bx,bz]=at(j)
     const k=kit()
     for(const side of [-1,1]){
       k.box(.412*side,.186,0,.102,.391,.124,navy)
       k.box(.412*side,.394,0,.129,.059,.139,0xff6c20,0,1)
     }
     k.box(0,.233,0,.8,.18,.087,0x2c2024)
     k.box(0,.27,0,.8,.093,.132,0xffaf2b)
     k.box(0,.088,0,.8,.074,.093,0xef6227)
     for(let n=-1;n<=1;n++)k.box(n*.238,.279,0,.124,.094,.146,shade,0,0,0,-.21)
     const g=k.done()
     g.position.set((ax+bx)/2,0,(az+bz)/2)
     if(i+1===j)g.rotation.y=PI/2
     rails.add(g)
   }
   root.add(rails)
   gl.shadowMap.needsUpdate=true
 }
 let lossZone
 let lastDir='U'
 function level(b){
   clear(root);root=new T.Group();scene.add(root);board=b;seed=2517
   land=new T.Mesh(new T.PlaneGeometry(48,48),new T.MeshBasicMaterial({color:ocean}))
   land.rotation.x=-PI/2;land.position.y=-.96;root.add(land)
   terrain();buildFlags()
   vehicle=rover();root.add(vehicle)
   shadow=new T.Mesh(new T.CircleGeometry(.441,28),new T.MeshBasicMaterial({color:0x132138,transparent:true,opacity:.28,depthWrite:false}))
   shadow.rotation.x=-PI/2;root.add(shadow)
   turn=0;lastDir='U'
   gl.shadowMap.needsUpdate=true;resize()
 }
 function resize(){
   if(!board)return
   const w=host.clientWidth,h=host.clientHeight-(host.classList.contains('manual')?58:0)
   if(w<2||h<2)return
   const aspect=w/h,n=board.W
   const ratio=(n+1.94)/(n+2.3)
   span=Math.max((n+2.35)/aspect,(n+1.92)*ratio)
   const horizontal=aspect*span
   camera.left=-horizontal/2;camera.right=horizontal/2;camera.top=span/2;camera.bottom=-span/2
   camera.position.set(2.3,19.1,9.4);camera.lookAt(0,.045,0);camera.updateProjectionMatrix()
   gl.setSize(w,h,false);canvas.style.height=h+"px"
 }
 function render(frame){
   if(board!==frame.board)level(frame.board)
   if(rails===undefined||flags!==frame.rails||frame.board!==decor){install(frame.rails);flags=frame.rails;decor=board}
   const {s,xy,dir,hop=0,moving=false,trace,zone}=frame
   if(lossZone!==zone){
     if(marks){clear(marks);marks=null}
     if(zone?.length){
       const k=kit()
       for(const slot of zone){
          const [a,b]=at(slot)
          k.box(a,.009,b,.946,.009,.946,0xffa06d,0,1)
          for(const m of [-1,1]){
            k.box(a+m*.461,.03,b,.033,.022,.947,0xb7321c,0,1)
            k.box(a,.03,b+m*.461,.947,.022,.033,0xb7321c,0,1)
          }
       }
       marks=k.done(false);root.add(marks)
     }
     lossZone=zone
   }
   let [x,z]=xy||at(square(s))
   const ground=board.cells[square(s)]==='S'?.132:.041
   vehicle.position.set(x,ground+hop,z)
   shadow.position.set(x+.043,ground+.007,z-.03)
   if(dir)lastDir=dir
   vehicle.rotation.y=-PI/2*'URDL'.indexOf(lastDir)
   vehicle.rotation.x=hop*.74
   for(const ch of 'xy')brakes[ch].visible=!(spent(s)&(ch==='x'?1:2))
   for(let j=0;j<3;j++){
     const vis=lit(s)&(1<<j)?1:j===2&&frame.rails===null?2:0
     posts['ABC'[j]].forEach((g,i)=>{
       g.visible=vis===i
       const label=g.children.at(-1)
       label.position.y=board.cells[square(s)]==='ABC'[j]?1.109:.702
     })
   }
   if(trace!==trail){
     trail=trace;clear(trackGroup)
     if(trace&&trace.length>1){
       const k=kit()
       for(let i=1;i<trace.length;i++){
         const [a,b]=at(trace[i-1]),[c,d]=at(trace[i])
         for(let j=1;j<5;j++){
           const t=j*.2
           k.drum(a+(c-a)*t,.022,b+(d-b)*t,.049,.018,0x136484,8,.049,1)
         }
       }
       trackGroup=k.done(false);root.add(trackGroup)
     }
   }
   gl.render(scene,camera)
   if(inspect)inspect({scene,camera,gl,rails,brakes,posts,vehicle})
   return {renderer:'three-r180',draws:gl.info.render.calls,triangles:gl.info.render.triangles,geometries:gl.info.memory.geometries,textures:gl.info.memory.textures}
 }
 return {render,resize,at}
}
// A readable, functionally identical plan for devices without WebGL 2.
function schematic(host){
 const canvas=document.createElement('canvas');host.querySelector('canvas').replaceWith(canvas)
 const ctx=canvas.getContext('2d')
 let b
 function at(i){return [i%b.W-(b.W-1)/2,Math.floor(i/b.W)-(b.H-1)/2]}
 function render({board,rails,s,xy,trace}){
   b=board
   const w=canvas.width=host.clientWidth*2,h=canvas.height=(host.clientHeight-(host.classList.contains('manual')?58:0))*2
   canvas.style.height=(h/2)+'px'
   const size=Math.min(w,h)/(b.W+1.4)
   ctx.fillStyle='#103c56';ctx.fillRect(0,0,w,h)
   ctx.translate(w/2,h/2);ctx.scale(size,size)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold .38px Arial'
   for(let i=0;i<b.cells.length;i++){
     const ch=b.cells[i],[x,y]=at(i)
     ctx.fillStyle=ch==='#'?'#21486b':'#98dfed';ctx.fillRect(x-.484,y-.484,.97,.97)
     if('SABCxy'.includes(ch)){
       const used=(ch==='x'&&(Frost.spent(s)&1))||(ch==='y'&&(Frost.spent(s)&2))
       ctx.fillStyle=ch==='S'?'#0b585c':'xy'.includes(ch)?(used?'#748b97':'#7536c3'):(Frost.lit(s)&(1<<'ABC'.indexOf(ch)))?'#058451':ch==='C'&&rails===null?'#75818b':'#a4530a'
       ctx.beginPath();ctx.arc(x,y,.33,0,7);ctx.fill();ctx.fillStyle='#fff'
       ctx.fillText(used?'·':ch,x,y+.025)
     }
   }
   for(const k of rails||''){
     const [i,j]=b.edges[k],[a,d]=at(i),[u,v]=at(j),x=(a+u)/2,y=(d+v)/2
     ctx.fillStyle='#ee9a0e'
     if(i+1===j)ctx.fillRect(x-.081,y-.49,.162,.98)
     else ctx.fillRect(x-.49,y-.081,.98,.162)
   }
   const [x,y]=xy||at(Frost.square(s))
   ctx.fillStyle='#ed4619';ctx.strokeStyle='#20213b';ctx.lineWidth=.052
   ctx.beginPath();ctx.arc(x,y,.284,0,7);ctx.fill();ctx.stroke()
   ctx.fillStyle='white';ctx.fillText('+',x,y+.026)
   return {renderer:'2d-plan'}
 }
 return {at,render,resize(){}}
}
