import * as T from './vendor/three.module.min.js';

const cube=new T.BoxGeometry(1,1,1);
const ball=new T.SphereGeometry(.5,10,8);
const tire=new T.CylinderGeometry(.5,.5,1,16);
const lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const flat=new T.MeshBasicMaterial({vertexColors:true});
const part=new T.Object3D();

// Junta as peças rígidas de cada membro para desenhar a figura com poucas chamadas.
function solid(parent,fn,unlit=false) {
  const pos=[], col=[], norm=[], idx=[];
  const pt=new T.Vector3(),nmat=new T.Matrix3(),rgb=new T.Color();
  function shape(c,x,y,z,a,b,d,rx=0,ry=0,rz=0,geo=cube) {
    part.position.set(x,y,z);part.scale.set(a,b,d);part.rotation.set(rx,ry,rz);part.updateMatrix();
    nmat.getNormalMatrix(part.matrix);rgb.set(c);
    const start=pos.length/3;
    for(let i=0;i<geo.attributes.position.count;i++){
      pt.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(part.matrix);
      pos.push(pt.x,pt.y,pt.z);
      pt.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(nmat);
      norm.push(pt.x,pt.y,pt.z);
      col.push(rgb.r,rgb.g,rgb.b);
    }
    for(const i of geo.index.array)idx.push(start+i);
  }
  fn(shape,(c,x,y,z,a,b,d)=>shape(c,x,y,z,a,b,d,0,0,0,ball));
  const geo=new T.BufferGeometry();
  for(const [k,values] of [['position',pos],['normal',norm],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(values,3));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,unlit?flat:lit);parent.add(mesh);return mesh;
}
function shadow(g,x,z) {
  const m=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x100c1c,transparent:true,opacity:.57,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.scale.set(x,z,1);m.position.y=.024;g.add(m);return m;
}
export function person(hero=false,color=0x29cfba,skin=0xae6442) {
  const body=new T.Group(),man=new T.Group();
  body.add(man);shadow(body,.56,.39);
  const hair=0x211329,pants=0x282342,shoe=0xf4e6d0;
  solid(man,(box,orb)=>{
    orb(pants,0,1,0,.62,.43,.46);
    orb(0x131427,0,1.32,0,.52,.66,.43);
    orb(color,0,1.41,.016,.67,.62,.48);
    box(0x17213b,0,1.145,.01,.54,.082,.415);
    box(0x20182d,0,1.42,-.211,.23,.48,.069);
    orb(skin,0,1.73,0,.24,.36,.25);
    orb(skin,0,1.99,-.042,.53,.61,.52);
    orb(hair,0,2.09,.047,.58,.58,.56);
    orb(hair,0,2.24,-.057,.54,.25,.48);
    orb(skin,0,1.945,-.295,.068,.08,.075);
    box(0x6d2642,0,1.874,-.28,.106,.021,.02);
    for(const s of [-1,1]){
      box(hair,.104*s,2.023,-.277,.058,.034,.03);
      orb(skin,.265*s,1.985,-.005,.071,.14,.099);
      if(hero){
        orb(hair,.238*s,2.308,.073,.398,.419,.422);
        orb(hair,.29*s,2.406,-.017,.21,.239,.216);
        orb(0xffcb61,.275*s,1.9,-.018,.044,.095,.043);
        orb(0xb6ed3b,.204*s,1.646,-.122,.16,.24,.224);
        orb(hair,.23*s,1.64,-.148,.131,.164,.17);
      }
    }
    if(hero){
      orb(0xcdff58,0,1.63,.079,.53,.11,.36);
      box(0x151122,0,1.396,.252,.088,.79,.042,0,0,-.86);
      box(0x25213a,.175,1.228,.272,.42,.315,.18,0,0,.1);
      box(0xff904e,.192,1.226,.368,.246,.04,.01);
      box(0xe9fff9,-.146,1.494,.233,.186,.055,.025);
    }
  });
  const legs=[],arms=[];
  for(const sign of [-1,1]) {
    const leg=solid(man,(box,orb)=>{
      orb(pants,0,-.273,0,.326,.696,.391);
      box(pants,0,-.604,0,.279,.549,.31);
      box(0x373252,.113*sign,-.37,0,.126,.235,.32);
      box(shoe,0,-.913,-.06,.295,.161,.46);
      box(0x191226,0,-.969,-.059,.309,.062,.471);
      box(0xf07852,0,-.897,.165,.22,.054,.033);
    });
    leg.position.set(sign*.166,1.026,0);legs.push(leg);
    const arm=solid(man,(box,orb)=>{
      orb(color,0,-.186,0,.278,.548,.3);
      orb(color,0,-.457,-.041,.218,.429,.236);
      if(hero)box(0xfff4d5,.108*sign,-.206,0,.048,.36,.098);
      orb(0x161a2b,0,-.611,-.068,.195,.105,.21);
      orb(skin,0,-.707,-.095,.15,.21,.179);
    });
    arm.position.set(sign*.349,1.568,0);arm.rotation.z=sign*.1;arms.push(arm);
  }
  body.userData.pose=(phase,s,air=false)=>{
    man.position.y=.048*Math.abs(Math.sin(phase))*s;
    legs[0].rotation.x=air?.74:Math.sin(phase)*s*.73;
    legs[1].rotation.x=air?-.42:-Math.sin(phase)*s*.73;
    arms[0].rotation.x=.09-legs[0].rotation.x*.72;
    arms[1].rotation.x=.09-legs[1].rotation.x*.72;
    man.rotation.x=-s*.105;
  };
  return body;
}
export function vehicle(color,type='compacto'){
  const g=new T.Group(),cop=type==='viatura',van=type==='perua';
  const base=0x14152a,glass=0x26334f,metal=0xb4bed2;
  shadow(g,1.82,3.21);
  const chassis=solid(g,(box)=>{
    box(base,0,.56,0,2.45,.38,4.93);
    box(color,0,.94,0,2.52,.655,4.98);
    box(color,0,1.263,-1.762,2.405,.19,1.4,-.051);
    box(glass,0,1.631,.162,2.22,.88,2.32);
    box(glass,0,1.61,-1.124,2.258,.877,.375,.47);
    box(glass,0,1.61,1.413,2.25,.895,.37,-.52);
    box(color,0,2.068,.127,2.273,.135,2.38);
    box(color,0,1.292,2.079,2.388,.184,.779);
    if(van){
      box(color,0,1.78,1.208,2.423,1.679,2.503);
      box(glass,0,2.034,2.472,2.084,.747,.048);
      box(0xffac56,0,1.483,1.258,2.448,.22,2.49);
    }
    if(cop){
      box(0x1f253f,0,1.05,0,2.555,.415,5.01);
      box(base,0,2.18,0,1.6,.15,.45);
    }
    for(const s of [-1,1]){
      box(base,1.132*s,1.7,.15,.096,.729,.127);
      box(color,1.115*s,1.64,-1.214,.097,.979,.11,.5);
      box(color,1.126*s,1.64,1.402,.12,1,.25,-.51);
      box(base,1.26*s,.838,0,.064,.086,4.85);
      box(metal,1.274*s,1.145,.293,.047,.064,.274);
      box(color,1.289*s,1.451,-.99,.313,.178,.248);
      box(base,0,.651,s*2.49,2.527,.259,.172);
      for(const t of [-1,1]){
        box(0x161327,1.161*s,.528,t*1.62,1,.408,1,0,0,Math.PI/2,tire);
        box(metal,1.372*s,.528,t*1.62,.617,.04,.617,0,0,Math.PI/2,tire);
        box(base,1.402*s,.528,t*1.62,.352,.054,.352,0,0,Math.PI/2,tire);
      }
    }
    box(base,0,1.039,-2.495,.81,.293,.092);
    box(0xfff0c2,0,.963,2.51,.642,.217,.049);
    box(0x211b36,0,.97,2.542,.479,.078,.03);
  });
  solid(g,box=>{
    for(const s of [-1,1]){
      box(0xffecb8,.826*s,1.06,-2.512,.68,.207,.043);
      box(0xff3a4a,.84*s,1.092,2.51,.682,.225,.05);
      box(0xff9d35,1.133*s,1.057,-2.544,.082,.185,.035);
    }
  },true);
  if(!cop&&color===0xff442c){
    const attr=chassis.geometry.getAttribute('color'),indices=[],rims=[];
    const c=new T.Color(),paint=new T.Color(color),wheel=new T.Color(metal);
    for(let i=0;i<attr.count;i++){
      c.fromBufferAttribute(attr,i);
      if(c.getHex()===paint.getHex())indices.push(i);
      if(c.getHex()===wheel.getHex()&&Math.abs(chassis.geometry.attributes.position.getX(i))>1.31)rims.push(i);
    }
    g.userData.paint=(tone,gold)=>{
      c.set(tone);for(const i of indices)attr.setXYZ(i,c.r,c.g,c.b);
      c.set(gold?0xffc557:metal);for(const i of rims)attr.setXYZ(i,c.r,c.g,c.b);
      attr.needsUpdate=true;
    };
  }
  if(cop)for(const s of [-1,1]){
    const m=new T.Mesh(cube,new T.MeshBasicMaterial({color:s<0?0xff3344:0x348aff}));
    m.scale.set(.71,.214,.36);m.position.set(s*.402,2.33,0);m.name=s<0?'red':'blue';g.add(m);
  }
  return g;
}
