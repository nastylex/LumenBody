import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Atlas} from './anatomy'
import {physiology, type Focus} from './physiology'

export function livingModel(atlas:Atlas, parts:(T.Mesh|undefined)[]) {
  const root = new T.Group()
  const heart = new T.Group(), lungs = new T.Group()
  heart.position.set(.021,1.31,.025)
  lungs.position.set(0,1.41,0)
  root.add(heart,lungs)
  const branches = new Set(atlas.concepts.filter(c=>/^(left|right) lung$/i.test(c.name)).flatMap(c=>c.elements))
  const cardiac = new Set(atlas.concepts.find(c=>c.name==='heart')!.elements)
  const groups:Record<string,T.BufferGeometry[]> = {bones:[],heart:[],air:[],vessels:[],diaphragm:[]}
  atlas.parts.forEach((p,i)=>{
    const key = cardiac.has(p.id)||p.name==='Wall of ventricle'?'heart':p.system==='skeletal'?'bones':
      p.name==='Diaphragm'?'diaphragm':/bronch|^trachea$/i.test(p.name)&&p.system==='respiratory'?'air':
      branches.has(p.id)?'vessels':null
    if(key) groups[key].push(parts[i]!.geometry)
  })
  function layer(parent:T.Group, key:string,color:string,opacity=1){
    const geometry = mergeGeometries(groups[key])!
    const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({
      color,roughness:.48,transparent:opacity<1,opacity,depthWrite:opacity===1
    }))
    mesh.position.copy(parent.position).negate()
    parent.add(mesh)
    return mesh
  }
  const bones=layer(root,'bones','#92bad3',.16)
  const muscle=layer(root,'diaphragm','#72babb',.4)
  const pump=layer(heart,'heart','#e23a50')
  pump.material.emissive.set('#9f1025')
  layer(lungs,'air','#b0efff')
  layer(lungs,'vessels','#2493ab')
  // The source lung concepts contain branches. Add schematic envelopes with
  // tapered apices, concave bases and a cardiac notch on the subject's left.
  for(const side of [-1,1]){
    const surface=new T.SphereGeometry(1,56,40)
    const pos=surface.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      const notch=side>0?.032*Math.max(0,-x)*Math.max(0,z+.45):0
      pos.setXYZ(i,side*(.075-.023*y)+x*.063*(1-.22*y)+notch,
        -.105+.125*y+.04*Math.max(0,-y)**5, -.014+z*.091*(1-.23*y))
    }
    surface.computeVertexNormals()
    lungs.add(new T.Mesh(surface,new T.MeshStandardMaterial({
      color:'#32b9ce',opacity:.29,transparent:true,depthWrite:false,side:T.DoubleSide
    })))
  }
  return {root, update(t:number,focus:Focus){
    const {sway,contraction,inflation}=physiology(t)
    root.rotation.z=sway
    bones.visible=focus==='Chest'||focus==='Body'
    bones.material.opacity=focus==='Body'?.52:.13
    bones.scale.set(1+.019*inflation,1+.003*inflation,1+.045*inflation)
    muscle.visible=lungs.visible=focus!=='Heart'
    muscle.position.y=-.016*inflation
    lungs.scale.set(1+.055*inflation,1+.08*inflation,1+.07*inflation)
    heart.visible=focus!=='Lungs'
    heart.position.y=1.31-.006*inflation
    heart.scale.set(1-.13*contraction,1-.075*contraction,1-.11*contraction)
    heart.rotation.y=.09*contraction
    pump.material.emissiveIntensity=.25+.7*contraction
  }}
}
