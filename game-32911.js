(()=>{
if(location.pathname.endsWith('/demo.html')&&!window.PDS_AUTH_UID)return;
const PDS_SAVE_KEY=window.PDS_AUTH_UID?'paisDelSolSpriteTest1:'+window.PDS_AUTH_UID:'paisDelSolSpriteTest1';
const canvas=document.getElementById('world');if(!window.THREE){canvas.parentElement.innerHTML='No se pudo cargar el motor 3D. Comprueba tu conexión a Internet y vuelve a abrir el archivo.';return;}
const COLS=100,ROWS=100,TW=48,TH=24,OX=2450,OY=100;
const defs={
 goldmine:{name:'Mina de oro',emoji:'🟡',cost:{wood:45,stone:35,food:10},desc:'Extrae oro para la tesorería. Emplea hasta 3 aldeanos y produce hasta 6 oro por ciclo base.',prod:{gold:6},workers:3},
 castle:{name:'Ayuntamiento',emoji:'🏰',cost:{wood:0,stone:0,food:0},desc:'Centro administrativo: contrata aldeanos, asigna empleos y recauda impuestos.',prod:{},workers:0},
 hut:{name:'Cabaña',emoji:'🏠',cost:{wood:20,stone:0,food:5},desc:'Aloja a 5 habitantes.',pop:5,prod:{},workers:0},
 farm:{name:'Granja',emoji:'🌾',cost:{wood:25,stone:5,food:0},desc:'Cultiva grano y alimentos; recoge la cosecha al finalizar el ciclo. Emplea hasta 3 habitantes.',prod:{food:12},workers:3},
 lumber:{name:'Aserradero',emoji:'🪵',cost:{wood:15,stone:10,food:0},desc:'Produce 8 maderas cada día y puede emplear a 2 habitantes.',prod:{wood:8},workers:2},
 quarry:{name:'Cantera',emoji:'⛏️',cost:{wood:20,stone:0,food:0},desc:'Produce 6 piedras cada día y puede emplear a 2 habitantes.',prod:{stone:6},workers:2},
 market:{name:'Mercado',emoji:'🏪',cost:{wood:35,stone:20,food:10},desc:'Centro de comercio del pueblo. Puede emplear a 2 habitantes.',prod:{},workers:2},
 barracks:{name:'Cuartel',emoji:'🛡️',cost:{wood:40,stone:30,food:15},desc:'Prepara el reino para organizar su defensa. Puede emplear a 5 habitantes.',prod:{},workers:5},
 wall:{name:'Muralla',emoji:'🧱',cost:{wood:8,stone:12,food:0},desc:'Tramo defensivo que protege el asentamiento.',prod:{},workers:0},
 road:{name:'Camino',emoji:'🟫',cost:{wood:2,stone:0,food:0},desc:'Conecta los edificios y organiza el trazado del pueblo.',prod:{},workers:0},
 tower:{name:'Torre de vigilancia',emoji:'🗼',cost:{wood:30,stone:45,food:5},desc:'Puesto elevado para vigilar los alrededores y reforzar la defensa.',prod:{},workers:2,defense:3},
 gate:{name:'Puerta fortificada',emoji:'🚪',cost:{wood:25,stone:35,food:0},desc:'Acceso reforzado para controlar la entrada al recinto amurallado.',prod:{},workers:0,defense:2},
 windmill:{name:'Molino',emoji:'🌬️',cost:{wood:40,stone:15,food:0},desc:'Muele grano y mejora la producción de alimentos del distrito.',prod:{food:7},workers:2},
 church:{name:'Capilla',emoji:'⛪',cost:{wood:35,stone:35,food:10},desc:'Lugar de reunión que aumenta el bienestar del asentamiento.',prod:{},workers:1},
 manor:{name:'Casa señorial',emoji:'🏡',cost:{wood:55,stone:35,food:15},desc:'Residencia amplia que aloja a 10 habitantes.',prod:{},workers:1,pop:10}
};
Object.assign(defs,{warehouse:{name:'Almacén',emoji:'📦',cost:{wood:45,stone:20,food:0},desc:'Amplía las reservas del reino.',prod:{},workers:0},garden:{name:'Jardín',emoji:'🌷',cost:{wood:8,stone:4,food:0},desc:'Aumenta el bienestar.',prod:{},workers:0},fountain:{name:'Fuente',emoji:'⛲',cost:{wood:5,stone:25,food:0},desc:'Mejora el bienestar de la aldea.',prod:{},workers:0}});Object.assign(defs,{bakery:{name:'Panadería',emoji:'🥖',cost:{wood:35,stone:25,food:0},desc:'Transforma harina en alimentos.',prod:{},workers:2}});const sizes={goldmine:[3,3],bakery:[3,3],warehouse:[3,3],garden:[3,3],fountain:[2,2],castle:[5,5],hut:[2,2],farm:[4,4],lumber:[3,3],quarry:[3,3],market:[3,3],barracks:[4,3],tower:[2,2],gate:[2,1],windmill:[2,2],church:[3,3],manor:[3,3],road:[1,1],wall:[1,1]};
const U=window.PDSUnits;for(const [id,d] of Object.entries(U.buildings)){const k=U.typeFor({type:id});defs[id]={name:d.name,emoji:d.icon,cost:d.cost,desc:'Entrena '+U.types[k].name+' · 5 plazas por edificio',prod:{},workers:0};sizes[id]=d.size;}
function buildingSize(b){return b.type==='garden'&&b.gardenSize===2?[2,2]:sizes[b.type]}

const ROTATABLE_BUILDINGS=new Set([...Object.keys(U.buildings),'hut','manor','castle','warehouse','bakery','church','farm','market','windmill','tower','quarry','goldmine','wall','fountain']);
function buildingTurns(b){return Number.isInteger(b?.rotationQuarter)?((b.rotationQuarter%4)+4)%4:0;}
function canRotateBuilding(b){return !!b&&ROTATABLE_BUILDINGS.has(b.type);}
function rotateSelectedBuilding(step=1){
 const b=state.focus;
 if(!b||!state.buildings.includes(b)||state.selected||relocating||landMode||unitSelection)return;
 if(!canRotateBuilding(b)){toast('Este edificio aún no admite giro');return;}
 b.rotationQuarter=(buildingTurns(b)+step+4)%4;
 draw();inspect();
 try{localStorage.setItem(PDS_SAVE_KEY,JSON.stringify({...state,focus:null,selected:null}));}catch(e){toast('Giro aplicado; no se pudo guardar automáticamente');return;}
 toast(defs[b.type].name+' · Orientación '+(b.rotationQuarter*90)+'°');
}
function orientBuildingModel(g,b,w,d){
 const turns=buildingTurns(b);if(!turns||!canRotateBuilding(b))return g;
 const root=new T.Group();root.position.copy(g.position);root.userData=g.userData;
 const pivot=new T.Group();pivot.position.set(w/2,0,d/2);pivot.rotation.y=turns*Math.PI/2;
 g.position.set(-w/2,0,-d/2);pivot.add(g);root.add(pivot);return root;
}

function cells(b){const [w,h]=buildingSize(b);return Array.from({length:w*h},(_,i)=>({x:b.x+i%w,y:b.y+Math.floor(i/w)}))}
function contains(b,x,y){const [w,h]=buildingSize(b);return x>=b.x&&y>=b.y&&x<b.x+w&&y<b.y+h}
function parcel(x,y){return Math.floor(y/20)*5+Math.floor(x/20)}
function owned(x,y){return state.land.includes(parcel(x,y))}
let relocating=null;// Reserve a one-tile gap between the town hall and sawmill; roads may fill it.
function castleLumberClearance(b,q){
 if(!((b.type==='castle'&&q.type==='lumber')||(b.type==='lumber'&&q.type==='castle')))return true;
 const [w,d]=buildingSize(b),[qw,qd]=buildingSize(q);
 return b.x+w+1<=q.x||q.x+qw+1<=b.x||b.y+d+1<=q.y||q.y+qd+1<=b.y;
}
function valid(b){if(state.buildings.some(q=>q!==relocating&&q!==b&&!castleLumberClearance(b,q)))return false;return cells(b).every(({x,y})=>x>=0&&y>=0&&x<COLS&&y<ROWS&&terrain(x,y)==='grass'&&owned(x,y)&&!state.buildings.some(q=>q!==relocating&&contains(q,x,y))&&!(state.roads||[]).some(q=>q!==relocating&&contains(q,x,y)))}
const strategies={
 balanced:{name:'Equilibrado',desc:'Combina producción, protección y espacio para crecer. Coloca granjas y talleres cerca del núcleo, y reserva un anillo para murallas.',tip:'Prioriza una granja, un aserradero y cabañas; deja libre un perímetro alrededor del castillo.',zone:(x,y)=>Math.abs(x-50)+Math.abs(y-50)<10},
 economy:{name:'Economía',desc:'Diseño productivo: concentra granjas, aserraderos, canteras y mercado en un distrito de trabajo.',tip:'Agrupa granjas y talleres en el sector este y sur; mantén el mercado cerca del centro.',zone:(x,y)=>x>=50&&x<70&&y>=43&&y<66},
 defense:{name:'Defensa',desc:'Diseño defensivo: prioriza cuartel, murallas y una zona despejada alrededor del castillo.',tip:'Construye el cuartel cerca del castillo y rodea el núcleo con tramos de muralla; conserva rutas de acceso.',zone:(x,y)=>Math.abs(x-50)+Math.abs(y-50)>=8&&Math.abs(x-50)+Math.abs(y-50)<=13},
 expansion:{name:'Expansión',desc:'Diseño de crecimiento: reserva corredores y espacio para nuevos barrios y puestos avanzados.',tip:'Evita saturar el centro. Extiende caminos hacia los bordes y construye nuevos barrios por sectores.',zone:(x,y)=>x>=55&&x<80&&y>=46&&y<75}
};
let state={day:1,res:{wood:150,stone:110,food:120},buildings:[{x:48,y:48,type:'castle'}],roads:[],selected:null,mode:'grid',paused:false,pop:8,strategy:'balanced'};
let hover=null, tick=0, auto=false;
function migrateGardenPlots(){
 // Expand existing 2x2 gardens only where all nine cells are available.
 for(const b of state.buildings)if(b.type==='garden'&&b.gardenSize==null)b.gardenSize=2;
 for(const b of state.buildings)if(b.type==='garden'&&b.gardenSize===2){
  if(cells({...b,gardenSize:3}).every(({x,y})=>x>=0&&y>=0&&x<COLS&&y<ROWS&&terrain(x,y)==='grass'&&owned(x,y)&&!state.buildings.some(q=>q!==b&&contains(q,x,y))&&!(state.roads||[]).some(q=>contains(q,x,y))))b.gardenSize=3;
 }
}
function normalize(){state.guards=Array.isArray(state.guards)?state.guards.filter(u=>u&&Number.isFinite(u.x)&&Number.isFinite(u.z)):[];state.recruitQueue=Array.isArray(state.recruitQueue)?state.recruitQueue.filter(u=>u&&Number.isFinite(u.x)&&Number.isFinite(u.z)).map(u=>({...u,remaining:Number.isFinite(u.remaining)?Math.max(0,u.remaining):8000})):[];if(!state.hauls||typeof state.hauls!=='object')state.hauls={};for(let k of Object.keys(state.hauls)){let v=state.hauls[k];if(!v||typeof v!=='object')delete state.hauls[k];}state.land??=[12];migrateGardenPlots();state.gold??=100;state.gold??=50;state.tech??=0;state.happiness??=75;state.focus=null;state.buildings.forEach(b=>{b.level??=1;if(b.workers==null)b.workers=0});let remaining=state.pop;for(let b of state.buildings){b.workers=Math.max(0,Math.min(remaining,defs[b.type].workers||0,b.workers));remaining-=b.workers;}state.foresters??=0;}
function housing(){return 8+4*((state.buildings.find(b=>b.type==='castle')?.level||1)-1)+state.buildings.reduce((n,b)=>n+(defs[b.type].pop||0)*(b.level||1),0)}
function count(t){return state.buildings.filter(b=>b.type===t).length}
function connected(b){return state.roads.some(r=>r.type==='road'&&cells(b).some(c=>Math.abs(r.x-c.x)+Math.abs(r.y-c.y)===1))}
const $=id=>document.getElementById(id);
function log(s){let d=document.createElement('div');d.textContent='Día '+state.day+': '+s;$('log').prepend(d)}
function toast(s){let t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',1900)}
function employment(){let capacity=state.buildings.reduce((a,b)=>a+(defs[b.type].workers||0),0),assigned=state.buildings.reduce((a,b)=>a+(b.workers||0),0)+(state.foresters||0);return {capacity,assigned}}
function resourceBalance(k){return k==='gold'?state.gold:k==='gems'?(state.gems??0):state.res[k];}
function canAfford(c){return Object.entries(c).every(([k,v])=>Number.isFinite(v)&&v>=0&&Number.isFinite(resourceBalance(k))&&resourceBalance(k)>=v)}
function saveCommittedAction(){try{localStorage.setItem(PDS_SAVE_KEY,JSON.stringify({...state,focus:null,selected:null}));return true;}catch(e){toast('No se pudo guardar automáticamente.');return false;}}
function costText(c){return Object.entries(c).filter(x=>x[1]).map(([k,v])=>({wood:'🪵',stone:'🪨',food:'🍞'}[k]+v)).join(' ')}

// 35.0: quest log uses the same local save and the game's medieval interface.
let questDialog=null,questTab='Historia',questRenderKey='';
function questTrack(k,n){window.PDSProgress?.track(state,k,n);}
function refreshQuestUI(){
 const P=window.PDSProgress;if(!P)return;
 const p=P.data(state),lv=P.level(p.xp),all=P.list(state),ready=all.filter(q=>q.ready).length;
 const nav=$('royalGoals');if(nav){const label='Misiones · Nv. '+lv.n+(ready?' ('+ready+')':'');if(nav.textContent!==label)nav.textContent=label;}
 if(!questDialog?.open)return;
 const key=JSON.stringify([p.xp,p.claimed,p.contracts,questTab,all.map(q=>[q.id,q.current,q.ready,q.locked])]);if(key===questRenderKey)return;questRenderKey=key;
 questDialog.querySelector('.quest-level').textContent='Nivel '+lv.n+' · '+p.xp+' XP total';
 const bar=questDialog.querySelector('progress');bar.max=lv.need;bar.value=lv.left;questDialog.querySelector('.quest-xp').textContent=lv.left+' / '+lv.need+' XP para el siguiente nivel';
 questDialog.querySelectorAll('[data-quest-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.questTab===questTab)));
 const list=questDialog.querySelector('.quest-list'),scroll=list.scrollTop;list.replaceChildren();
 for(const q of all.filter(q=>q.group===questTab)){
  const row=document.createElement('article');row.className='quest-row'+(q.ready?' ready':'')+(q.claimed?' claimed':'');
  const h=document.createElement('strong');h.textContent=q.name;const d=document.createElement('p');d.textContent=q.desc;
  const meter=document.createElement('progress');meter.max=q.goal;meter.value=Math.min(q.goal,q.claimed?q.goal:q.current);
  const meta=document.createElement('small');meta.textContent=(q.claimed?'Completada':Math.min(q.goal,q.current)+' / '+q.goal)+' · '+q.xp+' XP · '+q.gold+' oro';
  const btn=document.createElement('button');btn.type='button';btn.disabled=!q.ready;btn.textContent=q.claimed?'Reclamada':q.locked?'Nivel '+q.min+' requerido':q.ready?'Reclamar recompensa':'En progreso';
  btn.onclick=()=>{const result=P.claim(state,q.id,saveCommittedAction);if(!result.ok){toast(result.reason);return;}log('Misión completada: '+result.q.name+' · +'+result.q.xp+' XP · +'+result.q.gold+' oro');update();toast(result.levelUp?'¡Nivel '+result.level+' alcanzado!':'Recompensa recibida: '+result.q.gold+' oro');};
  row.append(h,d,meter,meta,btn);list.append(row);
 }
 list.scrollTop=scroll;
}
function openQuestLog(){
 if(!window.PDSProgress){openPanel('goals');return;}
 if(!questDialog){const d=document.createElement('dialog');d.id='pds-quest-dialog';d.setAttribute('aria-labelledby','pds-quest-title');d.innerHTML='<div class="quest-header"><h2 id="pds-quest-title">Misiones del Sol</h2><button type="button" class="quest-close" aria-label="Cerrar">✕</button></div><section class="quest-rank"><strong class="quest-level"></strong><progress max="100" value="0"></progress><small class="quest-xp"></small></section><nav class="quest-tabs"><button data-quest-tab="Historia">Historia</button><button data-quest-tab="Encargos">Encargos</button></nav><section class="quest-list"></section>';
 d.querySelector('.quest-close').onclick=()=>d.close();d.querySelectorAll('[data-quest-tab]').forEach(b=>b.onclick=()=>{questTab=b.dataset.questTab;questRenderKey='';refreshQuestUI();});d.addEventListener('keydown',e=>e.stopPropagation());document.body.append(d);questDialog=d;
 }
 if(!questDialog.open)questDialog.showModal();questRenderKey='';refreshQuestUI();
}
function update(){state.grain??=0;state.flour??=0;let supply=$('supply');if(supply)supply.textContent='🌾 Grano: '+state.grain+' · Harina: '+state.flour+' · Clima: '+weatherName();state.milestones??={};for(let [id,label,ok,reward] of [['village','Aldea fundada',state.pop>=15,30],['trade','Centro comercial',count('market')>0,50],['territory','Nuevas tierras',state.land.length>=3,80],['capital','Capital del Sol',state.pop>=40&&state.tech>=3,150]])if(ok&&!state.milestones[id]){state.milestones[id]=true;state.gold+=reward;log(label+' · recompensa: '+reward+' oro')}let overview=$('overview');if(overview)overview.textContent='Almacén: '+storageLimit()+' por recurso · '+Object.keys(state.milestones).length+'/4 hitos · Bienestar '+state.happiness+'%';defenseHUD();refreshLand();inspect();renderShop();
 $('kingdom').textContent=`Oro: ${state.gold} · Bienestar: ${state.happiness}% · Viviendas: ${state.pop}/${housing()} · Tecnología: ${state.tech}/3 · Edificios conectados: ${state.buildings.filter(connected).length}`;
 const goals=[['Aldea próspera',state.pop>=20],['Economía estable',count('farm')>=3&&count('market')>=1],['Centro cívico',count('church')>=1&&state.tech>=2],['Capital del Sol',state.pop>=40&&state.gold>=200&&state.tech===3]];
 $('goals').innerHTML=goals.map(([n,ok])=>(ok?'✓ ':'○ ')+n).join('<br>')+(goals.every(g=>g[1])?'<br><strong>¡Reino consolidado!</strong>':'');

 $('day').textContent='Día '+state.day;
 let year=Math.floor((state.day-1)/16)+1,season=['Primavera','Verano','Otoño','Invierno'][Math.floor(((state.day-1)%16)/4)];
 $('season').textContent='· '+season+' · Año '+year+' · '+(state.day%4===0?'Noche':'Día');
 $('resources').innerHTML=[['🟡','Oro','gold'],['🪵','Madera','wood'],['🪨','Piedra','stone'],['🍞','Alimentos','food'],['👥','Población','pop'],['🧑‍🌾','Empleados','jobs']].map(([e,n,k])=>`<div class="res">${e} ${n}<b>${k==='gold'?state.gold:k==='jobs'?employment().assigned+'/'+employment().capacity:k==='pop'?state.pop+'/'+housing():state.res[k]}</b></div>`).join('');
 document.querySelectorAll('.build').forEach(b=>{b.disabled=!canAfford(defs[b.dataset.type].cost)});
 refreshQuestUI();draw();
}

function royalBuildingArt(k){
 if(k==='farm'&&window.PDSFarm?.artReady)return '<img alt="Granja" src="./granja-35.webp" style="display:block;width:100%;height:100%;object-fit:contain">';
 if(k==='castle'&&castleArtURL)return '<img alt="Ayuntamiento" src="'+castleArtURL+'" style="display:block;width:100%;height:100%;object-fit:contain">';
 if(k==='garden'&&gardenArtURL)return '<img alt="Jardín" src="'+gardenArtURL+'" style="display:block;width:100%;height:100%;object-fit:contain;image-rendering:auto">';
 const artwork=window.PDSBuildingArt?.supported.has(k)&&window.PDSBuildingArt.create(k,...sizes[k]);if(artwork){artwork.url??=artwork.canvas.toDataURL('image/png');return '<img alt="'+defs[k].name+'" src="'+artwork.url+'" style="display:block;width:100%;height:100%;object-fit:contain">';}
 const palette={hut:'#795035',manor:'#355571',lumber:'#654931',warehouse:'#785431',bakery:'#9b5134',market:'#a13d32',church:'#72604d',barracks:'#3e5875',windmill:'#9b4d34'};
 const base='<path d="M9 63 55 42 111 64 65 88Z" fill="#687d40" stroke="#46512b" stroke-width="1.4"/><path d="M15 65 55 48 103 65 65 82Z" fill="#b7a078" opacity=".8"/>';
 const house=(x,y,w,h,roof)=>'<g transform="translate('+x+' '+y+')"><path d="M0 20 '+w/2+' 0 '+w+' 20 '+w/2+' 40 0 20Z" fill="#cbb386"/><path d="M0 20 '+w/2+' 40 '+w/2+' '+(40+h)+' 0 '+(20+h)+'Z" fill="#e3caa0" stroke="#695039"/><path d="M'+w/2+' 40 '+w+' 20 '+w+' '+(20+h)+' '+w/2+' '+(40+h)+'Z" fill="#ac906a" stroke="#695039"/><path d="M-5 22 '+(w/4)+' -13 '+(w*0.77)+' -32 '+(w+5)+' 20 '+w/2+' 44Z" fill="'+roof+'" stroke="#433021" stroke-width="1.5"/><path d="M'+w/4+' -13 '+w/2+' 44 '+(w+5)+' 20" fill="none" stroke="#ceae7e" stroke-opacity=".45"/><path d="M4 28 '+(w/2-3)+' 44 M'+w/2+' 45 '+(w-4)+' 28" stroke="#654931" stroke-width="2"/><path d="M'+w*.16+' '+(30+h*.35)+' l8 4 v12 l-8 -4Z" fill="#503726"/><path d="M'+w*.66+' 43 l9 -4 v8 l-9 4Z" fill="#394c4b" stroke="#6b5236"/></g>';
 let a=base;
 if(k==='farm'){for(let i=0;i<5;i++)a+='<path d="M'+(18+i*8)+' '+(63-i*3.7)+' l43 18 4 -2 -43 -18Z" fill="'+(i%2?'#bda34d':'#d0ae4b')+'" stroke="#72512b"/>';}
 else if(k==='road'){a+='<path d="M9 63 24 56 105 64 65 88 52 82 88 65Z" fill="#b9aa91" stroke="#88795d"/>'; }
 else if(k==='garden'){for(let i=0;i<4;i++)for(let j=0;j<3;j++)a+='<circle cx="'+(24+i*16+j*5)+'" cy="'+(62-i*3+j*5)+'" r="5" fill="'+['#e3b75b','#c95046','#f3dfa8'][(i+j)%3]+'" stroke="#4b7136" stroke-width="2"/>';}
 else if(k==='fountain'){a+='<ellipse cx="60" cy="67" rx="25" ry="12" fill="#a89e88" stroke="#665b49"/><ellipse cx="60" cy="64" rx="20" ry="8" fill="#5696ad"/><path d="M57 64V38h6v26" fill="#d3c6aa"/><ellipse cx="60" cy="38" rx="11" ry="5" fill="#aab4a5"/>';}
 else if(k==='wall'||k==='gate'||k==='tower'){a+='<path d="M30 61V29h8v-7h8v7h8v-7h8v7h8v-7h8v7h8v32L60 76Z" fill="#b5ae97" stroke="#655b48"/><path d="M30 41 60 54 86 41M30 51 60 64 86 51M60 30V76" stroke="#817866" fill="none"/>';if(k==='gate')a+='<path d="M46 68V53q14-18 27 0v15" fill="#473225"/>';if(k==='tower')a+='<path d="M72 22V5l21 7-21 7" fill="#9f392c" stroke="#c4a05c"/>';}
 else if(k==='quarry'||k==='goldmine'){for(let i=0;i<5;i++)a+='<path d="M'+(23+i*12)+' '+(66-i%2*10)+' l8 -18 12 7 4 12 -10 7Z" fill="'+(k==='goldmine'&&i%2?'#d1a14a':'#9c9b90')+'" stroke="#615b50"/>';}
 else{a+=house(k==='manor'||k==='barracks'?22:27,k==='manor'?34:38,k==='manor'||k==='barracks'?72:64,k==='manor'?24:20,palette[k]||'#805239');if(k==='windmill')a+='<g stroke="#ead6a4" stroke-width="5"><path d="M61 25 39 5M61 25 83 45M61 25 83 5M61 25 39 45"/></g><circle cx="61" cy="25" r="4" fill="#67472a"/>';if(k==='church')a+='<path d="M62 10v-9m-5 4h10" stroke="#bd9b57" stroke-width="2"/>';}
 return '<svg viewBox="0 0 120 94" aria-hidden="true">'+a+'</svg>';
}

function makeButtons(){
 const categories={Viviendas:['hut','manor'],Producción:['farm','lumber','quarry','goldmine','windmill','bakery'],Defensas:['wall','tower','gate','barracks'],Caminos:['road'],Especiales:['market','church','warehouse','garden','fountain']};const icons={wood:'🪵',stone:'🪨',food:'🌾',gold:'🪙'};function footprint(k){let [w,h]=sizes[k];return '<svg viewBox="0 0 100 78" aria-hidden="true"><g transform="translate('+ (50-(w-h)*9) +' 8)">'+Array.from({length:w*h},(_,i)=>{let x=i%w,y=Math.floor(i/w),px=(x-y)*9,py=(x+y)*7;return '<path d="M'+px+' '+py+' l9 7 -9 7 -9 -7 Z" fill="#657c4c" stroke="#c4b17a" stroke-width=".7"/>'}).join('')+'<text x="'+((w-h)*9)+'" y="'+((w+h)*3.5+5)+'" text-anchor="middle" font-size="22">'+defs[k].emoji+'</text></g></svg>'} $('catalogTabs').innerHTML=Object.keys(categories).map((n,i)=>'<button class="catalogTab" aria-pressed="'+(i===0)+'" data-category="'+n+'">'+n+'</button>').join('');$('buildings').innerHTML=Object.entries(categories).flatMap(([category,keys])=>keys.map(k=>{let d=defs[k],[w,h]=sizes[k];return '<button class="build" data-type="'+k+'" data-category="'+category+'" '+(category!=='Viviendas'?'hidden':'')+' title="'+d.desc+'"><div class="footprint">'+royalBuildingArt(k)+'</div><strong>'+d.name+'</strong><span class="dimensions">'+w+' × '+h+' · '+w*h+' casillas</span><div class="catalogCosts">'+Object.entries(d.cost).filter(([k,v])=>v>0).map(([k,v])=>'<span title="'+k+'">'+icons[k]+ ' '+v+'</span>').join('')+'</div></button>'})).join('');document.querySelectorAll('.catalogTab').forEach(tab=>tab.onclick=()=>{document.querySelectorAll('.catalogTab').forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));document.querySelectorAll('.build').forEach(b=>b.hidden=b.dataset.category!==tab.dataset.category)}); document.querySelectorAll('.build').forEach(b=>b.onclick=()=>{
  landMode=false;state.focus=null;state.selected=b.dataset.type;refreshLand();inspect();document.querySelectorAll('.build').forEach(x=>x.classList.toggle('active',x===b));
  $('details').innerHTML='<strong>'+defs[state.selected].name+'</strong><br>'+defs[state.selected].desc+'<br><br>Coste: '+costText(defs[state.selected].cost)+'. Superficie: '+sizes[state.selected].join(' × ')+' casillas. Haz clic para colocar.';
 });
}
function terrain(x,y){if(state.cutTrees?.[x+','+y])return 'grass';
 if(Math.abs(x-50)<13&&Math.abs(y-50)<13)return 'grass';
 const river=18+6*Math.sin(y/13)+3*Math.sin(y/5);
 if((x-85)**2/90+(y-22)**2/55<1)return 'water';
 if(Math.abs(x-river)<2.1)return 'grass';
 const forest=Math.sin(x/7)*Math.cos(y/9)+.55*Math.sin((x+y)/5);
 const hash=((x*73856093^y*19349663)>>>0)%100;
 return (forest>.35&&hash<64)||hash<3?'tree':'grass';
}
let showGrid=false,landMode=false,chosenLand=12;
const T=THREE, scene=new T.Scene();scene.background=new T.Color(0xb4c8d1);scene.fog=new T.Fog(0xb4c8d1,155,235);
const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const camera=new T.OrthographicCamera(-16,16,16,-16,.1,350), target=new T.Vector3(50,0,50);let angle=Math.PI/4,dist=32,pitch=Math.PI/6;
let viewW=0,viewH=0,viewDist=0;function syncMapCamera(w,h){if(w<=0||h<=0)return false;const half=dist*Math.tan(Math.PI/8);if(w!==viewW||h!==viewH){renderer.setSize(w,h,false);viewW=w;viewH=h;viewDist=0;}if(viewDist!==dist){camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();viewDist=dist;}const radius=110;camera.position.set(target.x+Math.sin(angle)*radius*Math.cos(pitch),radius*Math.sin(pitch),target.z+Math.cos(angle)*radius*Math.cos(pitch));camera.lookAt(target);camera.updateMatrixWorld();return true;}
const sun=new T.DirectionalLight(0xffe5bc,2.3);sun.position.set(30,55,25);sun.castShadow=true;sun.shadow.bias=-.00015;sun.shadow.normalBias=.03;sun.shadow.radius=3;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,far:120});scene.add(sun,sun.target,new T.HemisphereLight(0xffefd6,0x7e855e,2.05));
const surfaceMaps=new Map();function surface(kind){if(surfaceMaps.has(kind))return surfaceMaps.get(kind);let cv=document.createElement('canvas');cv.width=cv.height=256;let a=cv.getContext('2d'),seed=71;function rand(){seed=seed*16807%2147483647;return seed/2147483647}a.fillStyle='#aaa';a.fillRect(0,0,256,256);if(kind==='stone'||kind==='roof'){let h=kind==='stone'?32:16,w=kind==='stone'?64:32;for(let y=0;y<256;y+=h)for(let x=-w;x<256;x+=w){let xx=x+(y/h%2)*w/2,v=170+Math.floor(rand()*65);a.fillStyle='rgb('+v+','+v+','+v+')';a.fillRect(xx+1,y+1,w-2,h-2);a.fillStyle='#eeeeee';a.fillRect(xx+2,y+2,w-4,2);a.fillStyle='#999999';a.fillRect(xx+2,y+h-3,w-4,2)}}else{a.fillStyle='#ddd';a.fillRect(0,0,256,256);if(kind==='wood')for(let x=0;x<256;x+=32){a.fillStyle='#999';a.fillRect(x,0,2,256);for(let j=0;j<10;j++){a.fillStyle='rgba(90,90,90,.15)';a.fillRect(x+rand()*30,rand()*220,1,20+rand()*70)}}}for(let i=0;i<7000;i++){a.fillStyle=rand()>.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.09)';a.fillRect(rand()*256,rand()*256,1+rand()*3,1+rand()*3)}let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;surfaceMaps.set(kind,t);return t}const mat=new Map();function material(c){if(!mat.has(c)){let kind=[0xaaa79b,0xd0c0a1,0xa99e88,0xc2b49a,0x8e8270,0x9c9078,0xd2c3a3,0xb4ac99,0x857e72,0x9c9d93].includes(c)?'stone':[0x503725,0x876342,0x98734a,0x80613d,0x5c3924].includes(c)?'wood':[0xe0c9a0].includes(c)?'plaster':[0x743c30,0x984b36,0x776044,0x536b66,0xa35c3d,0x98704a,0x6b817a,0x485e73,0x9b7942,0x685746,0x46505b,0x8c402c,0xa45c36,0x69513b,0x8b5a38].includes(c)?'roof':null;let t=kind?surface(kind):null;const tint=new T.Color(c);if(kind==='roof')tint.lerp(new T.Color(0xb77b55),.16);else if(kind==='wood')tint.lerp(new T.Color(0xad8051),.24);else if(kind==='stone')tint.lerp(new T.Color(0xd2bda0),.22);else if(kind==='plaster')tint.lerp(new T.Color(0xf4dfb8),.22);mat.set(c,new T.MeshStandardMaterial({color:tint,roughness:1,metalness:0,map:t,bumpMap:t,bumpScale:kind==='stone'?.022:.012}))}return mat.get(c)}
function mesh(g,geo,c,x,y,z){let m=new T.Mesh(geo,material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function box(g,x,y,z,w,h,d,c){return mesh(g,new T.BoxGeometry(w,h,d),c,x,y+h/2,z)}
function cyl(g,x,y,z,r,h,c,r2=r,n=12){return mesh(g,new T.CylinderGeometry(r2,r,h,n),c,x,y+h/2,z)}
function roof(g,x,y,z,w,d,h,c){let sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.closePath();let geo=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:1,steps:1});let uv=geo.attributes.uv,pos=geo.attributes.position,norm=geo.attributes.normal;for(let i=0;i<uv.count;i++){const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i);if(Math.abs(norm.getZ(i))>.6)uv.setXY(i,(px+w/2)/Math.max(w,.01),py/Math.max(h,.01));else uv.setXY(i,pz/Math.max(d,.01),py/Math.max(h,.01));}let m=mesh(g,geo,c,x,y,z-d/2);for(let s of [-1,1]){let e=box(g,x+s*w/2,y-.035,z,.09,.09,d+.12,0x503725);for(let i=1;i<6;i++){let f=i/6;box(g,x+s*w/2*(1-f),y+h*f,z,.035,.035,d+.035,c)}}box(g,x,y+h,z,.10,.065,d+.09,c);return m}
const stone=0xaaa79b,wood=0x503725,plaster=0xe0c9a0,red=0x8c402c;
function house(g,x,z,w,d,h,c=red){box(g,x,0,z,w+.12,.16,d+.12,0x8e8270);box(g,x,0,z,w,h,d,plaster);roof(g,x,h,z,w+.25,d+.25,.65,c);for(let i of [-1,1]){box(g,x+i*w*.38,0,z+d/2,.09,h,.07,wood);box(g,x+i*w*.24,h*.53,z+d/2,.24,.27,.08,0x29343b)}box(g,x,h*.45,z+d/2,w,.09,.07,wood);box(g,x,0,z+d/2,.28,.65,.08,wood);box(g,x+w*.25,h+.2,z,.2,.55,.2,stone);box(g,x+w*.25,h+.75,z,.28,.09,.28,0x655b50);for(let s of [-1,1]){let beam=box(g,x+s*w*.24,h*.47,z+d/2+.045,.065,h*.48,.065,wood);beam.rotation.z=s*.65;box(g,x+s*w*.24,h*.49,z+d/2+.08,.31,.06,.16,0x80613d);box(g,x+s*w*.24,h*.65,z+d/2+.06,.035,.25,.05,0xd7bd89)}for(let j=0;j<5;j++)box(g,x, h+.65,z-d/2+j*d/4,.07,.045,.07,0x59362b);box(g,x,0,z+d/2+.13,.46,.08,.28,stone);for(let side of [-1,1]){box(g,x+side*w/2,0,z,.08,h,.09,wood);for(let k of [-1,1]){box(g,x+side*(w/2+.025),h*.48,z+k*d*.24,.06,.32,.32,0x473a2c);box(g,x+side*(w/2+.06),h*.52,z+k*d*.24,.045,.23,.23,0x78919a)}box(g,x+side*w/2,h*.42,z,.08,.08,d,wood)}box(g,x,h*.42,z-d/2,w,.08,.08,wood)}
function tower(g,x,z,r,h){cyl(g,x,0,z,r,h,stone);cyl(g,x,h,z,r*1.15,.22,stone);for(let i=0;i<8;i++){let a=i*Math.PI/4;box(g,x+Math.cos(a)*r,h+.22,z+Math.sin(a)*r,.25,.35,.25,stone)}}
function archWindow(g,x,y,z,w,h){let sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h-w/2);sh.absarc(0,h-w/2,w/2,0,Math.PI,false);sh.closePath();mesh(g,new T.ShapeGeometry(sh),0x263a40,x,y,z);box(g,x,y-.055,z+.025,w+.12,.07,.12,0xb5a58a);box(g,x,y,z+.025,.035,h*.86,.035,0x887453)}function architecturalDetails(g,b,w,d){let x=w/2,z=d/2;switch(b.type){case 'castle':for(let j of [1.2,2.5,3.8])archWindow(g,j,2.35,4.29,.28,.55);break;case 'church':archWindow(g,x,.55,z+1.26,.65,.85);box(g,x,0,z+1.29,.42,.5,.07,0x503725);break;case 'barracks':case 'warehouse':case 'bakery':case 'manor':case 'hut':{let f=b.type==='hut'?.76:b.type==='manor'?1.1:b.type==='barracks'?1.05:b.type==='warehouse'?1.275:1.2;let ww=b.type==='hut'?1.55:b.type==='barracks'?3.5:2.5;for(let s of [-1,1]){box(g,x+s*ww*.25,.48,z+f+.07,.34,.05,.15,0x80613d);box(g,x+s*ww*.25,.53,z+f+.08,.28,.035,.13,0x596b36)}break}case 'market':for(let i=0;i<2;i++)for(let j=0;j<2;j++){let a=.8+i*1.4,k=.8+j*1.4;for(let q=0;q<3;q++)mesh(g,new T.SphereGeometry(.09,7,5),[0xa45437,0xb9a34b,0x71884a][q],a-.24+q*.23,.56,k+.1)}break;case 'windmill':archWindow(g,x,.5,z+.69,.27,.43);break;case 'tower':cyl(g,x,0,z,.86,.18,0x8e8270);break;case 'wall':box(g,x,0,z,1,.12,.79,0x8e8270);break;case 'gate':box(g,.25,0,z,.48,.16,.9,0x8e8270);box(g,1.75,0,z,.48,.16,.9,0x8e8270);break;case 'quarry':for(let i=0;i<4;i++)mesh(g,new T.DodecahedronGeometry(.12,0),0xb4ac99,.25+i*.6,.15,2.1);break;case 'lumber':for(let i=0;i<3;i++)box(g,1,.12+i*.09,2.4,1.15,.065,.22,0x98734a);break;case 'farm':for(let i=0;i<5;i++)box(g,.15,0,.4+i*.65,.07,.3,.07,0x503725);break;case 'fountain':for(let i=0;i<8;i++){let a=i*Math.PI/4;box(g,x+Math.cos(a)*.78,.18,z+Math.sin(a)*.78,.19,.10,.19,0xb4ac99)}break;case 'garden':for(let i=0;i<4;i++){let a=i*Math.PI/2;let m=box(g,x+Math.cos(a)*.91,.03,z+Math.sin(a)*.91,.1,.1,1.8,0x8e8270);m.rotation.y=a}break;case 'road':{let m=box(g,.5,.035,.5,.92,.012,.92,0x857e72);break}}}
/* 32.9.11: Garden artwork, one cached transparent texture shared by every plot. */
let gardenArtTexture=null,gardenArtURL='';
let gardenArtSettled=false,castleArtSettled=false;
let initialArtReady=false;
const initialArtOverlay=document.getElementById('initialGameLoader');
function revealInitialGame(){if(initialArtReady)return;initialArtReady=true;document.documentElement.classList.remove('game-loading');initialArtOverlay?.remove();}
const gardenArtImage=new Image();gardenArtImage.decoding='async';gardenArtImage.fetchPriority='low';
gardenArtImage.onload=()=>{
 try{
  const n=1024,cv=document.createElement('canvas');cv.width=cv.height=n;
  const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(gardenArtImage,0,0,n,n);
  const im=ctx.getImageData(0,0,n,n),p=im.data;
  // The original JPG background and its guide grid are pale mint green.
  // Preserve dark foliage, lime leaves, flowers, stone, and the original base.
  for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];
   if(r>=105&&g>=145&&b>=100&&g-r>=18&&g-b>=12&&b>=r*.84&&g>r*1.10)p[i+3]=0;
    // Strip the original illustration's baked green grid/shadow below the stone rim,
    // but leave the actual garden floor, flowers, stones, and tree intact.
    const px=(i/4)%n/n,py=Math.floor(i/4/n)/n;
    if(py>.890-.60*Math.abs(px-.5)&&g>r*1.08&&g>b*1.02)p[i+3]=0;
  }
  ctx.putImageData(im,0,0);gardenArtURL=cv.toDataURL('image/png');
  gardenArtTexture=new T.CanvasTexture(cv);gardenArtTexture.colorSpace=T.SRGBColorSpace;gardenArtTexture.magFilter=T.NearestFilter;gardenArtTexture.minFilter=T.LinearMipmapLinearFilter;gardenArtTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  for(const el of document.querySelectorAll('.build[data-type="garden"] .footprint'))el.innerHTML=royalBuildingArt('garden');
  if(state.focus?.type==='garden'&&!$('buildingPanel').hidden)$('bpIcon').innerHTML=royalBuildingArt('garden');
  last='';draw();
 }catch(err){console.warn('No se pudo preparar el sprite de jardín',err);}finally{gardenArtSettled=true;}
};
gardenArtImage.onerror=()=>{gardenArtSettled=true;console.warn('No se pudo cargar la imagen original del jardín');};
function afterVillagePaint(fn){requestAnimationFrame(()=>requestAnimationFrame(()=>{if(typeof requestIdleCallback==='function')requestIdleCallback(fn,{timeout:1200});else setTimeout(fn,80);}));}
gardenArtImage.fetchPriority='high';gardenArtImage.src='./Gemini_Generated_Image_7kj1xu7kj1xu7kj1.jpg?v=82';

/* Ayuntamiento 2.5D: original artwork, cached once. The logical 5x5 footprint
   and all gameplay state are still owned by the original castle definition. */
const castleViews=Array(4).fill(null);
let castleArtTexture=null,castleArtURL='',castleArtPixels=null,castleArtAspect=1;
// The source PNGs are presentation cards, not transparent sprites.
// Explicit per-view crop bounds exclude the headings and decorative card borders.
const castleCropRects=[[22,43,305,282,331,312],[35,33,285,286,337,302],[32,29,303,257,337,306],[50,36,277,289,366,322]];
function extractCastleView(img,index){
 const [l,t,r,b,ow,oh]=castleCropRects[index];
 const cv=document.createElement('canvas');
 cv.width=r-l;cv.height=b-t;
 const c=cv.getContext('2d',{willReadFrequently:true});
 c.drawImage(img,l*img.naturalWidth/ow,t*img.naturalHeight/oh,(r-l)*img.naturalWidth/ow,(b-t)*img.naturalHeight/oh,0,0,cv.width,cv.height);
 const w=cv.width,h=cv.height,im=c.getImageData(0,0,w,h),p=im.data;
 // Saturated brown architecture is the foreground; white/grey paper and grid lines are not.
 // Keep the largest connected foreground component, rather than the surrounding card.
 const mask=new Uint8Array(w*h),seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
 for(let i=0;i<w*h;i++){const k=i*4,rr=p[k],gg=p[k+1],bb=p[k+2];mask[i]=p[k+3]>32&&rr-bb>12&&rr>gg-5&&Math.min(rr,gg,bb)<225?1:0;}
 let best=[];
 for(let i=0;i<w*h;i++){if(!mask[i]||seen[i])continue;let head=0,tail=1;queue[0]=i;seen[i]=1;
  while(head<tail){const a=queue[head++],x=a%w,y=Math.floor(a/w);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=ny*w+nx;if(mask[j]&&!seen[j]){seen[j]=1;queue[tail++]=j;}}
  }if(tail>best.length)best=Array.from(queue.subarray(0,tail));
 }
 if(best.length<w*h*.08)throw Error('No se pudo aislar el edificio');
 const fg=new Uint8Array(w*h);for(const i of best)fg[i]=1;
 // Retain the antialiased outline and enclosed architectural details, but not the printed ground grid.
 const outside=new Uint8Array(w*h);let head=0,tail=0;
 function visit(x,y){if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;if(fg[i]||outside[i])return;outside[i]=1;queue[tail++]=i;}
 for(let x=0;x<w;x++){visit(x,0);visit(x,h-1);}for(let y=0;y<h;y++){visit(0,y);visit(w-1,y);}
 while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1);}
 let left=w,top=h,right=-1,bottom=-1;
 for(let i=0;i<w*h;i++){const k=i*4,x=i%w,y=Math.floor(i/w);if(outside[i]){p[k+3]=0;continue;}
 // Clear bright neutral openings (bell tower) without erasing cream-colored plaster.
 if(!fg[i]&&Math.min(p[k],p[k+1],p[k+2])>230&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<12){p[k+3]=0;continue;}
 left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
 c.putImageData(im,0,0);
 const out=document.createElement('canvas');out.width=right-left+1;out.height=bottom-top+1;out.getContext('2d').drawImage(cv,left,top,out.width,out.height,0,0,out.width,out.height);return out;
}
function finalizeCastleViews(clean){
 if(clean.some(v=>!v)){console.warn('Ayuntamiento: faltan vistas limpias; se conserva el modelo anterior');return;}
 const width=512,height=560;
 for(let i=0;i<4;i++){const source=clean[i],out=document.createElement('canvas');out.width=width;out.height=height;const c=out.getContext('2d',{willReadFrequently:true});
 // Every view occupies the same projected width and is centered on the same bottom anchor.
 const scale=Math.min((width-8)/source.width,(height-8)/source.height),dw=source.width*scale,dh=source.height*scale;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(source,(width-dw)/2,height-2-dh,dw,dh);
 const texture=new T.CanvasTexture(out);texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 castleViews[i]={texture,pixels:c.getImageData(0,0,width,height),aspect:width/height,url:out.toDataURL('image/png')};
 }
 const v=castleViews[0];castleArtTexture=v.texture;castleArtPixels=v.pixels;castleArtAspect=v.aspect;castleArtURL=v.url;
 for(const el of document.querySelectorAll('#pds-shop [data-item="castle"] .pds-art'))el.innerHTML=royalBuildingArt('castle');
 if(state.focus?.type==='castle'&&!$('buildingPanel').hidden)$('bpIcon').innerHTML=royalBuildingArt('castle');
 last='';draw();
}
(()=>{const clean=Array(4).fill(null);let finished=0;const done=()=>{if(++finished===4){try{finalizeCastleViews(clean);}finally{castleArtSettled=true;}}};for(let i=0;i<4;i++){const image=new Image();image.decoding='async';image.onload=()=>{try{clean[i]=extractCastleView(image,i);}catch(err){console.warn('Ayuntamiento vista '+(i+1),err);}finally{done();}};image.onerror=done;image.src='./Ayuntamiento-'+(i+1)+'.png?v=89';}})();
// Building sprites must not use the nearest corner's depth across their entire width.
// In WebGL2 use the projected ground outline to resolve occlusion per screen column.
const pdsDepthBufferSize=new T.Vector2();
function enableBuildingDepth(sprite){
 if(!renderer.capabilities.isWebGL2)return;
 const u={pdsFootprint:{value:Array.from({length:8},()=>new T.Vector2())},pdsViewportWidth:{value:1}};
 sprite.userData.footprintDepth=u;
 sprite.material.depthWrite=true;
 sprite.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  shader.fragmentShader='uniform vec2 pdsFootprint[8];\nuniform float pdsViewportWidth;\n'+shader.fragmentShader;
  const end=shader.fragmentShader.lastIndexOf('}');
  shader.fragmentShader=shader.fragmentShader.slice(0,end)+`
  float pdsX=gl_FragCoord.x/max(pdsViewportWidth,1.0)*2.0-1.0;
  float pdsMinX=1e6,pdsMaxX=-1e6;
  for(int i=0;i<8;i++){pdsMinX=min(pdsMinX,pdsFootprint[i].x);pdsMaxX=max(pdsMaxX,pdsFootprint[i].x);}
  pdsX=clamp(pdsX,pdsMinX,pdsMaxX);
  float pdsZ=1.0;
  for(int i=0;i<8;i++){
   vec2 a=pdsFootprint[i],b=pdsFootprint[(i+1)%8];
   if(pdsX>=min(a.x,b.x)-0.000001&&pdsX<=max(a.x,b.x)+0.000001){
    float dx=b.x-a.x;
    if(abs(dx)<0.000001)pdsZ=min(pdsZ,min(a.y,b.y));
    else pdsZ=min(pdsZ,mix(a.y,b.y,clamp((pdsX-a.x)/dx,0.0,1.0)));
   }
  }
  gl_FragDepth=clamp(pdsZ*0.5+0.5-0.000005,0.0,1.0);
  `+shader.fragmentShader.slice(end);
 };
 sprite.material.customProgramCacheKey=()=> 'pds-footprint-depth-v1';
}
function setBuildingDepth(sprite,g,w,d,kind,b){
 const u=sprite.userData.footprintDepth;if(!u)return;
 let outline;
 if(kind==='hut'){
  // The walls and entrance steps are the same outline as pedestrian-nav-342.
  outline=[[-.735,-.79],[.735,-.79],[.735,.59],[.33,.59],[.33,.84],[-.33,.84],[-.33,.59],[-.735,.59]];
  const t=buildingTurns(b)*Math.PI/2,c=Math.cos(t),sn=Math.sin(t);
  outline=outline.map(([x,z])=>[w/2+c*x+sn*z,d/2-sn*x+c*z]);
 }else{
  const inset=kind==='castle'?.04:.08,xx=w*inset,zz=d*inset;
  outline=[[xx,zz],[w-xx,zz],[w-xx,d-zz],[xx,d-zz]];
  while(outline.length<8)outline.push(outline[outline.length-1]);
 }
 const p=new T.Vector3();
 for(let i=0;i<8;i++){const [x,z]=outline[i];p.set(g.position.x+x,g.position.y+.025,g.position.z+z).project(camera);u.pdsFootprint.value[i].set(p.x,p.z);}
 u.pdsViewportWidth.value=renderer.getDrawingBufferSize(pdsDepthBufferSize).x;
}
function castleSprite(g,b,w,d){
 const view=castleViews[buildingTurns(b)]||castleViews[0]||castleViews.find(Boolean);
 const sprite=new T.Sprite(new T.SpriteMaterial({map:view.texture,transparent:true,alphaTest:.18,depthWrite:true,toneMapped:false}));
 enableBuildingDepth(sprite);sprite.center.set(.5,0);
 sprite.position.set(w/2,.03,d/2);
 sprite.scale.set(w*Math.SQRT2,w*Math.SQRT2/view.aspect,1);
 // Preserve the original artwork and ignore transparent margins when selecting.
 const raycast=sprite.raycast.bind(sprite);
 sprite.raycast=(ray,hits)=>{const temp=[];raycast(ray,temp);for(const hit of temp){if(hit.uv&&view.pixels){const {width,height,data}=view.pixels;const x=Math.max(0,Math.min(width-1,Math.floor(hit.uv.x*width))),y=Math.max(0,Math.min(height-1,Math.floor((1-hit.uv.y)*height)));if(data[(y*width+x)*4+3]<46)continue;}hits.push(hit);}};
 g.add(sprite);g.userData.castleSprite=sprite;g.userData.castleFootprint=[w,d];g.userData.castleAspect=view.aspect;
 return g;
}
function fitCastleSprites(){
 for(const g of structures.children){
  const sprite=g.userData.castleSprite;if(!sprite)continue;
  const [w,d]=g.userData.castleFootprint,y=g.position.y+.025;
  const pts=[[0,0],[w,0],[w,d],[0,d]].map(([x,z])=>new T.Vector3(g.position.x+x,y,g.position.z+z).project(camera));
  const minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x));
  const front=pts.reduce((a,p)=>p.y<a.y?p:a);
  const width=(maxX-minX)/camera.projectionMatrix.elements[0]*.88;
  sprite.scale.set(width,width/g.userData.castleAspect,1);
  // The bottom of the opaque building aligns with the front of its logical plot.
  const centerY=pts.reduce((sum,p)=>sum+p.y,0)/4;
  const anchor=new T.Vector3((minX+maxX)/2,front.y+(centerY-front.y)*.08,Math.max(-.9999,front.z-.00001)).unproject(camera);
  sprite.position.copy(anchor.sub(g.position));setBuildingDepth(sprite,g,w,d,'castle');
 }
}

function gardenSprite(g,x,z){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:gardenArtTexture,transparent:true,alphaTest:.42,depthWrite:true,toneMapped:false}));
 // Artwork base: left/right edges at 5%/95%, front stone tip at 87.5%.
 // Anchor the visible base in front of the terrain instead of cutting it at the old pivot.
 sprite.center.set(.5,.105);sprite.position.set(x,.04,z);sprite.material.depthWrite=false;
 g.add(sprite);g.userData.gardenArt=true;g.userData.gardenSprite=sprite;
 g.userData.gardenFootprint=[x*2,z*2];
 return g;
}
// Fit the artwork's ground diamond inside the actual projected plot, retaining its aspect ratio.
// Using the nearest plot depth avoids the terrain intersecting the front of the billboard.
function fitGardenSprites(){
 camera.updateMatrixWorld();
 const projection=camera.projectionMatrix.elements;
 for(const g of structures.children){
  const sprite=g.userData.gardenSprite;if(!sprite)continue;
  const [w,d]=g.userData.gardenFootprint, y=g.position.y+.045;
  const corners=[[0,0],[w,0],[w,d],[0,d]].map(([x,z])=>new T.Vector3(g.position.x+x,y,g.position.z+z));
  const pts=corners.map(v=>v.clone().project(camera));
  const depths=corners.map(v=>-v.clone().applyMatrix4(camera.matrixWorldInverse).z);
  if(depths.some(v=>v<=camera.near)){sprite.visible=false;continue}
  const nearest=depths.indexOf(Math.min(...depths)), depth=depths[nearest];
  const cx=pts.reduce((a,p)=>a+p.x,0)/4,cy=pts.reduce((a,p)=>a+p.y,0)/4;
  const sx=projection[0],sy=projection[5];
  const diamond=[[-.45,0],[0,.265],[.45,0],[0,-.265]];
  let scale=Infinity;
  for(let j=0;j<4;j++){
   const a=pts[j],b=pts[(j+1)%4],ex=b.x-a.x,ey=b.y-a.y;
   const cross=ex*(cy-a.y)-ey*(cx-a.x),sign=Math.sign(cross)||1;
   for(const [dx,dy] of diamond){
    const delta=sign*(ex*dy*sy-ey*dx*sx);
    if(delta< -1e-10)scale=Math.min(scale,Math.abs(cross)/-delta);
   }
  }
  if(!Number.isFinite(scale)||scale<=0){sprite.visible=false;continue}
  scale*=.96;
  sprite.visible=true;sprite.scale.set(scale,scale,1);
  const anchor=new T.Vector3(cx,cy-.280*scale*sy,Math.max(-.9999,pts[nearest].z-.00001)).unproject(camera);
  sprite.position.copy(anchor.sub(g.position));
 }
}

// Shared soft contact shadows and seamless cobblestone surfaces (34.0).
let contactShadowMaterial=null,roadSurfaceMaterial=null;
function contactShadow(g,x,z,w,d){
 if(!contactShadowMaterial){const cv=document.createElement('canvas');cv.width=cv.height=64;const ctx=cv.getContext('2d');const gradient=ctx.createRadialGradient(32,32,4,32,32,31);gradient.addColorStop(0,'rgba(39,31,19,.7)');gradient.addColorStop(.5,'rgba(39,31,19,.4)');gradient.addColorStop(1,'rgba(39,31,19,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);contactShadowMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:1,polygonOffset:true,polygonOffsetFactor:-1});}
 const sh=new T.Mesh(new T.PlaneGeometry(w,d),contactShadowMaterial);sh.rotation.x=-Math.PI/2;sh.position.set(x,.045,z);sh.raycast=()=>{};sh.userData.contactShadow=true;g.add(sh);return sh;
}
function cobbleRoad(g,b){
 if(!roadSurfaceMaterial){const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#81745e';ctx.fillRect(0,0,128,128);let seed=53;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};for(let row=0;row<8;row++){for(let col=-1;col<8;col++){const x=col*16+(row%2)*8,y=row*16,v=115+Math.floor(rnd()*49);ctx.beginPath();ctx.moveTo(x+2,y+1);ctx.lineTo(x+13,y+1);ctx.lineTo(x+15,y+4);ctx.lineTo(x+14,y+13);ctx.lineTo(x+11,y+15);ctx.lineTo(x+2,y+14);ctx.lineTo(x+1,y+10);ctx.closePath();ctx.fillStyle='rgb('+v+','+(v-5)+','+(v-14)+')';ctx.fill();ctx.strokeStyle='#6b6050';ctx.lineWidth=.7;ctx.stroke();ctx.fillStyle='rgba(222,210,185,.6)';ctx.fillRect(x+3,y+2,9,1);for(let j=0;j<7;j++){ctx.fillStyle=j%2?'rgba(58,49,39,.20)':'rgba(230,216,189,.25)';ctx.fillRect(x+3+rnd()*9,y+4+rnd()*7,1,1);}}}roadSurfaceMaterial=new T.MeshStandardMaterial({map:new T.CanvasTexture(cv),roughness:1,polygonOffset:true,polygonOffsetFactor:-1});roadSurfaceMaterial.map.colorSpace=T.SRGBColorSpace;roadSurfaceMaterial.map.anisotropy=4;}
 const geo=new T.PlaneGeometry(1,1,2,2);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,elevation(b.x+.5+p.getX(i),b.y+.5+p.getZ(i))-g.position.y+.025);geo.computeVertexNormals();const m=new T.Mesh(geo,roadSurfaceMaterial);m.position.set(.5,0,.5);m.receiveShadow=true;g.add(m);
}
// 34.1: 2D artwork shares the existing building footprint, selection and rotation.
const buildingArtTextures=new WeakMap();
function buildingArtView(b,phase=0){
 const [w,d]=buildingSize(b),yaw=angle-buildingTurns(b)*Math.PI/2;return (b.type==='farm'?window.PDSFarm?.artwork(yaw,pitch,w,d):null)||window.PDSBuildingArt?.create(b.type,w,d,yaw,pitch,b.level||1,phase);
}
function applyBuildingArt(sprite,art){
 if(!art||sprite.userData.art===art)return;
 let tex=buildingArtTextures.get(art);if(!tex){tex=new T.CanvasTexture(art.canvas);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;buildingArtTextures.set(art,tex);}
 sprite.material.map=tex;sprite.material.needsUpdate=true;sprite.scale.set(320/art.scale,320/art.scale,1);sprite.center.set(.5,1-art.anchorY);sprite.userData.art=art;
}
function newBuildingArtSprite(g,b,w,d){
 const art=buildingArtView(b);if(!art)return null;
 const sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,alphaTest:.25,depthWrite:true,toneMapped:false}));applyBuildingArt(sprite,art);enableBuildingDepth(sprite);
 sprite.position.set(w/2,.04,d/2);g.add(sprite);g.userData.buildingArtSprite=sprite;g.userData.buildingArtBuilding=b;g.userData.buildingArtFootprint=[w,d];
 const original=sprite.raycast.bind(sprite);sprite.raycast=(ray,hits)=>{const tmp=[];original(ray,tmp);const a=sprite.userData.art;if(!a)return;for(const hit of tmp){if(hit.uv){if(!a.pixels)a.pixels=a.canvas.getContext('2d').getImageData(0,0,320,320).data;const x=Math.max(0,Math.min(319,Math.floor(hit.uv.x*320))),y=Math.max(0,Math.min(319,Math.floor((1-hit.uv.y)*320)));if(a.pixels[(y*320+x)*4+3]<64)continue;}hits.push(hit);}};
 contactShadow(g,w/2,d/2,w*.80,d*.78);return g;
}
function fitNewBuildingSprites(){
 for(const g of structures.children){const sp=g.userData.buildingArtSprite;if(!sp)continue;const b=g.userData.buildingArtBuilding,[w,d]=g.userData.buildingArtFootprint;
 if(b.type==='windmill'&&!state.paused)sp.userData.phase=Math.floor(performance.now()/140)%8;
 const art=buildingArtView(b,sp.userData.phase||0);applyBuildingArt(sp,art);
 const y=g.position.y+.025,corners=[[0,0],[w,0],[w,d],[0,d]].map(([x,z])=>new T.Vector3(g.position.x+x,y,g.position.z+z).project(camera));
 const center=new T.Vector3(g.position.x+w/2,y,g.position.z+d/2).project(camera);const front=Math.min(...corners.map(p=>p.z));const anchor=new T.Vector3(center.x,center.y,Math.max(-.9999,front-.00001)).unproject(camera);sp.position.copy(anchor.sub(g.position));setBuildingDepth(sp,g,w,d,b.type,b);
 }
}
function model(b){let g=new T.Group(),[w,d]=buildingSize(b),x=w/2,z=d/2;let base=Math.max(...cells(b).map(p=>elevation(p.x+.5,p.y+.5)));g.position.set(b.x,base,b.y);if(b.type==='road'){cobbleRoad(g,b);return g;}if(b.type==='castle'){if(castleArtTexture){contactShadow(g,x,z,w*.90,d*.90);return castleSprite(g,b,w,d);}return g;}if(b.type==='garden')return gardenArtTexture?gardenSprite(g,x,z):g;const artModel=newBuildingArtSprite(g,b,w,d);if(artModel)return artModel;if(base>0&&b.type!=='road')box(g,x,-base,z,w,base,d,0x8e8270);let lv=b.level||1;switch(b.type){case 'bakery':house(g,x,z,2.5,2.4,1.5,0xa45c36);box(g,.45,0,2.5,.65,.8,.65,0x9c8a73);box(g,.45,.25,2.85,.35,.25,.06,0x4d3020);break;case 'warehouse':house(g,x,z,2.65,2.55,1.65,0x69513b);for(let i=0;i<4;i++)box(g,.35+i*.65,0,2.65,.48,.48,.48,0x98734a);break;case 'garden':box(g,x,0,z,w-.1,.07,d-.1,0x596b36);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let px=(i+.5)*w/4,pz=(j+.5)*d/4;cyl(g,px,.08,pz,.025,.24,0x39743a);mesh(g,new T.SphereGeometry(.09,6,5),[0xe7ba49,0xc95d75,0xf2e4b9][(i+j)%3],px,.35,pz)}break;case 'fountain':cyl(g,x,0,z,.85,.22,0x9c9d93);cyl(g,x,.22,z,.72,.05,0x4b9eb5);cyl(g,x,.27,z,.17,.8,0xaaa99c);cyl(g,x,.95,z,.38,.13,0xbdbbb0);mesh(g,new T.SphereGeometry(.12,8,6),0x86cce0,x,1.2,z);break;
case 'castle':{box(g,x,0,z,4.95,.22,4.95,0x9c9078);box(g,x,.22,z,3.5,2.8+lv*.3,3.5,0xd0c0a1);roof(g,x,3.02+lv*.3,z,3.8,3.8,1.3,0x743c30);for(let i of [.65,4.35])for(let j of [.65,4.35]){box(g,i,.22,j,.95,3.5+lv*.25,.95,0xa99e88);box(g,i,3.72+lv*.25,j,1.15,.2,1.15,0xd2c3a3);roof(g,i,3.92+lv*.25,j,1.3,1.3,.85,0x743c30);for(let k=0;k<3;k++)box(g,i,.4+k*.95,j+.49,.96,.07,.04,0x847c6c)}for(let i of [1.3,3.7]){box(g,i,1.55,4.27,.5,.85,.1,0x6b5035);box(g,i,1.65,4.33,.32,.62,.06,0x243b43);box(g,i,1.9,4.37,.36,.055,.04,0xc7a66b);box(g,i,1.65,4.37,.055,.62,.04,0xc7a66b)}box(g,x,.22,4.32,1.25,1.7,.16,0x5c3924);for(let i of [1.78,3.22])box(g,i,.22,4.39,.18,1.95,.23,0xe0d1b2);box(g,x,2.17,4.4,1.65,.22,.25,0xe0d1b2);roof(g,x,2.39,4.42,1.8,.45,.42,0x743c30);for(let i=0;i<3;i++)box(g,x,i*.07,4.78-i*.15,1.65,.07,.5,stone);for(let i of [1.15,3.85]){box(g,i,2.48,4.4,.45,.85,.06,0x9c292c);box(g,i,2.83,4.44,.22,.22,.04,0xe3b94f)}box(g,x,4+lv*.3,z,.07,1.5,.07,wood);box(g,x+.42,5+lv*.3,z,.85,.55,.05,0xd5a437);break;}
case 'hut':house(g,x,z,1.55,1.5,1.15,[0xa35c3d,0x98704a,0x6b817a][(b.x+b.y)%3]);for(let j=0;j<3;j++)cyl(g,.23,0,.4+j*.35,.09,.25,0x876342);break;
case 'manor':house(g,x,z,2.5,2.2,1.9,0x485e73);box(g,x,0,z+1.2,1.1,.3,.5,stone);for(const a of [x-.65,x+.65]){box(g,a,1.32,z+1.13,.4,.43,.065,0x503725);box(g,a,1.38,z+1.17,.28,.29,.04,0xa1b4b5);box(g,a,1.50,z+1.20,.035,.24,.03,wood);}break;
case 'farm':box(g,x,0,z,3.8,.07,3.8,0x79512c);for(let i=0;i<7;i++){box(g,.35+i*.47,.07,1.4,.26,.08,2.5,0x604127);for(let j=0;j<7;j++){let xx=.35+i*.47,zz=.25+j*.35;cyl(g,xx,.12,zz,.035,.28,0x9c923d);mesh(g,new T.SphereGeometry(.09,5,4),0xd9b950,xx,.42,zz)}}house(g,3,3.2,1.2,1.1,.85,0x9b7942);for(let i=0;i<5;i++)box(g,.2+i*.7,0,3.85,.08,.45,.08,wood);box(g,1.6,.25,3.85,2.9,.08,.08,wood);break;
case 'market':for(let i=0;i<2;i++)for(let j=0;j<2;j++){let a=.8+i*1.4,k=.8+j*1.4;for(let u of [-.43,.43])for(let v of [-.43,.43])box(g,a+u,0,k+v,.07,1.05,.07,wood);box(g,a,.3,k,.9,.18,.65,wood);for(let q=0;q<5;q++)box(g,a-.48+q*.24,1.05,k,.24,.08,1.15,q%2?plaster:0xa33b35)}break;
case 'church':box(g,x,0,z,1.65,1.65,2.5,stone);roof(g,x,1.65,z,1.85,2.65,.8,0x46505b);box(g,x,0,.65,.85,2.9,.85,stone);cyl(g,x,2.9,.65,.65,1.2,0x46505b,0,4);break;
case 'windmill':cyl(g,x,0,z,.7,2.4,plaster,.45);cyl(g,x,2.4,z,.7,.8,red,0);let blades=new T.Group();blades.position.set(x,1.9,z+.72);g.add(blades);for(let i=0;i<4;i++){let m=box(blades,0,0,0,.23,1.2,.07,wood);m.rotation.z=i*Math.PI/2;m.position.set(-Math.sin(i*Math.PI/2)*.6,Math.cos(i*Math.PI/2)*.6,0)}g.userData.blades=blades;break;
case 'lumber':house(g,1,1,1.6,1.5,1.15,0x536b66);for(let i=0;i<5;i++){let m=cyl(g,2.3,.15,.4+i*.45,.16,1.1,wood);m.rotation.z=Math.PI/2}for(let a of [.35,1.65])for(let z of [1.85,2.75])box(g,a,0,z,.1,1.05,.1,wood);roof(g,1,1.05,2.3,1.6,1.15,.35,0x8b5a38);box(g,1,.35,2.3,1.15,.12,.5,wood);break;
case 'goldmine':{box(g,x,0,z,2.8,.12,2.8,0x857e72);for(let i=0;i<9;i++){let xx=.45+i%3*.75,zz=.45+Math.floor(i/3)*.55;mesh(g,new T.DodecahedronGeometry(.38+(i%3)*.09),0xaaa79b,xx,.35,zz);if(i%2===0)mesh(g,new T.DodecahedronGeometry(.13),0xd7ad43,xx+.18,.53,zz+.2)}box(g,x,.12,1.35,1.3,1.15,.85,0x503725);box(g,x,.12,1.8,.85,.85,.08,0x242a29);for(let s of [-1,1])box(g,x+s*.51,.12,1.9,.14,1.15,.17,0x876342);box(g,x,1.2,1.9,1.3,.17,.22,0x876342);roof(g,x,1.3,1.4,1.55,1.3,.48,0x69513b);for(let s of [-1,1])box(g,x+s*.25,.13,2.38,.065,.045,1.1,0x655b50);for(let k=0;k<5;k++)box(g,x,.1,1.95+k*.2,.72,.055,.08,0x503725);box(g,2.48,.12,2.45,.55,.4,.55,0x98734a);mesh(g,new T.DodecahedronGeometry(.19),0xd7ad43,2.48,.58,2.45);break;}
case 'quarry':box(g,x,0,z,2.8,.12,2.8,0x9b917b);for(let i=0;i<3;i++)box(g,.35+i*.8,0,2.65,.55,.35,.45,0xb4ac99);for(let a of [.25,2.75])box(g,a,0,.3,.13,1.6,.13,wood);box(g,1.5,1.5,.3,2.65,.15,.15,wood);for(let i=0;i<9;i++)mesh(g,new T.DodecahedronGeometry(.28+(i%3)*.12,0),[0xb4ac99,0xaaa79b,0x9c9078][i%3],.5+i%3,.3,.5+Math.floor(i/3));break;
case 'barracks':house(g,x,z,3.5,2.1,1.5,0x685746);box(g,x,0,2.7,2.8,.15,.45,stone);for(const a of [.45,w-.45]){box(g,a,.12,2.6,.11,1.9,.11,wood);box(g,a,.95,2.64,.38,.65,.07,0x607a91);box(g,a,1.22,2.69,.26,.07,.035,0xd5b16a);}break;
case 'tower':tower(g,x,z,.78,3.3);break;
case 'gate':box(g,.25,0,.5,.45,1.9,.8,stone);box(g,1.75,0,.5,.45,1.9,.8,stone);box(g,1,1.4,.5,1.6,.5,.8,stone);break;
case 'wall':box(g,.5,0,.5,1,1.3,.65,stone);for(let i=0;i<3;i++)box(g,.17+i*.33,1.3,.5,.19,.24,.65,stone);break;
case 'road':box(g,.5,0,.5,1,.035,1,0x9b8464);break;}if(['hut','manor','warehouse','bakery','castle','church'].includes(b.type)){let lx=w*.18,lz=d*.94;box(g,lx,.7,lz,.07,.34,.07,wood);let lamp=new T.Mesh(new T.BoxGeometry(.12,.18,.12),lanternMaterial);lamp.position.set(lx,.76,lz+.08);g.add(lamp);box(g,lx,.85,lz+.08,.18,.055,.18,0x423a2e)}architecturalDetails(g,b,w,d);if(b.type==='lumber'){const inset=new T.Group();for(const child of [...g.children])inset.add(child);const scale=.84;inset.scale.setScalar(scale);inset.position.set(w*(1-scale)/2,0,d*(1-scale)/2);g.add(inset);}return orientBuildingModel(g,b,w,d)}
function texture(){let c=document.createElement('canvas');c.width=c.height=128;let a=c.getContext('2d');a.fillStyle='#c5c5b4';a.fillRect(0,0,128,128);let seed=19;for(let i=0;i<3500;i++){seed=(seed*16807)%2147483647;let x=seed%128;seed=(seed*16807)%2147483647;let y=seed%128;a.fillStyle=i%2?'#a6aa94':'#e0e0cc';a.fillRect(x,y,2,3)}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
/* 32.9.2: shared vertices, smooth elevations and continuous world-space grass. */
function elevation(x,z){let shore=Math.min(1,Math.max(0,(Math.hypot((x-85)/9,(z-22)/7)-1.3)/1.5));let edge=Math.min(1,Math.max(0,(Math.hypot(x-50,z-50)-14)/20));shore=shore*shore*(3-2*shore);edge=edge*edge*(3-2*edge);return .20*Math.max(0,(.7+.55*Math.sin(x/11)*Math.cos(z/13)+.35*Math.sin((x+z)/9))*edge*shore);}
function continuousGrassTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);
 let seed=119;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){let i=(y*256+x)*4,noise=(rnd()-.5)*22;let wave=7*Math.sin(x*Math.PI/64+Math.sin(y*Math.PI/32))+5*Math.cos(y*Math.PI/64-x*Math.PI/128);let v=211+noise*.72+wave*.72+4*Math.sin((x+y)*Math.PI/8);im.data[i]=v;im.data[i+1]=v+5;im.data[i+2]=v-12;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(25,25);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
}
const dummy=new T.Object3D(),groundGeo=new T.PlaneGeometry(100,100,100,100);
groundGeo.rotateX(-Math.PI/2);groundGeo.translate(50,0,50);
const groundPos=groundGeo.attributes.position,groundColors=new Float32Array(groundPos.count*3);
const grassLight=new T.Color(0x91a35c),grassDark=new T.Color(0x637e49),soilTone=new T.Color(0xb4a16c),lakeTone=new T.Color(0x487e9c),groundColor=new T.Color();
for(let i=0;i<groundPos.count;i++){
 const x=groundPos.getX(i),z=groundPos.getZ(i);
 groundPos.setY(i,elevation(x,z)-.01);
 const mix=.52+.17*Math.sin(x*.16+Math.sin(z*.09))+.13*Math.cos(z*.18-x*.07)+.08*Math.sin((x+z)*.22);
 const dry=Math.max(0,Math.sin(x*.21+Math.cos(z*.16))*Math.cos(z*.19)-.45)*.24;
 const lake=Math.max(0,Math.min(1,(1.10-((x-85)**2/90+(z-22)**2/55))/.24));
 groundColor.copy(grassDark).lerp(grassLight,Math.max(0,Math.min(1,mix))).lerp(soilTone,dry).lerp(lakeTone,lake);
 groundColors.set([groundColor.r,groundColor.g,groundColor.b],i*3);
}
groundGeo.setAttribute('color',new T.BufferAttribute(groundColors,3));groundGeo.computeVertexNormals();groundGeo.computeBoundingSphere();
const ground=new T.Mesh(groundGeo,new T.MeshStandardMaterial({roughness:1,map:continuousGrassTexture(),vertexColors:true}));ground.castShadow=false;ground.receiveShadow=true;scene.add(ground);
let trees=[],treeMeshes=[],treeIndex=new Map();
for(let y=0;y<100;y++)for(let x=0;x<100;x++){let t=terrain(x,y);if(t==='tree'||state.cutTrees?.[x+','+y]){treeIndex.set(x+','+y,trees.length);trees.push([x+.5,y+.5]);}}
const scenery=new T.Group();scene.add(scenery);const grassGeo=new T.ConeGeometry(.045,.12,3),grassMat=new T.MeshStandardMaterial({color:0x83964f,roughness:1});const grassPositions=[];for(let z=0;z<100;z++)for(let x=0;x<100;x++){if(terrain(x,z)==='grass'&&((x*17+z*31)%7===0))grassPositions.push([x+.23,z+.31]);}const tufts=new T.InstancedMesh(grassGeo,grassMat,grassPositions.length);scenery.add(tufts);function refreshScenery(){for(let i=0;i<grassPositions.length;i++){let [x,z]=grassPositions[i],hide=occupied(Math.floor(x),Math.floor(z));dummy.position.set(x,hide?-2:elevation(x,z)+.1,z);dummy.scale.setScalar(hide?0:1);dummy.rotation.set(0,i*.7,0);dummy.updateMatrix();tufts.setMatrixAt(i,dummy.matrix)}dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);tufts.instanceMatrix.needsUpdate=true}
const distant=new T.Group();scene.add(distant);for(let i=0;i<28;i++){let a=i/28*Math.PI*2,rad=74+8*Math.sin(i*2.3),m=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:i%3===0?0x697b58:0x526b50,roughness:1}));m.position.set(50+Math.cos(a)*rad,-3,50+Math.sin(a)*rad);m.scale.set(12+4*Math.sin(i),7+4*Math.cos(i*1.7),15);distant.add(m)}

for(let [geo,c,h] of [[new T.CylinderGeometry(.09,.14,.85,6),wood,.42],[new T.ConeGeometry(.65,1.65,9),0x355a35,1.35]]){let m=new T.InstancedMesh(geo,material(c),trees.length);trees.forEach(([x,z],i)=>{dummy.position.set(x,h+elevation(x,z),z);dummy.scale.setScalar(.8+((i*37)%29)/65);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(0xffffff).multiplyScalar(.78+(i%9)/35));dummy.scale.setScalar(1)});m.castShadow=true;scene.add(m);treeMeshes.push(m)}
// Pixel-art forest: three original atlas frames, batched instancing.
const artTreeBatches=[],artTreeFrames=[],artTreePixels=[];
let artForestDirty=true,artForestAngle=Infinity,artForestReady=false,artChopTick=-1;const artTreeSlots=new Map(),artShaking=new Set();
const artTreeDummy=new T.Object3D(),artTreeImage=new Image();
artTreeImage.onload=()=>{
  if(artTreeImage.naturalWidth!==192||artTreeImage.naturalHeight!==64)return;
  for(let k=0;k<1;k++){let cv=document.createElement('canvas');cv.width=cv.height=64;let ctx=cv.getContext('2d');ctx.drawImage(artTreeImage,k*64,0,64,64,0,0,64,64);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;artTreeFrames.push(t);artTreePixels.push(ctx.getImageData(0,0,64,64).data);}
  const geo=new T.PlaneGeometry(1,1);geo.translate(0,.39,0);
  for(let batch=0;batch<3;batch++){let ids=[];for(let i=batch;i<trees.length;i+=3)ids.push(i);if(!ids.length)continue;let mat=new T.MeshStandardMaterial({map:artTreeFrames[0],alphaTest:.45,side:T.DoubleSide,roughness:1,metalness:0});let mesh=new T.InstancedMesh(geo,mat,ids.length);mesh.userData.treeIds=ids;mesh.userData.phase=batch;mesh.userData.artFrame=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=false;scene.add(mesh);artTreeBatches.push(mesh);ids.forEach((id,k)=>artTreeSlots.set(id,{mesh,k}));}
  artForestReady=true;artForestDirty=true;syncArtForest();for(let m of treeMeshes)m.visible=false;
};
if(typeof window.PDS_TREE_ATLAS==='string')artTreeImage.src=window.PDS_TREE_ATLAS;
// Keep the forest static. Only the trees being chopped receive a local shake.
function setArtTreeMatrix(id,slot,sway=0){let [x,z]=trees[id],cut=!!state.cutTrees?.[Math.floor(x)+','+Math.floor(z)],size=.90+(id*37%29)/100;artTreeDummy.position.set(x,cut?-10:elevation(x,z)+.025,z);artTreeDummy.rotation.set(0,angle,sway,'YXZ');artTreeDummy.scale.set(cut?0:2.65*size,cut?0:3.25*size,1);artTreeDummy.updateMatrix();slot.mesh.setMatrixAt(slot.k,artTreeDummy.matrix);slot.mesh.instanceMatrix.needsUpdate=true;}
function syncArtForest(){if(!artForestReady)return;let now=performance.now(),tick=Math.floor(now/90),rebuild=artForestDirty||Math.abs(artForestAngle-angle)>.008;let active=new Map();
  if(!state.paused)for(let i=0;i<villagers.children.length;i++){let g=villagers.children[i],h=state.hauls?.[i];if(g.userData.chopping&&h?.key&&!state.cutTrees?.[h.key]){let id=treeIndex.get(h.key);if(id!=null)active.set(id,Math.sin((h.time||0)*Math.PI*4)*.035);}}
  if(rebuild){for(let [id,slot] of artTreeSlots)setArtTreeMatrix(id,slot,active.get(id)||0);for(let m of artTreeBatches)m.computeBoundingSphere();artForestDirty=false;artForestAngle=angle;}
  else{for(let id of artShaking)if(!active.has(id)){let slot=artTreeSlots.get(id);if(slot)setArtTreeMatrix(id,slot);}
    for(let [id,sway] of active)if(tick!==artChopTick||!artShaking.has(id)){let slot=artTreeSlots.get(id);if(slot)setArtTreeMatrix(id,slot,sway);}}
  artShaking.clear();for(let id of active.keys())artShaking.add(id);artChopTick=tick;
}
function findForestHit(ray){for(let hit of ray.intersectObjects(artForestReady?artTreeBatches:treeMeshes,false)){if(hit.instanceId==null)continue;let id=artForestReady?hit.object.userData.treeIds[hit.instanceId]:hit.instanceId,p=trees[id];if(!p||state.cutTrees?.[p.map(Math.floor).join(',')])continue;if(artForestReady&&hit.uv){let px=Math.max(0,Math.min(63,Math.floor(hit.uv.x*64))),py=Math.max(0,Math.min(63,Math.floor((1-hit.uv.y)*64)));if(artTreePixels[hit.object.userData.artFrame][(py*64+px)*4+3]<115)continue;}return p;}return null;}
const stumps=new T.Group();scene.add(stumps);let shownCuts=new Set();function refreshForest(){state.cutTrees??={};for(let key of shownCuts)if(!state.cutTrees[key]){shownCuts.delete(key);artForestDirty=true;let i=treeIndex.get(key);if(i!=null){let [x,z]=trees[i];treeMeshes.forEach((m,j)=>{dummy.position.set(x,(j?1.35:.42)+elevation(x,z),z);dummy.scale.setScalar(1);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.instanceMatrix.needsUpdate=true})}let s=stumps.children.find(g=>g.userData.key===key);if(s){stumps.remove(s);s.traverse(o=>o.geometry?.dispose());}}for(let key of Object.keys(state.cutTrees)){if(shownCuts.has(key))continue;shownCuts.add(key);artForestDirty=true;let i=treeIndex.get(key);if(i!=null)for(let m of treeMeshes){dummy.position.set(0,-10,0);dummy.scale.setScalar(0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.instanceMatrix.needsUpdate=true}dummy.scale.setScalar(1);let [x,z]=key.split(',').map(Number);let g=new T.Group();g.userData.key=key;g.position.y=elevation(x+.5,z+.5);cyl(g,x+.5,0,z+.5,.17,.24,0x795133);cyl(g,x+.5,.24,z+.5,.15,.025,0xd6b47b);stumps.add(g)}}// Natural resources: shared 2D illustrated textures, deterministic variations.
const naturalArtCache=new Map();
function naturalResourceArt(kind,variant){
 const key=kind+':'+variant;if(naturalArtCache.has(key))return naturalArtCache.get(key);
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
 let seed=137+variant*719+(kind==='stone'?13:0);const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 function poly(points,fill,stroke='#514b37',width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
 function line(x,y,xx,yy,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
 function leaf(x,y,rx,ry,a,fill,edge){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-rx,0);c.quadraticCurveTo(0,-ry*1.65,rx,0);c.quadraticCurveTo(0,ry*1.65,-rx,0);c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=.65;c.stroke();line(-rx*.7,0,rx*.65,0,'#a0b76b',.55);c.restore();}
 // Small tufts connect the object to the terrain.
 for(let i=0;i<22;i++){const x=19+rnd()*90,y=100+rnd()*10;line(x,y,x-2+rnd()*5,y-3-rnd()*5,i%3?'#64843b':'#a0a955',1.5);}
 if(kind==='berries'){
  for(let i=0;i<9;i++){const x=39+i*6,y=101;line(x,y,64+(rnd()-.5)*50,60+rnd()*21,'#59492c',2.5);}
  const clumps=[[37,74,23],[68,67,29],[91,77,20],[49,85,24],[77,86,26],[58,50,23],[83,57,20]].sort((a,b)=>a[1]-b[1]);
  for(const [x,y,rad] of clumps){
   const grad=c.createRadialGradient(x-rad*.28,y-rad*.35,2,x,y,rad);
   grad.addColorStop(0,'#819e43');grad.addColorStop(.48,'#4e7632');grad.addColorStop(1,'#294b24');
   c.beginPath();c.moveTo(x+rad,y);for(let j=0;j<=16;j++){let a=j*Math.PI/8,r=rad*(.86+rnd()*.18);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.77);}c.closePath();c.fillStyle=grad;c.fill();c.strokeStyle='#314722';c.lineWidth=1;c.stroke();
   for(let i=0;i<32;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*rad*.87,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.74;leaf(xx,yy,3.8+rnd()*3,2.1+rnd()*2,rnd()*Math.PI*2,['#60853a','#799b45','#426b31','#92ad58'][Math.floor(rnd()*4)],'#365525');}
  }
  for(let i=0;i<14;i++){const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*30,x=64+Math.cos(a)*r,y=72+Math.sin(a)*r*.73,rr=2.5+rnd()*1.2;
   const g=c.createRadialGradient(x-1,y-1,.3,x,y,rr);g.addColorStop(0,'#f2a16d');g.addColorStop(.4,'#cb4d40');g.addColorStop(1,'#7f2629');c.beginPath();c.arc(x,y,rr,0,Math.PI*2);c.fillStyle=g;c.fill();c.strokeStyle='#79302b';c.lineWidth=.65;c.stroke();c.fillStyle='#ffd1a2';c.fillRect(x-1.2,y-1.5,1.1,1.1);}
 }else{
  const rocks=[[43,91,25,31],[77,90,34,49],[94,101,16,19],[32,106,13,14]];
  for(const [x,y,w,h] of rocks){
   const A=[x-w,y-6],B=[x-w*.73,y-h*.67],C=[x-w*.16,y-h],D=[x+w*.50,y-h*.85],E=[x+w*.93,y-h*.38],F=[x+w*.82,y+4],G=[x+w*.10,y+11],H=[x-w*.64,y+6],I=[x-w*.18,y-h*.36];
   poly([A,B,C,D,E,F,G,H],'#85877c','#555c53',1.4);
   poly([B,C,D,I],'#c4c0ab','#8b8b7b',.8);poly([D,E,F,G,I],'#858c83','#676e66',.8);poly([A,B,I,G,H],'#a4a597','#73786b',.8);
   line(...B,...C,'#e0d8bb',1.4);line(...C,...D,'#d6cdb1',1);line(...I,...G,'#6f766c',.85);
   c.save();c.beginPath();[A,B,C,D,E,F,G,H].forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.clip();
   for(let j=0;j<75;j++){let u=x-w+rnd()*w*2,v=y-h+rnd()*(h+10);line(u,v,u+1+rnd()*2,v+rnd(),j%3?'#b9b6a4':'#75796e',.45);}
   for(let j=0;j<10;j++){let u=x-w*.65+rnd()*w*.65,v=y-4+rnd()*7;leaf(u,v,2+rnd()*3,1.3,rnd()*Math.PI,'#82904f','#5f7140');}c.restore();
  }
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 naturalArtCache.set(key,tex);return tex;
}
function addNaturalResourceSprite(g,kind,variant){
 const sp=new T.Sprite(new T.SpriteMaterial({map:naturalResourceArt(kind,variant),transparent:true,alphaTest:.35,depthWrite:true,toneMapped:false}));
 const size=(kind==='stone'?1.12:.94)*(1+variant*.025);sp.scale.set(size,size,1);sp.center.set(.5,18/128);sp.position.y=.035;g.add(sp);g.userData.naturalSprite=sp;
}
const deposits=new T.Group();scene.add(deposits);const naturalNodes=[];for(let y=2;y<98;y++)for(let x=2;x<98;x++){if(terrain(x,y)!=='grass'||Math.abs(x-50)<5&&Math.abs(y-50)<6)continue;let h=((x*73856093^y*19349663)>>>0)%100;let rocky=Math.sin(x/5)*Math.cos(y/6)>.52;let kind=rocky&&h<22?'stone':h<3?'berries':null;if(!kind)continue;naturalNodes.push({x,y,kind});let g=new T.Group();g.position.set(x+.5,elevation(x+.5,y+.5),y+.5);g.userData.node=kind;deposits.add(g);addNaturalResourceSprite(g,kind,h%4);}
// Visible natural deposits occupy a navigation tile, but do not change the build grid.
const naturalBlocked=new Set();
function depositVisible(x,z){return !owned(x,z)&&!occupied(x,z);}
function markNaturalObstacles(nodes,visible,grid,blocked){
 blocked.clear();for(const n of nodes){if(!visible(n.x,n.y))continue;const k=n.y*100+n.x;blocked.add(k);grid[k]=1;}
}
function naturalPositionFree(x,z,blocked=naturalBlocked){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 for(const xx of [x-.12,x+.12])for(const zz of [z-.12,z+.12]){
  const a=Math.floor(xx),b=Math.floor(zz);if(a>=0&&a<100&&b>=0&&b<100&&blocked.has(b*100+a))return false;
 }return true;
}
function naturalSafeSegment(x,z,tx,tz,blocked=naturalBlocked){
 const count=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.08));
 for(let i=0;i<=count;i++)if(!naturalPositionFree(x+(tx-x)*i/count,z+(tz-z)*i/count,blocked))return false;
 return true;
}
function closestNaturalSafe(x,z,free){
 let best=null,bestD=Infinity;
 for(let r=1;r<=4;r++){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
  if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
  const a=Math.floor(x)+i+.5,b=Math.floor(z)+j+.5,d=Math.hypot(a-x,b-z);
  if(d<bestD&&free(a,b)){best=[a,b];bestD=d;}
 }if(best)break;}return best;
}
let depositVisibilityKey='';
function refreshDeposits(){const key=JSON.stringify([state.land,state.buildings.map(b=>[b.type,b.x,b.y,b.gardenSize]),(state.roads||[]).map(b=>[b.type,b.x,b.y])]);if(key===depositVisibilityKey)return;depositVisibilityKey=key;for(let g of deposits.children){let x=Math.floor(g.position.x),y=Math.floor(g.position.z);g.visible=depositVisible(x,y)}}const waterGroup=new T.Group();scene.add(waterGroup);let waterCells=[];for(let z=0;z<100;z++)for(let x=0;x<100;x++)if(terrain(x,z)==='water')waterCells.push([x,z]);let waterMesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:0x487f9a,roughness:.22,metalness:.15,transparent:true,opacity:.83}),waterCells.length);waterCells.forEach(([x,z],i)=>{dummy.position.set(x+.5,.015,z+.5);dummy.rotation.set(-Math.PI/2,0,0);dummy.updateMatrix();waterMesh.setMatrixAt(i,dummy.matrix)});dummy.rotation.set(0,0,0);waterGroup.add(waterMesh);
// Ground decals render before transparent building sprites, including gardens.
const borders=new T.Group();borders.renderOrder=-20;scene.add(borders);let landKey='';function ownedParcelEdges(land,allEdges=false){
 const own=new Set(land),edges=[];
 for(const i of own){if(!Number.isInteger(i)||i<0||i>=25)continue;const col=i%5,row=Math.floor(i/5),x=col*20,z=row*20;
  if(allEdges||row===0||!own.has(i-5))edges.push([x,z,x+20,z]);
  if(allEdges||col===4||!own.has(i+1))edges.push([x+20,z,x+20,z+20]);
  if(allEdges||row===4||!own.has(i+5))edges.push([x+20,z+20,x,z+20]);
  if(allEdges||col===0||!own.has(i-1))edges.push([x,z+20,x,z]);
 }return edges;
}
function landDraw(){
 const k=state.land.join(',')+':'+landMode+':'+chosenLand;if(k===landKey)return;landKey=k;
 while(borders.children.length){const o=borders.children[0];borders.remove(o);o.geometry.dispose();o.material.dispose();}
 function ribbon(edges,width,color,opacity,offset){
  const points=[];
  for(const [ax,az,bx,bz] of edges){const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len)),nx=-dz/len*width/2,nz=dx/len*width/2;
   const p=(t,sign)=>{const x=ax+dx*t+nx*sign,z=az+dz*t+nz*sign;return [x,elevation(x,z)+offset,z];};
   for(let j=0;j<n;j++){const a=p(j/n,1),b=p(j/n,-1),c=p((j+1)/n,1),d=p((j+1)/n,-1);points.push(...a,...b,...c,...b,...d,...c);}
  }if(!points.length)return;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,depthTest:true,side:T.DoubleSide}));mesh.renderOrder=-20;borders.add(mesh);
 }
 const edges=ownedParcelEdges(state.land,landMode);ribbon(edges,.105,0x4c4629,.65,.033);ribbon(edges,.055,0xf6d77e,.95,.038);
 if(landMode){for(let i=0;i<25;i++){if(state.land.includes(i))continue;const x=i%5*20,z=Math.floor(i/5)*20,selected=i===chosenLand;const e=[[x,z,x+20,z],[x+20,z,x+20,z+20],[x+20,z+20,x,z+20],[x,z+20,x,z]];ribbon(e,.045,selected?0xffffff:0x9b7060,selected?1:.65,.04);
  const geo=new T.PlaneGeometry(19.9,19.9,20,20);geo.rotateX(-Math.PI/2);geo.translate(x+10,0,z+10);const pos=geo.attributes.position;for(let j=0;j<pos.count;j++)pos.setY(j,elevation(pos.getX(j),pos.getZ(j))+.02);
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:selected?0xe7c06c:0x544b3e,transparent:true,opacity:.16,depthWrite:false,depthTest:true}));m.renderOrder=-21;borders.add(m);
 }}
}
const gridVertices=[];for(let i=0;i<=100;i++){for(let j=0;j<100;j++){gridVertices.push(i,elevation(i,j)+.025,j,i,elevation(i,j+1)+.025,j+1,j,elevation(j,i)+.025,i,j+1,elevation(j+1,i)+.025,i);}}const gridGeo=new T.BufferGeometry();gridGeo.setAttribute('position',new T.Float32BufferAttribute(gridVertices,3));const grid=new T.LineSegments(gridGeo,new T.LineBasicMaterial({color:0xead6a0,transparent:true,opacity:.24,depthWrite:false}));grid.renderOrder=-19;grid.visible=false;scene.add(grid);const structures=new T.Group();scene.add(structures);let last='', preview=new T.Mesh(new T.BoxGeometry(1,.04,1),new T.MeshBasicMaterial({color:0x66ff66,transparent:true,opacity:.5}));scene.add(preview);
function draw(){if(!state.land)return;landDraw();let key=JSON.stringify([state.buildings.map(b=>[b.type,b.x,b.y,b.level||1,b.gardenSize||0,buildingTurns(b)]),(state.roads||[]).map(b=>[b.type,b.x,b.y,buildingTurns(b)])]);if(key!==last){while(structures.children.length){let g=structures.children[0];structures.remove(g);g.traverse(o=>{if(o.isSprite){if(o.material)o.material.dispose();}else if(o.geometry)o.geometry.dispose()})}for(let b of [...state.buildings,...state.roads])structures.add(model(b));last=key;refreshScenery()}grid.visible=showGrid||!!state.selected;preview.visible=!!(hover&&state.selected&&hover.x>=0&&hover.y>=0&&hover.x<COLS&&hover.y<ROWS);if(preview.visible){let [w,d]=sizes[state.selected];preview.scale.set(w,1,d);preview.position.set(hover.x+w/2,Math.max(...cells({...hover,type:state.selected}).map(p=>elevation(p.x+.5,p.y+.5)))+.06,hover.y+d/2);preview.material.color.set(valid({...hover,type:state.selected})?0x55ff66:0xff4444)} }
const hills=new T.Group();scene.add(hills);for(let [x,z] of [[-9,20],[109,75],[20,-9],[78,109]]){let m=mesh(hills,new T.SphereGeometry(1,20,12),0x667b48,x,-1,z);m.scale.set(10,5,16)}const villagers=new T.Group();scene.add(villagers);let villagerCount=-1;function syncVillagers(){let n=Math.min(150,state.pop);if(n===villagerCount)return;villagerCount=n;while(villagers.children.length>n){let g=villagers.children[villagers.children.length-1];villagers.remove(g);g.traverse(o=>o.geometry?.dispose())}for(let i=villagers.children.length;i<n;i++){let g=new T.Group();let shirt=[0x687b46,0x99764c,0x586c86,0x984e3c][i%4];box(g,0,.26,0,.28,.37,.19,shirt);mesh(g,new T.SphereGeometry(.12,8,6),0xd5ad83,0,.76,0);cyl(g,0,.84,0,.16,.07,0x795837);g.userData.limbs=[];box(g,0,.34,.105,.29,.065,.035,0x59402b);for(let s of [-1,1]){let leg=new T.Group();leg.position.set(s*.08,.27,0);g.add(leg);box(leg,0,-.27,0,.11,.27,.13,0x493a2c);box(leg,0,-.27,.045,.12,.07,.19,0x352c23);let arm=new T.Group();arm.position.set(s*.19,.59,0);g.add(arm);box(arm,0,-.3,0,.09,.3,.1,shirt);mesh(arm,new T.SphereGeometry(.05,6,4),0xd5ad83,0,-.3,0);g.userData.limbs.push({leg,arm,s})}villagers.add(g)}}let selectedVillager=-1,orderMode=null,lastMove=performance.now();function jobList(){state.orders??=[];let jobs=Array(state.pop).fill(null),remaining=new Map(state.buildings.map(b=>[b,b.workers||0]));let forest=state.foresters||0;for(let i=0;i<jobs.length;i++){let o=state.orders[i];if(o?.kind==='work'){let b=state.buildings.find(b=>b.x===o.x&&b.y===o.y);if(b&&remaining.get(b)>0){jobs[i]=b;remaining.set(b,remaining.get(b)-1)}}else if(o?.kind==='forest'&&forest>0){jobs[i]={type:'forest',x:o.x,y:o.y};forest--}}for(let i=0;i<jobs.length;i++){if(jobs[i]||state.orders[i]?.kind==='move')continue;let b=[...remaining].find(([b,n])=>n>0)?.[0];if(b){jobs[i]=b;remaining.set(b,remaining.get(b)-1)}else if(forest>0){jobs[i]={type:'forest',x:44,y:38};forest--}}return jobs}function releaseJob(i){let b=jobList()[i];if(b?.type==='forest')state.foresters=Math.max(0,state.foresters-1);else if(b)b.workers=Math.max(0,b.workers-1);state.orders[i]=null;if(state.hauls)delete state.hauls[i];let g=villagers.children[i];if(g?.userData.bundle)g.userData.bundle.visible=false}let navKey='',navGrid=new Uint8Array(10000),pedestrianNav=null;function refreshNavigation(){let key=JSON.stringify([state.land,state.buildings.map(b=>[b.type,b.x,b.y,b.gardenSize||0,b.rotationQuarter||0]),(state.roads||[]).map(b=>[b.type,b.x,b.y]),Object.keys(state.cutTrees||{})]);if(key===navKey)return;navKey=key;for(let z=0;z<100;z++)for(let x=0;x<100;x++)navGrid[z*100+x]=terrain(x,z)==='grass'?0:1;markNaturalObstacles(naturalNodes,depositVisible,navGrid,naturalBlocked);const walkingBase=navGrid.slice();for(let b of state.buildings)if(b.type!=='road'&&b.type!=='gate')for(let p of cells(b))if(p.x>=0&&p.x<100&&p.y>=0&&p.y<100){navGrid[p.y*100+p.x]=1;if(b.type!=='hut')walkingBase[p.y*100+p.x]=1;}for(const b of state.roads||[])if(b.type==='wall')for(const p of cells(b))if(p.x>=0&&p.x<100&&p.y>=0&&p.y<100)navGrid[p.y*100+p.x]=walkingBase[p.y*100+p.x]=1;pedestrianNav=window.PDSPedestrianNav?.create(walkingBase,state.buildings.filter(b=>b.type==='hut'))||null;}
function pedestrianFree(x,z){return pedestrianNav?pedestrianNav.free(x,z):walkableTile(Math.floor(x),Math.floor(z));}
function pedestrianRoute(sx,sz,tx,tz){if(!naturalPositionFree(tx,tz)){const p=closestNaturalSafe(tx,tz,pedestrianFree);if(!p)return [];[tx,tz]=p;}const fine=pedestrianNav?.route(sx,sz,tx,tz);if(fine)return fine;return villageRoute(sx,sz,tx,tz,(a,b)=>navGrid[b*100+a]===1);}function separateFriendlyUnits(dt){if(state.paused||dt<=0)return;const actors=[...villagers.children.map(g=>({x:g.position.x,z:g.position.z,g})),...(state.guards||[]).map((u,i)=>({x:u.x,z:u.z,u,g:guardGroup.children[i]}))];const buckets=new Map();for(const a of actors){const key=Math.floor(a.x)+','+Math.floor(a.z);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(a);}for(const a of actors){if(!a.g||a.g.userData.chopping)continue;let dx=0,dz=0;const x=Math.floor(a.x),z=Math.floor(a.z);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const b of buckets.get((x+i)+','+(z+j))||[]){if(a===b)continue;let ax=a.x-b.x,az=a.z-b.z,d=Math.hypot(ax,az);if(d<.001){ax=actors.indexOf(a)<actors.indexOf(b)?-.01:.01;az=0;d=.01;}if(d<.42){const f=(.42-d)/d;dx+=ax*f;dz+=az*f;}}const len=Math.hypot(dx,dz);if(len<.001)continue;const step=Math.min(len,dt*.65),nx=a.x+dx/len*step,nz=a.z+dz/len*step;if(naturalSafeSegment(a.x,a.z,nx,nz)&&(a.u?walkableTile(Math.floor(nx),Math.floor(nz)):pedestrianFree(nx,nz))){a.g.position.x=nx;a.g.position.z=nz;if(a.u){a.u.x=nx;a.u.z=nz;}}}}
function walkableTile(x,z){return Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<100&&z<100&&navGrid[z*100+x]===0;}function smoothFacing(g,dx,dz,dt){let a=Math.atan2(dx,dz);g.userData.travelFacing=a;let diff=Math.atan2(Math.sin(a-g.rotation.y),Math.cos(a-g.rotation.y));g.rotation.y+=diff*(1-Math.exp(-12*dt))}function movementBudget(u,dt,maxSpeed,remaining){if(dt<=0)return 0;const target=Math.min(maxSpeed,Math.sqrt(2*8*Math.max(0,remaining)));const current=u.moveSpeed||0;u.moveSpeed=current+Math.max(-8*dt,Math.min(6*dt,target-current));return Math.max(0,u.moveSpeed*dt)}function gait(g,moving,dt,step){let u=g.userData;u.movingNow=!!moving;u.stride=(u.stride||0)+step*9;u.walkBlend=T.MathUtils.lerp(u.walkBlend||0,moving?1:0,1-Math.exp(-14*dt));return Math.sin(u.stride)*u.walkBlend}function getChopSpot(g,tx,tz){let cx=tx+.5,cz=tz+.5;let spots=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].map(([dx,dz])=>({x:cx+dx,z:cz+dz})).filter(p=>p.x>=0&&p.x<100&&p.z>=0&&p.z<100&&navGrid[Math.floor(p.z)*100+Math.floor(p.x)]===0);let score=p=>((p.x-cx)*Math.sin(angle)+(p.z-cz)*Math.cos(angle))/Math.hypot(p.x-cx,p.z-cz)+.18*Math.hypot(p.x-cx,p.z-cz);spots.sort((a,b)=>score(b)-score(a));for(let p of spots){if(Math.floor(g.position.x)===Math.floor(p.x)&&Math.floor(g.position.z)===Math.floor(p.z))return p;let path=pedestrianRoute(g.position.x,g.position.z,p.x,p.z),end=path[path.length-1];if(end&&Math.hypot(end[0]-p.x,end[1]-p.z)<.2)return p}return null}
function moveVillagers(){syncVillagers();refreshNavigation();let jobs=jobList(),now=performance.now(),dt=Math.min(.05,(now-lastMove)/1000)*speed;lastMove=now;villagers.children.forEach((g,i)=>{g.userData.chopping=false;g.userData.movingNow=false;let b=jobs[i],o=state.orders?.[i],x=48+i%5*1.2,z=54+Math.floor(i/5)*.8;if(b&&(b.type==='forest'||b.type==='lumber')){let mill=b.type==='lumber'&&!b.off?b:state.buildings.find(q=>q.type==='lumber'&&!q.off);state.hauls??={};let h=state.hauls[i]??={phase:'seek',cargo:0};if(!mill&&h.cargo){g.userData.status='Esperando aserradero para entregar madera';return}let near=(xx,zz)=>Math.hypot(g.position.x-xx,g.position.z-zz);if(h.cargo){x=mill.x+1.5;z=mill.y+3.6;g.userData.status='Transportando madera';if(near(x,z)<.18&&!state.paused){const delivered=addResource('wood',h.cargo,true);if(delivered>0){deliveryEffect(g.position,delivered);h.cargo-=delivered;if(!h.cargo)h.phase='seek';update();}else g.userData.status='Almacén lleno'}}else{let key=h.key;if(!key||state.cutTrees?.[key]||terrain(...key.split(',').map(Number))!=='tree'){let origin=b.type==='forest'?[b.x,b.y]:[b.x,b.y];let reserved=new Set(Object.entries(state.hauls).filter(([j,v])=>+j!==i&&v&&typeof v==='object'&&!v.cargo&&v.key).map(([j,v])=>v.key));let candidates=trees.filter(([tx,tz])=>{let k=Math.floor(tx)+','+Math.floor(tz);return !state.cutTrees?.[k]&&!reserved.has(k)});candidates.sort((p,q)=>Math.hypot(p[0]-origin[0],p[1]-origin[1])-Math.hypot(q[0]-origin[0],q[1]-origin[1]));h.key=candidates.length?candidates[0].map(Math.floor).join(','):null;h.time=0}if(!h.key){g.userData.status='Sin árboles';return}let [tx,tz]=h.key.split(',').map(Number);let u=g.userData;if(u.chopKey!==h.key||u.chopNav!==navKey){u.chopKey=h.key;u.chopNav=navKey;u.chopSpot=getChopSpot(g,tx,tz)}let spot=u.chopSpot;if(!spot){u.status='Sin acceso al árbol';u.walkBlend=0;return}x=spot.x;z=spot.z;g.userData.status='Yendo al bosque';if(near(x,z)<.18&&!state.paused){h.time=(h.time||0)+dt;g.userData.status='Talando '+Math.floor(h.time/3*100)+'%';g.rotation.y=Math.atan2(tx+.5-g.position.x,tz+.5-g.position.z);g.userData.chopping=true;if(h.time>=3){state.cutTrees??={};state.cutTrees[h.key]=true;h.cargo=Math.round(8*(1+Math.min(1,U.active(state,'logger')*.5)));h.key=null;h.time=0;refreshForest()}}}if(!g.userData.bundle){let pack=new T.Group();g.add(pack);for(let j=0;j<3;j++){let log=mesh(pack,new T.CylinderGeometry(.085,.1,.65,8),0x81512d,(j-1)*.17,.65,-.24);log.rotation.z=Math.PI/2;for(let s of [-1,1]){let end=mesh(pack,new T.CircleGeometry(.076,8),0xe2ba79,(j-1)*.17+s*.327,.65,-.24);end.rotation.y=s*Math.PI/2}}g.userData.bundle=pack;}g.userData.bundle.visible=!!h.cargo;}else if(b){x=b.x+(b.type==='forest'?.5:buildingSize(b)[0]/2)+(i%3-1)*.35;z=b.y+(b.type==='forest'?1:buildingSize(b)[1]+.6)}else if(o?.kind==='move'){x=Number.isFinite(o.worldX)?o.worldX:o.x+.5;z=Number.isFinite(o.worldZ)?o.worldZ:o.y+.5}if(!g.userData.spawned){g.position.set(48+i%5*1.2,0,54+Math.floor(i/5)*.8);g.userData.spawned=true}if(!naturalPositionFree(g.position.x,g.position.z)){const p=closestNaturalSafe(g.position.x,g.position.z,pedestrianFree);if(p){g.position.set(p[0],elevation(...p),p[1]);g.userData.route=null;}}if(!naturalPositionFree(x,z)){const p=closestNaturalSafe(x,z,pedestrianFree);if(p)[x,z]=p;}let goal=x+','+z,u=g.userData;if(u.goal!==goal||u.navKey!==navKey||!u.route){u.goal=goal;u.navKey=navKey;u.routeTime=now;u.route=pedestrianRoute(g.position.x,g.position.z,x,z);}while(u.route.length&&Math.hypot(u.route[0][0]-g.position.x,u.route[0][1]-g.position.z)<.035)u.route.shift();if(u.route.length){[x,z]=u.route[0]}else if(!pedestrianFree(x,z)||!pedestrianNav?.clear(g.position.x,g.position.z,x,z)){x=g.position.x;z=g.position.z}let dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz);let step=0;if(d>.025&&!state.paused&&!u.chopping){step=Math.min(d,movementBudget(u,dt,1.8,u.route.length>1?Infinity:d));const nx=g.position.x+dx/d*step,nz=g.position.z+dz/d*step;if(naturalSafeSegment(g.position.x,g.position.z,nx,nz)){g.position.x=nx;g.position.z=nz;smoothFacing(g,dx,dz,dt)}else{step=0;u.route=[];u.moveSpeed=0;}}u.atWork=!!b&&b.type!=='forest'&&b.type!=='lumber'&&d<.2&&!u.route.length;if(!step&&!state.paused)u.moveSpeed=0;let wave=gait(g,step>0,dt,step);g.position.y=T.MathUtils.lerp(g.position.y,elevation(g.position.x,g.position.z)+((document.getElementById('spriteMode')?.checked??true)?0:Math.abs(wave)*.035),1-Math.exp(-18*dt));g.rotation.z=(document.getElementById('spriteMode')?.checked??true)?0:wave*.025;for(let l of g.userData.limbs){let swing=wave*.55;l.leg.rotation.x=swing*l.s;l.arm.rotation.x=g.userData.chopping&&!state.paused?-.7+Math.sin(now/140)*.65:-swing*l.s}});}function villagerPanel(){state.focus=null;let el=$('buildingActions');el.innerHTML='<strong>Aldeano '+(selectedVillager+1)+'</strong><br><span id="unitStatus">Disponible</span><br>Selecciona una orden y luego un destino en el mapa.';for(let [label,mode] of [['Mover a lugar','move'],['Trabajar en edificio','work'],['Talar árboles','forest'],['Descansar','rest']]){let q=document.createElement('button');q.textContent=label;q.style.margin='5px';q.onclick=()=>{if(mode==='rest'){releaseJob(selectedVillager);state.orders[selectedVillager]={kind:'move',x:48+selectedVillager%5,y:54};update();villagerPanel()}else{orderMode=mode;panel.hidden=true;toast('Selecciona el destino en el mapa')}};el.append(q)}openPanel('buildingActions')}function commandClick(e,x,y){const point=screenToTile(e.clientX,e.clientY);const wx=point.worldX??x+.5,wz=point.worldZ??y+.5;if(orderMode&&selectedVillager>=0){if(orderMode==='forest'){let rect=canvas.getBoundingClientRect(),r=new T.Raycaster();r.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);let p=findForestHit(r);if(p){x=Math.floor(p[0]);y=Math.floor(p[1]);}}if(x<0||y<0||x>=100||y>=100)return true;let b=state.buildings.find(b=>contains(b,x,y));if(orderMode==='work'&&(!b||!defs[b.type].workers||b.workers>=defs[b.type].workers)){toast('Selecciona un edificio con vacantes');return true}if(orderMode==='forest'&&terrain(x,y)!=='tree'){toast('Selecciona un árbol');return true}if(orderMode==='move'&&!pedestrianFree(wx,wz)){toast('Selecciona terreno transitable');return true}releaseJob(selectedVillager);if(orderMode==='work'){b.workers++;state.orders[selectedVillager]={kind:'work',x:b.x,y:b.y}}else{if(orderMode==='forest'){state.foresters++;state.hauls??={};state.hauls[selectedVillager]={key:x+','+y,time:0,cargo:0}}state.orders[selectedVillager]={kind:orderMode,x,y,...(orderMode==='move'?{worldX:wx,worldZ:wz}:{})}}markDestination(orderMode==='move'?wx-.5:x,orderMode==='move'?wz-.5:y);orderMode=null;update();panel.hidden=true;toast('Orden asignada');return true}let rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);let hit=ray.intersectObjects(villagers.children,true)[0];if(hit){let g=hit.object;while(g.parent!==villagers&&g.parent)g=g.parent;selectedVillager=villagers.children.indexOf(g);showUnit('villager',selectedVillager);orderMode=null;state.focus=null;panel.hidden=true;toast('Aldeano seleccionado: pulsa un árbol, edificio o terreno');return true}if(selectedVillager>=0){let treeHit=findForestHit(ray);if(treeHit){x=Math.floor(treeHit[0]);y=Math.floor(treeHit[1]);}if(x>=0&&y>=0&&x<100&&y<100){let b=state.buildings.find(b=>contains(b,x,y));if(!naturalPositionFree(wx,wz)){toast('Hay un recurso natural en ese lugar. Elige un espacio libre.');return true;}orderMode=terrain(x,y)==='tree'?'forest':pedestrianFree(wx,wz)?'move':b&&defs[b.type].workers?'work':null;if(orderMode)return commandClick(e,x,y)}}selectedVillager=-1;return false}function weatherName(){let season=Math.floor(((state.day-1)%16)/4);return state.day%3===0?(season===3?'Nieve':'Lluvia'):'Despejado'}let weatherParticles=null;function updateWeather(){if(!weatherParticles){let geo=new T.BufferGeometry(),p=new Float32Array(900*3);for(let i=0;i<p.length;i+=3){p[i]=Math.random()*36-18;p[i+1]=Math.random()*20;p[i+2]=Math.random()*36-18}geo.setAttribute('position',new T.BufferAttribute(p,3));weatherParticles=new T.Points(geo,new T.PointsMaterial({color:0xc9e5ff,size:.09,transparent:true,opacity:.7,depthWrite:false}));scene.add(weatherParticles)}let mode=weatherName();weatherParticles.visible=mode!=='Despejado';weatherParticles.position.set(target.x,0,target.z);weatherParticles.material.size=mode==='Nieve'?.14:.055;let p=weatherParticles.geometry.attributes.position;if(weatherParticles.visible&&!state.paused){for(let i=0;i<p.count;i++){let y=p.getY(i)-(mode==='Nieve'?.035:.23);p.setY(i,y<0?20:y)}p.needsUpdate=true}if(weatherParticles.visible)sun.intensity*=.65}let visualStart=performance.now();const lanternMaterial=new T.MeshStandardMaterial({color:0xe6bd72,emissive:0xffa53b,emissiveIntensity:0});function updateLighting(){let t=(performance.now()-visualStart)/180000*2*Math.PI;let daylight=.5+.5*Math.cos(t);lanternMaterial.emissiveIntensity=(1-daylight)*2.8;sun.intensity=.55+1.25*daylight;sun.color.setRGB(1,.87+.13*daylight,.76+.24*daylight);sun.position.set(target.x-26,42+daylight*12,target.z-24);scene.background.setRGB(.10+.55*daylight,.15+.55*daylight,.24+.53*daylight);if(scene.fog)scene.fog.color.copy(scene.background)}const deliveries=[];function deliveryEffect(pos,amount){let el=document.createElement("div");el.className="woodDelivery";el.textContent="🪵 +"+amount+" madera";document.body.append(el);deliveries.push({el,pos:pos.clone(),start:performance.now()});}function animateDeliveries(){let now=performance.now(),rect=canvas.getBoundingClientRect();for(let i=deliveries.length-1;i>=0;i--){let d=deliveries[i],t=(now-d.start)/1800;if(t>=1){d.el.remove();deliveries.splice(i,1);continue}let p=d.pos.clone();p.y+=1.4+t*2;p.project(camera);d.el.style.left=(rect.left+(p.x+1)*rect.width/2)+"px";d.el.style.top=(rect.top+(1-p.y)*rect.height/2)+"px";d.el.style.opacity=String(Math.min(1,(1-t)*3));d.el.style.display=p.z>1?"none":"block";}}let fpsFrames=0,fpsStart=performance.now();let guardMove=0;const guardGroup=new T.Group();scene.add(guardGroup);let guardKey='',guardTick=performance.now();function selectGuard(i){groupSelection.clear();if(state.guards[i])groupSelection.add(state.guards[i]);selectedVillager=-1;orderMode=null;showUnit('guard',i);guardMove=0;relocating=null;state.selected=null;landMode=false;panel.hidden=true;recruitDialog.hidden=true;toast('Guerrero '+(i+1)+' · elige destino o Esc para cancelar')}function guardSpawn(b){let [w,h]=buildingSize(b);for(let d=1;d<6;d++)for(let y=b.y-d;y<b.y+h+d;y++)for(let x=b.x-d;x<b.x+w+d;x++){if(x<0||y<0||x>=100||y>=100||terrain(x,y)!=='grass'||occupied(x,y)||!naturalPositionFree(x+.5,y+.5))continue;if(x>=b.x&&x<b.x+w&&y>=b.y&&y<b.y+h)continue;if((state.guards||[]).some(u=>u&&Math.hypot(u.x-x-.5,u.z-y-.5)<.7))continue;return {x:x+.5,z:y+.5,hp:100}}return {x:b.x+.5,z:b.y+.5,hp:100}}function renderGuards(){state.guards??=[];let now=performance.now(),dt=Math.min(.05,(now-guardTick)/1000)*speed;guardTick=now;for(let u of state.guards){if(!naturalPositionFree(u.x,u.z)){const p=closestNaturalSafe(u.x,u.z,(x,z)=>walkableTile(Math.floor(x),Math.floor(z))&&naturalPositionFree(x,z));if(p){u.x=p[0];u.z=p[1];}}let b=state.buildings.find(b=>U.isTraining(b)&&contains(b,Math.floor(u.x),Math.floor(u.z)));if(b){const spawn=guardSpawn(b);u.x=spawn.x;u.z=spawn.z;}}let k=state.guards.map(u=>u.unitType||'guard').join(',');if(k!==guardKey){guardKey=k;while(guardGroup.children.length){let g=guardGroup.children[0];guardGroup.remove(g);g.traverse(o=>o.geometry?.dispose())}for(let u of state.guards){let g=new T.Group();box(g,0,.32,0,.34,.39,.25,0x667887);box(g,0,.32,.14,.28,.35,.035,0x315c8a);box(g,0,.31,0,.36,.07,.28,0x65472e);mesh(g,new T.SphereGeometry(.135,10,8),0xd5ad83,0,.79,0);mesh(g,new T.SphereGeometry(.15,10,8,0,Math.PI*2,0,Math.PI/2),0x9ca9b0,0,.82,0);box(g,0,.81,.13,.29,.045,.04,0x687782);for(let s of [-1,1]){box(g,s*.22,.39,0,.12,.29,.13,0x7f8e98);let leg=new T.Group();leg.position.set(s*.095,.32,0);box(leg,0,-.26,0,.13,.26,.14,0x4e4236);box(leg,0,-.31,.04,.15,.08,.22,0x382e25);g.add(leg);(g.userData.legs??=[]).push(leg)}let shield=mesh(g,new T.CylinderGeometry(.21,.21,.06,8),0xbca05b,-.27,.5,.16);shield.rotation.x=Math.PI/2;box(g,-.27,.36,.2,.05,.28,.025,0x315c8a);g.scale.setScalar(1.35);guardGroup.add(g)}let el=$('guardList');if(el){el.replaceChildren();state.guards.forEach((u,i)=>{let b=document.createElement('button');b.textContent=U.get(u).name+' '+(i+1)+' · Vida '+(u.hp??U.get(u).hp)+' · Mover';b.onclick=()=>selectGuard(i);el.append(b)})}}state.guards.forEach((u,i)=>{let g=guardGroup.children[i];if(!g)return;let moving=false,travel=0;if(!state.paused&&u.destination){let [x,z]=u.destination;if(!g.userData.route||g.userData.goal!==x+','+z||g.userData.nav!==navKey){g.userData.goal=x+','+z;g.userData.nav=navKey;g.userData.route=villageRoute(u.x,u.z,x,z,(a,b)=>navGrid[b*100+a]===1)}while(g.userData.route.length&&Math.hypot(g.userData.route[0][0]-u.x,g.userData.route[0][1]-u.z)<.07)g.userData.route.shift();let p=g.userData.route[0];if(p){let dx=p[0]-u.x,dz=p[1]-u.z,d=Math.hypot(dx,dz);if(d<.07)g.userData.route.shift();else{let step=Math.min(d,movementBudget(g.userData,dt,U.get(u).speed,g.userData.route.length>1?Infinity:d));const nx=u.x+dx/d*step,nz=u.z+dz/d*step;if(naturalSafeSegment(u.x,u.z,nx,nz)){u.x=nx;u.z=nz;smoothFacing(g,dx,dz,dt);travel=step;moving=true}else{delete u.destination;g.userData.route=null;}}}else{delete u.destination;g.userData.route=null}}if(!travel&&!state.paused)g.userData.moveSpeed=0;let wave=gait(g,moving,dt,travel);g.position.set(u.x,T.MathUtils.lerp(g.position.y,elevation(u.x,u.z)+((document.getElementById('spriteMode')?.checked??true)?0:Math.abs(wave)*.025),1-Math.exp(-18*dt)),u.z);g.userData.legs.forEach((l,j)=>l.rotation.x=wave*(j?-.45:.45))})}let lastEnvironment=0;// Retain the largest connected opaque region; discard translucent fringes and stray atlas fragments.
function cleanVillagerFrame(im){let w=im.width,h=im.height,n=w*h,a=im.data,seen=new Uint8Array(n),queue=new Int32Array(n),best=[];for(let p=0;p<n;p++){if(seen[p]||a[p*4+3]<128)continue;let head=0,tail=1;queue[0]=p;seen[p]=1;while(head<tail){let j=queue[head++],x=j%w,y=(j/w)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;let k=yy*w+xx;if(!seen[k]&&a[k*4+3]>=128){seen[k]=1;queue[tail++]=k;}}}if(tail>best.length)best=Array.from(queue.subarray(0,tail));}if(!best.length)return;seen.fill(0);for(let j of best)seen[j]=1;for(let j=0;j<n;j++){let k=j*4;if(!seen[j]){a[k]=a[k+1]=a[k+2]=a[k+3]=0;}else a[k+3]=255;}}
// Measured source rectangles (1774 x 887). Reuse clean poses where neighboring rows touch; never include an axe tip below idle boots.
const villagerRects=[
[[100,5,275,233],[329,5,506,233],[565,5,720,233],[795,5,964,233],[1008,5,1183,233],[1252,5,1422,233],[1497,5,1636,233]],
[[107,246,228,458],[344,246,464,458],[1044,244,1167,458],[1279,244,1400,458],[1507,243,1635,458],[1279,244,1400,458],[1044,244,1167,458]],
[[108,470,267,668],[108,470,267,668],[577,460,725,671],[577,460,725,671],[1026,480,1205,671],[1259,486,1438,671],[1500,480,1675,671]],
[[119,680,263,887],[346,683,492,887],[568,683,718,887],[797,681,948,887],[1029,683,1178,887],[1258,685,1412,887],[1489,680,1652,887]]
];
const artSheet=new Image(),artFrames=new Map();let artReady=false;artSheet.onload=()=>{artReady=true};artSheet.decoding='async';artSheet.fetchPriority='high';artSheet.src=encodeURI('Hoja de sprites pixel art de aldeano maderero.png');function artTexture(action,f,dir){if(!artReady)return null;let row={walk:0,idle:1,work:2,carry:3}[action]??1,col=action==='idle'?0:Math.min(6,Math.floor(Math.max(0,f-1)*7/24)),flip=action!=='idle'&&dir>4,key=[row,col,flip].join(':');if(artFrames.has(key))return artFrames.get(key);let cv=document.createElement('canvas');cv.width=256;cv.height=280;let ctx=cv.getContext('2d');let w=artSheet.naturalWidth,h=artSheet.naturalHeight;let rect=villagerRects[row][col],sx=rect[0]*w/1774,sy=rect[1]*h/887,sw=(rect[2]-rect[0])*w/1774,sh=(rect[3]-rect[1])*h/887;let tmp=document.createElement('canvas');tmp.width=Math.ceil(sw);tmp.height=Math.ceil(sh);let q=tmp.getContext('2d');q.drawImage(artSheet,sx,sy,sw,sh,0,0,tmp.width,tmp.height);let im=q.getImageData(0,0,tmp.width,tmp.height);cleanVillagerFrame(im);q.putImageData(im,0,0);let x0=tmp.width,y0=tmp.height,x1=0,y1=0;for(let y=0;y<tmp.height;y++)for(let x=0;x<tmp.width;x++){let k=(y*tmp.width+x)*4;if(im.data[k+3]>100){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}if(x1<=x0||y1<=y0)return null;let bw=x1-x0+1,bh=y1-y0+1,scale=Math.min(236/(w*.14),260/(h*.25));ctx.imageSmoothingEnabled=false;if(flip){ctx.translate(256,0);ctx.scale(-1,1)}ctx.drawImage(tmp,x0,y0,bw,bh,(256-bw*scale)/2,272-bh*scale,bw*scale,bh*scale);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;artFrames.set(key,t);return t}

/* Female villager: original high resolution sheets, isolated poses and shared cached textures.
   Work and walking are visual only; existing simulation and saved data are unchanged. */
const womanSheets={},womanFrames=new Map(),womanTextures=new Map();
const womanX=[0,240,455,685,915,1135,1376],womanY={2:[0,390,768],4:[0,204,390,585,768]};
function loadWomanSheet(path,rows){
 const img=new Image();img.decoding='async';if(rows===4)img.fetchPriority='low';
 img.onload=()=>{if(img.naturalWidth<1376||img.naturalHeight<768){console.warn('Hoja de aldeana demasiado pequeña',path);return;}womanSheets[rows]=img;};
 img.onerror=()=>console.warn('No se pudo cargar la hoja de aldeana',path);
 img.src=encodeURI('./'+path)+'?v=82';
}
// Verified original sheets: 2 x 6 and 4 x 6 poses; do not infer their layout from clothing colors.
loadWomanSheet('Gemini_Generated_Image_5s0kfo5s0kfo5s0k.jpg',2);
afterVillagePaint(()=>loadWomanSheet('Gemini_Generated_Image_62uamr62uamr62ua.jpg',4));
function womanPose(rows,row,col){
 const key=[rows,row,col].join(':');if(womanFrames.has(key))return womanFrames.get(key);
 const img=womanSheets[rows];if(!img)return null;
 const sx=img.naturalWidth/1376,sy=img.naturalHeight/768,ys=womanY[rows];
 const x0=Math.round(womanX[col]*sx),x1=Math.round(womanX[col+1]*sx),y0=Math.round(ys[row]*sy),y1=Math.round(ys[row+1]*sy);
 const w=x1-x0,h=y1-y0,n=w*h;
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const q=cv.getContext('2d',{willReadFrequently:true});q.drawImage(img,x0,y0,w,h,0,0,w,h);
 const im=q.getImageData(0,0,w,h),p=im.data,mask=new Uint8Array(n),seen=new Uint8Array(n),queue=new Int32Array(n);
 // Remove only light neutral checkerboard connected to the exterior, never cut pale clothing indiscriminately.
 for(let j=0;j<n;j++){let i=j*4,lo=Math.min(p[i],p[i+1],p[i+2]),hi=Math.max(p[i],p[i+1],p[i+2]);mask[j]=p[i+3]<32||(lo>=85&&hi-lo<=28)?1:0;}
 let head=0,tail=0;
 function bg(j){if(mask[j]&&!seen[j]){seen[j]=1;queue[tail++]=j;}}
 for(let x=0;x<w;x++){bg(x);bg((h-1)*w+x)}
 for(let y=0;y<h;y++){bg(y*w);bg(y*w+w-1)}
 while(head<tail){let j=queue[head++],x=j%w,y=j/w|0;if(x)bg(j-1);if(x+1<w)bg(j+1);if(y)bg(j-w);if(y+1<h)bg(j+w);}
 // Keep the main character and meaningful nearby components (e.g. separated shoes or tools).
 const labels=new Int32Array(n),parts=[null];let count=0,best=0,bestId=0;
 for(let j=0;j<n;j++){if(seen[j]||labels[j])continue;count++;head=0;tail=1;queue[0]=j;labels[j]=count;
  let l=w,t=h,r=-1,b=-1,strong=0;
  while(head<tail){let a=queue[head++],x=a%w,y=a/w|0,i=a*4;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   if(Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])>30)strong++;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;let k=yy*w+xx;if(!seen[k]&&!labels[k]){labels[k]=count;queue[tail++]=k;}}
  }
  parts[count]={l,t,r,b,size:tail,strong};
  if(tail>best){best=tail;bestId=count;}
 }
 if(best<n*.015||best>n*.8)return null;
 const main=parts[bestId],keep=new Uint8Array(count+1);keep[bestId]=1;
 for(let k=1;k<=count;k++){if(k===bestId)continue;let v=parts[k];
  let dx=Math.max(0,main.l-v.r,v.l-main.r),dy=Math.max(0,main.t-v.b,v.t-main.b);
  if(v.size>=Math.max(12,n*.0003)&&v.strong>=Math.max(3,v.size*.06)&&dx<w*.22&&dy<h*.12)keep[k]=1;
 }
 // Do not fill enclosed transparent gaps or discard separate tools solely for being disconnected.
 let l=w,t=h,rr=-1,b=-1;
 for(let j=0;j<n;j++){let i=j*4;if(!keep[labels[j]]){p[i]=p[i+1]=p[i+2]=p[i+3]=0;continue;}p[i+3]=255;let x=j%w,y=j/w|0;l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);}
 if(rr<l||b<t)return null;
 q.putImageData(im,0,0);
 // Bottom of every pose is the same ground anchor. Preserve one standing scale per source sheet;
 // kneeling poses remain naturally shorter instead of being stretched to standing height.
 const bw=rr-l+1,bh=b-t+1,scale=Math.min(480/bw,520/bh,496/((rows===2?330:165)*sy));
 let footL=w,footR=0;
 for(let y=Math.max(t,b-Math.round(bh*.10));y<=b;y++)for(let x=l;x<=rr;x++)if(p[(y*w+x)*4+3]>128){footL=Math.min(footL,x);footR=Math.max(footR,x)}
 const foot=footR>=footL?(footL+footR)/2:(l+rr)/2;
 const out=document.createElement('canvas');out.width=512;out.height=560;
 const a=out.getContext('2d');a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';
 const left=Math.max(12,Math.min(500-bw*scale,256-(foot-l)*scale));
 a.drawImage(cv,l,t,bw,bh,left,544-bh*scale,bw*scale,bh*scale);
 womanFrames.set(key,out);return out;
}
function womanArtTexture(action,f,dir){
 const phase=Math.max(0,f-1)/24,side=dir>0&&dir<4,rear=dir>=3&&dir<=5;
 let poses,flip=false;
 if(action==='work'){poses=[[4,2,0],[4,2,1],[4,2,2],[4,2,1]];flip=dir>4;}
 else if(action==='build'){poses=[[4,3,0],[4,3,1],[4,3,2],[4,3,3],[4,3,4],[4,3,5]];flip=dir>4;}
 else if(action==='carry'){poses=[[4,2,3],[4,2,4],[4,2,5],[4,2,4]];flip=dir>4;}
 else if(action==='walk'){
  if(rear){poses=[[4,1,0],[4,1,1],[4,1,2],[4,1,3],[4,1,4],[4,1,5]];flip=dir===3;}
  else if(dir===2||dir===6){poses=[[2,0,1],[2,0,2],[2,0,4],[2,1,2]];flip=dir===6;}
  else{poses=[[4,0,0],[4,0,3],[4,0,4],[4,0,1]];flip=dir>4;}
 }else{
  if(dir===0)poses=[[2,0,0],[2,1,0]];
  else if(dir===4)poses=[[2,0,5],[2,1,5]];
  else if(rear){poses=[[4,1,0],[4,1,2]];flip=dir===3;}
  else{poses=[[2,0,2],[2,1,2]];flip=dir>4;}
 }
 const pose=poses[Math.floor(phase*poses.length)%poses.length],key=pose.join(':')+':'+flip;
 if(womanTextures.has(key))return womanTextures.get(key);
 let cv=womanPose(...pose);if(!cv){const fallback=womanPose(2,0,dir>=3&&dir<=5?5:0);if(!fallback)return null;const fallbackKey='fallback:'+String(dir>=3&&dir<=5);if(!womanTextures.has(fallbackKey)){const t=new T.CanvasTexture(fallback);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;womanTextures.set(fallbackKey,t);}return womanTextures.get(fallbackKey);}
 if(flip){let mirror=document.createElement('canvas');mirror.width=cv.width;mirror.height=cv.height;let a=mirror.getContext('2d');a.translate(cv.width,0);a.scale(-1,1);a.drawImage(cv,0,0);cv=mirror;}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;womanTextures.set(key,tex);return tex;
}

const spriteCache=new Map();
function spriteTexture(kind,dir,frame,variant=0,action='walk'){let key=[kind,dir,frame,variant,action].join(':');if(spriteCache.has(key))return spriteCache.get(key);let cv=document.createElement('canvas');cv.width=192;cv.height=240;let a=cv.getContext('2d');a.scale(1.5,1.5);let phase=frame===0?0:(frame-1)/24*Math.PI*2,walk=frame!==0&&(action==='walk'||action==='carry'),side=Math.sin(dir*Math.PI/4),front=Math.cos(dir*Math.PI/4),unit=U.types[kind],guard=kind==='guard'||kind==='rival'||kind==='lancer'||kind==='knight',female=kind==='woman'||kind==='healer',cx=64+side*3,bob=walk?Math.abs(Math.sin(phase))*2:action==='idle'?Math.sin(phase)*.65:action==='work'?Math.sin(phase)*1.5:0;
function oval(x,y,rx,ry,c1,c2){let g=a.createLinearGradient(x-rx,y-ry,x+rx,y+ry);g.addColorStop(0,c1);g.addColorStop(.25,c1);g.addColorStop(1,c2);a.fillStyle=g;a.beginPath();a.ellipse(x,y,rx,ry,0,0,7);a.fill();a.strokeStyle='#29251e70';a.lineWidth=.65;a.stroke()}
function poly(p,c1,c2){let g=a.createLinearGradient(40,35,88,115);g.addColorStop(0,c1);g.addColorStop(1,c2);a.fillStyle=g;a.beginPath();p.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();a.fill();a.strokeStyle='#30291e90';a.lineWidth=.8;a.stroke()}
function limb(x,y,ex,ey,w,c1,c2){a.lineCap='round';a.strokeStyle=c2;a.lineWidth=w+1;a.beginPath();a.moveTo(x,y);a.lineTo(ex,ey);a.stroke();a.strokeStyle=c1;a.lineWidth=w-3;a.beginPath();a.moveTo(x-1,y);a.lineTo(ex-1,ey);a.stroke()}
let colors=['#91a36b','#425638'],cloth=kind==='rival'?['#b95a4a','#682722']:unit&&kind!=='guard'?[unit.color,'#403b30']:guard?['#8fa9c0','#304b69']:female?['#b77755','#753c31']:colors;
if(guard){a.fillStyle='#17150f22';a.beginPath();a.ellipse(64,147,25,5,0,0,7);a.fill();}
a.save();a.translate(0,-bob);let order=side>=0?[-1,1]:[1,-1];for(let s of order){let p=walk?Math.sin(phase+s*Math.PI/2):0,lift=walk?Math.max(0,Math.cos(phase+s*Math.PI/2))*8:0,x=cx+s*(10-4*Math.abs(side)),fx=x+p*side*15,fy=139+p*front*6-lift,kx=x+p*side*7,ky=120+p*front*3-lift*.35;limb(x,104,kx,ky,13,guard?'#9da9ae':'#826c51','#40392f');limb(kx,ky,fx,fy-4,11,guard?'#78858c':'#68533e','#3b332a');oval(fx+side*4,fy,9,5,'#76614b','#30271f');if(guard)oval(kx,ky,6,5,'#c3cbd0','#647078')}
let arm=(s)=>{let p=walk?Math.sin(phase+s*Math.PI/2):0,x=cx+s*(20-5*Math.abs(side)),ex=x-p*side*12,ey=99-p*front*7;if(action==='work'){ex=cx+s*12+side*12;ey=78+Math.sin(phase)*12}else if(action==='carry'){ex=cx+s*12;ey=78}limb(x,64,ex,ey-5,12,guard?'#9daab2':cloth[0],guard?'#4e606b':cloth[1]);oval(ex,ey,5,6,'#e4bd96','#a57554')};if(guard&&front<0){oval(cx-27+side*7,84,10,19,'#b99c61','#695333')}arm(order[0]);poly([[cx-17,55],[cx+17,55],[cx+24,69],[cx+19,96],[cx+22,108],[cx-22,108],[cx-19,96],[cx-24,69]],cloth[0],cloth[1]);if(female){let sway=walk?Math.sin(phase)*2.5:0;poly([[cx-17,89],[cx+17,89],[cx+30+sway,135],[cx-30+sway,135]],'#b77755','#753c31');poly([[cx-9,98],[cx+9,98],[cx+17+sway,131],[cx-17+sway,131]],front<-.5?'#a96549':'#f3e5c9',front<-.5?'#753c31':'#b8a17e');a.strokeStyle='#592e2b66';a.lineWidth=1.2;for(let k of [-1,1]){a.beginPath();a.moveTo(cx+k*13,105);a.lineTo(cx+k*23+sway,132);a.stroke()}}if(guard){poly([[cx-17,59],[cx+17,59],[cx+18,83],[cx,93],[cx-18,83]],'#c6d0d4','#687b85');for(let s of [-1,1])oval(cx+s*19,64,10,7,'#d0d8db','#687781')}else{a.strokeStyle='#ffffff25';a.lineWidth=1.5;for(let s of [-1,1]){a.beginPath();a.moveTo(cx+s*8,68);a.lineTo(cx+s*12,96);a.stroke()}if(front<0)oval(cx,79,14,19,'#ad8d60','#705438')}
poly([[cx-21,96],[cx+21,96],[cx+21,102],[cx-21,102]],'#9b744c','#503624');if(front>=0)oval(cx+side*7,99,4,3,'#e3c276','#92703a');arm(order[1]);oval(cx,45,17,20,'#efc49d','#a26e50');if(front<-.5)oval(cx,43,18,19,'#816344','#4d3929');if(female){oval(cx,35,21,20,'#f5e7ca','#b9a385');if(front>=-.5)oval(cx+side*4,46,13,15,'#efc49d','#a26e50');poly([[cx-20,35],[cx-14,43],[cx-17,66],[cx-25,61]],'#f5e7ca','#b9a385');poly([[cx+20,35],[cx+14,43],[cx+17,66],[cx+25,61]],'#f5e7ca','#b9a385');if(front<-.5)poly([[cx-17,43],[cx+17,43],[cx+10,69],[cx-10,69]],'#f5e7ca','#b9a385')}else if(guard){oval(cx,33,20,16,'#dce3e6','#687781');poly([[cx-19,38],[cx+19,38],[cx+16,44],[cx-16,44]],'#b5c4cc','#52616c');if(front>=0)oval(cx+side*8,46,2,7,'#b9c6cb','#64717b')}else{oval(cx,29,20,10,'#c6ab76','#725333');oval(cx,35,24,4,'#d0b984','#80603a')}if(front>=0){a.fillStyle='#3d3028';for(let s of [-1,1]){a.beginPath();a.arc(cx+side*8+s*5,45,1.3,0,7);a.fill()}a.strokeStyle='#925e46';a.beginPath();a.moveTo(cx+side*9,48);a.lineTo(cx+side*9+2,52);a.stroke()}if(guard&&front>=0){let sx=cx-32+side*3;oval(sx,91,9,18,'#d0b36b','#766039');oval(sx,91,6,14,kind==='rival'?'#bb5141':'#7291a7',kind==='rival'?'#662923':'#344f6c');oval(sx,91,2.5,3,'#e1d5b0','#87764e')}if(!guard&&action==='carry'){for(let j=0;j<3;j++){let yy=77+j*7;poly([[cx-24,yy],[cx+24,yy-3],[cx+24,yy+4],[cx-24,yy+7]],'#b68c58','#654529');oval(cx+24,yy,4,4,'#e0bb80','#957044')}}if(!guard&&action==='work'){oval(cx+side*15,102+Math.sin(phase)*10,9,4,'#c3a16c','#775839')}if(unit&&kind!=='guard'){poly([[cx-15,96],[cx+15,96],[cx+13,108],[cx-13,108]],unit.color,'#54422e');if(kind==='healer'){a.fillStyle='#fff1c8';a.fillRect(cx-3,72,6,16);a.fillRect(cx-8,77,16,6);}if(kind==='archer'){poly([[cx-21,36],[cx,16],[cx+22,36],[cx+16,43],[cx-16,43]],'#78964e','#374d2c');}if(kind==='knight'||kind==='lancer'){oval(cx,20,5,9,unit.color,'#664831');oval(cx-30,89,8,16,unit.color,'#4c4534');}if(kind==='logger'||kind==='miner'){oval(cx,30,22,7,unit.color,'#4b3827');a.fillStyle='#e3c791';a.fillRect(cx-9,82,18,7);}}a.restore();let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;spriteCache.set(key,t);return t}
function updateSprites(){let enabled=document.getElementById('spriteMode')?.checked??true;for(let [kind,group] of [['villager',villagers],['guard',guardGroup]])group.children.forEach((g,i)=>{let u=g.userData,variant=0,appearance=kind==='villager'&&i%2===1?'woman':kind;if(!u.sprite){let s=new T.Sprite(new T.SpriteMaterial({map:spriteTexture(appearance,0,0,variant),transparent:true,alphaTest:.45,depthWrite:true}));s.position.y=.57;s.scale.set(.92,1.15,1);if(appearance==='villager'){s.scale.set(1.6,1.75,1);s.center.set(.5,8/280);s.position.y=.025;}g.add(s);u.sprite=s;u.contactShadow=contactShadow(g,0,0,kind==='guard'?.65:.62,.48);}for(let child of g.children)if(child!==u.sprite&&child!==u.contactShadow){if(child===u.bundle){if(enabled)child.visible=false}else child.visible=!enabled;}u.sprite.visible=enabled;if(u.contactShadow)u.contactShadow.visible=enabled;if(enabled){let moving=!!u.movingNow&&!u.chopping;let heading=moving?(u.travelFacing??g.rotation.y):g.rotation.y;let dir=((Math.round((heading-angle)/(Math.PI/4))%8)+8)%8,action=kind==='villager'&&state.hauls?.[i]?.cargo?'carry':u.chopping||(!moving&&u.atWork)?'work':moving?'walk':'idle';let now=performance.now();if(!state.paused)u.spriteClock=now;let f=action==='walk'||(action==='carry'&&moving)?1+Math.floor((((u.stride||0)*.70)%(Math.PI*2))/(Math.PI*2)*24):1+Math.floor(((u.spriteClock||0)/(action==='work'?1100:2400)%1)*16)*1.5;f=Math.floor(f);let visualAction=appearance==='villager'&&action==='work'&&!u.chopping?'idle':action;let guardState=kind==='guard'?state.guards[i]:null;
if(kind==='guard'){
 let camp=Number.isInteger(guardState?.rivalTarget)?rivalCamps()[guardState.rivalTarget]:null;
 let active=camp&&camp.hp>0&&Math.hypot(guardState.x-camp.x,guardState.z-camp.z)<=U.get(guardState).range;
 visualAction=moving?'walk':U.get(guardState).power&&(active||defenseState().remaining)?'attack':'idle';
 let clock=u.spriteClock||0;
 let guardFrame=visualAction==='walk'?Math.floor(clock/115)%8:visualAction==='attack'?Math.floor(clock/180)%8:Math.floor(clock/220)%8;visualAction==='walk'?Math.floor(clock/115)%8:visualAction==='attack'?Math.floor(clock/110)%8:Math.floor(clock/220)%8;
 let unitKind=guardState?.unitType||'guard';let art=unitKind==='guard'?rivalArt(visualAction,guardFrame,visualAction==='idle'?false:dir>4,true):spriteTexture(unitKind,dir,1+guardFrame*3,0,visualAction);
 u.sprite.scale.set(1.02,1.27,1);u.sprite.center.set(.5,18/240);u.sprite.position.y=.02;
 u.sprite.material.map=art||spriteTexture(appearance,visualAction==='idle'?0:dir,f,variant,action);
 return;
}
const facing=action==='idle'?0:dir;let art=appearance==='villager'?artTexture(visualAction,f,facing):appearance==='woman'?womanArtTexture(action==='work'&&!u.chopping?'build':action,f,facing):null;u.sprite.material.map=art||spriteTexture(appearance,facing,f,variant,action);if(kind==='villager'){const size=art?.91:.88;u.sprite.scale.set((art?1.6:.92)*size,(art?1.75:1.15)*size,1);u.sprite.center.set(.5,art?8/280:.1);u.sprite.position.y=.025;}}})}

let selectionVisual=null, selectionLabel=null;
function refreshBuildingSelectionVisual(){
 const b=state.focus, active=b&&!state.selected&&!landMode&&!unitSelection&&state.buildings.includes(b);
 if(!selectionVisual){
  selectionVisual=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffd66b,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  // Four narrow strips leave the central footprint transparent.
  selectionVisual.geometry.dispose();
  const group=new T.Group(), material=selectionVisual.material;
  for(let i=0;i<4;i++){const strip=new T.Mesh(new T.PlaneGeometry(1,1),material);strip.rotation.x=-Math.PI/2;group.add(strip);}
  selectionVisual=group;scene.add(group);
  selectionLabel=document.createElement('div');
  Object.assign(selectionLabel.style,{position:'fixed',pointerEvents:'none',zIndex:'12',transform:'translate(-50%,-100%)',background:'#302515',color:'#ffe4a0',border:'1px solid #c99b49',borderRadius:'5px',padding:'4px 9px',font:'bold 12px Georgia, serif',whiteSpace:'nowrap',boxShadow:'0 2px 5px #0008'});
  document.body.append(selectionLabel);
 }
 selectionVisual.visible=!!active;selectionLabel.hidden=!active;
 if(!active)return;
 const [w,d]=buildingSize(b),base=Math.max(...cells(b).map(p=>elevation(p.x+.5,p.y+.5)))+.045,t=.075;
 selectionVisual.position.set(b.x,base,b.y);
 const strips=selectionVisual.children;
 for(let i=0;i<4;i++){let q=strips[i];if(i<2){q.scale.set(w,t,1);q.position.set(w/2,0,i===0?t/2:d-t/2);}else{q.scale.set(t,d,1);q.position.set(i===2?t/2:w-t/2,0,d/2);}}
 const root=structures.children[state.buildings.indexOf(b)];
 const p=new T.Vector3(b.x+w/2,base+Math.max(1.1,w*.7),b.y+d/2);
 if(root){const bounds=new T.Box3().setFromObject(root);if(Number.isFinite(bounds.max.y))p.y=Math.max(p.y,bounds.max.y+.25);}
 p.project(camera);if(root?.userData.castleSprite){const s=root.userData.castleSprite;p.copy(s.getWorldPosition(new T.Vector3()).project(camera));p.y+=(s.scale.y+.18)*camera.projectionMatrix.elements[5];}else if(root?.userData.buildingArtSprite){const s=root.userData.buildingArtSprite;p.copy(s.getWorldPosition(new T.Vector3()).project(camera));const art=s.userData.art;p.y+=((art?(art.anchorY*320-art.top)/art.scale:s.scale.y*(1-s.center.y))+.15)*camera.projectionMatrix.elements[5];}const rect=canvas.getBoundingClientRect();
 selectionLabel.hidden=p.z<-1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;
 const label=defs[b.type].name+' · Nivel '+(b.level||1);
 if(selectionLabel.textContent!==label)selectionLabel.textContent=label;
 selectionLabel.style.left=rect.left+(p.x+1)*rect.width/2+'px';selectionLabel.style.top=rect.top+(1-p.y)*rect.height/2+'px';
}

let lastSeparationFrame=performance.now();
// 35.1: collection markers are clickable UI, not part of the physical sprite.
const farmMarkers=new Map();
function collectFarm(b){
 if(!state.buildings.includes(b)||b.type!=='farm'||!window.PDSFarm)return;
 const result=window.PDSFarm.collect(state,b,storageLimit(),saveCommittedAction);
 if(!result.ok){toast(result.reason);return;}
 log('Cosecha recogida: '+result.grain+' grano · '+result.food+' alimentos');
 update();toast('🌾 +'+result.grain+' grano · +'+result.food+' alimentos');
}
function farmStatus(b){
 const h=window.PDSFarm?.pending(b);
 if(h&&(h.grain||h.food))return 'Cosecha lista: '+h.grain+' grano · '+h.food+' alimentos';
 if(b.off)return 'Producción pausada';
 if(!(b.workers>0))return 'Asigna trabajadores para cultivar';
 return state.paused?'Partida pausada':'Próxima cosecha: '+(Math.max(0,nextProduction-performance.now())/1000).toFixed(1)+' s';
}
function refreshFarmMarkers(){
 const F=window.PDSFarm;if(!F)return;
 const rect=canvas.getBoundingClientRect(),live=new Set(),p=new T.Vector3();
 for(const g of structures.children){
  const b=g.userData.buildingArtBuilding;if(b?.type!=='farm')continue;
  const h=F.pending(b);if(!h.grain&&!h.food)continue;live.add(b);
  let button=farmMarkers.get(b);if(!button){
   button=document.createElement('button');button.type='button';button.className='pds-farm-ready';button.setAttribute('aria-label','Recoger cosecha');
   button.onclick=e=>{e.stopPropagation();collectFarm(b)};document.body.append(button);farmMarkers.set(b,button);
  }
  if(button.dataset.art!==String(F.iconReady)){button.dataset.art=String(F.iconReady);button.innerHTML=F.iconReady?'<img src="./cosecha-35.webp" alt=""><span>Recoger</span>':'<span class="farm-fallback">🌾</span><span>Recoger</span>';}
  const sp=g.userData.buildingArtSprite,art=sp?.userData.art;
  if(!sp||!art){button.hidden=true;continue;}
  sp.getWorldPosition(p).project(camera);p.y+=((art.anchorY*320-art.top)/art.scale+.35)*camera.projectionMatrix.elements[5];
  button.hidden=!!(state.selected||landMode||relocating||p.z<-1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1);
  if(!button.hidden){button.style.left=rect.left+(p.x+1)*rect.width/2+'px';button.style.top=rect.top+(1-p.y)*rect.height/2+'px';button.title=h.grain+' grano · '+h.food+' alimentos';}
 }
 for(const [b,el] of farmMarkers)if(!live.has(b)){el.remove();farmMarkers.delete(b);}
 const status=$('farmPanelStatus');if(status&&state.focus?.type==='farm')status.textContent=farmStatus(state.focus);
}
function frame(){requestAnimationFrame(frame);fpsFrames++;let nowF=performance.now();if(nowF-fpsStart>=1000){let el=$('fps');if(el)el.textContent=Math.round(fpsFrames*1000/(nowF-fpsStart))+' FPS';fpsFrames=0;fpsStart=nowF;}let w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;if(!syncMapCamera(w,h))return;if(!initialArtReady&&(!gardenArtSettled||!castleArtSettled))return;sun.position.set(target.x-20,45,target.z-25);sun.target.position.copy(target);sun.intensity=state.day%4===0?.45:2.3;for(let g of structures.children)if(g.userData.blades&&!state.paused)g.userData.blades.rotation.z+=.012;waterMesh.material.opacity=.82+.05*Math.sin(performance.now()/900);if(performance.now()-lastEnvironment>500){refreshForest();refreshDeposits();lastEnvironment=performance.now()}moveVillagers();syncArtForest();renderGuards();separateFriendlyUnits(Math.min(.05,Math.max(0,(nowF-lastSeparationFrame)/1000)));lastSeparationFrame=nowF;rivalOrders();renderRivals();updateSprites();animateCombatLabels();refreshUnit();refreshGroup();animateDestination();animateDeliveries();updateLighting();updateWeather();fitGardenSprites();fitCastleSprites();fitNewBuildingSprites();refreshBuildingSelectionVisual();refreshFarmMarkers();renderer.render(scene,camera);if(!initialArtReady)revealInitialGame();}
function occupied(x,y){return state.buildings.some(b=>contains(b,x,y))||(state.roads||[]).some(r=>r.x===x&&r.y===y)}
function screenToTile(cx,cy){let r=canvas.getBoundingClientRect();if(!r.width||!r.height||!syncMapCamera(canvas.parentElement.clientWidth,canvas.parentElement.clientHeight))return {x:-1,y:-1};let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((cx-r.left)/r.width*2-1,1-(cy-r.top)/r.height*2),camera);let p=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);if(!ray.ray.intersectPlane(plane,p))return {x:-1,y:-1};for(let i=0;i<5;i++){plane.constant=-elevation(p.x,p.z);if(!ray.ray.intersectPlane(plane,p))break}return {x:Math.floor(p.x),y:Math.floor(p.z),worldX:p.x,worldZ:p.z}}
function place(x,y){
 let d=defs[state.selected];if(!d)return;
 if(state.selected==='castle')return toast('El ayuntamiento es único. Utiliza Trasladar edificio.');
 if(x<0||y<0||x>=COLS||y>=ROWS){toast('Selecciona una casilla dentro del mapa.');return}
 if(!valid({x,y,type:state.selected})){toast('Necesitas terreno propio, despejado y fuera del agua.');return}
 if(terrain(x,y)==='water'){toast('No puedes construir sobre el agua.');return}
 if(!canAfford(d.cost)){toast('No tienes recursos suficientes.');return}
 for(let [k,v] of Object.entries(d.cost)){if(k==='gold')state.gold-=v;else if(k==='gems')state.gems-=v;else state.res[k]-=v;}
 if(state.selected==='road'||state.selected==='wall'){
  state.roads=state.roads||[];state.roads.push({x,y,type:state.selected});
 }else{
  let b={x,y,type:state.selected,level:1,workers:0};if(b.type==='garden')b.gardenSize=3;state.buildings.push(b);
 }
 log('Se construyó '+d.name+'.');const repeat=state.selected==='road'||state.selected==='wall';if(!repeat){state.selected=null;document.querySelectorAll('.build').forEach(b=>b.classList.remove('active'));}state.focus=null;$('details').innerHTML='<strong>'+d.name+'</strong><br>'+d.desc;update();saveCommittedAction();
}
let speed=1;let nextProduction=performance.now()+4000/speed;function storageLimit(){return 250+state.buildings.filter(b=>b.type==='warehouse').reduce((n,b)=>n+250*(b.level||1),0)}function addResource(k,n,produced=false){const added=Math.max(0,Math.min(n,storageLimit()-state.res[k]));state.res[k]+=added;if(produced)questTrack(k,added);return added;}function defenseState(){
 let d=state.defense;
 if(!d||typeof d!=='object')d=state.defense={next:state.day+12,wave:0,remaining:0,wins:0,losses:0};
 for(const k of ['next','wave','remaining','wins','losses'])if(!Number.isFinite(d[k]))d[k]=k==='next'?state.day+12:0;
 return d;
}
function defensePower(){
 let guards=(state.guards||[]).filter(u=>(u.hp??100)>0);
 return guards.reduce((n,u)=>n+(U.get(u).power?Math.max(1,Math.round((u.hp??U.get(u).hp)/10)):0),0)+state.buildings.filter(b=>!b.off).reduce((n,b)=>n+(b.type==='tower'?3:b.type==='gate'?2:b.type==='wall'?.25:0)*(b.level||1),0);
}
function villageEvents(){
 let d=defenseState(), guards=state.guards||[];
 if(!d.remaining&&state.day>=d.next){
  d.wave++;d.remaining=Math.min(100,18+d.wave*8);log('Alerta: incursión ficticia de nivel '+d.wave+'. Los guerreros defienden automáticamente.');toast('¡Alerta de defensa!');
 }
 if(d.remaining){
  let power=defensePower();
  d.remaining=Math.max(0,d.remaining-Math.max(1,Math.floor(power)));
  if(power<8&&d.remaining){state.res.food=Math.max(0,state.res.food-3);state.happiness=Math.max(0,state.happiness-2);}
  if(!d.remaining){
   if(power>=8){d.wins++;state.gold+=20+d.wave*5;state.happiness=Math.min(100,state.happiness+4);log('Defensa exitosa: recompensa de oro y bienestar.');}
   else{d.losses++;log('La incursión terminó; se perdieron algunas reservas.');}
   d.next=state.day+Math.max(12,20-Math.floor(d.wave/2));
  }
 } 
 if(state.day%9===0){let event=Math.floor(state.day/9)%4;
  if(event===0){addResource('food',12);log('Cosecha abundante: +12 alimentos (según capacidad).');}
  if(event===1){state.happiness=Math.min(100,state.happiness+6);log('Festival del Sol: +6 bienestar.');}
  if(event===2){state.gold+=15;log('Comerciante visitante: +15 oro.');}
  if(event===3){state.res.food=Math.max(0,state.res.food-8);log('Temporada seca: se consumen hasta 8 alimentos adicionales.');}
 }
 if(state.day%6===0&&state.happiness>=80&&state.res.food>=20&&state.pop<housing()){state.pop++;state.res.food-=5;log('Un nuevo aldeano se incorpora al asentamiento.');}
 if(state.day%3===0&&guards.length)state.res.food=Math.max(0,state.res.food-Math.ceil(guards.length/2));
}
const rivalVisuals=new Map(),rivalAtlas=new Image(),rivalFrames=new Map();
rivalAtlas.decoding='async';rivalAtlas.fetchPriority='low';afterVillagePaint(()=>{rivalAtlas.src=encodeURI('Hoja de sprites del guerrero medieval.png');});
const rivalRows={walk:[35,210,[240,378,510,646,780,916,1047,1181,1300]],attack:[231,420,[240,378,510,646,780,925,1052,1181,1300]],idle:[823,1014,[240,380,515,650,785,920,1055,1190,1300]]};
function rivalArt(action,frame,flip=false,ally=false){
 if(!rivalAtlas.complete||!rivalAtlas.naturalWidth)return null;
 let [y0,y1,xs]=rivalRows[action]||rivalRows.idle;let j=frame%(xs.length-1),key=[action,j,flip,ally].join(':');if(rivalFrames.has(key))return rivalFrames.get(key);
 let cv=document.createElement('canvas');cv.width=192;cv.height=240;let a=cv.getContext('2d'),tmp=document.createElement('canvas');tmp.width=xs[j+1]-xs[j];tmp.height=y1-y0;let q=tmp.getContext('2d',{willReadFrequently:true});q.drawImage(rivalAtlas,xs[j]*rivalAtlas.naturalWidth/1536,y0*rivalAtlas.naturalHeight/1024,tmp.width*rivalAtlas.naturalWidth/1536,tmp.height*rivalAtlas.naturalHeight/1024,0,0,tmp.width,tmp.height);
 let im=q.getImageData(0,0,tmp.width,tmp.height),p=im.data,w=tmp.width,h=tmp.height;
 // Preserve actual alpha where present; otherwise remove smooth background connected to crop borders.
 let transparent=0;for(let k=3;k<p.length;k+=4)if(p[k]<16)transparent++;
 if(transparent<w*h*.05){let seen=new Uint8Array(w*h),queue=new Int32Array(w*h),head=0,tail=0;
 function add(i){if(i<0||i>=w*h||seen[i])return;seen[i]=1;queue[tail++]=i;}
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
 while(head<tail){let i=queue[head++],x=i%w,y=i/w|0,k=i*4;let ns=[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1];for(let n of ns){if(n<0||seen[n])continue;let l=n*4,d=Math.abs(p[k]-p[l])+Math.abs(p[k+1]-p[l+1])+Math.abs(p[k+2]-p[l+2]);if(d<24)add(n);} }
 for(let i=0;i<seen.length;i++)if(seen[i])p[i*4+3]=0;
 }
 // Crop lower shadow fringe and isolate the main figure.
 for(let y=h-13;y<h;y++)for(let x=0;x<w;x++)p[(y*w+x)*4+3]=0;
 cleanVillagerFrame(im);if(ally){for(let k=0;k<p.length;k+=4){let r=p[k],g=p[k+1],b=p[k+2];if(p[k+3]>0&&r>g*1.45&&r>b*1.35&&r-g>24&&g<r*.69){p[k]=Math.round(b*.75+g*.2);p[k+1]=Math.round(g*.6+r*.35);p[k+2]=Math.min(255,Math.round(r*.95+g*.16));}}}q.putImageData(im,0,0);let left=w,right=0,top=h,bottom=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 if(right<=left||bottom<=top)return null;
 let scale=1.12,bw=right-left+1,bh=bottom-top+1;a.imageSmoothingEnabled=false;if(flip){a.translate(192,0);a.scale(-1,1);}a.drawImage(tmp,left,top,bw,bh,(192-bw*scale)/2,222-bh*scale,bw*scale,bh*scale);
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;rivalFrames.set(key,t);return t;
}

const RIVAL_MAX_UNITS=5,RIVAL_UNIT_HP=34,RIVAL_MAX_HP=RIVAL_MAX_UNITS*RIVAL_UNIT_HP;
function rivalCamps(){
 if(!Array.isArray(state.rivalCamps)||state.rivalLayout!==3){
  const previous=Array.isArray(state.rivalCamps)?state.rivalCamps:[];state.rivalLayout=3;
  state.rivalCamps=previous.filter(c=>c&&Number.isFinite(c.x)&&Number.isFinite(c.z)).slice(0,10);
  for(const c of state.rivalCamps){c.hp=Math.max(0,Math.min(RIVAL_MAX_HP,(c.hp??100)>0?Math.round((c.hp??100)*RIVAL_MAX_HP/100):0));c.units=Math.ceil(c.hp/RIVAL_UNIT_HP);}
  const origins=[[83,50],[50,84],[12,48],[50,12],[82,82],[12,82],[85,12],[12,12],[30,14],[92,66]];
  for(const [x,z] of origins){
   if(state.rivalCamps.length>=10)break;
   if(state.rivalCamps.some(c=>Math.hypot(c.x-x,c.z-z)<8))continue;
   let p=null;for(let radius=0;radius<12&&!p;radius++)for(let a=-radius;a<=radius&&!p;a++)for(let b=-radius;b<=radius;b++){let xx=x+a,zz=z+b;if(xx>3&&zz>3&&xx<96&&zz<96&&Math.hypot(xx-50,zz-50)>=30&&terrain(xx,zz)==='grass'&&!occupied(xx,zz)&&!state.rivalCamps.some(c=>Math.hypot(c.x-xx, c.z-zz)<9)){p={x:xx+.5,z:zz+.5,hp:RIVAL_MAX_HP,units:RIVAL_MAX_UNITS};break;}}
   if(p)state.rivalCamps.push(p);
  }
 }
 return state.rivalCamps;
}
// Troll atlas: crop source art once, cache textures, keep feet aligned.
const trollAtlas=new Image(),trollCache=new Map();
trollAtlas.decoding='async';trollAtlas.fetchPriority='low';afterVillagePaint(()=>{trollAtlas.src='./Gemini_Generated_Image_e2monse2monse2mo.jpg';});
const trollRects={idle:[[1036,332,150,126],[1190,332,126,126],[1347,332,137,126]],walk:[[194,39,112,132],[349,39,112,132],[509,39,112,132],[666,39,112,132]],attack:[[29,313,117,145],[175,469,151,140],[325,481,151,128],[486,481,149,128],[643,480,149,128]]};
function trollArt(action,frame){
 if(!trollAtlas.complete||!trollAtlas.naturalWidth)return null;
 const list=trollRects[action]||trollRects.idle,j=frame%list.length,key=action+':'+j;if(trollCache.has(key))return trollCache.get(key);
 const [x,y,w,h]=list[j],tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const q=tmp.getContext('2d',{willReadFrequently:true});
 q.drawImage(trollAtlas,x*trollAtlas.naturalWidth/1662,y*trollAtlas.naturalHeight/928,w*trollAtlas.naturalWidth/1662,h*trollAtlas.naturalHeight/928,0,0,w,h);
 const im=q.getImageData(0,0,w,h),p=im.data,n=w*h,mask=new Uint8Array(n),seen=new Uint8Array(n),queue=new Int32Array(n);
 // Reject light neutral JPEG matte; keep only the largest connected silhouette.
 for(let i=0;i<n;i++){let k=i*4,lo=Math.min(p[k],p[k+1],p[k+2]),hi=Math.max(p[k],p[k+1],p[k+2]);mask[i]=p[k+3]>0&&!(lo>175&&hi-lo<45)?1:0;}
 let largest=[];
 for(let i=0;i<n;i++){if(!mask[i]||seen[i])continue;let head=0,tail=0;queue[tail++]=i;seen[i]=1;
 while(head<tail){let a=queue[head++],x=a%w,y=a/w|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;let z=yy*w+xx;if(mask[z]&&!seen[z]){seen[z]=1;queue[tail++]=z;}}}
 if(tail>largest.length)largest=Array.from(queue.subarray(0,tail));}
 if(!largest.length)return null;mask.fill(0);for(let i of largest)mask[i]=1;
 let l=w,r=0,t=h,b=0;
 for(let i=0;i<n;i++){let k=i*4,x=i%w,y=i/w|0;if(!mask[i]){p[k]=p[k+1]=p[k+2]=p[k+3]=0;continue;}
 let edge=x===0||x===w-1||y===0||y===h-1||!mask[i-1]||!mask[i+1]||!mask[i-w]||!mask[i+w];
 if(edge){let lo=Math.min(p[k],p[k+1],p[k+2]);if(lo>125){p[k]=Math.round(p[k]*.66);p[k+1]=Math.round(p[k+1]*.66);p[k+2]=Math.round(p[k+2]*.66);}}
 l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 q.putImageData(im,0,0);const cv=document.createElement('canvas');cv.width=192;cv.height=240;const a=cv.getContext('2d'),scale=1.15;let cw=(r-l+1)*scale,ch=(b-t+1)*scale;a.drawImage(tmp,l,t,r-l+1,b-t+1,(192-cw)/2,220-ch,cw,ch);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;trollCache.set(key,tex);return tex;
}
function renderRivals(){
 let camps=rivalCamps();
 for(const [id,g] of rivalVisuals){if(!camps[id]||camps[id].hp<=0){scene.remove(g);g.traverse(o=>o.geometry?.dispose());rivalVisuals.delete(id);}}
 camps.forEach((c,i)=>{if(c.hp<=0)return;if(rivalVisuals.has(i)){let g=rivalVisuals.get(i);g.userData.rivals.forEach((sprite,j)=>{sprite.visible=j<c.units;if(!sprite.visible)return;let f=state.paused?(sprite.userData.frame||0):Math.floor(performance.now()/240+j)%3;sprite.userData.frame=f;let fighting=performance.now()-(campFlash.get(c)??-Infinity)<1000;let t=trollArt(fighting?'attack':'idle',fighting?Math.floor((performance.now()-campFlash.get(c))/200)%5:f)||rivalArt('idle',f);if(t&&sprite.material.map!==t){sprite.material.map=t;sprite.material.needsUpdate=true;}});return;}let g=new T.Group();g.position.set(c.x,elevation(c.x,c.z),c.z);
 roof(g,0,.1,0,2,1.8,1.5,0x8c402c);box(g,0,0,0,1.8,.12,1.8,0x65472e);box(g,1.1,0,0,.08,2.4,.08,0x503725);box(g,1.5,1.9,0,.8,.45,.06,0xb84235);
 g.userData.camp=i;g.userData.rivals=[];
 for(let j=0;j<RIVAL_MAX_UNITS;j++){let sprite=new T.Sprite(new T.SpriteMaterial({map:spriteTexture('rival',0,0),transparent:true,alphaTest:.45,depthWrite:true}));let x=(j%3-1)*1.55,z=1.8+Math.floor(j/3)*1.5;sprite.center.set(.5,.08);sprite.scale.set(1.95,2.44,1);sprite.position.set(x,elevation(c.x+x,c.z+z)-g.position.y+.02,z);sprite.userData.rival={camp:i,unit:j};g.add(sprite);g.userData.rivals.push(sprite);}

 scene.add(g);rivalVisuals.set(i,g);});
}
function pickRival(e){
 let rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
 let targets=[...rivalVisuals.values()].flatMap(g=>g.userData.rivals.filter(s=>s.visible));return ray.intersectObjects(targets,false)[0]?.object.userData.rival||null;
}
function showRival(info){if($('unitAttack'))$('unitAttack').hidden=true;
 hideUnit();$('buildingPanel').hidden=true;recruitDialog.hidden=true;state.focus=null;unitSelection={kind:'rival',i:info.camp,j:info.unit};
 $('unitPanel').hidden=false;$('unitName').textContent='Troll enemigo #'+(info.unit+1);$('unitPortrait').replaceChildren();let img=document.createElement('img');img.src=(trollArt('idle',0)||rivalArt('idle',0)||spriteTexture('rival',0,0)).image.toDataURL();img.width=72;img.height=90;$('unitPortrait').append(img);$('unitStats').textContent='Daño: 5 · Troll del campamento '+(info.camp+1);$('unitWork').hidden=true;$('unitForest').hidden=true;refreshUnit();
}
const combatLabels=[],combatClock=new WeakMap(),campClock=new WeakMap(),campFlash=new WeakMap(),campDamageWindow=new WeakMap();
function combatLabel(x,z,amount,color,height){let el=document.createElement('span');el.textContent='−'+amount;el.style.cssText='position:fixed;pointer-events:none;z-index:9999;font:bold 19px sans-serif;color:'+color+';text-shadow:0 1px 3px #000,1px 0 #000,-1px 0 #000;transform:translate(-50%,-50%)';document.body.append(el);combatLabels.push({el,x,z,height,start:performance.now()});}
function animateCombatLabels(){let now=performance.now(),rect=canvas.getBoundingClientRect();for(let i=combatLabels.length-1;i>=0;i--){let d=combatLabels[i],t=(now-d.start)/1100;if(t>=1){d.el.remove();combatLabels.splice(i,1);continue;}let p=new T.Vector3(d.x,elevation(d.x,d.z)+d.height+t*.8,d.z).project(camera);d.el.style.left=rect.left+(p.x+1)*rect.width/2+'px';d.el.style.top=rect.top+(1-p.y)*rect.height/2+'px';d.el.style.opacity=String(1-t);d.el.style.display=p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1?'none':'block';}}
function rivalOrders(){
 if(state.paused)return;
 let camps=rivalCamps(),now=performance.now();for(const u of state.guards||[]){if(u.unitType!=='healer'||(u.hp??0)<=0||now-(combatClock.get(u)??-Infinity)<2000)continue;const ally=state.guards.find(a=>a!==u&&a.hp>0&&a.hp<U.get(a).hp&&Math.hypot(a.x-u.x,a.z-u.z)<=3);if(ally){ally.hp=Math.min(U.get(ally).hp,ally.hp+10);combatClock.set(u,now);}}
 for(let u of state.guards||[]){if(!U.get(u).power){delete u.rivalTarget;continue;}if(!Number.isInteger(u.rivalTarget)||(u.hp??100)<=0)continue;let c=camps[u.rivalTarget];if(!c||c.hp<=0){delete u.rivalTarget;delete u.destination;continue;}
 if(Math.hypot(u.x-c.x,u.z-c.z)<=U.get(u).range){delete u.destination;if(now-(combatClock.get(u)??-Infinity)<2000)continue;let window=campDamageWindow.get(c);if(!window||now-window.start>=2000){window={start:now,spent:0};campDamageWindow.set(c,window);}if(window.spent>=10)continue;combatClock.set(u,now);let before=c.hp,damage=Math.min(before,U.get(u).power,10-window.spent);window.spent+=damage;c.hp=Math.max(0,before-damage);c.units=Math.ceil(c.hp/RIVAL_UNIT_HP);combatLabel(c.x,c.z+1.8,damage,'#ffdf65',2.5);if(!c.hp){state.gold+=40;log('Campamento rival conquistado: +40 oro');delete u.rivalTarget;}}
 else if(!u.destination){let best=null;for(let a=-Math.ceil(U.get(u).range);a<=Math.ceil(U.get(u).range);a++)for(let b=-Math.ceil(U.get(u).range);b<=Math.ceil(U.get(u).range);b++){let x=Math.floor(c.x)+a,z=Math.floor(c.z)+b;if(x>=0&&z>=0&&x<100&&z<100&&navGrid[z*100+x]===0&&Math.hypot(x+.5-c.x,z+.5-c.z)<=U.get(u).range){let dist=Math.hypot(u.x-x-.5,u.z-z-.5);if(!best||dist<best.dist)best={x,z,dist};}}if(best)u.destination=[best.x+.5,best.z+.5];}
 }
 for(let c of camps){if(c.hp<=0||now-(campClock.get(c)??-Infinity)<2400)continue;let u=(state.guards||[]).find(u=>(u.hp??100)>0&&Math.hypot(u.x-c.x,u.z-c.z)<=2.3);if(!u)continue;campClock.set(c,now);campFlash.set(c,now);let damage=Math.min(u.hp??100,5);u.hp=Math.max(0,(u.hp??100)-damage);combatLabel(u.x,u.z,damage,'#ff7777',1.8);if(!u.hp){delete u.destination;delete u.rivalTarget;log(U.get(u).name+' ha sido derrotado');}}
 if((state.guards||[]).some(u=>(u.hp??100)<=0)){hideUnit();state.guards=state.guards.filter(u=>(u.hp??100)>0);}
}
function defenseHUD(){
 let d=defenseState(),el=$('defenseStatus');
 if(!el){el=document.createElement('div');el.id='defenseStatus';el.style.cssText='padding:8px;margin:6px 0;border:1px solid #a48c55;border-radius:5px;font-size:12px;line-height:1.5';let host=$('overview')||$('goals');if(!host)return;host.insertAdjacentElement('afterend',el);}
 let controls=$('rivalControls');if(!controls){controls=document.createElement('div');controls.id='rivalControls';controls.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:6px 0';el.insertAdjacentElement('afterend',controls);}let key=rivalCamps().map(c=>c.hp>0).join(',');if(controls.dataset.key!==key){controls.dataset.key=key;controls.replaceChildren();rivalCamps().forEach((c,i)=>{if(c.hp<=0)return;let b=document.createElement('button');b.textContent='Ver base '+(i+1);b.onclick=()=>{target.set(c.x,0,c.z)};let a=document.createElement('button');a.textContent='Atacar '+(i+1);a.onclick=()=>{let u=unitSelection?.kind==='guard'?state.guards[unitSelection.i]:null;if(!u||!U.get(u).power)return toast('Selecciona una unidad de defensa primero');u.rivalTarget=i;delete u.destination;toast('Orden de ataque asignada');};controls.append(b,a);});let stop=document.createElement('button');stop.textContent='Cancelar ataque';stop.onclick=()=>{let u=unitSelection?.kind==='guard'?state.guards[unitSelection.i]:null;if(u){delete u.rivalTarget;delete u.destination;}};controls.append(stop);}el.textContent='🛡 Bases rivales: '+rivalCamps().filter(c=>c.hp>0).length+' · Defensa automática · Guerreros: '+(state.guards||[]).length+' · Poder: '+Math.floor(defensePower())+' · '+(d.remaining?'Incursión activa: '+Math.ceil(d.remaining)+' puntos restantes':'Próxima incursión: día '+d.next)+' · Victorias: '+d.wins+' · Derrotas: '+d.losses;
}
function advance(){
 if(state.paused)return;nextProduction=performance.now()+4000/speed;state.day++;
 state.grain??=0;state.flour??=0;let gains={wood:0,stone:0,food:0};let labor=Math.min(1,state.pop/Math.max(1,employment().capacity));
 for(let b of state.buildings)for(let [k,v] of Object.entries(defs[b.type].prod))if(k!=='wood'){let n=production(b,k);if(k==='gold'){state.gold+=n;continue}if(b.type==='farm'){if(window.PDSFarm)window.PDSFarm.grow(b,n);else{state.grain=Math.min(storageLimit(),state.grain+Math.ceil(n*.6));gains.food+=Math.floor(n*.4)}}else if(b.type==='windmill'){let amount=Math.min(state.grain,n);state.grain-=amount;state.flour=Math.min(storageLimit(),state.flour+amount)}else gains[k]+=n;}for(let b of state.buildings.filter(b=>b.type==='bakery'&&!b.off)){let n=Math.min(state.flour,(b.workers||0)*4,Math.floor(Math.max(0,storageLimit()-state.res.food-gains.food)/2));state.flour-=n;gains.food+=n*2;}
 state.gold+=Math.floor(state.pop/4)+5*(state.buildings.find(b=>b.type==='castle')?.level||1)+state.buildings.filter(b=>b.type==='market'&&!b.off&&b.workers>0).length*3;
 state.happiness=Math.max(0,Math.min(100,state.happiness+(state.res.food>10?1:-5)+count('church')+Math.min(3,count('garden')+count('fountain'))));
 // Wood is delivered physically by villagers.

 for(let k in gains)addResource(k,gains[k],true);let upkeep=Math.max(1,Math.ceil(state.pop/5));state.res.food=Math.max(0,state.res.food-upkeep);
 villageEvents();
 if(state.res.food===0)log('Las reservas de alimentos se han agotado.');else log('Producción recolectada. '+(state.day%4===0?'Ha caído la noche.':'Amanece sobre el reino.'));
 update();
}
function setStrategy(key){
 state.strategy=key;document.querySelectorAll('[data-strategy]').forEach(b=>b.classList.toggle('chosen',b.dataset.strategy===key));
 $('strategyInfo').textContent=strategies[key].desc+' '+strategies[key].tip;draw();
}
let drag=null;canvas.addEventListener('pointerdown',e=>{if(e.button===1||e.button===2){e.preventDefault();drag={x:e.clientX,y:e.clientY,rotate:e.button===1||e.shiftKey};canvas.setPointerCapture(e.pointerId)}});canvas.addEventListener('pointermove',e=>{if(drag){let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(drag.rotate){angle-=dx*.008;pitch=Math.max(.35,Math.min(1.4,pitch+dy*.006))}else{let k=2*dist*Math.tan(Math.PI/8)/Math.max(1,canvas.clientHeight),ky=k/Math.sin(pitch);target.x=Math.max(0,Math.min(100,target.x-dx*k*Math.cos(angle)-dy*ky*Math.sin(angle)));target.z=Math.max(0,Math.min(100,target.z+dx*k*Math.sin(angle)-dy*ky*Math.cos(angle)))}drag.x=e.clientX;drag.y=e.clientY}else{hover=screenToTile(e.clientX,e.clientY);draw()}});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('mouseleave',()=>{hover=null;draw()});canvas.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(7,Math.min(100,dist+e.deltaY*.025))},{passive:false});
function pickUnit(e){let rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);scene.updateMatrixWorld(true);let best=null;for(let [kind,group] of [['villager',villagers],['guard',guardGroup]]){let hit=ray.intersectObjects(group.children,true)[0];if(hit&&(!best||hit.distance<best.distance)){let root=hit.object;while(root.parent&&root.parent!==group)root=root.parent;best={kind,i:group.children.indexOf(root),distance:hit.distance}}}if(!best){let dist=24;for(let [kind,group] of [['villager',villagers],['guard',guardGroup]])group.children.forEach((g,i)=>{let v=g.position.clone();v.y+=.5;v.project(camera);if(v.z<-1||v.z>1)return;let d=Math.hypot((v.x+1)*rect.width/2+rect.left-e.clientX,(1-v.y)*rect.height/2+rect.top-e.clientY);if(d<dist){dist=d;best={kind,i}}})}return best}canvas.addEventListener('click',e=>{if(!relocating&&!landMode&&!state.selected){let rival=pickRival(e);if(rival){let units=selectedGuards().filter(u=>U.get(u).power>0);if(units.length){units.forEach(u=>{u.rivalTarget=rival.camp;delete u.destination;});toast('Orden asignada a '+units.length+' guerreros');return;}showRival(rival);return;}}let unit=pickUnit(e);if(unit&&!relocating&&!landMode&&!state.selected){guardMove=0;orderMode=null;if(unit.kind==='guard'){if(e.shiftKey)toggleGuard(unit.i);else selectGuard(unit.i);}else{selectedVillager=unit.i;showUnit('villager',unit.i);panel.hidden=true}return}
 let {x,y}=screenToTile(e.clientX,e.clientY);
 if(!relocating&&!landMode&&!state.selected&&selectedGuards().length>1){if(walkableTile(x,y)){moveGuardGroup(x,y);update();}else toast('Selecciona terreno libre');return;}
 if(relocating){let b=relocating;if(!valid({...b,x,y,...(b.type==='garden'?{gardenSize:3}:{})}))return toast('Ubicación no disponible');let ox=b.x,oy=b.y;b.x=x;b.y=y;for(const q of state.recruitQueue||[])if(U.get(q).building===b.type&&q.x===ox&&q.z===oy){q.x=x;q.z=y;}if(b.type==='garden')b.gardenSize=3;for(let o of state.orders||[])if(o?.kind==='work'&&o.x===ox&&o.y===oy){o.x=x;o.y=y}state.hauls={};relocating=null;state.selected=null;state.focus=b;update();try{localStorage.setItem(PDS_SAVE_KEY,JSON.stringify({...state,focus:null,selected:null}));}catch(e){}toast('Edificio trasladado');return}if(unitSelection?.kind==='guard'&&!relocating&&!landMode&&!state.selected)guardMove=unitSelection.i+1;if(guardMove){if(x>=0&&x<100&&y>=0&&y<100&&walkableTile(x,y)){let u=state.guards[guardMove-1];if(u){delete u.rivalTarget;u.destination=[x+.5,y+.5];markDestination(x,y)}guardMove=0;update()}else toast('Selecciona terreno libre transitable');return}if(landMode){if(x>=0&&y>=0&&x<100&&y<100){chosenLand=parcel(x,y);refreshLand()}return}if(state.selected){place(x,y);return}let rect=canvas.getBoundingClientRect(),pick=new T.Raycaster();pick.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);let hit=pick.intersectObjects(structures.children,true)[0];if(hit){let root=hit.object;while(root.parent&&root.parent!==structures)root=root.parent;let barracks=state.buildings.find(b=>U.isTraining(b)&&b.x===root.position.x&&b.y===root.position.z);if(barracks){state.focus=barracks;openRecruit(barracks);return}}if(commandClick(e,x,y))return;hideUnit();
 let b=null;if(hit){let root=hit.object;while(root.parent&&root.parent!==structures)root=root.parent;b=[...state.buildings,...state.roads].find(v=>v.x===root.position.x&&v.y===root.position.z);}b=b||[...state.buildings,...state.roads].find(v=>contains(v,x,y));
 if(b){state.focus=b;let lv=b.level||1;$('details').innerHTML='<strong>'+defs[b.type].emoji+' '+defs[b.type].name+'</strong><br>'+defs[b.type].desc+'<br>Superficie: '+buildingSize(b).join(' × ')+'<br>Nivel: '+lv+'/3<br>Ubicación: '+(x+1)+', '+(y+1);$('upgradeInfo').textContent=lv>=3?'Este edificio ya alcanzó el nivel máximo.':'Mejora disponible: '+(lv===1?'🪵 25 · 🪨 20':'🪵 45 · 🪨 35')+'. Aumenta producción o capacidad residencial cuando corresponda.';draw();inspect();if(U.isTraining(b))openRecruit(b)}
 else{$('details').innerHTML='Terreno libre<br>Selecciona un edificio para construir aquí.';state.focus=null;$('upgradeInfo').textContent='Selecciona un edificio.';draw();inspect()}
});
$('gridMode').onclick=()=>{state.mode='grid';$('gridMode').classList.add('chosen');$('freeMode').classList.remove('chosen');toast('Cuadrícula isométrica 100×100 activada.')};
$('freeMode').onclick=()=>{state.mode='free';$('freeMode').classList.add('chosen');$('gridMode').classList.remove('chosen');toast('Modo libre: la colocación sigue respetando las casillas del terreno.')};
$('next').onclick=advance;$('pause').onclick=()=>{state.paused=!state.paused;$('pause').textContent=state.paused?'▶ Reanudar':'Ⅱ Pausar';toast(state.paused?'Partida pausada':'Partida reanudada')};
$('cancel').onclick=()=>{$('buildingPanel').hidden=true;hideUnit();let rd=$('recruitDialog');if(rd)rd.hidden=true;relocating=null;guardMove=0;state.selected=null;state.focus=null;landMode=false;selectedVillager=-1;orderMode=null;document.querySelectorAll('.build').forEach(x=>x.classList.remove('active'));panel.hidden=true;draw();update();toast('Selección cancelada')};$('hudCancel').onclick=()=>$('cancel').click();window.addEventListener('keydown',e=>{if(e.key==='Escape')$('cancel').click();else if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')&&state.focus&&!state.selected&&!unitSelection&&!landMode&&!relocating){e.preventDefault();rotateSelectedBuilding(e.shiftKey?-1:1);}else if(e.key.toLowerCase()==='g'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')){e.preventDefault();selectAllGuards();}});canvas.addEventListener('contextmenu',e=>{e.preventDefault();$('cancel').click()});
$('upgrade').onclick=()=>{
 let b=state.focus;if(!b||b.type==='road'||b.type==='wall'){toast('Selecciona un edificio que pueda mejorarse.');return}
 let lv=b.level||1;if(lv>=3){toast('Este edificio ya está al máximo nivel.');return}
 let cost=lv===1?{wood:25,stone:20}:{wood:45,stone:35};
 if(!canAfford(cost)){toast('No tienes recursos suficientes para la mejora.');return}
 for(let [k,v] of Object.entries(cost))state.res[k]-=v;b.level=lv+1;
 log(defs[b.type].name+' mejorado al nivel '+b.level+'.');$('details').innerHTML='<strong>'+defs[b.type].name+'</strong><br>Nivel '+b.level+'/3<br>'+defs[b.type].desc;
 $('upgradeInfo').textContent=b.level===3?'Nivel máximo alcanzado.':'Siguiente mejora disponible: 🪵 45 · 🪨 35.';update();
};
$('trade').onclick=()=>{if(!count('market')||state.res.wood<20)return toast('Necesitas un mercado y 20 madera.');state.res.wood-=20;state.gold+=15;update()};
 $('buy').onclick=()=>{if(!count('market')||state.gold<20)return toast('Necesitas un mercado y 20 oro.');state.gold-=20;state.res.stone+=20;update()};
 $('research').onclick=()=>{if(state.tech>=3)return toast('Investigación completa.');let price=40*(state.tech+1);if(state.gold<price)return toast('Necesitas '+price+' oro.');state.gold-=price;state.tech++;log('Tecnología mejorada: '+state.tech);update()};
 $('festival').onclick=()=>{if(state.gold<15)return toast('Necesitas 15 oro.');state.gold-=15;state.happiness=Math.min(100,state.happiness+15);update()};
 $('auto').onclick=()=>{auto=!auto;$('auto').textContent=auto?'Detener tiempo':'Tiempo automático'};
 function confirmRetireBuilding(b,onConfirm){
 const dialog=document.createElement('dialog');dialog.id='pds-retire-dialog';dialog.setAttribute('aria-labelledby','pds-retire-title');
 dialog.innerHTML='<h2 id="pds-retire-title">Retirar edificio</h2><div class="retire-art"></div><p class="retire-message"></p><small>El edificio se eliminará de tu aldea.</small><div class="retire-actions"><button type="button" class="retire-cancel">Cancelar</button><button type="button" class="retire-accept">Retirar</button></div>';
 dialog.querySelector('.retire-art').innerHTML=royalBuildingArt(b.type);
 dialog.querySelector('.retire-message').textContent='¿Quieres retirar '+defs[b.type].name+'?';
 dialog.querySelector('.retire-cancel').onclick=()=>dialog.close();
 dialog.querySelector('.retire-accept').onclick=()=>{dialog.close();onConfirm();};
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 document.body.append(dialog);dialog.showModal();dialog.querySelector('.retire-cancel').focus();
}
 $('demolish').onclick=()=>{let b=state.focus;if(!b||b.type==='castle')return toast('Selecciona un edificio distinto del castillo.');if(document.getElementById('pds-retire-dialog'))return;confirmRetireBuilding(b,()=>{if(!state.buildings.includes(b)&&!state.roads.includes(b))return;state.buildings=state.buildings.filter(q=>q!==b);state.roads=state.roads.filter(q=>q!==b);state.focus=null;state.pop=Math.min(state.pop,housing());let free=state.pop;for(let q of state.buildings){q.workers=Math.min(q.workers||0,free);free-=q.workers;}state.foresters=Math.min(state.foresters,free);$('details').textContent='Edificio retirado.';update();saveCommittedAction();toast('Edificio retirado.');});};
 $('save').onclick=()=>{try{localStorage.setItem(PDS_SAVE_KEY,JSON.stringify({...state,focus:null,selected:null}));toast('Partida guardada.')}catch(e){toast('El navegador no permite guardar localmente.')}};
 setInterval(()=>{tick++;if(!state.paused&&state.roads.length)draw()},180);setInterval(()=>{if(!auto||state.paused)nextProduction=performance.now()+4000/speed;else if(performance.now()>=nextProduction)advance();let status=$('unitStatus');if(status)status.textContent=villagers.children[selectedVillager]?.userData.status||'Disponible';let el=$('productionTimer');if(el){let b=state.focus,active=b&&!b.off&&b.workers>0;let left=Math.max(0,nextProduction-performance.now());el.textContent=b?.type==='farm'&&window.PDSFarm?farmStatus(b):b?.type==='lumber'?'Madera recibida al llegar los aldeanos':!active?'Sin producción: asigna trabajadores o reanuda':state.paused?'Producción pausada':!auto?'Producción al pulsar Día siguiente':'Próxima producción: '+(left/1000).toFixed(1)+' s';let bar=$('productionProgress');if(bar)bar.value=active&&auto&&!state.paused?4000-left*speed:0}},100);

$('reset').onclick=()=>{if(confirm('¿Empezar una partida nueva? Se perderá el progreso actual si no lo has guardado.')){state={day:1,res:{wood:150,stone:110,food:120},buildings:[{x:48,y:48,type:'castle'}],roads:[],selected:null,mode:'grid',paused:false,pop:8,strategy:'balanced'};normalize();$('log').innerHTML='';log('Tu asentamiento ha sido fundado en el centro del mapa.');$('details').innerHTML='<strong>Bienvenido, señor.</strong><br>Tu castillo se alza en el corazón de un territorio de 100×100 casillas.';setStrategy('balanced');update()}};
document.querySelectorAll('[data-strategy]').forEach(b=>b.onclick=()=>setStrategy(b.dataset.strategy));
let saved=(()=>{try{return localStorage.getItem(PDS_SAVE_KEY)}catch(e){return null}})();
if(saved){try{let s=JSON.parse(saved);if(s&&s.res&&Array.isArray(s.buildings)){state={...state,...s,roads:s.roads||[],selected:null,paused:false};if(!strategies[state.strategy])state.strategy='balanced';log('Partida guardada cargada.')}}catch(e){}}
function price(i){return 60+20*(Math.abs(i%5-2)+Math.abs(Math.floor(i/5)-2))}
function adjacent(i){return state.land.some(j=>Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))===1)}
let territoryUiKey='';
function refreshLand(){if(!state.land)return;const key=JSON.stringify([state.land,chosenLand,landMode,state.gold>=price(chosenLand)]);if(key===territoryUiKey){draw();return;}territoryUiKey=key;let el=$('mini');el.innerHTML='';for(let i=0;i<25;i++){let b=document.createElement('button');b.textContent=state.land.includes(i)?'✓':price(i);b.title='Sector '+(i+1);b.style.cssText='padding:5px;background:'+(state.land.includes(i)?'#526b47':i===chosenLand?'#947642':'#343d37');b.onclick=()=>{chosenLand=i;landMode=true;state.selected=null;target.set(i%5*20+10,0,Math.floor(i/5)*20+10);refreshLand();draw()};el.append(b)}$('landInfo').innerHTML=`${state.land.length*400} / 10.000 casillas propias<br>Sector ${chosenLand+1}: ${state.land.includes(chosenLand)?'Propio':price(chosenLand)+' oro · '+(adjacent(chosenLand)?'Disponible':'No colindante')}`;if(!state.land.includes(chosenLand)){let b=document.createElement('button');b.textContent='Comprar sector';b.disabled=!adjacent(chosenLand)||state.gold<price(chosenLand);b.onclick=()=>{if(!adjacent(chosenLand)||state.gold<price(chosenLand)||state.land.includes(chosenLand))return;state.gold-=price(chosenLand);state.land.push(chosenLand);log('Territorio adquirido: sector '+(chosenLand+1));update()};$('landInfo').append(document.createElement('br'),b)}$('landMode').textContent=landMode?'Cerrar mapa territorial':'Comprar terrenos / mapa';draw()}
$('landMode').onclick=()=>{landMode=!landMode;state.selected=null;refreshLand()};
function hire(){if(state.pop>=housing())return toast('Construye viviendas o mejora el ayuntamiento.');if(state.gold<12||state.res.food<10)return toast('Necesitas 12 oro y 10 alimentos.');state.gold-=12;state.res.food-=10;state.pop++;log('Un nuevo aldeano se une al reino.');update()} let tradeUiKey='';
function renderShop(){let el=$('shop');const key=JSON.stringify([state.gold,state.res.wood,state.res.stone,state.res.food,state.pop,employment().assigned,storageLimit()]);if(key===tradeUiKey)return;tradeUiKey=key;el.replaceChildren();let title=document.createElement('div');title.textContent='Oro: '+state.gold+' · Aldeanos libres: '+Math.max(0,state.pop-employment().assigned);el.append(title);for(let [k,name,price] of [['wood','Madera',12],['stone','Piedra',16],['food','Alimentos',10]]){let b=document.createElement('button');b.textContent='Comprar 20 '+name+' · '+price+' oro';b.style.margin='5px 0';b.style.width='100%';b.disabled=state.gold<price;b.onclick=()=>{if(state.gold<price)return;if(state.res[k]+20>storageLimit())return toast('Necesitas más espacio de almacén');state.gold-=price;addResource(k,20);questTrack('trade',1);update();saveCommittedAction()};el.append(b);let sell=document.createElement('button');sell.textContent='Vender 20 '+name+' · '+Math.floor(price*.6)+' oro';sell.disabled=state.res[k]<20;sell.onclick=()=>{if(state.res[k]<20)return;state.res[k]-=20;state.gold+=Math.floor(price*.6);questTrack('trade',1);update();saveCommittedAction()};el.append(sell)}let b=document.createElement('button');b.textContent='Ir al ayuntamiento';b.onclick=()=>{state.selected=null;landMode=false;state.focus=state.buildings.find(b=>b.type==='castle');target.set(50,0,50);update()};el.append(b)} function production(b,k){let bonus=b.type==='quarry'&&naturalNodes.some(n=>owned(n.x,n.y)&&n.kind==='stone'&&Math.hypot(n.x-b.x-1.5,n.y-b.y-1.5)<7)?1.5:b.type==='farm'&&naturalNodes.some(n=>owned(n.x,n.y)&&n.kind==='berries'&&Math.hypot(n.x-b.x-2,n.y-b.y-2)<6)?1.2:1;let d=defs[b.type],max=d.workers||0,n=b.workers??0;if(b.off)return 0;if(k==='stone'||k==='gold')bonus*=1+Math.min(1,U.active(state,'miner')*.25);return Math.round(bonus*(d.prod[k]||0)*(1+((b.level||1)-1)*.6)*(1+state.tech*.1)*(connected(b)?1.15:1)*(max?n/max:1))}
function refreshBuilding(){let el=$('buildingPanel'),b=state.focus;if(!el||el.hidden)return;if(!b||state.selected||!([...state.buildings,...state.roads].includes(b))){el.hidden=true;return}let d=defs[b.type],lv=b.level||1;$('bpIcon').innerHTML=royalBuildingArt(b.type);$('bpName').textContent=d.name;$('bpLevel').textContent='Nivel '+lv+'/3';$('bpDesc').textContent=d.desc;$('bpStatus').textContent=(b.off?'Pausado':'Activo')+' · '+(connected(b)?'Con camino':'Sin camino');let facts=[];if(d.workers)facts.push('Trabajadores: '+(b.workers||0)+'/'+d.workers);if(d.pop)facts.push('Capacidad: '+d.pop*lv+' habitantes');for(let k of Object.keys(d.prod))facts.push(({wood:'Madera',stone:'Piedra',food:'Alimentos',grain:'Grano',flour:'Harina',gold:'Oro'}[k]||k)+': '+production(b,k)+' por ciclo (base)');let extra={goldmine:'Tesorería: '+state.gold+' oro · extracción directa',castle:'Población '+state.pop+'/'+housing()+' · Tecnología '+state.tech+'/3',warehouse:'Capacidad total: '+storageLimit()+' por recurso',farm:'Grano almacenado: '+(state.grain||0),windmill:'Grano: '+(state.grain||0)+' · Harina: '+(state.flour||0),bakery:'Harina disponible: '+(state.flour||0),lumber:'Recibe madera transportada por aldeanos',market:'Oro disponible: '+state.gold,church:'Bienestar: '+state.happiness+'%',garden:'Bienestar del reino: '+state.happiness+'%',fountain:'Bienestar del reino: '+state.happiness+'%',tower:'Puesto de vigilancia',wall:'Tramo de muralla',gate:'Acceso al recinto',road:'Conexión de construcciones',barracks:'Guerreros activos: '+(state.guards||[]).length};if(extra[b.type])facts.push(extra[b.type]);$('bpFacts').textContent=(facts.join(' · ')||'Superficie '+buildingSize(b).join(' × '))+(canRotateBuilding(b)?' · Orientación '+buildingTurns(b)*90+'°':'');el.dataset.building=b.type;
const factsNode=$('bpFacts');
if(b.type==='farm'&&window.PDSFarm){const status=document.createElement('div');status.id='farmPanelStatus';status.className='farm-panel-status';status.textContent=farmStatus(b);factsNode.append(status);}
if(b.type==='castle'){
 factsNode.replaceChildren();
 for(const [icon,label,value] of [['👥','Población',state.pop+'/'+housing()],['📜','Tecnología',state.tech+'/3'],['🧭','Orientación',buildingTurns(b)*90+'°']]){
 const card=document.createElement('div');card.className='bp-stat';
 const symbol=document.createElement('span');symbol.className='bp-stat-icon';symbol.textContent=icon;
 const words=document.createElement('div'),caption=document.createElement('small'),val=document.createElement('strong');caption.textContent=label;val.textContent=value;words.append(caption,val);card.append(symbol,words);factsNode.append(card);
 }
}
let actions=$('bpActions');actions.replaceChildren();let add=(label,fn)=>{let q=document.createElement('button');q.type='button';q.onclick=fn;
 if(b.type==='castle'){
 const entries=[['Crear aldeano','👤','recruit'],['Asignar leñador','🪓','assign'],['Liberar leñador','↩','release'],['Investigar','📖','research'],['Mejorar','⬆','upgrade'],['↻ Girar','↻','rotate'],['↺ Girar','↺','rotate'],['Trasladar','✥','move']];
 const entry=entries.find(e=>label.startsWith(e[0]));if(entry){q.dataset.action=entry[2];const icon=document.createElement('span');icon.className='bp-action-icon';icon.textContent=entry[1];const content=document.createElement('span');content.className='bp-action-label';const parts=label.split(' · ');content.textContent=parts[0];if(parts[1]){const cost=document.createElement('small');cost.textContent=parts[1];content.append(cost);}q.append(icon,content);}else q.textContent=label;
 }else q.textContent=label;actions.append(q)};for(let btn of $('buildingActions').querySelectorAll('button')){let label=btn.textContent;if(label==='Retirar')add(label,()=>btn.click());else if(label==='Mejorar'){if(lv<3)add('Mejorar · '+(lv===1?'25 madera / 20 piedra':'45 madera / 35 piedra'),()=>btn.click())}else add(label,()=>{btn.click();if(state.selected)el.hidden=true})}if(b.type==='market')add('Abrir comercio',()=>openPanel('shop'));if(b.type==='farm'&&window.PDSFarm){const h=window.PDSFarm.pending(b);if(h.grain||h.food)add('🌾 Recoger cosecha',()=>collectFarm(b));}}function openBuilding(b){hideUnit();recruitDialog.hidden=true;state.focus=b;panel.hidden=true;if(U.isTraining(b)){openRecruit(b);return}$('buildingPanel').hidden=false;inspect()}function inspect(){let el=$('buildingActions'),b=state.focus;el.innerHTML='Selecciona un edificio existente para administrarlo.';if(!b){$('buildingPanel').hidden=true;return}let d=defs[b.type];el.innerHTML='<strong>Administrar '+d.name+'</strong><br>Nivel '+(b.level||1)+' · '+(connected(b)?'Con camino':'Sin camino');let add=(label,fn)=>{let q=document.createElement('button');q.textContent=label;q.style.margin='5px 3px 0 0';q.onclick=fn;el.append(q)};if(b.type==='goldmine')el.innerHTML+='<br>Oro disponible: '+state.gold+' · Extracción directa a la tesorería';if(b.type==='quarry')el.innerHTML+='<br>Rocas cercanas: '+(naturalNodes.some(n=>owned(n.x,n.y)&&n.kind==='stone'&&Math.hypot(n.x-b.x-1.5,n.y-b.y-1.5)<7)?'+50% producción':'sin bonificación');if(b.type==='farm')el.innerHTML+='<br>Bayas cercanas: '+(naturalNodes.some(n=>owned(n.x,n.y)&&n.kind==='berries'&&Math.hypot(n.x-b.x-2,n.y-b.y-2)<6)?'+20% producción':'sin bonificación');if(Object.keys(d.prod).length){el.innerHTML+='<br><strong id="productionTimer">Ciclo de producción: 4 s en modo automático</strong><br><progress id="productionProgress" max="4000" value="0" style="width:100%;accent-color:#d7b56d"></progress>';}if(d.workers){el.innerHTML+='<br>'+Object.keys(d.prod).map(k=>({wood:'Madera',stone:'Piedra',food:'Alimentos',gold:'Oro'}[k])+': '+production(b,k)+'/día').join('<br>');el.innerHTML+='<br>Trabajadores: '+(b.workers??d.workers)+'/'+d.workers;add('− Trabajador',()=>{b.workers=Math.max(0,(b.workers??d.workers)-1);update()});add('+ Trabajador',()=>{if(employment().assigned>=state.pop)return toast('No hay aldeanos libres. Contrata más en el ayuntamiento.');b.workers=Math.min(d.workers,(b.workers??0)+1);update()});add(b.off?'Reanudar producción':'Pausar producción',()=>{b.off=!b.off;update()})}if(d.pop)el.innerHTML+='<br>Capacidad: '+d.pop*(b.level||1)+' habitantes';if(b.type==='market'){add('Vender madera',()=>$('trade').click());add('Comprar piedra',()=>$('buy').click())}if(b.type==='castle'){el.innerHTML+='<br>Aldeanos libres: '+Math.max(0,state.pop-employment().assigned)+'<br>Leñadores independientes: '+state.foresters+'<br>Contratación: 12 oro + 10 alimentos';add('Crear aldeano · 12 oro + 10 alimentos',hire);add('Asignar leñador',()=>{if(employment().assigned>=state.pop)return toast('No hay aldeanos libres.');state.foresters++;update()});add('Liberar leñador',()=>{state.foresters=Math.max(0,state.foresters-1);update()});add('Investigar',()=>$('research').click());}if(b.type==='church')add('Celebrar feria',()=>$('festival').click());if(b.type!=='road'&&b.type!=='wall')add('Mejorar',()=>$('upgrade').click());if(canRotateBuilding(b)){add('↻ Girar 90° (R)',()=>rotateSelectedBuilding(1));add('↺ Girar −90°',()=>rotateSelectedBuilding(-1));}if(b.type!=='road')add('Trasladar edificio',()=>{relocating=b;state.selected=b.type;landMode=false;panel.hidden=true;toast('Elige nueva ubicación · Esc para cancelar');draw()});if(U.isTraining(b))add('Entrenar unidades',()=>openRecruit(b));if(b.type!=='castle')add('Retirar',()=>$('demolish').click());refreshBuilding()}
$('centerMap').onclick=()=>{target.set(50,0,50);dist=32};$('zoomIn').onclick=()=>dist=Math.max(7,dist-4);$('zoomOut').onclick=()=>dist=Math.min(100,dist+4);$('gridToggle').onclick=()=>{showGrid=!showGrid;draw()};
$('quality').onchange=()=>{let q=$('quality').value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?1:q==='high'?2:1.5));renderer.shadowMap.enabled=q!=='low';sun.shadow.mapSize.set(q==='high'?4096:2048,q==='high'?4096:2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}renderer.shadowMap.needsUpdate=true};const panel=document.querySelector('.side');function openPanel(id){panel.hidden=false;requestAnimationFrame(()=>$(id).scrollIntoView({block:'start'}))} $('hudClose').onclick=()=>panel.hidden=true;$('hudMenu').onclick=()=>{panel.hidden=!panel.hidden};$('hudShop').onclick=()=>openPanel('shop');$('hudTown').onclick=()=>{state.selected=null;landMode=false;state.focus=state.buildings.find(b=>b.type==='castle');update();openBuilding(state.focus)};$('hudSave').onclick=()=>$('save').click();document.addEventListener('click',e=>{if(e.target.closest('.build')){panel.hidden=true;$('buildingPanel').hidden=true}});canvas.addEventListener('click',()=>{if(!unitSelection&&state.focus&&!state.selected&&!landMode&&recruitDialog.hidden)openBuilding(state.focus);else $('buildingPanel').hidden=true});$('speed').onchange=()=>{speed=Number($('speed').value);nextProduction=performance.now()+4000/speed};setInterval(()=>{try{localStorage.setItem(PDS_SAVE_KEY,JSON.stringify({...state,focus:null,selected:null}))}catch(e){}},30000);let ambient=null; $('sound').onclick=async()=>{if(ambient){await ambient.close();ambient=null;$('sound').textContent='♪ Ambiente';return}try{ambient=new (window.AudioContext||window.webkitAudioContext)();let buffer=ambient.createBuffer(1,ambient.sampleRate*3,ambient.sampleRate),data=buffer.getChannelData(0),v=0;for(let i=0;i<data.length;i++){v=(v+Math.random()*.04-.02)/1.02;data[i]=v}let src=ambient.createBufferSource(),filter=ambient.createBiquadFilter(),gain=ambient.createGain();src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=550;gain.gain.value=.12;src.connect(filter).connect(gain).connect(ambient.destination);src.start();await ambient.resume();$('sound').textContent='♪ Silenciar'}catch(e){ambient=null;toast('Audio no disponible')}};$('hudGuards').onclick=()=>openPanel('guardList');let recruitBarracks=null;const recruitDialog=$('recruitDialog');function queue(){if(!Array.isArray(state.recruitQueue))state.recruitQueue=[];return state.recruitQueue}function currentBarracks(){return state.buildings.includes(recruitBarracks)&&U.isTraining(recruitBarracks)?recruitBarracks:null;}
function openRecruit(b){if(!U.isTraining(b))return;$('buildingPanel').hidden=true;hideUnit();recruitBarracks=b;state.focus=b;panel.hidden=true;$('recruitQuantity').value=1;recruitDialog.hidden=false;refreshRecruit();}
function recruitAmount(){return Math.max(1,Math.min(5,Math.floor(Number($('recruitQuantity').value)||1)));}
function unitCost(c,n=1){return Object.entries(c).map(([k,v])=>v*n+' '+({gold:'oro',wood:'madera',food:'alimentos',stone:'piedra'}[k]||k)).join(' · ');}
function unitPortraitHTML(k){const d=U.types[k];if(k==='guard')return originalGuardPortrait;const tx=spriteTexture(k,0,0,0,'idle');tx.userData??={};tx.userData.url??=tx.image.toDataURL('image/png');return '<img alt="'+d.name+'" src="'+tx.userData.url+'" style="width:100%;height:100%;object-fit:contain">';}
const originalGuardPortrait=$('guardPortrait').innerHTML;
let recruitRenderKey='';
function refreshRecruit(){
 const b=currentBarracks();if(!b){recruitDialog.hidden=true;return;}
 const k=U.typeFor(b),d=U.types[k],n=recruitAmount(),reason=U.check(state,k,n,b);
 const portraits=recruitDialog.querySelectorAll('.recruitPortrait');
 if(recruitRenderKey!==k){recruitRenderKey=k;portraits[0].querySelector('strong').textContent=defs[b.type].name;portraits[0].querySelector('.portrait').innerHTML=royalBuildingArt(b.type);portraits[1].querySelector('strong').textContent=d.name;$('guardPortrait').innerHTML=unitPortraitHTML(k);let small=portraits[1].querySelectorAll('small');small[0].textContent='Vida '+d.hp+(d.power?' · Poder '+d.power:'');small[1].textContent=d.role;}
 $('recruitTotal').textContent=unitCost(d.cost,n);
 $('recruitCapacity').textContent=U.active(state,k)+' activos · '+U.pending(state,k)+' en cola · '+U.capacity(state,k)+' plazas';
 $('recruitAdd').innerHTML='ENTRENAR<br>'+unitCost(d.cost)+'<br>◷ '+d.time/1000+' s';$('recruitAdd').disabled=!!reason;$('recruitReason').textContent=reason||(b.off?'Edificio pausado':state.paused?'Partida pausada':'Listo para entrenar');$('recruitLevel').textContent='Nivel '+(b.level||1);
 let q=queue().filter(u=>U.get(u).building===b.type&&u.x===b.x&&u.z===b.y),el=$('recruitQueue'),key=[b.type,b.x,b.y,q.length].join(':');
 if(el.dataset.key!==key){el.dataset.key=key;el.replaceChildren();q.forEach(u=>{let row=document.createElement('div');row.className='queueRow';let label=document.createElement('span'),p=document.createElement('progress'),cancel=document.createElement('button');p.max=d.time;cancel.textContent='Cancelar';cancel.onclick=()=>{if(U.cancel(state,u)){el.dataset.key='!';update();saveCommittedAction();refreshRecruit();}};row.append(label,p,cancel);el.append(row)});for(let i=q.length;i<5;i++){let slot=document.createElement('span');slot.className='emptySlot';slot.textContent='♟';el.append(slot);}}
 q.forEach((u,i)=>{let row=el.children[i];if(row?.className==='queueRow'){row.children[0].textContent=d.name+' · '+(i===0?Math.ceil(u.remaining/1000)+' s':'En espera');row.children[1].value=d.time-u.remaining;}});
}
function trainUnit(k,n,b){const error=U.enqueue(state,k,n,b);if(error){toast(error);return false;} $('recruitQueue').dataset.key='!';update();saveCommittedAction();toast(n+' · '+U.types[k].name+' en entrenamiento');return true;}
$('recruitQuantity').oninput=refreshRecruit;$('recruitClose').onclick=()=>recruitDialog.hidden=true;$('recruitAdd').onclick=()=>{const b=currentBarracks();if(b&&trainUnit(U.typeFor(b),recruitAmount(),b))refreshRecruit();};
let recruitTick=performance.now();setInterval(()=>{let now=performance.now(),elapsed=Math.min(1000,now-recruitTick);recruitTick=now;const before=queue().length;if(before&&!state.paused){let done=U.step(state,elapsed*(Number(speed)||1),b=>{const p=guardSpawn(b);return contains(b,Math.floor(p.x),Math.floor(p.z))?null:p;});if(done.length||queue().length!==before){for(const name of done){questTrack('trained',1);toast(name+' listo');}$('recruitQueue').dataset.key='!';update();saveCommittedAction();}}if(!recruitDialog.hidden)refreshRecruit();},250);
$('hudRecruit').onclick=()=>{let b=state.buildings.find(b=>U.isTraining(b));if(!b)return toast('Primero construye un edificio de entrenamiento desde SHOP');$('cancel').click();openRecruit(b)};$('buildStatus').textContent='Motor 36.0 cargado · build 113';let destinationStart=-Infinity;const destinationMarker=new T.Group();scene.add(destinationMarker);destinationMarker.visible=false;for(let i=0;i<2;i++){let m=new T.Mesh(new T.RingGeometry(.22+i*.19,.27+i*.19,40),new T.MeshBasicMaterial({color:0xffd46a,transparent:true,opacity:1,depthTest:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=30;destinationMarker.add(m)}function markDestination(x,y){destinationMarker.position.set(x+.5,elevation(x+.5,y+.5)+.08,y+.5);destinationStart=performance.now();destinationMarker.visible=true}function animateDestination(){let t=(performance.now()-destinationStart)/1000;destinationMarker.visible=t>=0&&t<1.2;if(!destinationMarker.visible)return;destinationMarker.scale.setScalar(.65+t*1.5);for(let m of destinationMarker.children)m.material.opacity=Math.max(0,1-t/1.2)}let unitSelection=null;const groupSelection=new Set(),groupRings=new Map();
function selectedGuards(){return (state.guards||[]).filter(u=>groupSelection.has(u)&&(u.hp??100)>0);}
function selectAllGuards(){let units=(state.guards||[]).filter(u=>(u.hp??100)>0);if(!units.length)return toast('No hay guerreros disponibles');selectGuard(state.guards.indexOf(units[0]));units.forEach(u=>groupSelection.add(u));toast(units.length+' guerreros seleccionados');}
function toggleGuard(i){let u=state.guards[i];if(!u)return;if(groupSelection.has(u)){groupSelection.delete(u);if(!groupSelection.size){hideUnit();return;}}else groupSelection.add(u);let first=selectedGuards()[0];showUnit('guard',state.guards.indexOf(first));guardMove=0;}
function moveGuardGroup(x,z){let units=selectedGuards(),spots=[];for(let r=0;r<10&&spots.length<units.length;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;let a=x+dx,b=z+dy;if(a>=0&&b>=0&&a<100&&b<100&&walkableTile(a,b))spots.push([a+.5,b+.5]);}units.forEach((u,i)=>{if(!spots[i])return;delete u.rivalTarget;u.destination=spots[i];});markDestination(x,z);toast(Math.min(spots.length,units.length)+' guerreros en movimiento');}
function refreshGroup(){let units=selectedGuards();for(let [u,r] of groupRings){if(!units.includes(u)){scene.remove(r);r.geometry.dispose();r.material.dispose();groupRings.delete(u);}}for(let u of units){let r=groupRings.get(u);if(!r){r=new T.Mesh(new T.RingGeometry(.39,.47,32),new T.MeshBasicMaterial({color:0x66e695,side:T.DoubleSide,depthTest:false}));r.rotation.x=-Math.PI/2;r.renderOrder=21;scene.add(r);groupRings.set(u,r);}r.position.set(u.x,elevation(u.x,u.z)+.045,u.z);}let b=$('selectArmy');const label='Seleccionar ejército (G) · '+units.length;if(b&&b.textContent!==label)b.textContent=label; if(units.length>1&&unitSelection?.kind==='guard'){ $('unitName').textContent='Grupo de '+units.length+' guerreros';$('unitLife').textContent=units.reduce((n,u)=>n+(u.hp??100),0)+' / '+units.reduce((n,u)=>n+U.get(u).hp,0);$('unitHealth').value=100*units.reduce((n,u)=>n+(u.hp??U.get(u).hp),0)/units.reduce((n,u)=>n+U.get(u).hp,0);}}
const unitRing=new T.Mesh(new T.RingGeometry(.32,.39,32),new T.MeshBasicMaterial({color:0xe7c36a,side:T.DoubleSide,depthTest:false}));unitRing.rotation.x=-Math.PI/2;unitRing.renderOrder=20;unitRing.visible=false;scene.add(unitRing);function hideUnit(){groupSelection.clear();unitSelection=null;guardMove=0;selectedVillager=-1;orderMode=null;unitRing.visible=false;$('unitPanel').hidden=true}function showUnit(kind,i){if(kind!=='guard')groupSelection.clear();let attack=$('unitAttack');if(!attack){attack=document.createElement('button');attack.id='unitAttack';attack.textContent='⚔ Atacar Troll';$('unitWork').parentElement.append(attack);}attack.hidden=kind!=='guard'||!U.get(state.guards[i]).power;attack.onclick=()=>{guardMove=0;toast('Selecciona un Troll enemigo en el mapa');};$('buildingPanel').hidden=true;recruitDialog.hidden=true;state.focus=null;unitSelection={kind,i};$('unitPanel').hidden=false;$('unitName').textContent=(kind==='guard'?U.get(state.guards[i]).name:'Aldeano')+' #'+(i+1);$('unitPortrait').innerHTML=kind==='guard'?unitPortraitHTML(state.guards[i]?.unitType||'guard'):'<svg viewBox="0 0 80 80" width="72" height="72"><rect width="80" height="80" fill="#c5ad7d"/><path d="M9 80V66Q40 44 71 66V80" fill="#6c8350"/><circle cx="40" cy="35" r="19" fill="#d9ae83"/><path d="M19 35V23Q40 3 61 23V35" fill="#795638"/><circle cx="33" cy="37" r="2"/><circle cx="47" cy="37" r="2"/><path d="M34 48Q40 52 46 48" fill="none" stroke="#795638" stroke-width="2"/></svg>';$('unitStats').textContent=kind==='guard'?U.get(state.guards[i]).role+' · Vida '+U.get(state.guards[i]).hp+' · Poder '+U.get(state.guards[i]).power+' · Velocidad '+U.get(state.guards[i]).speed:'Unidad civil · Trabajo y recolección';$('unitWork').hidden=kind==='guard';$('unitForest').hidden=kind==='guard';refreshUnit()}function refreshUnit(){if(!unitSelection)return;if(unitSelection.kind==='rival'){let c=rivalCamps()[unitSelection.i],g=rivalVisuals.get(unitSelection.i),j=unitSelection.j;if(!c||c.hp<=0||j>=c.units||!g){hideUnit();return;}let hp=Math.max(0,Math.min(34,c.hp-j*34));$('unitLife').textContent=hp+'/34';$('unitHealth').value=Math.round(hp/34*100);$('unitStatus').textContent='Vigilando · Base '+c.hp+'/'+RIVAL_MAX_HP;let p=g.userData.rivals[j].getWorldPosition(new T.Vector3());unitRing.visible=true;unitRing.position.set(p.x,elevation(p.x,p.z)+.035,p.z);return;}let {kind,i}=unitSelection,g=(kind==='guard'?guardGroup:villagers).children[i];if(!g){hideUnit();return}let u=kind==='guard'?state.guards[i]:null;let hp=kind==='guard'?(u?.hp??100):null;$('unitLife').textContent=hp===null?'Aldeano activo':hp+'/'+U.get(u).hp;$('unitHealth').value=hp===null?100:100*hp/U.get(u).hp;$('unitStatus').textContent=kind==='guard'?(u?.destination?'En movimiento':defenseState().remaining?'Defendiendo la aldea':'Disponible'):(g.userData.status||'Disponible');unitRing.visible=true;unitRing.position.set(g.position.x,elevation(g.position.x,g.position.z)+.035,g.position.z)}$('unitClose').onclick=()=>{$('cancel').click()};$('unitWork').onclick=()=>{if(unitSelection){selectedVillager=unitSelection.i;orderMode='work';toast('Selecciona edificio')}};$('unitForest').onclick=()=>{if(unitSelection){selectedVillager=unitSelection.i;orderMode='forest';toast('Selecciona árbol')}};$('bpClose').onclick=()=>$('cancel').click();const VERSION='36.0';
const notice=$('updateNotice');notice.hidden=true;notice.style.display='none';
// Updates are loaded manually, without a blocking modal or automatic reload.
$('applyUpdate').onclick=()=>{notice.hidden=true;notice.style.display='none';};



/* SHOP: real engine catalog and wallet. Construction is charged only by place(). */
function setupWoodShop(){
 const root=document.createElement('div');root.id='pds-shop';document.body.append(root);
 root.innerHTML='<button class="pds-launch" aria-haspopup="dialog" aria-expanded="false"><span>🧰</span> SHOP<i>!</i></button><dialog aria-labelledby="pds-shop-title"><div class="pds-top"><h2 id="pds-shop-title">SHOP</h2><small>PAÍS DEL SOL · MERCADO REAL</small><button class="pds-close" aria-label="Cerrar tienda">✕</button></div><div class="pds-wallet"></div><nav class="pds-tabs" aria-label="Categorías"></nav><section class="pds-items"></section><p class="pds-note" role="status" aria-live="polite"></p><button class="pds-market">Comercio y venta de recursos</button></dialog>';
 const q=s=>root.querySelector(s),dialog=q('dialog'),launch=q('.pds-launch');
 const groups={buildings:'EDIFICIOS',defense:'DEFENSA',resources:'RECURSOS',units:'UNIDADES',special:'MÁS / ESPECIAL'};
 const lists={buildings:['hut','barracks','farm','castle','manor','market','church','warehouse','road'],defense:['tower','wall','gate','archery','lancer_hall','knight_hall','healer_hall','cannon','spike_trap'],resources:['wood_pack','stone_pack','food_pack','quarry','goldmine','lumber','windmill','bakery','logger_hall','miner_hall','gold_pack'],units:Object.keys(U.types).map(k=>'unit_'+k),special:['garden','fountain','boost','chest','peace','hero']};
 const extras={wood_pack:{name:'Cargamento de madera',desc:'+20 madera',cost:{gold:12},reward:'wood',emoji:'🪵'},stone_pack:{name:'Reserva de piedra',desc:'+20 piedra',cost:{gold:16},reward:'stone',emoji:'🪨'},food_pack:{name:'Reserva de alimentos',desc:'+20 alimentos',cost:{gold:10},reward:'food',emoji:'🌾'},gold_pack:{name:'Paquete de oro',desc:'Próximamente',emoji:'🪙',locked:true},cannon:{name:'Cañón',desc:'Próximamente',emoji:'⚙',locked:true},spike_trap:{name:'Trampa de pinchos',desc:'Próximamente',emoji:'🛡',locked:true},boost:{name:'Acelerador',desc:'Próximamente',emoji:'⏳',locked:true},chest:{name:'Cofre misterioso',desc:'Próximamente',emoji:'🎁',locked:true},peace:{name:'Escudo de paz',desc:'Próximamente',emoji:'🛡',locked:true},hero:{name:'Héroe especial',desc:'Próximamente',emoji:'⭐',locked:true}};
 const icons={gold:'🪙',wood:'🪵',stone:'🪨',food:'🌾',gems:'💎'},labels={gold:'Oro',wood:'Madera',stone:'Piedra',food:'Alimentos',gems:'Gemas'};
 let cat='buildings',lastWallet='';
 function wallet(){return {gold:state.gold,wood:state.res.wood,stone:state.res.stone,food:state.res.food,gems:state.gems??0};}
 function item(id){if(id.startsWith('unit_')){const k=id.slice(5),d=U.types[k];return {...d,id,unit:k,desc:d.role+' · '+(defs[d.building]?.name||'Cuartel')+' · '+d.time/1000+' s',locked:!state.buildings.some(b=>b.type===d.building)};}return defs[id]?{...defs[id],id,build:true,locked:id==='castle'}:{...extras[id],id};}
 function affordable(d,r){if(d.unit)return !U.check(state,d.unit,1,state.buildings.find(b=>b.type===U.types[d.unit].building));return !d.locked&&Object.entries(d.cost||{}).every(([k,v])=>r[k]>=v);}
 function close(){if(dialog.open)dialog.close();}
 function open(){if(dialog.open){close();return;}$('constructionDock').hidden=true;panel.hidden=true;$('buildingPanel').hidden=true;recruitDialog.hidden=true;render(true);dialog.showModal();launch.setAttribute('aria-expanded','true');launch.querySelector('i').hidden=true;}
 function buy(id){const d=item(id);if(!affordable(d,wallet())){q('.pds-note').textContent='Saldo insuficiente o artículo no disponible.';return;}
  if(d.unit){const b=state.buildings.find(b=>b.type===U.types[d.unit].building);if(trainUnit(d.unit,1,b)){render(true);q('.pds-note').textContent='Unidad en entrenamiento: '+d.name;}return;}if(d.build){hideUnit();relocating=null;landMode=false;state.focus=null;state.selected=id;panel.hidden=true;$('constructionDock').hidden=true;$('buildingPanel').hidden=true;document.querySelectorAll('.build').forEach(b=>b.classList.toggle('active',b.dataset.type===id));refreshLand();inspect();draw();close();toast('Elige una casilla libre para construir '+d.name);return;}
  if(d.reward){if(state.res[d.reward]+20>storageLimit()){q('.pds-note').textContent='Necesitas más espacio de almacén.';return;}state.gold-=d.cost.gold;addResource(d.reward,20);update();saveCommittedAction();q('.pds-note').textContent='¡Comprado! '+d.name;toast('¡Comprado! '+d.name);render(true);}
 }
 function render(force=false){const r=wallet(),key=JSON.stringify([r,window.PDSFarm?.artReady,state.buildings.map(b=>b.type),queue().length,(state.guards||[]).length]);if(!force&&key===lastWallet)return;lastWallet=key;q('.pds-wallet').replaceChildren();for(const k of Object.keys(icons)){const s=document.createElement('span');s.textContent=icons[k]+' '+r[k];s.title=labels[k];q('.pds-wallet').append(s);}
  q('.pds-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===cat)));
  const grid=q('.pds-items'),previousScroll=grid.scrollTop;grid.replaceChildren();for(const id of lists[cat]){const d=item(id),card=document.createElement('article');card.className='pds-card';card.dataset.item=id;const art=document.createElement('div');art.className='pds-art';if(d.build)art.innerHTML=royalBuildingArt(id);else if(d.unit)art.innerHTML=unitPortraitHTML(d.unit);else art.textContent=d.emoji;
   const title=document.createElement('h3');title.textContent=d.name;const desc=document.createElement('p');desc.textContent=d.build?(sizes[id].join(' × ')+' · '+d.desc):d.desc;
   const cost=document.createElement('div');cost.className='pds-price';for(const [k,v] of Object.entries(d.cost||{})){if(!v)continue;const span=document.createElement('span');span.textContent=icons[k]+' '+v;if(r[k]<v)span.className='short';cost.append(span);}
   if(!cost.children.length)cost.textContent=d.locked?(id==='castle'?'Edificio único':'No disponible'):'Gratis';
   const btn=document.createElement('button');btn.className='pds-buy';btn.disabled=!affordable(d,r);btn.textContent=d.locked?(d.unit?'CONSTRUYE SU EDIFICIO':id==='castle'?'YA DISPONIBLE':'PRÓXIMAMENTE'):!affordable(d,r)?'NO DISPONIBLE':d.build?'CONSTRUIR':d.unit?'ENTRENAR':'COMPRAR';btn.onclick=()=>buy(id);card.append(art,title,desc,cost,btn);grid.append(card);}grid.scrollTop=previousScroll;
 }
 for(const [k,label] of Object.entries(groups)){const b=document.createElement('button');b.dataset.cat=k;b.textContent=label;b.onclick=()=>{cat=k;q('.pds-note').textContent='';render(true);};q('.pds-tabs').append(b);}
 launch.onclick=open;q('.pds-close').onclick=close;q('.pds-market').onclick=()=>{close();openPanel('shop');};dialog.addEventListener('close',()=>{launch.setAttribute('aria-expanded','false');launch.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
 $('hudShop').onclick=open;$('hudShop').textContent='SHOP';$('royalBuild').onclick=open; $('constructionDock').hidden=true;document.body.classList.add('pds-unified-shop');document.body.style.setProperty('--royalDockHeight','0px');render(true);return {refresh:()=>{if(dialog.open)render();}};
}

function setupRoyalHUD(){
 const dock=$('constructionDock'),map=$('royalMiniCanvas'),nav=$('hudShop').parentElement;
 if(!dock||!map)return;
 nav.id='royalNav';document.body.append(nav);
 const addNav=(id,caption,icon,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=caption;b.dataset.royalIcon=icon;b.onclick=fn;nav.append(b);return b;};
 for(const [id,caption,icon] of [['hudShop','Tienda','🏪'],['hudRecruit','Reclutar','⚑'],['hudGuards','Guerreros','⚔'],['hudTown','Ayuntamiento','🏰'],['hudMenu','Gestión','⚙'],['hudSave','Guardar','▣'],['hudCancel','Cancelar','✕']]){const b=$(id);if(b){b.textContent=caption;b.dataset.royalIcon=icon;}}
 addNav('royalBuild','Construir','⚒',()=>{$('hudShop').click()});dock.hidden=true;
 addNav('royalTerritory','Mapa','🗺',()=>openPanel('landMode'));
 addNav('royalGoals','Misiones','📜',openQuestLog);
 $('hudShop').onclick=()=>openPanel('shop');
 $('closeConstruction').onclick=()=>{dock.hidden=true;measure();};
 $('royalZoomIn').onclick=()=>$('zoomIn').click();$('royalZoomOut').onclick=()=>$('zoomOut').click();
 function measure(){document.body.style.setProperty('--royalTop',(document.querySelector('header').getBoundingClientRect().height+8)+'px');document.body.style.setProperty('--royalDockHeight',(dock.hidden?0:dock.getBoundingClientRect().height)+'px');}
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(measure);observer.observe(document.querySelector('header'));observer.observe(dock);}
 window.addEventListener('resize',measure);measure();
 const ctx=map.getContext('2d'),base=document.createElement('canvas');base.width=base.height=200;const bc=base.getContext('2d');let baseKey=null;
 function paintMap(){
  const key=JSON.stringify([state.land,state.cutTrees||{}]);if(key!==baseKey){baseKey=key;for(let z=0;z<100;z++)for(let x=0;x<100;x++){const t=terrain(x,z);bc.fillStyle=t==='water'?'#477c9a':t==='tree'?'#314d25':'#78934d';bc.fillRect(x*2,z*2,2,2);}
   bc.strokeStyle='#e9d098';bc.lineWidth=1;for(const i of state.land||[])bc.strokeRect(i%5*40+.5,Math.floor(i/5)*40+.5,39,39);}
  ctx.clearRect(0,0,200,200);ctx.drawImage(base,0,0);
  ctx.fillStyle='#cbb382';for(const b of state.roads||[])ctx.fillRect(b.x*2,b.y*2,2,2);
  for(const b of state.buildings||[]){const [w,h]=buildingSize(b)||[1,1];ctx.fillStyle=b.type==='castle'?'#f8dc87':'#e9d7ac';ctx.fillRect(b.x*2,b.y*2,w*2,h*2);}
  ctx.fillStyle='#faf6df';for(const g of villagers.children)ctx.fillRect(g.position.x*2,g.position.z*2,2,2);
  ctx.fillStyle='#73b5ff';for(const u of state.guards||[])ctx.fillRect(u.x*2,u.z*2,3,3);
  ctx.strokeStyle='#fff1ba';ctx.lineWidth=1.5;const d=Math.max(6,dist*.65);ctx.strokeRect(target.x*2-d,target.z*2-d,d*2,d*2);
 }
 map.addEventListener('pointerdown',e=>{const rect=map.getBoundingClientRect();target.set(Math.max(0,Math.min(99.99,(e.clientX-rect.left)/rect.width*100)),0,Math.max(0,Math.min(99.99,(e.clientY-rect.top)/rect.height*100)));paintMap();});
 paintMap();setInterval(paintMap,450);
}
try{let army=document.createElement('button');army.id='selectArmy';army.textContent='Seleccionar ejército (G)';army.onclick=selectAllGuards;($('hudRecruit').parentElement).append(army);normalize();makeButtons();setupRoyalHUD();const woodShop=setupWoodShop();setInterval(woodShop.refresh,500);setStrategy(state.strategy);log('Tu asentamiento ha sido fundado.');update();setTimeout(()=>{if(!gardenArtSettled||!castleArtSettled){gardenArtSettled=true;castleArtSettled=true;toast('Algunos diseños no terminaron de cargar.');}},12000);requestAnimationFrame(frame);$('buildStatus').textContent='Motor 36.0 cargado · build 113'}catch(err){$('buildStatus').textContent='Error de inicio: '+err.message;console.error(err);if(initialArtOverlay)initialArtOverlay.textContent='No se pudo iniciar la aldea. Recarga la página.';}
})();
