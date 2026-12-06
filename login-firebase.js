import {auth,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,setPersistence,browserSessionPersistence} from './firebase-auth-pds.js';
const el=id=>document.getElementById(id);
let mode='login',busy=false;

const aliasPrefix='pds.login.alias.';
const aliasValid=name=>/^[a-zA-Z0-9_-]{3,24}$/.test(name);
const aliasKey=name=>aliasPrefix+name.toLowerCase();
const isEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
function lookupAlias(name){try{return aliasValid(name)?localStorage.getItem(aliasKey(name)):null;}catch(e){return null;}}
function rememberAlias(email){
 try{
  for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(aliasPrefix)&&localStorage.getItem(key)?.toLowerCase()===email.toLowerCase())return;}
  const name=prompt('Opcional: elige un nombre de usuario para entrar desde este navegador (3–24 letras, números, guiones o _). No uses tu nombre real. Cancela si el equipo es compartido.','');
  if(!name||!name.trim())return;
  const clean=name.trim();
  if(!aliasValid(clean)){alert('Nombre inválido. Podrás elegir otro al entrar con tu correo.');return;}
  const existing=lookupAlias(clean);
  if(existing&&existing.toLowerCase()!==email.toLowerCase()){alert('Ese nombre ya está guardado en este navegador. Podrás elegir otro al entrar con tu correo.');return;}
  localStorage.setItem(aliasKey(clean),email);
 }catch(e){/* Email login remains available if browser storage is unavailable. */}
}
function updateIdentifier(){
 const field=el('username'),register=mode==='register';
 field.type=register?'email':'text';
 field.autocomplete=register?'email':'username';
 field.placeholder=register?'tu@correo.com':'Usuario o correo';
 el('identifier-label').textContent=register?'Correo electrónico':'Usuario o correo';
}

function status(message,ok=false){el('status-msg').style.color=ok?'#b6ed91':'#ffab9b';el('status-msg').textContent=message;}
function setMode(m){if(busy)return;mode=m;el('tab-login').classList.toggle('active',m==='login');el('tab-register').classList.toggle('active',m==='register');el('submit-btn').textContent=m==='login'?'ENTRAR':'REGISTRARSE';el('password').autocomplete=m==='login'?'current-password':'new-password';updateIdentifier();status('');}
function error(e){const messages={'auth/operation-not-allowed':'El acceso por correo aún no está activado en Firebase.','auth/invalid-credential':'Correo o contraseña incorrectos.','auth/wrong-password':'Correo o contraseña incorrectos.','auth/user-not-found':'Correo o contraseña incorrectos.','auth/user-disabled':'Esta cuenta está deshabilitada.','auth/email-already-in-use':'No se pudo registrar. Intenta entrar o recuperar tu contraseña.','auth/invalid-email':'Introduce un correo válido.','auth/weak-password':'Elige una contraseña más segura.','auth/password-does-not-meet-requirements':'La contraseña no cumple los requisitos.','auth/too-many-requests':'Demasiados intentos. Intenta más tarde.','auth/network-request-failed':'Comprueba tu conexión.'};status(messages[e.code]||'No se pudo completar la operación.');}
function lock(v){busy=v;el('submit-btn').disabled=v;el('reset-password').disabled=v;}
el('tab-login').addEventListener('click',()=>setMode('login'));
el('tab-register').addEventListener('click',()=>setMode('register'));
el('auth-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 const identifier=el('username').value.trim(),password=el('password').value;
 const email=isEmail(identifier)?identifier:(mode==='login'?lookupAlias(identifier):null);
 if(!email)return status(mode==='register'?'Introduce un correo válido.':'Nombre no recordado aquí. Entra primero con tu correo.');
 if(mode==='register'&&password.length<8)return status('Usa al menos 8 caracteres y una contraseña única.');
 lock(true);status('Conectando...',true);
 try{
  await setPersistence(auth,browserSessionPersistence);
  if(mode==='register'){
   const {user}=await createUserWithEmailAndPassword(auth,email,password);
   rememberAlias(user.email||email);
   try{await sendEmailVerification(user);status('Cuenta creada. Verifica tu correo antes de entrar.',true);}
   catch(e){status('Cuenta creada. Entra de nuevo para solicitar la verificación.');}
   finally{await signOut(auth);}
   el('password').value='';return;
  }
  const {user}=await signInWithEmailAndPassword(auth,email,password);
  if(!user.emailVerified){try{await sendEmailVerification(user);status('Verifica tu correo. Te enviamos un enlace.',true);}catch(e){error(e);}finally{await signOut(auth);}return;}
  if(isEmail(identifier))rememberAlias(user.email||email);
  el('password').value='';location.replace('./juego.html');
 }catch(e){error(e);}finally{lock(false);}
});
el('reset-password').addEventListener('click',async()=>{if(busy)return;if(!isEmail(el('username').value.trim()))return status('Escribe tu correo primero.');lock(true);try{await sendPasswordResetEmail(auth,el('username').value.trim());status('Si la cuenta existe, recibirás un correo de recuperación.',true);}catch(e){if(e.code==='auth/user-not-found')status('Si la cuenta existe, recibirás un correo de recuperación.',true);else error(e);}finally{lock(false);}});
updateIdentifier();lock(false);
