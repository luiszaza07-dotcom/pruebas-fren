/* Original procedural isometric 2D artwork for País del Sol, edition 34.2.
   Canvas assets are cached per building and view; no external art or game logic. */
window.PDSBuildingArt=(()=>{
 const supported=new Set(['hut','manor','barracks','warehouse','bakery','lumber','farm','market','church','quarry','goldmine','tower','wall','gate','fountain','windmill']);
 for(const k of Object.keys(window.PDSUnits?.buildings||{}))supported.add(k);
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
  const faces=[];const pal={wall:'#d9bd92',side:'#bda17c',wood:'#705039',roof:'#a36043',stone:'#b4aa95'};const residential=type==='hut'||type==='manor'||type==='warehouse'||type==='bakery'||type==='barracks';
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
   box(x,z,a,b,h,'#e1c9a5','homewall',y+.10);
   roof(x,z,a+.15,b+.15,y+h+.10,.48*Math.min(a,b),c);
   box(x+a*.27,z-b*.17,.17,.17,.42,pal.stone,'stone',y+h+.35*Math.min(a,b));
  }
  function residentialHouse(x,z,a,b,h,grand=false){
   // Warm terracotta, cream plaster, carved dark timber, masonry base.
   box(x,z,a+.07,b+.07,.16,'#a99b83','stone');
   box(x,z,a,b,h,'#e1c9a5','homewall',.16);
   roof(x,z,a+.15,b+.15,h+.16,Math.min(a,b)*.66,'#b47751');
   box(x+a*.26,z-b*.22,.16,.19,.46,'#b0a08a','stone',h+.16+Math.min(a,b)*.32);
   box(x+a*.26,z-b*.22,.21,.23,.075,'#d0bfa4','stone',h+.16+Math.min(a,b)*.32+.46);
   // An entrance facing the village, a tiled porch and a small stone stair.
   const pz=z+b/2+.13,pw=a*.35;
   box(x,pz,pw,.28,.075,'#c4b49a','stone');
   box(x,pz-.05,pw*.85,.17,.13,'#b0a18a','stone');
   for(const dx of [-pw*.43,pw*.43])box(x+dx,pz,.065,.065,.53,'#795238','wood',.12);
   roof(x,pz,pw+.13,.34,.65,.18,'#ae6945');
   if(grand){
     // A distinct small wing, tall windowed second floor and projecting eaves.
     house(x-a*.29,z-b*.18,a*.41,b*.45,h*.64,'#b47751',h*.55);
   }
  }
  function logPile(x,z){
   for(let i=0;i<4;i++){
    const zz=z+i*.18,r=.085,len=.79,X=x-len/2,R=x+len/2,cy=.12;
    const ring=(end,j)=>[end,cy+r*Math.cos(j*Math.PI/4),zz+r*Math.sin(j*Math.PI/4)];
    for(let j=0;j<8;j++){const t=(j+.5)*Math.PI/4;if(sp*Math.cos(t)+cp*cz*Math.sin(t)>0)face([ring(X,j),ring(R,j),ring(R,j+1),ring(X,j+1)],tint('#93613b',.78+.32*Math.max(0,Math.cos(t))),'wood');}
    const end=sx>=0?R:X;face(Array.from({length:8},(_,j)=>ring(end,j)),'#c49a68','endgrain');
   }
  }
  function rock(x,z,r,h,seed,gold=false){
   const n=6,base=.085,theta=seed*.37,ring=(rad,yy,j)=>{let t=theta+j*2*Math.PI/n;let k=.83+((seed*11+j*7)%8)*.045;return [x+rad*k*Math.cos(t),yy,z+rad*k*Math.sin(t)];};
   const lo=Array.from({length:n},(_,j)=>ring(r*.94,base,j)),mid=Array.from({length:n},(_,j)=>ring(r,base+h*.48,j)),hi=Array.from({length:n},(_,j)=>ring(r*.50,base+h,j));
   const color=gold?'#b8a069':['#a09b8b','#b2a895','#8e9188','#b6b0a0'][seed%4];
   face(hi,tint(color,1.17),'rock');
   for(let j=0;j<n;j++){const k=(j+1)%n,t=theta+(j+.5)*2*Math.PI/n;if(sx*Math.cos(t)+cz*Math.sin(t)<-.02)continue;const light=.77+.28*Math.max(0,Math.cos(t+1));face([lo[j],lo[k],mid[k],mid[j]],tint(color,light*.89),'rock');face([mid[j],mid[k],hi[k],hi[j]],tint(color,light*1.14),'rock');}
  }
  const a=w*.75,b=d*.74;
  switch(type){
   case 'archery':case 'lancer_hall':case 'knight_hall':case 'healer_hall':case 'logger_hall':case 'miner_hall':{const d=window.PDSUnits.buildings[type];house(0,0,a*.94,b*.92,type==='knight_hall'?1.55:1.25,d.roof);for(const x of [-a*.35,a*.35])box(x,b*.43,.14,.14,.85,'#795238','wood');roof(0,b*.43,a*.86,.48,.85,.24,d.roof);break;}
   case 'hut':residentialHouse(0,-.10,a*.91,b*.86,.93);break;
   case 'manor':residentialHouse(0,-.10,a*.94,b*.89,1.55,true);break;
   case 'barracks':house(0,0,a*.96,b*.92,1.35,'#687580');for(const x of [-a*.40,a*.40])box(x,b*.44,.20,.20,1.52,'#8a785e','wood');break;
   case 'warehouse':house(0,-.15,a,b*.75,1.28,'#936745');for(let i=0;i<3;i++)box((i-1)*.46,b*.39,.36,.36,.40,'#aa8053','wood');break;
   case 'bakery':house(0,0,a,b,1.18,'#b16b45');box(-a*.27,-b*.25,.35,.35,1.65,pal.stone,'stone');break;
   case 'lumber':house(-w*.14,-d*.15,w*.43,d*.47,.86,'#63817d');for(let x of [-.85,.05])for(let z of [.35,.93])box(x,z,.09,.09,.79,pal.wood,'wood');roof(-.40,.65,1.16,.86,.78,.30,'#a06a41');logPile(.68,-.32);logPile(.68,.42);break;
   case 'farm':{
 box(0,0,w*.92,d*.92,.045,'#8d6842','earth');
 house(-w*.22,-d*.27,w*.39,d*.32,.78,'#ad7950');
 for(let i=0;i<5;i++){const x=(i-2)*w*.15;box(x,d*.17,w*.082,d*.48,.08,'#785435','earth',.05);
 for(let j=0;j<8;j++){const zz=-d*.04+j*d*.06;box(x,zz,.065,.065,.18,'#64813e','crops',.09);box(x,zz,.105,.075,.115,(i+j)%2?'#dab65a':'#e8c96e','crops',.22);}}
 for(let i=0;i<=5;i++){const x=(i-2.5)*w*.17;box(x,d*.445,.085,.085,.30,'#795238','wood',.05);}
 box(0,d*.445,w*.88,.055,.08,'#9e7447','wood',.16);break;
}
   case 'market':for(let x of [-w*.22,w*.22])for(let z of [-d*.22,d*.22]){for(let dx of [-.33,.33])for(let dz of [-.33,.33])box(x+dx,z+dz,.07,.07,.85,pal.wood,'wood');box(x,z,.55,.48,.30,'#af8154','wood');roof(x,z,.89,.87,.85,.23,z<0?'#ae624e':'#789083');}break;
   case 'church':house(0,.23,a*.80,b*.74,1.35,'#737b83');box(0,-b*.40,.62,.62,2.05,pal.stone,'stone');roof(0,-b*.40,.77,.77,2.05,.68,'#8d6d56');break;
   case 'quarry':case 'goldmine':box(0,0,w*.87,d*.87,.07,'#9f896b','earth');for(let i=0;i<13;i++){const x=((i*7)%13-6)*w*.055,z=((i*5)%13-6)*d*.055;rock(x,z,.19+(i%3)*.10,.21+(i%4)*.13,i+1,i%3===0&&type==='goldmine');}if(type==='goldmine'){box(0,-d*.21,1,.80,.82,'#77604a','wood');roof(0,-d*.21,1.16,.96,.82,.39,'#936645');}break;
   case 'tower':box(0,0,a*.83,b*.83,2.05,pal.stone,'stone');box(0,0,a,b,.18,'#c6b99e','stone',2.04);for(let x of [-a*.35,0,a*.35])for(let z of [-b*.35,b*.35])box(x,z,.22,.20,.28,pal.stone,'stone',2.22);break;
   case 'wall':box(0,0,w*.99,d*.64,.87,pal.stone,'stone');for(let i=0;i<3;i++)box((i-1)*w*.32,0,w*.20,d*.64,.20,pal.stone,'stone',.87);break;
   case 'gate':for(let x of [-w*.34,w*.34])box(x,0,w*.23,d*.79,1.48,pal.stone,'stone');box(0,0,w*.75,d*.73,.34,pal.stone,'stone',1.14);break;
   case 'windmill':{box(0,0,a*.66,b*.66,1.56,pal.wall,'timber');roof(0,0,a*.84,b*.84,1.56,.50,'#aa6547');const z=b*.38,y=1.52;for(let i=0;i<4;i++){const angle=phase*Math.PI/16+i*Math.PI/2;const p=(r,t)=>[Math.cos(angle)*r-Math.sin(angle)*t,y+Math.sin(angle)*r+Math.cos(angle)*t,z];face([p(.05,-.045),p(.93,-.10),p(.93,.12),p(.05,.045)],'#c7a67b','wood');}box(0,z,.16,.12,.16,pal.wood,'plain',y-.08);break;}
   case 'fountain':box(0,0,a,b,.23,pal.stone,'stone');box(0,0,a*.79,b*.79,.06,'#78a8b1','plain',.23);box(0,0,.22,.22,.82,pal.stone,'stone',.26);box(0,0,.60,.60,.14,'#c3b9a2','stone',1.02);break;
  }
  function line(a,b,c,width=1){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();}
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  for(const f of faces.sort((a,b)=>type==='farm'?((Math.max(...a.v.map(v=>v[1]))<=.045?0:1)-(Math.max(...b.v.map(v=>v[1]))<=.045?0:1)||a.z-b.z):a.z-b.z)){
   const p=f.v.map(P);ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle='#554335';ctx.lineWidth=1.15;ctx.stroke();
   ctx.save();ctx.clip();
   if(f.style==='tiles'&&p.length===4){
    const rows=11,cols=10;
    const Q=(u,v)=>lerp(lerp(p[0],p[1],u),lerp(p[3],p[2],u),v);
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
      const shift=j%2*.5,u=(i+shift)/cols,v=j/rows,u2=u+1/cols,v2=v+1/rows;
      const q=[Q(u,v),Q(u2,v),Q(u2,v2-.012),Q(u+.7/cols,v2),Q(u+.3/cols,v2),Q(u,v2-.012)];
      ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();
      const tone=.78+((i*17+j*13+200)%9)*.054;ctx.fillStyle=tint(f.c,tone);ctx.fill();ctx.strokeStyle=tint(f.c,.49);ctx.lineWidth=.82;ctx.stroke();line(q[0],q[1],tint(f.c,1.36),.95);line(q[2],q[4],tint(f.c,.63),.65);
    }
   }else if(f.style==='stone'&&p.length===4){
    const Q=(u,v)=>lerp(lerp(p[0],p[1],u),lerp(p[3],p[2],u),v);
    const length=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),height=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1]);
    const cols=Math.max(1,Math.round(length/9)),rows=Math.max(1,Math.round(height/6));
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
     const u=(i+(j%2)*.48)/cols,v=j/rows,du=1/cols,dv=1/rows,e=.06;
     const q=[Q(u+du*e,v+dv*e),Q(u+du*.83,v+dv*e),Q(u+du*.96,v+dv*.24),Q(u+du*.90,v+dv*.92),Q(u+du*.18,v+dv*.96),Q(u+du*.035,v+dv*.70)];
     ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();const t=.78+((i*19+j*11+200)%11)*.042;ctx.fillStyle=tint(f.c,t);ctx.fill();ctx.strokeStyle='#675b4c';ctx.lineWidth=.6;ctx.stroke();line(q[0],q[1],tint(f.c,1.26),.8);line(q[3],q[4],tint(f.c,.68),.7);
    }
   }else if(f.style==='endgrain'){
    const center=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]);
    for(const radius of [.28,.52,.76])for(let j=0;j<p.length;j++)line(lerp(center,p[j],radius),lerp(center,p[(j+1)%p.length],radius),'#87613e',.65);
   }else if(f.style==='rock'||f.style==='earth'){
    for(let j=0;j<24;j++){const u=((j*37+13)%97)/100,v=((j*19+7)%89)/100;const a=lerp(p[0],p[Math.min(1,p.length-1)],u),b=lerp(a,p[Math.min(2,p.length-1)],v);line(b,[b[0]+1.5,b[1]+.5],tint(f.c,j%2?.78:1.22),.75);}
   }else if(p.length===4&&['wood','crops'].includes(f.style)){
    const rows=f.style==='tiles'?8:f.style==='stone'?4:5;
    for(let j=1;j<rows;j++){const t=j/rows;const L=lerp(p[0],p[3],t),R=lerp(p[1],p[2],t);line(L,R,tint(f.c,.75),.8);}
    if(f.style==='tiles'||f.style==='stone')for(let j=0;j<rows;j++)for(let i=1;i<7;i++){let t=(i+(j%2)*.5)/7;if(t>=1)continue;line(lerp(lerp(p[0],p[3],j/rows),lerp(p[1],p[2],j/rows),t),lerp(lerp(p[0],p[3],(j+1)/rows),lerp(p[1],p[2],(j+1)/rows),t),tint(f.c,.75),.65);}
   }
   if(f.style==='homewall'&&p.length===4){
    const [A,B,C,D]=p,Q=(u,v)=>lerp(lerp(A,B,u),lerp(D,C,u),v);
    const quad=(u,v,w,h,c,stroke='#765439',width=.7)=>{const q=[Q(u,v),Q(u+w,v),Q(u+w,v+h),Q(u,v+h)];ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
    for(let i=0;i<150;i++){const u=((i*37)%151)/151,v=((i*53)%157)/157;line(Q(u,v),Q(Math.min(1,u+.023),Math.min(1,v+.018)),tint(f.c,i%3===0?.80:1.07),.8);}
    for(const u of [0,.32,.68,1]){line(Q(u,0),Q(u,1),'#493326',4.7);line(Q(u,0),Q(u,1),'#795238',3.1);line(Q(Math.min(1,u+.013),0),Q(Math.min(1,u+.013),1),'#c69b6d',.9);for(let i=0;i<5;i++){let v=.08+i*.19;line(Q(u,v),Q(u,Math.min(1,v+.11)),'#513725',.65);}}
    for(const v of [0,.46,.95]){line(Q(0,v),Q(1,v),'#62432f',3);line(Q(0,v+.014),Q(1,v+.014),'#b59065',.8);}
    for(const u of [.04,.70]){line(Q(u,.50),Q(u+.25,.93),'#745039',2.4);line(Q(u+.25,.50),Q(u,.93),'#745039',2.1);}
    for(const u of [.15,.73]){quad(u,.57,.12,.25,'#755035');quad(u+.015,.59,.09,.21,'#39413e','#d1b58b');line(Q(u+.06,.59),Q(u+.06,.80),'#cbb18c',.8);line(Q(u+.015,.70),Q(u+.105,.70),'#cbb18c',.8);quad(u-.02,.54,.16,.035,'#bba68a');}
    quad(.42,.015,.16,.40,'#69432a');for(let j=1;j<4;j++)line(Q(.42+j*.04,.025),Q(.42+j*.04,.405),'#97704b',.7);quad(.535,.19,.016,.04,'#cfaa64',null);
    if(type==='manor'||type==='warehouse'||type==='barracks'){for(const u of [.11,.38,.65]){quad(u,.10,.12,.22,'#644631');quad(u+.014,.12,.092,.18,'#706e59','#c3a47b');line(Q(u+.06,.12),Q(u+.06,.30),'#c3a47b',.75);}}
   }else if(f.style==='timber'&&p.length===4){
    const [A,B,C,D]=p;line(A,D,pal.wood,2.6);line(B,C,pal.wood,2.6);line(lerp(A,D,.52),lerp(B,C,.52),pal.wood,2.4);line(D,lerp(A,B,.5),pal.wood,1.8);line(C,lerp(A,B,.5),pal.wood,1.8);
    const Q=(u,v)=>lerp(lerp(A,B,u),lerp(D,C,u),v);
    for(let u of [.24,.76]){const q=[Q(u-.075,.57),Q(u+.075,.57),Q(u+.075,.78),Q(u-.075,.78)];ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle='#59656a';ctx.fill();ctx.strokeStyle='#745338';ctx.lineWidth=1.7;ctx.stroke();line(Q(u,.57),Q(u,.78),'#e3c49a',.7);}
    const q=[Q(.42,0),Q(.58,0),Q(.58,.42),Q(.42,.42)];ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle='#7a5134';ctx.fill();ctx.strokeStyle='#513b29';ctx.stroke();
   }
   if(f.style==='gable'&&p.length===3){line(p[0],p[2],pal.wood,2);line(p[1],p[2],pal.wood,2);line(lerp(p[0],p[1],.5),p[2],pal.wood,1.8);if(residential){line(p[0],p[1],'#62432f',3);line(lerp(p[0],p[2],.42),lerp(p[1],p[2],.42),'#805a3c',2);line(lerp(p[0],p[1],.25),lerp(p[0],p[2],.70),'#805a3c',1.9);line(lerp(p[0],p[1],.75),lerp(p[1],p[2],.70),'#805a3c',1.9);}}
   ctx.restore();
  }
  const top=Math.min(...faces.flatMap(f=>f.v.map(v=>P(v)[1])));const result={canvas:cv,scale,anchorY:oy/320,top};cache.set(key,result);return result;
 }
 return {supported,create};
})();