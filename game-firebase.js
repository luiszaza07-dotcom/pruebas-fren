import {auth,onAuthStateChanged,signOut} from './firebase-auth-pds.js';
let started=false;
const gate=document.getElementById('auth-gate');
onAuthStateChanged(auth,async user=>{
 if(!user||!user.emailVerified){location.replace('./login.html');return;}
 if(started){if(window.PDS_AUTH_UID!==user.uid)location.reload();return;}
 started=true;window.PDS_AUTH_UID=user.uid;
 const script=document.createElement('script');script.src='./game-3296.js?v=firebase1';
 script.onload=()=>{document.documentElement.classList.remove('auth-pending');gate.hidden=true;};
 script.onerror=()=>{gate.textContent='No se pudo cargar el juego. Recarga la página.';};
 document.body.append(script);
 const b=document.createElement('button');b.textContent='Cerrar sesión';b.style.cssText='position:fixed;right:12px;top:12px;z-index:10000';
 b.onclick=async()=>{b.disabled=true;try{document.getElementById('save')?.click();await signOut(auth);location.replace('./login.html');}catch(e){b.disabled=false;alert('No se pudo cerrar la sesión.');}};
 document.body.append(b);
},()=>{gate.textContent='No se pudo comprobar tu sesión. Recarga la página.';});
