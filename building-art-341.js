/* Original procedural isometric 2D artwork for País del Sol, edition 34.1.
   Canvas assets are cached per building and view; no external art or game logic. */
window.PDSBuildingArt=(()=>{
 const supported=new Set(['hut','manor','barracks','warehouse','bakery','lumber','farm','market','church','quarry','goldmine','tower','wall','gate','fountain','windmill']);
 const cache=new Map();
 function create(type,w,d,yaw=Math.PI/4,pitch=Math.PI/6,level=1,phase=0){
  if(!supported.has(type))return null;
  const view=((Math.round(yaw/(Math.PI/4))%8)+8)%8,pview=Math.round(pitch*180/Math.PI/5),key=[type,w,d,view,pview,level,type==='windmill'?phase:0].join(':');
  if(cache.has(key))return cache.get(key);
  yaw=view*Math.PI/4;pitch=pview*5*Math.PI/180;
  const cv=document.createElement('canvas');cv.width=cv.height=320;const ctx=cv.getContext('2d');
  const sx=Math.sin(yaw),cz=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const scale=Math.min(76,240/Math.max(1,w+d)),ox=160,oy=210;
  const P=([x,y,z])=>[ox+scale*(cz*x-sx*z),oy+scale*(sp*(sx*x+cz*z)-cp*y)];
  const depth=([x,y,z])=>cp*(sx*x+cz*z)+sp*y;
  const faces=[];const pal={wall:'#d9bd92',side:'#bda17c',wood:'#705039',roof:'#a36043',stone:'#b4aa95'};
  function tint(c,k){let v=parseInt(c.slice(1),16);return '#'+[v>>16,(v>>8)&255,v&255].map(n=>Math.round(Math.max(0,Math.min(255,n*k))).toString(16).padStart(2,'0')).join('');}
  function face(v,c,style='plain'){faces.push({v,c,style,z:v.reduce((a,p)=>a+depth(p),0)/v.length});}
  function box(x,z,a,b,h,c,style='plain',y=0){
   const X=x-a/2,R=x+a/2,Z=z-b/2,F=z+b/2,H=y+h;
   const A=[X,y,Z],B=[R,y,Z],C=[R,y,F],D=[X,y,F],E=[X,H,Z],G=[R,H,Z],I=[R,H,F],J=[X,H,F];
   face([E,G,I,J],tint(c,1.10),style==='stone'?'stone':'plain');
   if(sx>.001)face([B,C,I,G],tint(c,.83),style);
   if(sx<-.001)face([D,A,E,J],tint(c,.83),style);
   if(cz>.001)face([C,D,J,I],c,style);
   if(cz<-.001)face([A,B,G,E],c,style);
  }
  function roof(x,z,a,b,y,h,c){
   const X=x-a/2,R=x+a/2,Z=z-b/2,F=z+b/2,H=y+h;
   const A=[X,y,Z],B=[R,y,Z],C=[R,y,F],D=[X,y,F],E=[x,H,Z],G=[x,H,F];
   if(sx>=-.001)face([B,C,G,E],tint(c,.90),'tiles');
   if(sx<=.001)face([D,A,E,G],tint(c,1.10),'tiles');
   if(cz>.001)face([C,D,G],pal.wall,'gable');
   if(cz<-.001)face([A,B,E],pal.wall,'gable');
  }
  function house(x,z,a,b,h,c=pal.roof,y=0){
   box(x,z,a+.08,b+.08,.11,pal.stone,'stone',y);
   box(x,z,a,b,h,pal.wall,'timber',y+.10);
   roof(x,z,a+.15,b+.15,y+h+.10,.48*Math.min(a,b),c);
   box(x+a*.27,z-b*.17,.17,.17,.42,pal.stone,'stone',y+h+.35*Math.min(a,b));
  }
  function logPile(x,z){for(let i=0;i<4;i++)box(x,z+i*.17,.67,.14,.14,'#8b603d','wood',.03);}
  const a=w*.75,b=d*.74;
  switch(type){
   case 'hut':house(0,0,a,b,.95,'#a26545');break;
   case 'manor':house(0,0,a,b,1.65,'#647c80');break;
   case 'barracks':house(0,0,a*.96,b*.92,1.35,'#687580');for(const x of [-a*.40,a*.40])box(x,b*.44,.20,.20,1.52,'#8a785e','wood');break;
   case 'warehouse':house(0,-.15,a,b*.75,1.28,'#936745');for(let i=0;i<3;i++)box((i-1)*.46,b*.39,.36,.36,.40,'#aa8053','wood');break;
   case 'bakery':house(0,0,a,b,1.18,'#b16b45');box(-a*.27,-b*.25,.35,.35,1.65,pal.stone,'stone');break;
   case 'lumber':house(-w*.14,-d*.15,w*.43,d*.47,.86,'#63817d');for(let x of [-.85,.05])for(let z of [.35,.93])box(x,z,.09,.09,.79,pal.wood,'wood');roof(-.40,.65,1.16,.86,.78,.30,'#a06a41');logPile(.68,-.32);logPile(.68,.42);break;
   case 'farm':box(0,0,w*.90,d*.90,.05,'#9c7547');for(let i=0;i<7;i++)box((i-3)*w*.113,0,w*.063,d*.83,.13,i%2?'#c4a247':'#d5b85c','crops',.06);house(-w*.29,-d*.28,w*.28,d*.24,.45,'#ad7950');break;
   case 'market':for(let x of [-w*.22,w*.22])for(let z of [-d*.22,d*.22]){for(let dx of [-.33,.33])for(let dz of [-.33,.33])box(x+dx,z+dz,.07,.07,.85,pal.wood,'wood');box(x,z,.55,.48,.30,'#af8154','wood');roof(x,z,.89,.87,.85,.23,z<0?'#ae624e':'#789083');}break;
   case 'church':house(0,.23,a*.80,b*.74,1.35,'#737b83');box(0,-b*.40,.62,.62,2.05,pal.stone,'stone');roof(0,-b*.40,.77,.77,2.05,.68,'#8d6d56');break;
   case 'quarry':case 'goldmine':box(0,0,w*.89,d*.89,.10,'#a69a82','stone');for(let i=0;i<7;i++){const x=((i*7)%5-2)*w*.13,z=((i*3)%5-2)*d*.13;box(x,z,.39+(i%3)*.13,.39+(i%2)*.10,.21+(i%3)*.16,i%3===0&&type==='goldmine'?'#c5a453':'#b3ab99','stone',.10);}if(type==='goldmine'){box(0,-d*.21,1,.80,.82,'#77604a','wood');roof(0,-d*.21,1.16,.96,.82,.39,'#936645');}break;
   case 'tower':box(0,0,a*.83,b*.83,2.05,pal.stone,'stone');box(0,0,a,b,.18,'#c6b99e','stone',2.04);for(let x of [-a*.35,0,a*.35])for(let z of [-b*.35,b*.35])box(x,z,.22,.20,.28,pal.stone,'stone',2.22);break;
   case 'wall':box(0,0,w*.99,d*.64,.87,pal.stone,'stone');for(let i=0;i<3;i++)box((i-1)*w*.32,0,w*.20,d*.64,.20,pal.stone,'stone',.87);break;
   case 'gate':for(let x of [-w*.34,w*.34])box(x,0,w*.23,d*.79,1.48,pal.stone,'stone');box(0,0,w*.75,d*.73,.34,pal.stone,'stone',1.14);break;
   case 'windmill':{box(0,0,a*.66,b*.66,1.56,pal.wall,'timber');roof(0,0,a*.84,b*.84,1.56,.50,'#aa6547');const z=b*.38,y=1.52;for(let i=0;i<4;i++){const angle=phase*Math.PI/16+i*Math.PI/2;const p=(r,t)=>[Math.cos(angle)*r-Math.sin(angle)*t,y+Math.sin(angle)*r+Math.cos(angle)*t,z];face([p(.05,-.045),p(.93,-.10),p(.93,.12),p(.05,.045)],'#c7a67b','wood');}box(0,z,.16,.12,.16,pal.wood,'plain',y-.08);break;}
   case 'fountain':box(0,0,a,b,.23,pal.stone,'stone');box(0,0,a*.79,b*.79,.06,'#78a8b1','plain',.23);box(0,0,.22,.22,.82,pal.stone,'stone',.26);box(0,0,.60,.60,.14,'#c3b9a2','stone',1.02);break;
  }
  function line(a,b,c,width=1){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();}
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  for(const f of faces.sort((a,b)=>a.z-b.z)){
   const p=f.v.map(P);ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle='#554335';ctx.lineWidth=1.15;ctx.stroke();
   ctx.save();ctx.clip();
   if(p.length===4&&['tiles','stone','wood','crops'].includes(f.style)){
    const rows=f.style==='tiles'?8:f.style==='stone'?4:5;
    for(let j=1;j<rows;j++){const t=j/rows;const L=lerp(p[0],p[3],t),R=lerp(p[1],p[2],t);line(L,R,tint(f.c,.75),.8);}
    if(f.style==='tiles'||f.style==='stone')for(let j=0;j<rows;j++)for(let i=1;i<7;i++){let t=(i+(j%2)*.5)/7;if(t>=1)continue;line(lerp(lerp(p[0],p[3],j/rows),lerp(p[1],p[2],j/rows),t),lerp(lerp(p[0],p[3],(j+1)/rows),lerp(p[1],p[2],(j+1)/rows),t),tint(f.c,.75),.65);}
   }
   if(f.style==='timber'&&p.length===4){
    const [A,B,C,D]=p;line(A,D,pal.wood,2.6);line(B,C,pal.wood,2.6);line(lerp(A,D,.52),lerp(B,C,.52),pal.wood,2.4);line(D,lerp(A,B,.5),pal.wood,1.8);line(C,lerp(A,B,.5),pal.wood,1.8);
    const Q=(u,v)=>lerp(lerp(A,B,u),lerp(D,C,u),v);
    for(let u of [.24,.76]){const q=[Q(u-.075,.57),Q(u+.075,.57),Q(u+.075,.78),Q(u-.075,.78)];ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle='#59656a';ctx.fill();ctx.strokeStyle='#745338';ctx.lineWidth=1.7;ctx.stroke();line(Q(u,.57),Q(u,.78),'#e3c49a',.7);}
    const q=[Q(.42,0),Q(.58,0),Q(.58,.42),Q(.42,.42)];ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle='#7a5134';ctx.fill();ctx.strokeStyle='#513b29';ctx.stroke();
   }
   if(f.style==='gable'&&p.length===3){line(p[0],p[2],pal.wood,2);line(p[1],p[2],pal.wood,2);line(lerp(p[0],p[1],.5),p[2],pal.wood,1.8);}
   ctx.restore();
  }
  const top=Math.min(...faces.flatMap(f=>f.v.map(v=>P(v)[1])));const result={canvas:cv,scale,anchorY:oy/320,top};cache.set(key,result);return result;
 }
 return {supported,create};
})();