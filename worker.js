




export default {
  async fetch(request, env) {
    return new Response(`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 0.8</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#87b8d8;font-family:Arial;color:white}
canvas{display:block}
#hud{position:absolute;top:10px;left:10px;background:#101923bb;padding:10px 13px;border-radius:12px;font-size:13px;line-height:1.6;pointer-events:none}
#help{position:absolute;top:10px;right:10px;background:#101923bb;padding:9px;border-radius:10px;font-size:11px;text-align:right;pointer-events:none}
#joystick{position:absolute;left:25px;bottom:35px;width:125px;height:125px;border-radius:50%;background:#ffffff35;border:2px solid #ffffff70;touch-action:none}
#stick{position:absolute;width:48px;height:48px;border-radius:50%;background:#ffffffb8;left:36px;top:36px}
#buttons{position:absolute;right:20px;bottom:28px;display:flex;flex-direction:column;gap:10px}
button{border:0;border-radius:13px;background:#142b3ee8;color:white;padding:14px 17px;font-weight:bold;font-size:13px;touch-action:manipulation}
#interact{background:#bd3030}
#message{position:absolute;top:27%;left:50%;transform:translateX(-50%);background:#111d;color:white;padding:13px 18px;border-radius:12px;display:none;text-align:center;max-width:85%;font-size:14px}
#cameraHelp{position:absolute;bottom:12px;right:15px;font-size:10px;color:white;background:#0008;padding:6px 9px;border-radius:8px;pointer-events:none}
</style>
</head>
<body>
<div id="hud">
<b>RUIZ LIFE 0.8</b><br>
📍 <span id="place">Ruiz</span><br>
💵 $<span id="money">500</span> MXN<br>
🍔 Hambre: <span id="food">75</span>%<br>
❤️ Salud: 100%
</div>
<div id="help">Mueve: joystick izquierdo<br>Gira cámara: arrastra lado derecho<br>Zoom: pellizca o rueda</div>
<div id="joystick"><div id="stick"></div></div>
<div id="buttons">
<button id="run">🏃 CORRER</button>
<button id="interact">INTERACTUAR</button>
</div>
<div id="message"></div>
<div id="cameraHelp">ARRASTRA AQUÍ PARA GIRAR LA CÁMARA</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c5e8);
scene.fog = new THREE.Fog(0x91c5e8,90,220);

const camera = new THREE.PerspectiveCamera(65,innerWidth/innerHeight,0.1,500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x64745b,2));
const sun=new THREE.DirectionalLight(0xffffff,2);
sun.position.set(-40,70,30);
sun.castShadow=true;
scene.add(sun);

const world=new THREE.Group();
scene.add(world);

function mat(color){return new THREE.MeshStandardMaterial({color:color});}
function cube(parent,x,y,z,w,h,d,color){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;
 parent.add(m);return m;
}
function cylinder(parent,x,y,z,r,h,color){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mat(color));
 m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}

// Suelo y calles
cube(world,0,-0.5,0,220,1,220,0x579b48);
cube(world,0,0.02,0,15,0.08,190,0x44494d);
cube(world,0,0.03,0,190,0.08,15,0x44494d);

// Líneas de las calles
for(let i=-85;i<90;i+=15){
 cube(world,0,0.08,i,0.25,0.02,5,0xf5e7a1);
 cube(world,i,0.08,0,5,0.02,0.25,0xf5e7a1);
}

// Casas
function house(x,z,color){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 cube(g,0,2,0,11,4,9,color);
 const roof=cube(g,0,4.5,0,12,1,10,0x9b3830);
 roof.rotation.z=0;
 cube(g,0,1.2,4.56,1.6,2.4,0.15,0x56372a);
 cube(g,-3,2.5,4.62,2,1.5,0.15,0x8fd4e8);
 cube(g,3,2.5,4.62,2,1.5,0.15,0x8fd4e8);
 world.add(g);return g;
}
house(-25,-25,0xe7d1a5);
house(-25,-45,0xd5b7a0);
house(-25,25,0xe5e5d9);
house(25,35,0xd6c3a0);
house(45,-35,0xe1d4b8);

// Árboles
for(let i=0;i<35;i++){
 const x=(Math.random()-.5)*160;
 const z=(Math.random()-.5)*160;
 if(Math.abs(x)<12||Math.abs(z)<12)continue;
 cylinder(world,x,1,z,0.5,2,0x70452a);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(2.2,10,8),mat(0x27783b));
 crown.position.set(x,3,z);crown.castShadow=true;world.add(crown);
}

// Plaza
cube(world,0,0.12,35,30,0.2,22,0xc7bda5);
cylinder(world,0,1,35,2,2,0xb9a47d);
cylinder(world,0,2.1,35,0.5,0.2,0x77b8cc);

// Casa interactiva
const targetHouse=new THREE.Group();
targetHouse.position.set(25,0,-10);
cube(targetHouse,0,2,0,12,4,10,0xe6d2ae);
cube(targetHouse,0,4.5,0,13,1,11,0xa52f2f);
cube(targetHouse,0,1.2,5.05,1.8,2.4,0x593a2b);
cube(targetHouse,-3,2.5,5.1,2,1.5,0x8bd4e8);
cube(targetHouse,3,2.5,5.1,2,1.5,0x8bd4e8);
world.add(targetHouse);

// Tienda
const shop=new THREE.Group();
shop.position.set(-25,0,5);
cube(shop,0,2,0,12,4,10,0xf0d8a4);
cube(shop,0,4.5,0,13,1,11,0x34844b);
cube(shop,0,1.5,5.1,5,1.8,0x83d6eb);
cube(shop,0,3.2,5.2,5,0.6,0xffffff);
const sign=cube(shop,0,4.2,5.25,6,0.7,0x24643a);
world.add(shop);

// Personaje, separado del mundo para que siga visible dentro de casa
const player=new THREE.Group();
scene.add(player);
cylinder(player,0,1,0,0.48,1.8,0x2454a3);
const head=new THREE.Mesh(new THREE.SphereGeometry(0.42,16,12),mat(0xe5b58e));
head.position.y=2.15;player.add(head);
cube(player,0,1.55,0.48,0.55,0.3,0.15,0x222222);

const car=new THREE.Group();
car.position.set(8,0,8);
cube(car,0,0.8,0,4,1.1,2.2,0xb52d25);
cube(car,0,1.55,-0.2,2.3,0.8,1.8,0x91c9df);
for(const x of [-1.4,1.4])for(const z of [-0.8,0.8]){
 const w=cylinder(car,x,0.35,z,0.45,0.3,0x202020);
 w.rotation.z=Math.PI/2;
}
world.add(car);

// Interior de casa
const interior=new THREE.Group();
scene.add(interior);
cube(interior,0,-0.15,0,16,0.3,14,0xc9a77d);
cube(interior,0,3,-7,16,6,0.3,0xe7d8c4);
cube(interior,-8,3,0,0.3,6,14,0xe7d8c4);
cube(interior,8,3,0,0.3,6,14,0xe7d8c4);
cube(interior,-5,3,0,0.3,6,14,0xe7d8c4);
cube(interior,5,3,0,0.3,6,14,0xe7d8c4);
cube(interior,0,5.9,0,16,0.3,14,0xd8c6ae);
cube(interior,-2,0.7,-3,4,1.4,1.5,0x496b91);
cube(interior,2,0.6,2,3,1.2,2,0x6a4932);
cube(interior,-5,0.6,4,3,1.2,2,0xeeeeee);
cube(interior,4,0.8,-4,3,1.6,2,0x8b6545);
interior.visible=false;

let inside=false;
let money=500;
let hunger=75;
let running=false;
let messageTimer;

function say(t){
 const el=document.getElementById('message');
 el.textContent=t;el.style.display='block';
 clearTimeout(messageTimer);
 messageTimer=setTimeout(()=>el.style.display='none',2500);
}
function updateHud(){
 document.getElementById('money').textContent=money;
 document.getElementById('food').textContent=hunger;
}
function dist(a,b){
 return Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
}

// Cámara orbital: giro libre y zoom
let yaw=0;
let pitch=0.32;
let camDistance=9;
let drag=null;
let lastPinch=0;

renderer.domElement.style.touchAction='none';

renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.clientX<innerWidth*0.38 && e.pointerType==='touch')return;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 const dy=e.clientY-drag.y;
 yaw-=dx*0.006;
 pitch=Math.max(-0.05,Math.min(1.15,pitch+dy*0.004));
 drag.x=e.clientX;drag.y=e.clientY;
});
function stopDrag(){drag=null;}
renderer.domElement.addEventListener('pointerup',stopDrag);
renderer.domElement.addEventListener('pointercancel',stopDrag);
renderer.domElement.addEventListener('wheel',e=>{
 camDistance=Math.max(4,Math.min(18,camDistance+e.deltaY*0.01));
},{passive:true});

let touchStartDistance=0;
renderer.domElement.addEventListener('touchstart',e=>{
 if(e.touches.length===2){
  const a=e.touches[0],b=e.touches[1];
  touchStartDistance=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 }
},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{
 if(e.touches.length===2){
  const a=e.touches[0],b=e.touches[1];
  const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  if(touchStartDistance){
   camDistance=Math.max(4,Math.min(18,camDistance+(touchStartDistance-d)*0.025));
  }
  touchStartDistance=d;
 }
},{passive:true});
renderer.domElement.addEventListener('touchend',()=>touchStartDistance=0);

// Joystick
const joystick=document.getElementById('joystick');
const stick=document.getElementById('stick');
let joy={x:0,y:0};
let joyActive=false;
function joystickMove(e){
 const r=joystick.getBoundingClientRect();
 const cx=r.left+r.width/2,cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy;
 const max=42;
 const len=Math.hypot(dx,dy);
 if(len>max){dx=dx/len*max;dy=dy/len*max;}
 joy.x=dx/max;joy.y=dy/max;
 stick.style.left=(36+dx)+'px';
 stick.style.top=(36+dy)+'px';
}
joystick.addEventListener('pointerdown',e=>{
 joyActive=true;joystick.setPointerCapture(e.pointerId);joystickMove(e);
});
joystick.addEventListener('pointermove',e=>{if(joyActive)joystickMove(e);});
function resetJoy(){
 joyActive=false;joy.x=0;joy.y=0;
 stick.style.left='36px';stick.style.top='36px';
}
joystick.addEventListener('pointerup',resetJoy);
joystick.addEventListener('pointercancel',resetJoy);

document.getElementById('run').addEventListener('pointerdown',()=>running=true);
document.getElementById('run').addEventListener('pointerup',()=>running=false);
document.getElementById('run').addEventListener('pointerleave',()=>running=false);

// Interacción
function interact(){
 if(inside){
  inside=false;
  interior.visible=false;
  world.visible=true;
  player.position.set(25,0,-18);
  say('Saliste de tu casa.');
  return;
 }
 if(dist(player,targetHouse)<12){
  inside=true;
  world.visible=false;
  interior.visible=true;
  player.position.set(0,0,2);
  say('Entraste a la casa. ¡Explora!');
  return;
 }
 if(dist(player,shop)<13){
  if(money>=25){
   money-=25;
   hunger=Math.min(100,hunger+30);
   updateHud();
   say('Compraste comida por $25 MXN. Recuperaste hambre.');
  }else{
   say('No tienes suficiente dinero.');
  }
  return;
 }
 if(dist(player,car)<5){
  say('Vehículo: sistema de conducción en desarrollo.');
  return;
 }
 say('Acércate a una casa o a la tienda para interactuar.');
}
document.getElementById('interact').addEventListener('click',interact);
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='e')interact();
 if(e.key==='Shift')running=true;
});
window.addEventListener('keyup',e=>{if(e.key==='Shift')running=false;});

const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const right=new THREE.Vector3();
const desired=new THREE.Vector3();

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),0.04);

 // Movimiento relativo a la dirección de cámara
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
 right.set(Math.cos(yaw),0,-Math.sin(yaw));
 desired.set(0,0,0);
 desired.addScaledVector(forward,-joy.y);
 desired.addScaledVector(right,joy.x);
 if(desired.length()>1)desired.normalize();

 const speed=running?9:5;
 player.position.addScaledVector(desired,speed*dt);
 if(desired.length()>0.05){
  player.rotation.y=Math.atan2(desired.x,desired.z);
 }

 // Cámara sigue al jugador y gira libremente
 const target=new THREE.Vector3(player.position.x,player.position.y+1.4,player.position.z);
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
say('RUIZ LIFE 0.8: cámara libre y tienda disponibles.');
</script>
</body>
</html>`, {
      headers: { "content-type": "text/html;charset=UTF-8" }
    });
  }
};
