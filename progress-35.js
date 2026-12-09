/* País del Sol 35.0 — deterministic missions, XP and repeatable production contracts. */
window.PDSProgress=(()=>{
 const whole=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
 function data(s){let p=s.progress;if(!p||typeof p!=='object'||Array.isArray(p))p=s.progress={};p.xp=whole(p.xp);if(!p.claimed||typeof p.claimed!=='object'||Array.isArray(p.claimed))p.claimed={};if(!p.stats||typeof p.stats!=='object'||Array.isArray(p.stats))p.stats={};for(const k of ['wood','stone','food','trade','trained'])p.stats[k]=whole(p.stats[k]);if(!p.contracts||typeof p.contracts!=='object'||Array.isArray(p.contracts))p.contracts={};for(const k of ['wood','stone','food'])p.contracts[k]=Math.min(p.stats[k],whole(p.contracts[k]));return p;}
 function level(xp){let n=1,left=whole(xp),need=100;while(left>=need){left-=need;n++;need+=50;}return {n,left,need};}
 function track(s,k,n){const p=data(s);if(Object.hasOwn(p.stats,k))p.stats[k]+=whole(n);}
 const mission=(id,name,desc,goal,current,xp,gold,min=1)=>({id,name,desc,goal,current:whole(current),xp,gold,min,group:'Historia'});
 function list(s){
  const p=data(s),b=s.buildings||[],count=k=>b.filter(v=>v.type===k).length,lv=k=>Math.max(0,...b.filter(v=>v.type===k).map(v=>v.level||1));
  const roads=(s.roads||[]).filter(v=>v.type==='road').length;
  const m=[
   mission('home','Un hogar bajo el sol','Construye dos cabañas.',2,count('hut'),45,35),
   mission('woodmill','El bosque y la aldea','Construye un aserradero.',1,count('lumber'),45,30),
   mission('harvest','Primera cosecha','Construye una granja.',1,count('farm'),45,30),
   mission('stone','Cimientos de piedra','Construye una cantera.',1,count('quarry'),50,35),
   mission('roads','Caminos del reino','Coloca ocho tramos de camino.',8,roads,55,40),
   mission('storage','Reservas seguras','Construye un almacén.',1,count('warehouse'),65,50,2),
   mission('market','Centro de intercambio','Construye un mercado.',1,count('market'),65,50,2),
   mission('people','Una aldea próspera','Alcanza 20 habitantes.',20,s.pop,85,70,2),
   mission('supply','Madera para crecer','Entrega 40 unidades de madera al aserradero.',40,p.stats.wood,70,50,2),
   mission('study','Sabiduría del Sol','Investiga dos niveles de tecnología.',2,s.tech,90,70,3),
   mission('land','Más allá de la frontera','Posee tres parcelas.',3,s.land?.length,100,85,3),
   mission('city','Centro del reino','Mejora el ayuntamiento al nivel 3.',3,lv('castle'),120,100,4),
   mission('flour','Del campo a la mesa','Construye una granja, un molino y una panadería.',3,Number(count('farm')>0)+Number(count('windmill')>0)+Number(count('bakery')>0),100,75,4),
   mission('capital','Capital del Sol','Alcanza 40 habitantes.',40,s.pop,160,130,5)
  ];
  for(const [k,name,goal,xp,gold] of [['wood','Pedido de madera',32,25,18],['stone','Pedido de piedra',36,25,20],['food','Pedido de alimentos',45,25,18]])m.push({id:'contract-'+k,group:'Encargos',name,desc:'Produce y almacena '+goal+' unidades. Puedes repetir el encargo cuando quieras.',current:p.stats[k]-p.contracts[k],goal,xp,gold,min:2,contract:k});
  return m.map(q=>({...q,claimed:!q.contract&&p.claimed[q.id]===true,locked:level(p.xp).n<q.min,ready:level(p.xp).n>=q.min&&q.current>=q.goal&&(!p.claimed[q.id]||q.contract)}));
 }
 function claim(s,id,save){
  const p=data(s),q=list(s).find(q=>q.id===id);if(!q?.ready)return {ok:false,reason:'La misión todavía no está disponible.'};
  const before={xp:p.xp,gold:s.gold,claimed:{...p.claimed},contracts:{...p.contracts}},oldLevel=level(p.xp).n;
  p.xp+=q.xp;s.gold=whole(s.gold)+q.gold;
  if(q.contract)p.contracts[q.contract]+=q.goal;else p.claimed[q.id]=true;
  if(!save()){p.xp=before.xp;s.gold=before.gold;p.claimed=before.claimed;p.contracts=before.contracts;return {ok:false,reason:'No se pudo guardar el premio. Inténtalo de nuevo.'};}
  return {ok:true,q,level:level(p.xp).n,levelUp:level(p.xp).n>oldLevel};
 }
 return {data,level,track,list,claim};
})();