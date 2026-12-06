/* Continuous navigation: grid search followed by obstacle-safe line-of-sight simplification. */
function villageRoute(sx,sz,tx,tz,blocked){
 const valid=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&x>=0&&x<100&&z>=0&&z<100;
 if(!valid(sx,sz)||!valid(tx,tz))return [];
 const start=Math.floor(sz)*100+Math.floor(sx),end=Math.floor(tz)*100+Math.floor(tx);
 const prev=new Int32Array(10000);prev.fill(-1);prev[start]=start;
 const q=[start];let best=start,score=Infinity;
 for(let i=0;i<q.length;i++){
  const p=q[i],x=p%100,z=Math.floor(p/100),d=Math.hypot(x-end%100,z-Math.floor(end/100));
  if(d<score){best=p;score=d}if(p===end)break;
  for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
   if(!valid(a,b))continue;const n=b*100+a;if(prev[n]!==-1||blocked(a,b))continue;prev[n]=p;q.push(n);
  }
 }
 const path=[];for(let p=best;p!==start;p=prev[p])path.push([p%100+.5,Math.floor(p/100)+.5]);path.reverse();
 if(best===end&&!blocked(Math.floor(tx),Math.floor(tz)))path.push([tx,tz]);
 // Exact grid traversal, including both adjacent cells when crossing a corner.
 function clear(a,b){
  let x=Math.floor(a[0]),z=Math.floor(a[1]),ex=Math.floor(b[0]),ez=Math.floor(b[1]);
  const dx=b[0]-a[0],dz=b[1]-a[1],ix=Math.sign(dx),iz=Math.sign(dz);
  const ddx=dx?1/Math.abs(dx):Infinity,ddz=dz?1/Math.abs(dz):Infinity;
  let nx=dx?(ix>0?x+1-a[0]:a[0]-x)*ddx:Infinity,nz=dz?(iz>0?z+1-a[1]:a[1]-z)*ddz:Infinity;
  const free=(u,v)=>valid(u,v)&&!blocked(u,v);
  while(x!==ex||z!==ez){
   if(Math.abs(nx-nz)<1e-9){if(!free(x+ix,z)||!free(x,z+iz))return false;x+=ix;z+=iz;nx+=ddx;nz+=ddz;}
   else if(nx<nz){x+=ix;nx+=ddx;}else{z+=iz;nz+=ddz;}
   if(!free(x,z))return false;
  }return true;
 }
 const result=[];let anchor=[sx,sz],i=0;
 while(i<path.length){let j=path.length-1;while(j>i&&!clear(anchor,path[j]))j--;if(!clear(anchor,path[j]))break;result.push(path[j]);anchor=path[j];i=j+1;}
 return result;
}
