





export default {
 async fetch(request, env) {
 return new Response(`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 0.9</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#91c5e8;font-family:Arial;color:white}
canvas{display:block;touch-action:none}
#hud,#help{position:absolute;top:10px;background:#102333dd;padding:10px 13px;border-radius:14px;pointer-events:none}
#hud{left:10px;font-size:13px;line-height:1.7}
#help{right:10px;text-align:right;font-size:11px;line-height:1.6}
#joystick{position:absolute;left:24px;bottom:30px;width:120px;height:120px;border-radius:50%;background:#ffffff35;border:2px solid #ffffff80;touch-action:none}
#stick{position:absolute;left:34px;top:34px;width:48px;height:48px;border-radius:50%;background:#ffffffc9}
#buttons{position:absolute;right:18px;bottom:28px;display:flex;flex-direction:column;gap:10px}
button{border:0;border-radius:14px;padding:16px;background:#173447e8;color:white;font-weight:bold;font-size:14px}
#interact{background:#b82f2f}
#message{position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#102333ed;padding:13px 18px;border-radius:12px;display:none;text-align:center;max-width:85%}
#cameraHelp{position:absolute;bottom:10px;right:15px;background:#102333aa;padding:7px 10px;border-radius:9px;font-size:10px;pointer-events:none}
</style>
</head>
<body>
<div id="hud">
<b>RUIZ LIFE 0.9</b><br>
📍 Ruiz, Nayarit<br>
💵 $<span id="money">500</span> MXN<br>
🍔 Hambre: <span id="food">75</span>%<br>
❤️ Salud: 100%
</div>
<div id="help">Caminar: joystick<br>Mirar: arrastra lado derecho<br>Zoom: pellizca</div>
<div id="joystick"><div id="stick"></div></div>
<div id="buttons">
<button id="run">🏃 CORRER</button>
<button id="interact">INTERACTUAR</button>
</div>
<div id="message"></div>
<div id="cameraHelp">ARRASTRA PARA GIRAR LA CÁMARA</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91c5e8);
scene.fog=new THREE.Fog(0x91c5e8,100,230);

const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled=true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x66765a,2));
const sun=new THREE.DirectionalLight(0xffffff,2);
sun.position.set(-35,65,40);
sun.castShadow=true;
scene.add(sun);

const world=new THREE.Group();
scene.add(world);

function material(c){return new THREE.MeshStandardMaterial({color:c});}

function cube(parent,x,y,z,w,h,d,c){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(c));
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 parent.add(m);
 return m;
}

function tree(x,z){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,2,8),material(0x70472c));
 trunk.position.set(x,1,z);
 world.add(trunk);
 const leaves=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),material(0x28783b));
 leaves.position.set(x,3,z);
 world.add(leaves);
}

// Terreno
cube(world,0,-.55,0,220,1,220,0x5b984a);

// Calles ordenadas
cube(world,0,.01,0,12,.08,180,0x484d52);
cube(world,0,.01,0,180,.08,12,0x484d52);

// Banquetas
cube(world,-8,.05,0,3,.15,180,0xbab9ae);
cube(world,8,.05,0,3,.15,180,0xbab9ae);
cube(world,0,.05,-8,180,.15,3,0xbab9ae);
cube(world,0,.05,8,180,.15,3,0xbab9ae);

// Líneas de las calles
for(let z=-80;z<=80;z+=14){
 cube(world,0,.07,z,.18,.025,4,0xf5e5a2);
}
for(let x=-80;x<=80;x+=14){
 cube(world,x,.07,0,4,.025,.18,0xf5e5a2);
}

// Casas del vecindario
function house(x,z,color){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 cube(g,0,2,0,9,4,8,color);
 cube(g,0,4.25,0,9.8,.6,8.8,0x9b3932);
 cube(g,0,1.15,4.06,1.5,2.3,.12,0x59392b);
 cube(g,-2.5,2.3,4.08,1.7,1.5,.12,0x85cde4);
 cube(g,2.5,2.3,4.08,1.7,1.5,.12,0x85cde4);
 world.add(g);
}
house(-22,-23,0xe5d0aa);
house(-22,-42,0xd8bba1);
house(-22,23,0xe5e5d9);
house(22,42,0xd7c39f);
house(43,-35,0xe4d3b2);

// Plaza compacta
cube(world,0,.09,34,18,.18,14,0xc8bda5);
cube(world,0,.2,34,2,.25,2,0xb9a47d);
const fountain=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.4,.8,16),material(0xa58c68));
fountain.position.set(0,.65,34);
world.add(fountain);
const water=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.12,16),material(0x58b9d4));
water.position.set(0,1.1,34);
world.add(water);

// Árboles alrededor del pueblo
for(const p of [
 [-38,-12],[-38,15],[-38,42],[38,15],[42,48],
 [50,-10],[50,-50],[-48,-48],[12,-48],[48,35],
 [-50,40],[30,60]
])tree(p[0],p[1]);

// Casa principal explorable
const targetHouse=new THREE.Group();
targetHouse.position.set(25,0,-10);
cube(targetHouse,0,2,0,11,4,9,0xe5d2b2);
cube(targetHouse,0,4.3,0,12,.7,10,0xa52e2e);
cube(targetHouse,0,1.2,4.55,1.8,2.4,.15,0x593b2d);
cube(targetHouse,-3,2.5,4.6,2,1.5,.15,0x8bd4e8);
cube(targetHouse,3,2.5,4.6,2,1.5,.15,0x8bd4e8);
world.add(targetHouse);

// Tienda
const shop=new THREE.Group();
shop.position.set(-25,0,5);
cube(shop,0,2,0,10,4,8,0xf0d9a8);
cube(shop,0,4.3,0,11,.7,9,0x34834b);
cube(shop,0,1.5,4.1,5,1.7,.15,0x85d5e8);
cube(shop,0,3.1,4.15,5,.5,.15,0xffffff);
world.add(shop);

// Interior
const interior=new THREE.Group();
scene.add(interior);
cube(interior,0,-.15,0,16,.3,14,0xc9a77d);
cube(interior,0,3,-7,16,6,.3,0xe7d8c4);
cube(interior,-8,3,0,.3,6,14,0xe7d8c4);
cube(interior,8,3,0,.3,6,14,0xe7d8c4);
cube(interior,0,5.9,0,16,.3,14,0xd8c6ae);
cube(interior,-3,.8,-3,4,1.6,1.5,0x496b91);
cube(interior,2,.6,2,3,1.2,2,0x6a4932);
cube(interior,-5,.6,4,3,1.2,2,0xeeeeee);
cube(interior,4,.8,-4,3,1.6,2,0x8b6545);
interior.visible=false;

// Vehículo
const car=new THREE.Group();
car.position.set(9,0,10);
cube(car,0,.8,0,4,1.1,2.2,0xb52d25);
cube(car,0,1.55,-.2,2.3,.8,1.8,0x91c9df);
for(const x of [-1.4,1.4]){
 for(const z of [-.8,.8]){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.3,12),material(0x202020));
  w.rotation.z=Math.PI/2;
  w.position.set(x,.35,z);
  car.add(w);
 }
}
world.add(car);

// Personaje
const player=new THREE.Group();
scene.add(player);
const body=new THREE.Mesh(new THREE.CylinderGeometry(.4,.48,1.5,12),material(0x2454a3));
body.position.y=.9;
player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.4,14,12),material(0xe5b58e));
head.position.y=1.95;
player.add(head);
player.position.set(0,0,12);

// Habitantes
const npcs=[];
function createNPC(x,z,color){
 const npc=new THREE.Group();
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.38,.45,1.5,10),material(color));
 b.position.y=.85;
 npc.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.36,12,10),material(0xe0ae87));
 h.position.y=1.85;
 npc.add(h);
 npc.position.set(x,0,z);
 world.add(npc);
 npcs.push({
  object:npc,
  origin:new THREE.Vector3(x,0,z),
  phase:Math.random()*6.28,
  speed:.45+Math.random()*.35
 });
}
createNPC(-12,20,0x2462a0);
createNPC(13,28,0x27854a);
createNPC(-15,-12,0xb34a35);
createNPC(18,45,0xe0bd36);
createNPC(-35,10,0x7149a1);

let inside=false;
let money=500;
let hunger=75;
let running=false;
let timer;

function say(t){
 const el=document.getElementById('message');
 el.textContent=t;
 el.style.display='block';
 clearTimeout(timer);
 timer=setTimeout(()=>el.style.display='none',2500);
}
function updateHud(){
 document.getElementById('money').textContent=money;
 document.getElementById('food').textContent=hunger;
}
function distance(a,b){
 return Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
}

// Cámara libre
let yaw=0;
let pitch=.3;
let camDistance=9;
let drag=null;
let pinchDistance=0;

renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch' && e.clientX<innerWidth*.38)return;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 yaw-=(e.clientX-drag.x)*.006;
 pitch=Math.max(-.05,Math.min(1.15,pitch+(e.clientY-drag.y)*.004));
 drag.x=e.clientX;
 drag.y=e.clientY;
});
renderer.domElement.addEventListener('pointerup',()=>drag=null);
renderer.domElement.addEventListener('pointercancel',()=>drag=null);

renderer.domElement.addEventListener('wheel',e=>{
 camDistance=Math.max(4,Math.min(18,camDistance+e.deltaY*.01));
},{passive:true});

renderer.domElement.addEventListener('touchstart',e=>{
 if(e.touches.length===2){
  pinchDistance=Math.hypot(
   e.touches[0].clientX-e.touches[1].clientX,
   e.touches[0].clientY-e.touches[1].clientY
  );
 }
},{passive:true});

renderer.domElement.addEventListener('touchmove',e=>{
 if(e.touches.length===2){
  const d=Math.hypot(
   e.touches[0].clientX-e.touches[1].clientX,
   e.touches[0].clientY-e.touches[1].clientY
  );
  if(pinchDistance){
   camDistance=Math.max(4,Math.min(18,camDistance+(pinchDistance-d)*.025));
  }
  pinchDistance=d;
 }
},{passive:true});
renderer.domElement.addEventListener('touchend',()=>pinchDistance=0);

// Joystick
const joystick=document.getElementById('joystick');
const stick=document.getElementById('stick');
let joy={x:0,y:0};
let joyActive=false;

function moveJoy(e){
 const r=joystick.getBoundingClientRect();
 let dx=e.clientX-(r.left+r.width/2);
 let dy=e.clientY-(r.top+r.height/2);
 const len=Math.hypot(dx,dy);
 if(len>42){dx=dx/len*42;dy=dy/len*42;}
 joy.x=dx/42;
 joy.y=dy/42;
 stick.style.left=(34+dx)+'px';
 stick.style.top=(34+dy)+'px';
}
joystick.addEventListener('pointerdown',e=>{
 joyActive=true;
 joystick.setPointerCapture(e.pointerId);
 moveJoy(e);
});
joystick.addEventListener('pointermove',e=>{
 if(joyActive)moveJoy(e);
});
function resetJoy(){
 joyActive=false;
 joy.x=0;
 joy.y=0;
 stick.style.left='34px';
 stick.style.top='34px';
}
joystick.addEventListener('pointerup',resetJoy);
joystick.addEventListener('pointercancel',resetJoy);

const runButton=document.getElementById('run');
runButton.addEventListener('pointerdown',()=>running=true);
runButton.addEventListener('pointerup',()=>running=false);
runButton.addEventListener('pointerleave',()=>running=false);
runButton.addEventListener('pointercancel',()=>running=false);

// Interacciones
function interact(){
 if(inside){
  inside=false;
  interior.visible=false;
  world.visible=true;
  player.position.set(25,0,-18);
  say('Saliste de tu casa.');
  return;
 }
 if(distance(player,targetHouse)<12){
  inside=true;
  world.visible=false;
  interior.visible=true;
  player.position.set(0,0,2);
  say('Entraste a tu casa.');
  return;
 }
 if(distance(player,shop)<13){
  if(money>=25){
   money-=25;
   hunger=Math.min(100,hunger+30);
   updateHud();
   say('Compraste comida por $25 MXN.');
  }else say('No tienes suficiente dinero.');
  return;
 }
 if(distance(player,car)<5){
  say('Vehículo: conducción en desarrollo.');
  return;
 }
 say('Acércate a la tienda o a la casa roja.');
}
document.getElementById('interact').addEventListener('click',interact);
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='e')interact();
 if(e.key==='Shift')running=true;
});
window.addEventListener('keyup',e=>{
 if(e.key==='Shift')running=false;
});

// Bucle del juego
const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const right=new THREE.Vector3();
const movement=new THREE.Vector3();

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);

 // Habitantes caminando
 for(const npc of npcs){
  npc.phase+=dt*npc.speed;
  npc.object.position.x=npc.origin.x+Math.sin(npc.phase)*3;
  npc.object.position.z=npc.origin.z+Math.cos(npc.phase*.7)*2;
  npc.object.rotation.y=Math.atan2(Math.cos(npc.phase),-Math.sin(npc.phase));
 }

 // Movimiento del jugador
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
 right.set(Math.cos(yaw),0,-Math.sin(yaw));
 movement.set(0,0,0);
 movement.addScaledVector(forward,-joy.y);
 movement.addScaledVector(right,joy.x);
 if(movement.length()>1)movement.normalize();

 player.position.addScaledVector(movement,(running?9:5)*dt);
 if(movement.length()>.05){
  player.rotation.y=Math.atan2(movement.x,movement.z);
 }

 // Cámara siguiendo al jugador
 const target=new THREE.Vector3(
  player.position.x,
  player.position.y+1.4,
  player.position.z
 );
 const horizontal=Math.cos(pitch)*camDistance;
 camera.position.set(
  target.x+Math.sin(yaw)*horizontal,
  target.y+Math.sin(pitch)*camDistance,
  target.z+Math.cos(yaw)*horizontal
 );
 camera.lookAt(target);

 renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
updateHud();
say('Bienvenido a RUIZ LIFE 0.9');
</script>
</body>
</html>`,{
 headers:{"content-type":"text/html;charset=UTF-8"}
 });
 }
};
