/* Manual farm harvest, preserving the normal production cycle and storage limits. */
window.PDSFarm=(()=>{
 const integer=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
 function pending(b){let h=b.harvest;if(!h||typeof h!=='object'||Array.isArray(h))h=b.harvest={grain:0,food:0,cycles:0};h.grain=integer(h.grain);h.food=integer(h.food);h.cycles=Math.min(5,integer(h.cycles));if(!h.grain&&!h.food)h.cycles=0;return h;}
 function grow(b,n){const h=pending(b);n=integer(n);if(b.off||n<1||h.cycles>=5)return false;h.grain+=Math.ceil(n*.6);h.food+=Math.floor(n*.4);h.cycles++;return true;}
 function collect(s,b,limit,save){const h=pending(b),grain=Math.min(h.grain,Math.max(0,limit-integer(s.grain))),food=Math.min(h.food,Math.max(0,limit-integer(s.res.food)));if(!grain&&!food)return {ok:false,reason:h.grain||h.food?'Almacén lleno. Libera espacio para recoger.':'Todavía no hay cosecha.'};
 const before={grain:s.grain,food:s.res.food,harvest:{...h},progress:s.progress?JSON.parse(JSON.stringify(s.progress)):undefined};
 s.grain=integer(s.grain)+grain;s.res.food=integer(s.res.food)+food;h.grain-=grain;h.food-=food;if(!h.grain&&!h.food)h.cycles=0;
 window.PDSProgress?.track(s,'food',food);
 if(!save()){s.grain=before.grain;s.res.food=before.food;b.harvest=before.harvest;if(before.progress===undefined)delete s.progress;else s.progress=before.progress;return {ok:false,reason:'No se pudo guardar la cosecha.'};}
 return {ok:true,grain,food};
 }
 const art=new Image(),icon=new Image(),views=new Map();let artReady=false,iconReady=false;
 art.onload=()=>{artReady=true;views.clear();};icon.onload=()=>{iconReady=true;};
 art.src='./granja-35.webp';icon.src='./cosecha-35.webp';
 function artwork(yaw,pitch,w=4,d=4){
  if(!artReady)return null;const view=((Math.round(yaw/(Math.PI/4))%8)+8)%8;if(view!==1&&view!==7)return null;
  if(Math.abs(pitch-Math.PI/6)>.12)return null;
  const key=[view,w,d].join(':');if(views.has(key))return views.get(key);
  const cv=document.createElement('canvas');cv.width=cv.height=320;const ctx=cv.getContext('2d');const scale=Math.min(76,240/(w+d)),width=scale*(w+d)*Math.SQRT1_2*.96,height=width*art.naturalHeight/art.naturalWidth,base=210+scale*(w+d)*Math.SQRT1_2*.25;
  ctx.save();if(view===7){ctx.translate(320,0);ctx.scale(-1,1);}ctx.drawImage(art,160-width/2,base-height,width,height);ctx.restore();
  const result={canvas:cv,scale,anchorY:210/320,top:base-height,url:'./granja-35.webp'};views.set(key,result);return result;
 }
 return {pending,grow,collect,artwork,get artReady(){return artReady},get iconReady(){return iconReady}};
})();