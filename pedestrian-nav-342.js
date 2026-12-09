/* Fine pedestrian navigation, 0.25 world-unit nodes. Construction grid is unchanged. */
window.PDSPedestrianNav=(()=>{
 const STEP=.25,N=401,R=.12;
 function create(base, huts){
  const index=new Map();
  function add(x0,z0,x1,z1,b){
   const t=((b.rotationQuarter||0)%4+4)%4,c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2);
   const corners=[[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(([x,z])=>[b.x+1+c*x+s*z,b.y+1-s*x+c*z]);
   const rect=[Math.min(...corners.map(p=>p[0]))-R,Math.min(...corners.map(p=>p[1]))-R,Math.max(...corners.map(p=>p[0]))+R,Math.max(...corners.map(p=>p[1]))+R];
   for(let z=Math.floor(rect[1]);z<=Math.floor(rect[3]);z++)for(let x=Math.floor(rect[0]);x<=Math.floor(rect[2]);x++){const k=z*100+x;if(!index.has(k))index.set(k,[]);index.get(k).push(rect);}
  }
  for(const b of huts){ // Match the 34.2 cottage's wall, steps and porch, not its roof overhang.
   add(-.735,-.79,.735,.59,b);
   add(-.33,.49,.33,.84,b);
  }
  function free(x,z){
   if(!Number.isFinite(x)||!Number.isFinite(z)||x<R||z<R||x>=100-R||z>=100-R)return false;
   for(const xx of [x-R,x+R])for(const zz of [z-R,z+R])if(base[Math.floor(zz)*100+Math.floor(xx)])return false;
   for(const [x0,z0,x1,z1] of index.get(Math.floor(z)*100+Math.floor(x))||[])if(x>=x0&&x<=x1&&z>=z0&&z<=z1)return false;
   return true;
  }
  function clear(x,z,tx,tz){
   const n=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.045));
   for(let i=0;i<=n;i++)if(!free(x+(tx-x)*i/n,z+(tz-z)*i/n))return false;
   return true;
  }
  function route(x,z,tx,tz){
   if(!free(x,z)||!free(tx,tz))return null;
   if(clear(x,z,tx,tz))return [[tx,tz]];
   const point=id=>[(id%N)*STEP,Math.floor(id/N)*STEP],id=(a,b)=>b*N+a;
   function nearest(a,b){let best=-1,dist=Infinity;const ix=Math.round(a/STEP),iz=Math.round(b/STEP);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){let u=ix+i,v=iz+j;if(u<0||v<0||u>=N||v>=N)continue;let xx=u*STEP,zz=v*STEP,d=Math.hypot(xx-a,zz-b);if(d<dist&&clear(a,b,xx,zz)){best=id(u,v);dist=d;}}return best;}
   const start=nearest(x,z),end=nearest(tx,tz);if(start<0||end<0)return null;
   const cost=new Map([[start,0]]),prev=new Map(),heap=[];
   const [ex,ez]=point(end);const h=n=>{let [xx,zz]=point(n);return Math.hypot(xx-ex,zz-ez)};
   function push(p){let i=heap.length;heap.push(p);while(i){let j=(i-1)>>1;if(heap[j][0]<=p[0])break;heap[i]=heap[j];i=j;}heap[i]=p;}
   function pop(){let first=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=last[0])break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;}
   push([h(start),start,0]);let found=false,visits=0;
   while(heap.length&&visits<18000){const [,cur,g]=pop();if(g!==cost.get(cur))continue;visits++;if(cur===end){found=true;break;}let ix=cur%N,iz=Math.floor(cur/N),[xx,zz]=point(cur);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let a=ix+dx,b=iz+dz;if(a<0||b<0||a>=N||b>=N)continue;let n=id(a,b),ng=g+Math.hypot(dx,dz)*STEP;if(ng>=(cost.get(n)??Infinity)||!clear(xx,zz,a*STEP,b*STEP))continue;cost.set(n,ng);prev.set(n,cur);push([ng+h(n),n,ng]);}
   }
   if(!found)return null;
   let raw=[];for(let p=end;;p=prev.get(p)){raw.push(point(p));if(p===start)break;}raw.reverse();raw.push([tx,tz]);let result=[],anchor=[x,z],i=0;
   while(i<raw.length){let j=raw.length-1;while(j>i&&!clear(...anchor,...raw[j]))j--;if(!clear(...anchor,...raw[j]))return null;result.push(raw[j]);anchor=raw[j];i=j+1;}
   return result;
  }
  return {free,clear,route};
 }
 return {create};
})();