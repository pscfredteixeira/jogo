import * as T from './vendor/three.module.min.js';

export const floorY=z=>Math.max(0,Math.min(6,(-24-z)*.25));
export const slope=z=>z< -24 && z> -48?Math.atan(.25):0;
export const cols=[-144,-72,0,72,144], rows=[-108,-36,36,108];
export const names=['Oficina da Cida','Galeria','Cine Farol','Fuga FM','Pátio Atlas','Praça do Disco','Clube Vão','Hotel Garça','Viaduto','Posto 24h','Mercado','Terminal'];
export const blockAt=(x,z)=>Math.min(3,Math.max(0,Math.floor((x+144)/72)))+4*Math.max(0,Math.min(2,Math.floor((z+108)/72)));
export function city(scene){
 let seed=995;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(random()*a.length)];
 const boxes=[],bucket=new Map(),tmp=new T.Object3D();
 const cube=new T.BoxGeometry(),orb=new T.DodecahedronGeometry(.5),tube=new T.CylinderGeometry(.5,.5,1,8);
 const paint=new T.MeshLambertMaterial({flatShading:true}),lit=new T.MeshBasicMaterial();
 const pi=Math.PI;
 function add(geo,mat,c,x,y,z,w,h,d,ax=0,ay=0,az=0) {
   const key=geo.id+'-'+mat.id;
   if(!bucket.has(key))bucket.set(key,{geo,mat,list:[]});
   tmp.position.set(x,y,z);tmp.rotation.set(ax,ay,az);tmp.scale.set(w,h,d);tmp.updateMatrix();
   bucket.get(key).list.push({m:tmp.matrix.clone(),c:new T.Color(c)});
 }
 function box(c,x,y,z,w,h,d,light=false,ay=0,ax=0,az=0){add(cube,light?lit:paint,c,x,y+floorY(z),z,w,h,d,ax,ay,az)}
 function solid(x,z,w,d,h=25,carOnly=false){boxes.push({x,z,a:w/2,b:d/2,h,carOnly})}
 function ground(c,x,z,w,d,y=.01,light=false){
   let start=z-d/2;
   for(const stop of [-48,-24,z+d/2]){
     if(stop<=start || stop>z+d/2)continue;
     const mid=(start+stop)/2, tilt=slope(mid);
     box(c,x,y-.025,mid,w,.05,(stop-start)/Math.cos(tilt)+.001,light,0,tilt);
     start=stop;
   }
 }
 const half=Math.PI/2;
 const sky=new T.Mesh(new T.SphereGeometry(360,32,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{horizon:{value:new T.Color(0xff8178)},top:{value:new T.Color(0x241654)}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;uniform vec3 horizon,top;void main(){vec3 v=normalize(p);float t=smoothstep(-.12,.65,v.y); vec3 rgb=mix(horizon,top,pow(t,.43));float d=distance(v,normalize(vec3(-.42,.18,-1.)));rgb+=vec3(1.,.52,.18)*(.3*exp(-d*7.)+1.-smoothstep(.099,.105,d));gl_FragColor=vec4(rgb,1.);\n#include <colorspace_fragment>\n}'
 }));scene.add(sky);
 const ambient=new T.HemisphereLight(0xfff4ff,0xb899dd,1.75);
 const sun=new T.DirectionalLight(0xffd5ae,1.68);sun.position.set(-35,56,-36);scene.add(sun,ambient);
 const fill=new T.DirectionalLight(0x96c4ff,1.12);fill.position.set(36,18,46);scene.add(fill);
 scene.fog=new T.FogExp2(0x926397,.0074);
 function time(t){
   const pal=[[0xff8178,0x281652,0x996397,1.74],[0x846bd2,0x110c38,0x604689,1.32],[0xffbd82,0x7867c8,0xbf8191,2.06]][t];
   sky.material.uniforms.horizon.value.set(pal[0]);sky.material.uniforms.top.value.set(pal[1]);
   scene.fog.color.set(pal[2]);ambient.intensity=pal[3];
 }
 function texture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
 }
 const poolTex=texture(128,128,(ctx)=>{
  const g=ctx.createRadialGradient(64,64,1,64,64,63);g.addColorStop(0,'#ffffff');g.addColorStop(.24,'#ffffff8a');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 });
 const plane=new T.PlaneGeometry();
 const halo=new T.MeshBasicMaterial({map:poolTex,transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending});
 const shade=new T.MeshBasicMaterial({map:poolTex,transparent:true,opacity:.72,depthWrite:false});
 function pool(c,x,z,w,d,shadow=false){add(plane,shadow?shade:halo,c,x,floorY(z)+.099,z,w,d,1,-half+slope(z))}
 function sign(txt,c,x,y,z,w,h,angle=0,bg='#191733'){
   const map=texture(1024,192,(ctx,a,b)=>{
     ctx.fillStyle=bg;ctx.fillRect(0,0,a,b);
     ctx.strokeStyle=c;ctx.lineWidth=5;ctx.strokeRect(7,7,a-14,b-14);
     ctx.font='italic 700 151px Barlow,Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.shadowBlur=18;ctx.shadowColor=c;ctx.fillStyle=c;ctx.fillText(txt,a/2,88,a-64);
   });
   const face=new T.Mesh(plane,new T.MeshBasicMaterial({map}));
   face.scale.set(w,h,1);face.position.set(x,floorY(z)+y,z);face.rotation.y=angle;scene.add(face);
 }
 const asphalt=0x35304e;
 ground(asphalt,0,0,480,410,0);
 for(const x of cols){
   for(let z=-111;z<=112;z+=6)ground(0xf2b45e,x,z,.16,3,.019);
   for(const s of [-1,1])ground(0x928799,x+6.34*s,0,.126,224,.02);
 }
 for(const z of rows){
   for(let x=-147;x<=148;x+=6)ground(0xe8ae66,x,z,3,.17,.021);
   for(const s of [-1,1])ground(0x928799,0,z+6.34*s,296,.127,.022);
   for(const x of cols){
     ground(asphalt,x,z,13,13,.023);
     for(let j=-4;j<=4;j++)for(const s of [-1,1]){
       ground(0xd8d2d6,x+j*1.28,z+s*8,.71,2.34,.035);
       ground(0xd8d2d6,x+s*8,z+j*1.28,2.34,.71,.035);
     }
   }
 }
 for(let i=0;i<290;i++){
   const x=(random()-.5)*300,z=(random()-.5)*222;
   ground(pick([0x514560,0x292740,0x675273]),x,z,.4+random()*3,.03+random()*.15,.028);
 }
 const neon=[0xff8b62,0x60f8ff,0xff64d3,0xffdd82,0xa576ff];
 const facades=[0x574b76,0x755476,0x7d5873,0x5c6488,0x455378,0x635979,0x966f83];
 function tower(x,z,w,d,h,wall,back=false){
   box(wall,x,h/2,z,w,h,d);box(0x292941,x,h+.24,z,w+.48,.52,d+.48);
   if(!back){
     box(0x554c64,x-2,h+1.46,z,6,2.54,5);
     box(0x16152b,x-2,h+3.1,z,5.2,.9,4.6);
   }
   const step=back?6:4;
   for(let y=3;y<h-1;y+=step){
     for(const s of [-1,1]){
       if(!back)box(0x40364f,x,y-1.75,z+s*d/2,w,.22,.77);
       for(let i=-w/2+2.4;i<w/2-1.4;i+=step){
         const light=random()>.55;
         box(light?pick([0xffc281,0xffebae,0x9db5f0,0xf69281]):0x292745,x+i,y,z+s*(d/2+.038),step*.61,1.85,.15,light);
       }
       for(let i=-d/2+2.4;i<d/2-1.4;i+=step){
         const light=random()>.53;
         box(light?pick([0xffc281,0xffebae,0x9db5f0,0xe29082]):0x302a4a,x+s*(w/2+.038),y,z+i,.15,1.85,step*.61,light);
       }
     }
   }
 }
 // A silhueta atrás das ruas de contorno sugere os próximos bairros.
 for(const s of [-1,1]){
  for(let i=-8;i<=8;i++){
    tower(i*22,s*(146+random()*25),18,19,14+random()*64,pick(facades),true);
    if(i%2===0)tower(i*26,s*202,26,26,38+random()*72,pick(facades),true);
  }
  for(let j=-5;j<=5;j++)tower(s*(180+random()*16),j*23,22,20,13+random()*59,pick(facades),true);
  for(let i=-152;i<=152;i+=8){
    box(0x645071,i,1.27,s*114,8,2.54,.8);box(0xff926c,i,2.5,s*114,7.9,.14,1,true);
    if(Math.abs(i)<115){box(0x574c6c,150*s,1.27,i,.8,2.54,8);box(0xffac63,150*s,2.47,i,1,.13,7.98,true)}
  }
 }
 function tree(x,z,scale=1){
   const h=4.1*scale;add(tube,paint,0x443248,x,floorY(z)+h/2,z,.48,h,.48);
   const leaf=pick([0x287368,0x315866,0x577866,0x9b5188,0x257469]);
   for(let k=0;k<4;k++)add(orb,paint,leaf,x+Math.cos(k*2)*1.16*scale,floorY(z)+h+.51+(k===3?1.64:0),z+Math.sin(k*2)*1.16*scale,3.84*scale,3.89*scale,3.76*scale,.1,k,.2);
   pool(0x120e21,x,z,10,8,true);solid(x,z,.54,.54,4);
 }
 function lamp(x,z){
   const shift= x>0?-1:1;
   box(0x211f36,x,3.2,z,.16,6.4,.16);box(0x211f36,x+shift*.82,6.38,z,1.84,.151,.23);
   box(0xffefa9,x+shift*1.52,6.25,z,.78,.15,.43,true);pool(0xffac63,x+shift*2,z,11,12);
   solid(x,z,.18,.18,5.6);
 }
 function retail(x,z,w,d,label,side,c,h=9){
   const cx=x+side*w/2;
   box(pick(facades),x,h/2,z,w,h,d);solid(x,z,w,d,h);
   box(0x221c3d,x,h-.2,z,w+.65,.54,d+.6);
   box(c,x,h-.55,z,w+.91,.13,d+.83,true);
   for(const s of [-1,1]){
     for(let i=-w/2+2.3;i<w/2-1;i+=4){
      box(0x1b2344,x+i,2.36,z+s*(d/2+.02),3.77,4.42,.18);
      box(c,x+i,3.86,z+s*(d/2+.145),3.34,.14,.12,true);
      box(0x35344b,x+i,2.2,z+s*(d/2+.157),.14,4.28,.13);
     }
     box(0x31233a,x,4.95,z+s*(d/2+.32),w+.4,.84,1.28);
   }
   for(let j=-d/2+1.6;j<d/2-.65;j+=3){
    box(0x1d243e,cx,2.45,z+j,.28,4.38,2.86);
    box(c,cx+side*.165,3.9,z+j,.1,.105,2.74,true);
    box(0x654476,cx+side*.26,2.4,z+j,.07,3.95,.11);
    box(0x403054,cx+side*.24,1.08,z+j,.1,.16,2.84);
   }
   const l=Math.min(d-2,21);
   box(0x171629,cx+side,4.7,z,3.5,.78,l+2);
   box(c,cx+side*2.8,4.68,z,.12,.34,l+1.96,true);
   sign(label,c,cx+side*.24,6.95,z,l,3.16,side*half);
   pool(c,cx+side*4,z,17,l);
   for(let j=-1;j<=1;j+=2){
     box(c,cx+side*.25,2.26,z+j*l/2,.22,4.41,.19,true);
     box(0x21142f,cx+side,1.38,z+j*l/2,1,2.7,.68);
   }
 }
 for(let r=0;r<3;r++)for(let k=0;k<4;k++){
   const x=-108+k*72,z=-72+72*r,n=r*4+k;
   ground(n===5?0x8c7392:0x756b84,x,z,58,58,.055);
   for(const s of [-1,1]){
     ground(0xa298a3,x+29*s,z,.42,58,.067);
     ground(0xada1ae,x,z+29*s,58,.43,.067);
     for(let j=-24;j<28;j+=6){
       ground(0x5a526e,x+j,z,.065,57.73,.061);
       ground(0x5a526e,x,z+j,57.7,.076,.062);
     }
   }
   if(![1,4,5,7,8,9,10,11].includes(n))solid(x,z,56.2,56.2,0,true);
   lamp(x-27,z+20);lamp(x+27,z-20);
   tree(x-23,z-22,.9);tree(x+22,z+23,1.15);
 }
 // Locais principais. Cada entrada dá para uma calçada ou uma passagem aberta.
 retail(-110,-72,42,36,'OFICINA  CIDA',1,'#ffb560');
 retail(-44,-72,26,39,'GALERIA',1,'#65fbff');
 retail(37,-72,44,42,'CINE  FAROL',-1,'#ffda72',11);
 retail(112,-72,44,34,'99,5  FUGA FM',-1,'#ccff52');
 retail(-117,0,27,41,'PÁTIO  ATLAS',1,'#ff8267');
 retail(37,0,44,42,'CLUBE  VÃO',-1,'#f775ff',10);
 retail(114,0,47,39,'HOTEL  GARÇA',-1,'#76d4ff');
 retail(-36,83,41,17,'POSTO 24h',-1,'#ff9268');
 retail(36,78,46,31,'MERCADO',-1,'#ffd55f');
 retail(117,73,35,40,'TERMINAL',-1,'#66fbce');
 for(const [x,z,w,d,h] of [[-121,-74,18,31,26],[-45,-73,21,32,29],[46,-72,23,31,23],[122,-72,19,26,24],[-121,0,17,30,22],[45,0,23,33,30],[116,0,36,36,54],[-40,83,23,15,15],[118,73,24,36,18]]){
   tower(x,z,w,d,h,pick(facades));
 }
 // Fachada do cinema voltada para a praça, letreiros da estação e da casa noturna.
 sign('CINE FAROL','#ffdc76',34,7,-50.74,28,4);
 sign('CINE   FAROL','#ffcf64',22,13.3,-51.01,23,3.95);
 for(const x of [15,29])box(0x292539,x,11.64,-51.76,.21,4.4,.16);
 sign('VÃO','#ff86df',28,6.9,21.24,17,3.2);
 sign('MERCADO MUNICIPAL','#ffd474',36,7,62.21,32,3.07,pi);
 sign('POSTO 24h','#ff956d',-36,6.85,74.14,20,3.3,pi);
 for(let j=0;j<3;j++){
   box(0xffc351,13-j*.44,10.4+j*.87,-72,.58,.6,39-j*6,true);
   box(0xf572ed,14-j*.37,8.98+j*.55,0,.34,.28,40-j*5,true);
 }
 for(let j=-1;j<=1;j+=2){
   for(let i=0;i<4;i++){
    box(0xe377f0,14-i*.57,5,j*16,.21,9.86,.36,true);
    box(0xffdf75,14-i*.51,5,-72+j*16,.17,10,.31,true);
   }
 }
 solid(12.9,8,2,4.1,2.2);
 box(0x2c1b44,12.9,1.1,8,2,2.2,4.1);box(0xdcff56,11.878,1.57,8,.085,.2,3.84,true);
 for(let i=0;i<6;i++)box(pick(neon),11.86,.82,6.7+i*.49,.07,.27+random()*.64,.33,true);
 sign('FUGA  FM','#d1ff50',13.94,4.88,8,6.2,1.65,-half);
 for(let i=0;i<5;i++){
  const y=9+i*6;
  box(0x3b2a43,97,y+3,-75,.62,6.1,.62);
  box(0xff4468,97,y+5.8,-75,.86,.32,.85,true);
  box(0x454360,97,y+5,-75,7-i,.13,.15);
 }
 // Praça, galeria e rampa. O eixo central é reservado a pedestres.
 ground(0x756486,-20,-34,14,57,.071);
 for(const z of [-20,-53])for(const x of [-6,-3,0,3,6]){
   box(0x363147,x,.62,z,.46,1.24,.46);box(0xffc672,x,1,z,.49,.15,.49,true);
 }
 for(const z of [-23,-49]){
   box(0x504463,0,1.8,z,27.7,3.6,1.58);
   box(0x352749,0,3.71,z,27.9,.27,1.83);
   box(0xffbe59,0,3.51,z,27.9,.108,1.7,true);
   solid(0,z,27.7,1.65,3.94);
   sign('‹   GALERIA    /    A PÉ','#d7ff72',0,1.95,z+.84,15,2.1);
   sign('PRAÇA DO DISCO   ›','#ffca62',0,2,z-.84,14,2.1,pi);
   for(let j=-12;j<14;j+=3)box(0x755e83,j,1.62,z,.21,3.14,1.64);
 }
 solid(-36,0,58,58,0,true);solid(-36,-72,58,58,0,true);
 for(const z of [-61,-69,-77,-85]){
   box(0x302242,-14,2.6,z,.46,5.2,.46);box(0x89f6ff,-14.25,3.8,z,.2,2.7,.2,true);
   box(0x433654,-22.5,5.18,z,18,.35,6.2);box(0x87f2ff,-22.5,4.92,z,16,.16,.32,true);
   solid(-14,z,.46,.46,5);
 }
 ground(0x354e60,-43,0,21,32,.073);ground(0x405d73,-22,16,15,10,.073);
 for(let i=0;i<9;i++){
    const x=-49+(i%3)*6,z=-12+Math.floor(i/3)*11;
    tree(x,z,.98+random()*.27);
 }
 for(const z of [-10,2,14]){
    box(0x423257,-30,.38,z,1.55,.7,7);box(0xfda16a,-30,.786,z,1.76,.13,7.12);
    solid(-30,z,1.63,7,.85);
 }
 for(let i=0;i<4;i++)ground(0xcfac90,-12+i*1.25,0,.26,44,.079);
 // Viaduto, posto, plataformas e bancas da feira.
 for(const z of [47,67,87]){
    for(const x of [-127,-97]){
      box(0x60516c,x,4,z,2,8,3);solid(x,z,2,3,8);
    }
    box(0xff945e,-112,7.52,z,28,.12,.25,true);
 }
 box(0x51445f,-112,8.3,71,37,1.12,56);
 sign('VIADUTO  •  EM OBRAS','#ffad61',-112,8.1,99.64,24,2.3);
 box(0x402849,-35,5.8,56,40,.84,16);box(0xff9268,-35,5.94,56,40.22,.24,16.19,true);
 for(const x of [-47,-34,-21]){
   box(0x783968,x,2.85,56,1.5,5.6,1.64);box(0xff9d4d,x,1.28,56,2,2.5,4.4);
   solid(x,56,2,4.4,5.7);pool(0xff7946,x,56,12,14);
 }
 for(const x of [19,29,39,49]){
   const c=pick([0xff774f,0xfdcc52,0x5bdec1]);
   box(0x593359,x,1,53,7,1.98,3);box(c,x,3.87,53,7.6,.41,4.4);
   for(const s of [-3,3])box(0x3d2d33,x+s,2.8,53,.13,2.4,.13);
   solid(x,53,7,3,3.9);
 }
 for(const z of [60,73,86]){
   box(0x1e6573,90,2,z,4,4,9);box(0x121831,90,2.6,z,4.13,1.6,9.24);
   box(0xfff096,90,1.6,z,4.23,.14,9.34,true);solid(90,z,4.23,9.34,4);
 }
 // Reflexos nos trechos de asfalto em frente aos letreiros.
 for(const [x,z,c] of [[2,0,0xe553ff],[1,-69,0xffb928],[-70,-71,0xff9e76],[71,5,0x6ab7f1],[-70,10,0xff8947],[71,-72,0xafff62]]){
   pool(c,x,z,18,41);
   for(let k=0;k<29;k++)add(plane,halo,c,x-4+8*random(),floorY(z)+.1,z-13+26*random(),2+random()*5,.05+random()*.32,1,-half);
 }
 for(const {geo,mat,list} of bucket.values()){
   const obj=new T.InstancedMesh(geo,mat,list.length);
   list.forEach(({m,c},i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,c)});
   obj.computeBoundingSphere();scene.add(obj);
 }
 return {boxes,sky,time};
}
