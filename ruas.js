// A malha de navegação é derivada das mesmas paredes usadas na simulação.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export const facing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
export const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const at=(x,z,yaw=0)=>({x,z,yaw});
export function streets(boxes){
 const nx=99,nz=75;
 function hit(x,z,r=.5,car=false,high=0){
   if(Math.abs(x)>149-r||Math.abs(z)>113-r)return true;
   for(const o of boxes){
     if(o.carOnly?!car:o.h<high)continue;
     if(Math.abs(x-o.x)<o.a+r && Math.abs(z-o.z)<o.b+r)return true;
   }
   return false;
 }
 const line=(a,b,car=false,r=.12,height=1.2)=>{
   const n=Math.ceil(distance(a,b)/.85);
   for(let i=1;i<n;i++){
     const t=i/n;
     if(hit(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,r,car,height))return false;
   }
   return true;
 };
 const point=i=>at((i%nx)*3-147,Math.floor(i/nx)*3-111);
 function build(car){
  const free=new Uint8Array(nx*nz);
  const prev=new Int32Array(nx*nz),q=new Int32Array(nx*nz);
  for(let i=0;i<free.length;i++){
    const p=point(i);free[i]=hit(p.x,p.z,car?1.7:.57,car)?0:1;
  }
  function closest(p){
    let best=Infinity,k=0;
    for(let i=0;i<free.length;i++){
      if(!free[i])continue;
      const u=(i%nx)*3-147-p.x,v=Math.floor(i/nx)*3-111-p.z;
      if(u*u+v*v<best){best=u*u+v*v;k=i}
    }
    return k;
  }
  return (a,b)=>{
    const start=closest(a),stop=closest(b);
    let end=start,score=Infinity;
    prev.fill(-1);prev[start]=start;q[0]=start;
    for(let h=0,t=1;h<t;h++){
      const i=q[h],d=distance(point(i),b);
      if(d<score){score=d;end=i}
      if(i===stop)break;
      for(const k of [i+1,i-1,i-nx,i+nx]){
        if(!free[k]||prev[k]!==-1 || Math.abs(i%nx-k%nx)>1)continue;
        prev[k]=i;q[t++]=k;
      }
    }
    const path=[];
    for(let i=end;i!==start;i=prev[i])path.push(point(i));
    path.push(point(start));return path.reverse();
  };
 }
 const drive=build(true),walk=build(false);
 return {hit,line,drive,walk};
}
