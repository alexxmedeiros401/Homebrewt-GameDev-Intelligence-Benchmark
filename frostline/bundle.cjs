// Optional rebuild. Provide three@0.180.0 and esbuild@0.25.12 under node_modules.
// The runtime is checked in so reviewers can play from disk without a build.
const fs=require('node:fs'),path=require('node:path')
const modules=process.env.FROST_MODULES||path.resolve(__dirname,'node_modules')
const esbuild=require(path.join(modules,'esbuild'))
const get=p=>path.join(modules,p)
if(esbuild.version!=='0.25.12'||require(get('three/package.json')).version!=='0.180.0')throw Error('Unexpected tools')
fs.copyFileSync(get('three/LICENSE'),path.join(__dirname,'assets','three-license.txt'))
esbuild.buildSync({
  stdin:{
    resolveDir:__dirname,
    contents:"export {WebGLRenderer,Scene,OrthographicCamera,Group,Object3D,Color,Vector3,Mesh,MeshStandardMaterial,MeshBasicMaterial,BoxGeometry,CylinderGeometry,PlaneGeometry,SphereGeometry,CircleGeometry,TorusGeometry,ConeGeometry,DodecahedronGeometry,IcosahedronGeometry,BufferGeometry,Float32BufferAttribute,DoubleSide,DirectionalLight,HemisphereLight,PCFSoftShadowMap,SRGBColorSpace,CanvasTexture,Sprite,SpriteMaterial,Line,LineBasicMaterial,Points,PointsMaterial,AmbientLight} from 'three'; export {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';export {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';"
  },
  nodePaths:[modules], bundle:true,minify:true,format:'iife',globalName:'IceLib',legalComments:'inline',
  outfile:path.join(__dirname,'assets','three.js'),
  banner:{js:'/* Three.js r180, MIT. See three-license.txt. Rebuild with bundle.cjs. */'}
})
