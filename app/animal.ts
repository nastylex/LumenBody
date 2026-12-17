import * as T from 'three'
import {physiology,type Species,type Focus} from './physiology'

type Point=[number,number,number]
type Animal=Exclude<Species,'Human'>

// Side view, facing left. Dimensions are normalized separately for each animal.
export function animalModel(species:Animal){
  const dog=species==='Dog', rabbit=species==='Rabbit'
  const root=new T.Group(), body=new T.Group(), heart=new T.Group(), lungs=new T.Group()
  root.add(body,heart,lungs)
  const material=(color:string,opacity=1)=>new T.MeshStandardMaterial({
    color,roughness:.55,transparent:opacity<1,opacity,depthWrite:opacity===1
  })
  const coat=material('#76b9dc',.26),bone=material('#a9d7ed',.52),ink=material('#102639')
  const inner=material('#668baa'),iris=material('#78ebce'),red=material('#ef4258')
  const vein=material('#647bcc'),air=material('#95f3ff'),tissue=material('#29b8d8',.51)
  const sphere=new T.SphereGeometry(1,28,20)
  function oval(parent:T.Group,m:T.Material,p:Point,size:Point,angle=0){
    const mesh=new T.Mesh(sphere,m)
    mesh.position.set(...p);mesh.scale.set(...size);mesh.rotation.z=angle
    parent.add(mesh)
    return mesh
  }
  function tube(parent:T.Group,m:T.Material,r:number,...path:Point[]){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    const mesh=new T.Mesh(new T.TubeGeometry(curve,24,r,10,false),m)
    parent.add(mesh)
    return mesh
  }
  // Swept elliptical sections with independent height and depth.
  function contour(parent:T.Group,m:T.Material,sections:[number,number,number,number][],z=0){
    const geometry=new T.BufferGeometry(), vertices:number[]=[],indices:number[]=[]
    sections.forEach(([x,y,h,d],i)=>{
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16
        vertices.push(x,y+h*Math.cos(a),z+d*Math.sin(a))
        const k=i*32+j,n=i*32+(j+1)%32
        if(i) indices.push(k-32,n-32,k,k,n-32,n)
      }
    })
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setIndex(indices);geometry.computeVertexNormals()
    parent.add(new T.Mesh(geometry,m))
  }
  const floor=rabbit?-.28:dog?-.65:-.55
  const head=new T.Group()
  head.position.set(rabbit?-.48:-.62,rabbit?.24:.37,0)
  body.add(head)
  const torso=new T.Group()
  body.add(torso)
  contour(torso,coat,[[-.5,.09,0,0],[-.46,.08,.15,.14],[-.36,.045,.23,.18],
    [-.2,.02,.255,.19],[0,rabbit?.06:.04,rabbit?.29:.215,.17],
    [.19,rabbit?.085:.06,rabbit?.315:.18,.16],[.36,.055,rabbit?.31:.22,.19],
    [.48,.035,.2,.14],[.54,.04,0,0]])
  oval(body,coat,[-.43,.22,0],[.28,.155,.148],-.87)
  const muzzle=dog?.34:rabbit?.21:.18
  contour(head,coat,[[-muzzle,-.056,0,0],[-muzzle+.025,-.052,.067,.073],
    [-.15,-.04,dog?.09:.12,.12],[-.105,.006,.146,.15],[-.02,.024,.17,.16],
    [.08,.027,.15,.14],[.15,.005,.105,.102],[.18,0,0,0]])
  oval(head,ink,[-muzzle,-.03,0],[.032,.032,.056])
  const tail=new T.Group()
  tail.position.set(.43,.115,0);body.add(tail)
  if(rabbit) oval(tail,bone,[.115,.075,0],[.102,.1,.1])
  else {
    const tip:Point=dog?[.54,.24,0]:[.21,.65,0]
    const r=dog?.045:.034
    tube(tail,coat,r,[0,0,0],[.18,.035,0],[.34,dog?.16:.31,0],dog?[.5,.22,0]:[.32,.59,0],tip)
    oval(tail,coat,tip,[r,r,r])
  }
  const back:Point[]=[[-.57,.37,0],[-.36,.19,0],[0,rabbit?.27:.2,0],[.38,.185,0]]
  tube(body,bone,.018,...back)
  for(const s of [-1,1]){
    const ear=new T.Group()
    ear.position.set(.04,.132,s*.091);head.add(ear)
    ear.rotation.x=s*.22
    if(rabbit||dog){
      ear.rotation.z=rabbit?-.35: .25
      const h=rabbit?.235:.128
      oval(ear,coat,[.02,rabbit?h:-.076,0],[.079,h,.047])
      oval(ear,inner,[.02,rabbit?h:-.076,s*.031],[.048,h*.78,.016])
    }else{
      const mesh=new T.Mesh(new T.ConeGeometry(.103,.21,4),inner)
      mesh.position.y=.066;ear.add(mesh)
    }
    oval(head,ink,[-.113,.05,s*.118],[.037,.041,.028])
    oval(head,iris,[-.124,.055,s*.137],[.019,.022,.011])
    oval(head,ink,[-.13,.055,s*.146],[.007,.016,.006])
    if(!dog) for(const dy of [-.03,0,.03])
      tube(head,bone,.0016,[-.15,-.058,s*.08],[-.19,-.055+dy,s*.16],[-.21,-.065+dy*2,s*.26])
    for(const hind of [false,true]){
      const x=(hind?.34:-.31)+s*.037,z=s*.12
      const top:Point=[x,.085,z],joint:Point=[x+(hind?-.11:.06),floor*.4,z]
      const ankle:Point=[x+(hind?.085:0),floor*.78,z],foot:Point=[x,floor+.045,z]
      oval(body,coat,[x,floor*.12,z],[hind?.135:.085,rabbit?.225:.203,.085],hind?-.38:.24)
      tube(body,coat,hind?.053:.046,joint,ankle,foot)
      tube(body,bone,.012,top,joint,ankle,foot,[x-.08,floor+.032,z])
      oval(body,coat,[x-.044,floor+.043,z],[rabbit&&hind?.165:.092,.049,.06])
    }
    for(let i=0;i<11;i++){
      const x=-.34+i*.042,w=.135+.04*Math.sin(i*.32)
      tube(torso,bone,.005,[x,.195,0],[x+.015,.132,s*w*.83],[x+.025,-.028,s*w],[x+.005,-.165+i*.004,s*.048])
    }
  }
  heart.position.set(-.226,-.065,.045)
  const radius=dog?.078:rabbit?.058:.068
  oval(heart,red,[0,0,0],[radius,radius*1.24,radius*.9],.38)
  oval(heart,red,[-.031,.052,.01],[.049,.039,.045])
  tube(heart,red,.017,[0,.04,0],[-.027,.123,0],[.055,.134,0],[.096,.128,0])
  tube(heart,vein,.015,[-.042,.005,.037],[-.049,.082,.044],[.024,.104,.04])
  lungs.position.set(-.17,.04,0)
  tube(lungs,air,.015,[-.29,.20,0],[-.15,.084,0],[0,.026,0])
  for(const side of [-1,1]){
    const z=side*.078
    oval(lungs,tissue,[.065,.009,z],[.166,.134,.066],-.18)
    oval(lungs,tissue,[-.093,.039,z],[.096,.072,.055],.12)
    for(let i=-2;i<=2;i++){
      tube(lungs,air,.005,[0,.026,0],[.047,.028,z],[.14-Math.abs(i)*.012,i*.047,z])
    }
  }
  return {root,update(t:number,focus:Focus){
    const v=physiology(t,species)
    body.visible=focus==='Body'||focus==='Chest'
    heart.visible=focus!=='Lungs'
    lungs.visible=focus!=='Heart'
    heart.scale.setScalar(1-.14*v.contraction)
    heart.rotation.z=.083*v.contraction
    lungs.scale.set(1+.08*v.inflation,1+.13*v.inflation,1+.09*v.inflation)
    torso.scale.set(1,1+.055*v.inflation,1+.055*v.inflation)
    head.rotation.z=.035*Math.sin(1.7*t)
    tail.rotation.y=(dog?.49:.22)*Math.sin(t*(dog?4.2:1.4))
    tail.rotation.z=.092*Math.sin(t*2)
  }}
}
