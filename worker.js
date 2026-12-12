






export default {
 async fetch(request, env) {
  return new Response(`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 1.0</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#91c5e8;font-family:Arial;color:white}
canvas{display:block;touch-action:none}
#hud,#help{position:absolute;top:10px;background:#102333df;padding:10px 12px;border-radius:13px;pointer-events:none;line-height:1.6}
#hud{left:10px;font-size:12px}
#help{right:10px;text-align:right;font-size:10px}
#joystick{position:absolute;left:22px;bottom:28px;width:115px;height:115px;border-radius:50%;background:#ffffff35;border:2px solid #ffffff80;touch-action:none}
#stick{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:#ffffffc9}
#buttons{position:absolute;right:15px;bottom:25px;display:flex;flex-direction:column;gap:8px}
button{border:0;border-radius:13px;padding:13px 15px;background:#173447ed;color:white;font-size:13px;font-weight:bold}
#interact{background:#b82f2f}
#save{background:#267447}
#message{position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#102333ee;padding:13px 17px;border-radius:12px;display:none;text-align:center;max-width:85%;font-size:14px}
#cameraHelp{position:absolute;bottom:7px;right:12px;font-size:9px;background:#102333aa;padding:6px;border-radius:8px;pointer-events:none}
</style>
</head>
<body>
<div id="hud">
<b>RUIZ LIFE 1.0</b><br>
📍 Ruiz, Nayarit<br>
💵 $<span id="money">500</span> MXN<br>
🌽 Semillas: <span id="seeds">3</span><br>
🌾 Cosecha: <span id="harvest">0</span><br>
🐄 Vacas: <span id="cows">0</span><br>
❤️ Salud: 100%
</div>
<div id="help">Caminar: joystick<br>Mirar: arrastra derecha<br>Zoom: pellizca<br>Interactuar: botón rojo</div>
<div id="joystick"><div id="stick"></div></div>
<div id="buttons">
<button id="run">🏃 CORRER</button>
<button id="interact">INTERACTUAR</button>
<button id="save">💾 GUARDAR</button>
</div>
<div id="message"></div>
<div id="cameraHelp">ARRASTRA AQUÍ PARA GIRAR</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91c5e8);
scene.fog=new THREE.Fog(0x91c5e8,110,240);

const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.shadowMap.enabled=true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x64765b,2));
const sun=new THREE.DirectionalLight(0xffffff,2);
sun.position.set(-35,70,40);
sun.castShadow=true;
scene.add(sun);

const world=new THREE.Group();
scene.add(world);

function mat(c){return new THREE.MeshStandardMaterial({color:c})}
function box(parent,x,y,z,w,h,d,c){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 parent.add(m);
 return m;
}
function cylinder(parent,x,y,z,r,h,c){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mat(c));
 m.position.set(x,y,z);
 parent.add(m);
 return m;
}

// Terreno y calles
box(world,0,-.55,0,240,1,240,0x599849);
box(world,0,.01,0,12,.08,180,0x484d52);
box(world,0,.01,0,180,.08,12,0x484d52);
box(world,-8,.05,0,3,.15,180,0xbab9ae);
box(world,8,.05,0,3,.15,180,0xbab9ae);
box(world,0,.05,-8,180,.15,3,0xbab9ae);
box(world,0,.05,8,180,.15,3,0xbab9ae);

for(let z=-80;z<=80;z+=14)box(world,0,.07,z,.18,.025,4,0xf5e5a2);
for(let x=-80;x<=80;x+=14)box(world,x,.07,0,4,.025,.18,0xf5e5a2);

// Árboles
function tree(x,z){
 cylinder(world,x,1,z,.3,2,0x70472c);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),mat(0x28783b));
 crown.position.set(x,3,z);
 world.add(crown);
}
for(const p of [[-38,-12],[-38,15],[-38,42],[38,15],[42,48],[50,-10],[50,-50],[-48,-48],[12,-48],[48,35],[-50,40],[30,60]])tree(...p);

// Casas
function house(x,z,color){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 box(g,0,2,0,9,4,8,color);
 box(g,0,4.25,0,9.8,.6,8.8,0x9b3932);
 box(g,0,1.15,4.06,1.5,2.3,.12,0x59392b);
 box(g,-2.5,2.3,4.08,1.7,1.5,.12,0x85cde4);
 world.add(g);
}
house(-22,-23,0xe5d0aa);
house(-22,-42,0xd8bba1);
house(-22,23,0xe5e5d9);
house(22,42,0xd7c39f);
house(43,-35,0xe4d3b2);

// Plaza
box(world,0,.09,34,18,.18,14,0xc8bda5);
cylinder(world,0,.65,34,1.2,.8,0xa58c68);
cylinder(world,0,1.1,34,.8,.12,0x58b9d4);

// Tienda
const shop=new THREE.Group();
shop.position.set(-25,0,5);
box(shop,0,2,0,10,4,8,0xf0d9a8);
box(shop,0,4.3,0,11,.7,9,0x34834b);
box(shop,0,1.5,4.1,5,1.7,.15,0x85d5e8);
world.add(shop);

// Mercado de cosechas
const market=new THREE.Group();
market.position.set(32,0,20);
box(market,0,1.5,0,10,3,7,0xc9a16c);
box(market,0,3.2,0,11,.5,8,0x9b3932);
box(market,0,1,3.6,8,1,.2,0x65472e);
world.add(market);

// Granja
const farm=new THREE.Group();
scene.add(farm);
const plots=[];
for(let i=0;i<3;i++){
 const plot=new THREE.Group();
 plot.position.set(38+i*6,0,-20);
 box(plot,0,.1,0,5,.2,5,0x76502f);
 farm.add(plot);
 plots.push({object:plot,plantedAt:0});
}

// Ganado
const ranch=new THREE.Group();
ranch.position.set(30,0,-43);
scene.add(ranch);
box(ranch,0,.1,0,22,.2,15,0x719b49);
for(let x=-11;x<=11;x+=22){
 box(ranch,x,1,0,.3,2,15,0x76502f);
}
for(let z=-7;z<=7;z+=14){
 box(ranch,0,1,z,22,2,.3,0x76502f);
}

function cow(x,z){
 const g=new THREE.Group();
 box(g,0,1,0,2.1,1.3,1.2,0xe8e1d4);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),mat(0xe8e1d4));
 head.position.set(0,1.4,.85);
 g.add(head);
 for(const x of [-.65,.65]){
  for(const z of [-.35,.35])box(g,x,.4,z,.2,.8,.2,0x544537);
 }
 g.position.set(x,0,z);
 ranch.add(g);
 return g;
}
const cows=[];

// Casa explorable
const targetHouse=new THREE.Group();
targetHouse.position.set(25,0,-10);
box(targetHouse,0,2,0,11,4,9,0xe5d2b2);
box(targetHouse,0,4.3,0,12,.7,10,0xa52e2e);
box(targetHouse,0,1.2,4.55,1.8,2.4,.15,0x593b2d);
world.add(targetHouse);

const interior=new THREE.Group();
scene.add(interior);
box(interior,0,-.15,0,16,.3,14,0xc9a77d);
box(interior,0,3,-7,16,6,.3,0xe7d8c4);
box(interior,-8,3,0,.3,6,14,0xe7d8c4);
box(interior,8,3,0,.3,6,14,0xe7d8c4);
box(interior,0,5.9,0,16,.3,14,0xd8c6ae);
box(interior,-3,.8,-3,4,1.6,1.5,0x496b91);
box(interior,2,.6,2,3,1.2,2,0x6a4932);
box(interior,-5,.6,4,3,1.2,2,0xeeeeee);
box(interior,4,.8,-4,3,1.6,2,0x8b6545);
interior.visible=false;

// Jugador
const player=new THREE.Group();
scene.add(player);
cylinder(player,0,.9,0,.42,1.5,0x2454a3);
const head=new THREE.Mesh(new THREE.SphereGeometry(.4,14,12),mat(0xe5b58e));
head.position.y=1.95;
player.add(head);
player.position.set(0,0,12);

// NPCs
const npcs=[];
function makeNPC(x,z,color){
 const g=new THREE.Group();
 cylinder(g,0,.85,0,.4,1.5,color);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.36,12,10),mat(0xe0ae87));
 h.position.y=1.85;
 g.add(h);
 g.position.set(x,0,z);
 world.add(g);
 npcs.push({object:g,origin:new THREE.Vector3(x,0,z),phase:Math.random()*6.28,speed:.5});
}
makeNPC(-12,20,0x2462a0);
makeNPC(13,28,0x27854a);
makeNPC(-15,-12,0xb34a35);
makeNPC(18,45,0xe0bd36);
makeNPC(-35,10,0x7149a1);

// Vehículo decorativo
const car=new THREE.Group();
car.position.set(9,0,10);
box(car,0,.8,0,4,1.1,2.2,0xb52d25);
box(car,0,1.55,-.2,2.3,.8,1.8,0x91c9df);
for(const x of [-1.4,1.4])for(const z of [-.8,.8]){
 const w=cylinder(car,x,.35,z,.42,.3,0x202020);
 w.rotation.z=Math.PI/2;
}
world.add(car);

// Estado y guardado
const defaultState={
 money:500,seeds:3,harvest:0,cows:0,
 plots:[0,0,0],playerX:0,playerZ:12
};
let state={...defaultState};
try{
 const saved=JSON.parse(localStorage.getItem('ruizLifeSave'));
 if(saved)state={...defaultState,...saved};
}catch(e){}
player.position.set(state.playerX,0,state.playerZ);
for(let i=0;i<3;i++){
 plots[i].plantedAt=state.plots[i]||0;
}
for(let i=0;i<state.cows;i++){
 cows.push(cow(-6+(i%4)*4,-3+Math.floor(i/4)*4));
}

function saveGame(){
 state.playerX=player.position.x;
 state.playerZ=player.position.z;
 state.plots=plots.map(p=>p.plantedAt);
 try{
  localStorage.setItem('ruizLifeSave',JSON.stringify(state));
  say('¡Partida guardada en este dispositivo!');
 }catch(e){
  say('No se pudo guardar. Revisa el almacenamiento del navegador.');
 }
}
function updateHud(){
 document.getElementById('money').textContent=state.money;
 document.getElementById('seeds').textContent=state.seeds;
 document.getElementById('harvest').textContent=state.harvest;
 document.getElementById('cows').textContent=state.cows;
}
let msgTimer;
function say(t){
 const el=document.getElementById('message');
 el.textContent=t;
 el.style.display='block';
 clearTimeout(msgTimer);
 msgTimer=setTimeout(()=>el.style.display='none',2800);
}

// Plantas visuales
function cropVisual(plot){
 const old=plot.object.getObjectByName('crop');
 if(old)plot.object.remove(old);
 if(!plot.plantedAt)return;
 const group=new THREE.Group();
 group.name='crop';
 const age=Date.now()-plot.plantedAt;
 const grown=age>=30000;
 const height=grown?1.4:.55;
 for(let i=0;i<5;i++){
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.04,.07,height,6),mat(grown?0x388b38:0x6c9b42));
  stem.position.set((i-2)*.55,.25+height/2,0);
  group.add(stem);
  if(grown){
   const grain=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),mat(0xd9b34c));
   grain.position.set((i-2)*.55,.4+height,0);
   group.add(grain);
  }
 }
 plot.object.add(group);
}
plots.forEach(cropVisual);

function distance(a,b){
 return Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
}

let inside=false;
function interact(){
 if(inside){
  inside=false;
  interior.visible=false;
  world.visible=true;
  farm.visible=true;
  ranch.visible=true;
  player.position.set(25,0,-18);
  say('Saliste de tu casa.');
  return;
 }
 if(distance(player,targetHouse)<12){
  inside=true;
  world.visible=false;
  farm.visible=false;
  ranch.visible=false;
  interior.visible=true;
  player.position.set(0,0,2);
  say('Entraste a tu casa.');
  return;
 }
 if(distance(player,shop)<13){
  if(state.seeds<10 && state.money>=30){
   state.money-=30;
   state.seeds+=3;
   updateHud();
   say('Compraste 3 paquetes de semillas por $30.');
  }else say('Necesitas $30 y tener espacio para semillas.');
  saveQuiet();
  return;
 }
 if(distance(player,market)<14){
  if(state.harvest>0){
   const total=state.harvest*60;
   state.money+=total;
   say('Vendiste '+state.harvest+' cosechas por $'+total+' MXN.');
   state.harvest=0;
   updateHud();
   saveQuiet();
  }else say('No tienes cosechas para vender.');
  return;
 }
 if(distance(player,farm)<25){
  let nearest=null;
  let d=Infinity;
  for(const p of plots){
   const v=distance(player,p.object);
   if(v<d){d=v;nearest=p;}
  }
  if(nearest && d<9){
   if(!nearest.plantedAt){
    if(state.seeds>0){
     state.seeds--;
     nearest.plantedAt=Date.now();
     cropVisual(nearest);
     say('Sembraste maíz. Espera 30 segundos para cosechar.');
    }else say('No tienes semillas. Compra en la tienda.');
   }else if(Date.now()-nearest.plantedAt>=30000){
    state.harvest++;
    nearest.plantedAt=0;
    cropVisual(nearest);
    say('¡Cosecha recogida! Llévala al mercado.');
   }else{
    const remaining=Math.ceil((30000-(Date.now()-nearest.plantedAt))/1000);
    say('Tu cultivo está creciendo. Faltan '+remaining+' segundos.');
   }
   updateHud();
   saveQuiet();
   return;
  }
 }
 if(distance(player,ranch)<24){
  if(state.cows===0){
   if(state.money>=200){
    state.money-=200;
    state.cows=1;
    cows.push(cow(-6,-3));
    updateHud();
    say('¡Compraste tu primera vaca por $200!');
    saveQuiet();
   }else say('Necesitas $200 para comprar una vaca.');
  }else{
   if(state.money>=10){
    state.money-=10;
    say('Alimentaste a tus vacas por $10.');
    updateHud();
    saveQuiet();
   }else say('No tienes dinero para alimento.');
  }
  return;
 }
 if(distance(player,car)<5){
  say('Vehículos: sistema de conducción próximamente.');
  return;
 }
 say('Acércate al campo, tienda, mercado, rancho o casa.');
}
function saveQuiet(){
 state.playerX=player.position.x;
 state.playerZ=player.position.z;
 state.plots=plots.map(p=>p.plantedAt);
 try{localStorage.setItem('ruizLifeSave',JSON.stringify(state));}catch(e){}
}

document.getElementById('interact').addEventListener('click',interact);
document.getElementById('save').addEventListener('click',saveGame);

// Cámara
let yaw=0,pitch=.3,camDistance=10,drag=null,pinchDistance=0;
renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.38)return;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 yaw-=(e.clientX-drag.x)*.006;
 pitch=Math.max(-.05,Math.min(1.15,pitch+(e.clientY-drag.y)*.004));
 drag.x=e.clientX;drag.y=e.clientY;
});
renderer.domElement.addEventListener('pointerup',()=>drag=null);
renderer.domElement.addEventListener('pointercancel',()=>drag=null);
renderer.domElement.addEventListener('wheel',e=>{
 camDistance=Math.max(4,Math.min(18,camDistance+e.deltaY*.01));
},{passive:true});
renderer.domElement.addEventListener('touchstart',e=>{
 if(e.touches.length===2)pinchDistance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{
 if(e.touches.length===2){
  const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  if(pinchDistance)camDistance=Math.max(4,Math.min(18,camDistance+(pinchDistance-d)*.025));
  pinchDistance=d;
 }
},{passive:true});
renderer.domElement.addEventListener('touchend',()=>pinchDistance=0);

// Joystick
const joystick=document.getElementById('joystick');
const stick=document.getElementById('stick');
let joy={x:0,y:0},joyActive=false;
function moveJoy(e){
 const r=joystick.getBoundingClientRect();
 let dx=e.clientX-r.left-r.width/2;
 let dy=e.clientY-r.top-r.height/2;
 const len=Math.hypot(dx,dy);
 if(len>42){dx=dx/len*42;dy=dy/len*42;}
 joy.x=dx/42;joy.y=dy/42;
 stick.style.left=(32+dx)+'px';
 stick.style.top=(32+dy)+'px';
}
joystick.addEventListener('pointerdown',e=>{
 joyActive=true;
 joystick.setPointerCapture(e.pointerId);
 moveJoy(e);
});
joystick.addEventListener('pointermove',e=>{if(joyActive)moveJoy(e)});
function resetJoy(){
 joyActive=false;joy={x:0,y:0};
 stick.style.left='32px';stick.style.top='32px';
}
joystick.addEventListener('pointerup',resetJoy);
joystick.addEventListener('pointercancel',resetJoy);

let running=false;
const run=document.getElementById('run');
run.addEventListener('pointerdown',()=>running=true);
run.addEventListener('pointerup',()=>running=false);
run.addEventListener('pointerleave',()=>running=false);
run.addEventListener('pointercancel',()=>running=false);
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='e')interact();
 if(e.key==='Shift')running=true;
});
window.addEventListener('keyup',e=>{if(e.key==='Shift')running=false});

// Juego
const clock=new THREE.Clock();
const forward=new THREE.Vector3(),right=new THREE.Vector3(),move=new THREE.Vector3();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);

 for(const npc of npcs){
  npc.phase+=dt*npc.speed;
  npc.object.position.x=npc.origin.x+Math.sin(npc.phase)*3;
  npc.object.position.z=npc.origin.z+Math.cos(npc.phase*.7)*2;
  npc.object.rotation.y=Math.atan2(Math.cos(npc.phase),-Math.sin(npc.phase));
 }

 // Actualiza el aspecto de cultivos al madurar
 for(const p of plots){
  if(p.plantedAt && Date.now()-p.plantedAt>=30000 && !p.ready){
   p.ready=true;
   cropVisual(p);
  }
  if(!p.plantedAt)p.ready=false;
 }

 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
 right.set(Math.cos(yaw),0,-Math.sin(yaw));
 move.set(0,0,0);
 move.addScaledVector(forward,-joy.y);
 move.addScaledVector(right,joy.x);
 if(move.length()>1)move.normalize();
 player.position.addScaledVector(move,(running?9:5)*dt);
 if(move.length()>.05)player.rotation.y=Math.atan2(move.x,move.z);

 const target=new THREE.Vector3(player.position.x,player.position.y+1.4,player.position.z);
 const h=Math.cos(pitch)*camDistance;
 camera.position.set(target.x+Math.sin(yaw)*h,target.y+Math.sin(pitch)*camDistance,target.z+Math.cos(yaw)*h);
 camera.lookAt(target);
 renderer.render(scene,camera);
}
animate();

window.addEventListener('beforeunload',saveQuiet);
window.addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
updateHud();
say('RUIZ LIFE 1.0: ¡tu vida en Ruiz comienza!');
</script>
</body>
</html>`,{
  headers:{"content-type":"text/html;charset=UTF-8"}
 });
 }
};
