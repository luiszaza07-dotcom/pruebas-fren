/* País del Sol 36.0: fictional unit classes and independent training queues. */
window.PDSUnits=(()=>{
 const types={
 guard:{name:'Guerrero del Sol',building:'barracks',hp:100,power:5,range:2.3,speed:1.6,time:8000,cost:{gold:20,food:10},role:'Defensa',icon:'🛡️',color:'#315c8a'},
 archer:{name:'Arquero del Sol',building:'archery',hp:70,power:7,range:4,speed:1.7,time:10000,cost:{wood:35,gold:25},role:'Unidad a distancia',icon:'🏹',color:'#587846'},
 lancer:{name:'Lancero',building:'lancer_hall',hp:120,power:5,range:2.3,speed:1.45,time:11000,cost:{wood:20,gold:35},role:'Defensa resistente',icon:'🛡️',color:'#8b5a43'},
 knight:{name:'Caballero del Sol',building:'knight_hall',hp:160,power:9,range:2.3,speed:1.6,time:16000,cost:{gold:60,food:20},role:'Unidad de élite',icon:'⭐',color:'#b18b39'},
 healer:{name:'Sanadora',building:'healer_hall',hp:65,power:0,range:3,speed:1.6,time:12000,cost:{food:30,gold:30},role:'Apoyo: recupera 10 PV por ciclo',icon:'✚',color:'#8a6db0'},
 logger:{name:'Leñador especializado',building:'logger_hall',hp:60,power:0,range:0,speed:1.65,time:9000,cost:{food:15,gold:20},role:'Bonificación de madera +50%',icon:'🪵',color:'#8e643e'},
 miner:{name:'Minero',building:'miner_hall',hp:60,power:0,range:0,speed:1.55,time:10000,cost:{food:20,gold:25},role:'Bonificación de piedra y oro +25%',icon:'⛏️',color:'#747989'}
 };
 const buildings={
 archery:{name:'Escuela de arqueros',size:[3,3],cost:{wood:60,stone:35,gold:30},roof:'#67804b',icon:'🏹'},
 lancer_hall:{name:'Cuartel de lanceros',size:[3,3],cost:{wood:55,stone:45,gold:35},roof:'#a4694d',icon:'🛡️'},
 knight_hall:{name:'Cuartel de caballeros',size:[4,3],cost:{wood:90,stone:65,gold:65},roof:'#a78341',icon:'⭐'},
 healer_hall:{name:'Santuario de sanadoras',size:[3,3],cost:{wood:45,stone:50,gold:40},roof:'#88759c',icon:'✚'},
 logger_hall:{name:'Taller de leñadores',size:[3,3],cost:{wood:45,stone:20,gold:20},roof:'#937044',icon:'🪵'},
 miner_hall:{name:'Escuela de minería',size:[3,3],cost:{wood:40,stone:40,gold:25},roof:'#687e8c',icon:'⛏️'}
 };
 const get=u=>types[u?.unitType]||types.guard;
 const typeFor=b=>Object.keys(types).find(k=>types[k].building===b?.type);
 const isTraining=b=>!!typeFor(b);
 const active=(s,k)=>(s.guards||[]).filter(u=>get(u)===types[k]&&(u.hp??get(u).hp)>0).length;
 const pending=(s,k)=>(s.recruitQueue||[]).filter(u=>get(u)===types[k]).length;
 const capacity=(s,k)=>5*(s.buildings||[]).filter(b=>b.type===types[k].building).length;
 const balance=(s,k)=>k==='gold'?s.gold:s.res[k];
 function check(s,k,n,b){const d=types[k];if(!d||!Number.isInteger(n)||n<1||n>5)return 'Cantidad no válida';if(!b||b.type!==d.building||!s.buildings.includes(b))return 'Construye '+(buildings[d.building]?.name||'un cuartel')+' primero';if(active(s,k)+pending(s,k)+n>capacity(s,k))return 'Capacidad completa ('+capacity(s,k)+')';for(const [key,v] of Object.entries(d.cost))if(balance(s,key)<v*n)return 'Recursos insuficientes';return '';}
 function change(s,c,m){for(const [k,v] of Object.entries(c)){if(k==='gold')s.gold+=v*m;else s.res[k]+=v*m;}}
 function enqueue(s,k,n,b){let error=check(s,k,n,b);if(error)return error;const d=types[k];s.recruitQueue??=[];change(s,d.cost,-n);for(let i=0;i<n;i++)s.recruitQueue.push({unitType:k,remaining:d.time,x:b.x,z:b.y});return '';}
 function cancel(s,u){const i=s.recruitQueue.indexOf(u);if(i<0)return false;change(s,get(u).cost,1);s.recruitQueue.splice(i,1);return true;}
 function step(s,elapsed,spawn){const seen=new Set(),done=[];for(const u of [...s.recruitQueue]){const d=get(u),b=s.buildings.find(b=>b.type===d.building&&b.x===u.x&&b.y===u.z);if(!b){cancel(s,u);continue;}const key=b.type+':'+b.x+':'+b.y;if(seen.has(key))continue;seen.add(key);if(b.off)continue;u.remaining=Math.max(0,u.remaining-elapsed);if(u.remaining>0)continue;const pos=spawn(b);if(!pos)continue;(s.guards??=[]).push({...pos,unitType:u.unitType||'guard',hp:d.hp});s.recruitQueue.splice(s.recruitQueue.indexOf(u),1);done.push(d.name);}return done;}
 return {types,buildings,get,typeFor,isTraining,active,pending,capacity,check,enqueue,cancel,step};
})();