import fs from 'fs';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
const name=process.argv[2];
const buf=fs.readFileSync(`forma/out/${name}.glb`);
const ab=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);
new GLTFLoader().parse(ab,'',g=>{
 g.scene.traverse(o=>{ if(o.isMesh||o.children.length||o===g.scene) console.log(o.type,o.name,o.isMesh?{c:o.material.color.getHexString(),e:o.material.emissive.getHexString(),ei:o.material.emissiveIntensity,attrs:Object.keys(o.geometry.attributes),idx:!!o.geometry.index,pos:o.position.toArray(),n:o.geometry.attributes.position.count,mat:o.material.name}:'');});
},e=>console.error(e));
