



export default {
  async fetch() {
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 0.7</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#9bc5df;font-family:Arial,sans-serif;touch-action:none}
canvas{display:block}
#hud{position:fixed;inset:0;pointer-events:none;color:white}
.pill{position:absolute;top:14px;padding:12px 15px;background:#172d29ed;border:1px solid white;border-radius:20px;font-weight:bold;font-size:13px}
#brand{left:12px}#place{right:12px}
#objective{position:absolute;top:70px;left:50%;transform:translateX(-50%);background:#172d29ed;padding:12px 16px;border-radius:22px;font-weight:bold;font-size:13px;white-space:nowrap}
#stats{position:absolute;left:12px;top:125px;background:#172d29dd;border-radius:12px;padding:9px;font-size:12px;font-weight:bold;line-height:1.8}
#map{position:absolute;right:13px;top:125px;width:105px;height:105px;border:3px solid white;border-radius:50%;background:#536c4c}
#map:before,#map:after{content:"";position:absolute;background:#62645e}
#map:before{left:45%;width:12%;height:100%}
#map:after{top:45%;height:12%;width:100%}
#dot{position:absolute;z-index:2;left:49%;top:49%;width:8px;height:8px;background:#ffe477;border-radius:50%}
#prompt{display:none;position:absolute;left:50%;bottom:175px;transform:translateX(-50%);background:#172d29ed;border:2px solid white;padding:12px 16px;border-radius:22px;font-weight:bold;white-space:nowrap}
#joy{position:absolute;left:20px;bottom:28px;width:120px;height:120px;border:2px solid #ffffff99;border-radius:50%;background:#172d2955;pointer-events:auto}
#stick{position:absolute;left:37px;top:37px;width:42px;height:42px;background:#e9eddf;border:3px solid white;border-radius:50%}
.controls{position:absolute;right:18px;bottom:28px;display:flex;flex-direction:column;gap:10px;pointer-events:auto}
button{width:100px;height:65px;border:2px solid white;border-radius:20px;background:#172d29;color:white;font-weight:bold;font-size:14px}
#toast{display:none;position:absolute;top:115px;left:50%;transform:translateX(-50%);background:white;color:#172d29;padding:12px;border-radius:12px;font-weight:bold}
</style>
</head>
<body>
<div id="hud">
<div id="brand" class="pill">RUIZ LIFE · 0.7</div>
<div id="place" class="pill">📍 RUIZ, NAYARIT</div>
<div id="objective">Explora el barrio</div>
<div id="stats">💵 $5,000 MXN<br>❤️ 100% &nbsp; 🍔 100%</div>
<div id="map"><div id="dot"></div></div>
<div id="prompt"></div>
<div id="toast"></div>
<div id="joy"><div id="stick"></div></div>
<div class="controls">
<button id="action">INTERACTUAR</button>
<button id="run">↑ CORRER</button>
</div>
</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bc5df);
scene.fog=new THREE.Fog(0x9bc5df,100,330);

const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled=true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf5ff,0x59634b,2));
const sun=new THREE.DirectionalLight(0xffedc7,2.3);
sun.position.set(-60,100,50);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const world=new THREE.Group();
const interior=new THREE.Group();
scene.add(world);
scene.add(interior);
interior.visible=false;

function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.9})}
function box(parent,w,h,d,x,y,z,m){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 o.receiveShadow=true;
 parent.add(o);
 return o;
}
function cylinder(parent,r1,r2,h,x,y,z,m){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 parent.add(o);
 return o;
}

// MUNDO EXTERIOR
const grass=mat(0x718e5e);
const road=mat(0x343a39);
const pavement=mat(0xc9c2ad);
const brown=mat(0x63472f);
const leaves=mat(0x174b2c);
const glass=mat(0x91b8c2);

const floor=new THREE.Mesh(new THREE.PlaneGeometry(420,420),grass);
floor.rotation.x=-Math.PI/2;
floor.position.y=-.1;
world.add(floor);

box(world,18,.12,300,0,0,0,road);
box(world,2.5,.14,300,-10,.01,0,pavement);
box(world,2.5,.14,300,10,.01,0,pavement);
box(world,250,.12,14,0,0,-55,road);

for(let z=-140;z<150;z+=12){
 box(world,.15,.025,4,0,.08,z,mat(0xe8dfb7));
}

function tree(x,z){
 cylinder(world,.4,.5,3,x,1.5,z,brown);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8,12,10),leaves);
 crown.position.set(x,4,z);
 world.add(crown);
}
for(let z=-130;z<140;z+=18){
 tree(-14,z);
 tree(14,z);
 tree(-35,z);
 tree(35,z);
}

const houseColors=[0xd8c69f,0xe0d4bd,0xc88f78,0xd5d0b8];
function house(x,z,color){
 box(world,12,4.5,11,x,2.25,z,mat(color));
 box(world,12.5,.4,11.5,x,4.7,z,mat(0x805a43));
 box(world,2,2.5,.15,x,1.25,z-5.6,brown);
 box(world,1.7,1.4,.15,x-3,2.8,z-5.6,glass);
 box(world,1.7,1.4,.15,x+3,2.8,z-5.6,glass);
}
house(-27,-45,houseColors[0]);
house(27,-45,houseColors[1]);
house(-27,30,houseColors[2]);
house(27,30,houseColors[3]);

// PLAZA
box(world,42,.2,35,-85,.02,-55,mat(0xc8bda5));
cylinder(world,4,4,.4,-85,.35,-55,mat(0xa5ad94));
cylinder(world,.25,.35,3,-85,1.8,-55,brown);
cylinder(world,2.7,2.7,.3,-85,3.4,-55,mat(0x8b4937));
box(world,12,10,10,-85,5,-85,mat(0xe0d6c5));
box(world,2.5,5,.3,-85,2.5,-79.8,brown);

// PERSONAJE
const player=new THREE.Group();
world.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1,4,8),mat(0x234a91));
body.position.y=1.1;
player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.42,14,12),mat(0xb9855d));
head.position.y=2.2;
player.add(head);
player.position.set(0,0,12);

// CAMIONETA
const car=new THREE.Group();
world.add(car);
box(car,3.2,.85,5.7,0,.95,0,mat(0x9e4434));
box(car,2.7,1.15,2.3,0,1.85,-.7,glass);
for(const x of [-1.65,1.65]){
 for(const z of [-1.8,1.8]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,16),mat(0x171a1a));
  wheel.rotation.z=Math.PI/2;
  wheel.position.set(x,.55,z);
  car.add(wheel);
 }
}
car.position.set(3,0,8);

// CASA EXPLORABLE: EXTERIOR
const targetHouse=new THREE.Group();
world.add(targetHouse);
targetHouse.position.set(25,0,-10);
box(targetHouse,14,5,12,0,2.5,0,mat(0xd6c4a5));
box(targetHouse,14.5,.4,12.5,0,5.2,0,mat(0x875342));
box(targetHouse,2,2.8,.2,0,1.4,6.1,brown);
box(targetHouse,2,1.5,.2,-4,3,6.1,glass);
box(targetHouse,2,1.5,.2,4,3,6.1,glass);

// INTERIOR DE LA CASA
const floorMat=mat(0xc9a77e);
const wallMat=mat(0xe8ddc9);
const wood=mat(0x80543a);
const sofaMat=mat(0x526e7a);
const pillow=mat(0xd8c7a7);
const white=mat(0xf0eadf);

box(interior,14,.3,12,0,0,0,floorMat);
box(interior,14,5,.3,0,2.5,-6,wallMat);
box(interior,.3,5,12,-7,2.5,0,wallMat);
box(interior,.3,5,12,7,2.5,0,wallMat);
box(interior,14,5,.3,0,2.5,6,wallMat);

// Puerta abierta en pared frontal
box(interior,3,5,.3,-4,2.5,6,wallMat);
box(interior,7,5,.3,3.5,2.5,6,wallMat);

// Sala: sofá y mesa
box(interior,4,.8,1.4,-3,.8,-3,sofaMat);
box(interior,4,.35,1.4,-3,1.35,-3,sofaMat);
box(interior,.35,1.3,1.4,-5.1,1.1,-3,sofaMat);
box(interior,.35,1.3,1.4,-.9,1.1,-3,sofaMat);
box(interior,2,.35,1.2,-3,.65,-.5,wood);
box(interior,.15,.6,.15,-3.8,.3,-.8,wood);
box(interior,.15,.6,.15,-2.2,.3,-.8,wood);

// Cocina
box(interior,4,1,1,4,.65,-4,white);
box(interior,4,.2,1,4,1.25,-4,wood);
box(interior,1.2,2,1,5.5,1,-4.8,mat(0x777e82));
box(interior,1.2,.15,1,5.5,2.05,-4.8,white);

// Dormitorio y cama
box(interior,4,.6,5,3,.45,2,wood);
box(interior,3.8,.25,4.8,3,.85,2,white);
box(interior,3.8,.3,1.3,3,1,3.6,mat(0x7891a8));
box(interior,1,.2,.7,1.7,1.1,3.5,pillow);
box(interior,1,.2,.7,4.2,1.1,3.5,pillow);

// Armario
box(interior,2.2,3,1,5.5,1.5,1,wood);
box(interior,.08,2.5,.08,5.5,1.5,.45,mat(0xbca27c));

// Lámpara
cylinder(interior,.08,.08,1,0,4.2,0,wood);
cylinder(interior,.8,.8,.25,0,3.6,0,mat(0xe9d9a3));

// CONTROLES
let inside=false;
let driving=false;
let running=false;
let moveX=0,moveY=0,joyActive=false;
let joyCenter={x:0,y:0};
let keys={};

const prompt=document.getElementById('prompt');
const toast=document.getElementById('toast');
const objective=document.getElementById('objective');
const stick=document.getElementById('stick');
let toastTimer;

function notify(message){
 toast.textContent=message;
 toast.style.display='block';
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>toast.style.display='none',2000);
}
function dist(a,b){return a.position.distanceTo(b.position)}

function enterHouse(){
 inside=true;
 world.visible=false;
 interior.visible=true;
 player.position.set(0,0,2);
 player.rotation.y=Math.PI;
 player.visible=true;
 objective.textContent='Dentro de tu casa · explora las habitaciones';
 notify('¡Bienvenido a tu casa!');
}
function leaveHouse(){
 inside=false;
 interior.visible=false;
 world.visible=true;
 player.position.set(25,0,-18);
 player.rotation.y=0;
 objective.textContent='Explora el barrio de Ruiz';
 notify('Saliste de tu casa');
}
function interact(){
 if(inside){leaveHouse();return}
 if(driving){
  driving=false;
  player.visible=true;
  player.position.copy(car.position);
  player.position.x+=3;
  notify('Bajaste de la camioneta');
  return;
 }
 if(dist(player,targetHouse)<10){
  enterHouse();
  return;
 }
 if(dist(player,car)<5){
  driving=true;
  player.visible=false;
  notify('Subiste a la camioneta');
  return;
 }
 if(Math.abs(player.position.x+85)<18&&Math.abs(player.position.z+55)<18){
  notify('Llegaste a la plaza del pueblo');
  return;
 }
 notify('Acércate a una casa o vehículo');
}
document.getElementById('action').addEventListener('click',interact);

const joy=document.getElementById('joy');
joy.addEventListener('pointerdown',e=>{
 joyActive=true;
 joy.setPointerCapture(e.pointerId);
 const r=joy.getBoundingClientRect();
 joyCenter={x:r.left+r.width/2,y:r.top+r.height/2};
 setJoy(e);
});
joy.addEventListener('pointermove',e=>{if(joyActive)setJoy(e)});
function setJoy(e){
 let dx=e.clientX-joyCenter.x;
 let dy=e.clientY-joyCenter.y;
 const len=Math.hypot(dx,dy);
 const max=42;
 if(len>max){dx=dx/len*max;dy=dy/len*max}
 moveX=dx/max;moveY=dy/max;
 stick.style.transform='translate('+dx+'px,'+dy+'px)';
}
function stopJoy(){
 joyActive=false;moveX=0;moveY=0;
 stick.style.transform='translate(0,0)';
}
joy.addEventListener('pointerup',stopJoy);
joy.addEventListener('pointercancel',stopJoy);

document.getElementById('run').addEventListener('pointerdown',()=>running=true);
document.getElementById('run').addEventListener('pointerup',()=>running=false);
document.getElementById('run').addEventListener('pointercancel',()=>running=false);
addEventListener('keydown',e=>{
 keys[e.key.toLowerCase()]=true;
 if(e.key.toLowerCase()==='e')interact();
 if(e.key==='Shift')running=true;
});
addEventListener('keyup',e=>{
 keys[e.key.toLowerCase()]=false;
 if(e.key==='Shift')running=false;
});

// CÁMARA Y MOVIMIENTO
let last=performance.now();
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.04);
 last=now;

 let ix=moveX+(keys.d?1:0)-(keys.a?1:0);
 let iz=moveY+(keys.s?1:0)-(keys.w?1:0);
 const len=Math.hypot(ix,iz);
 if(len>1){ix/=len;iz/=len}
 const speed=running?11:6.5;

 if(inside){
  player.position.x+=ix*speed*dt;
  player.position.z+=iz*speed*dt;
  player.position.x=THREE.MathUtils.clamp(player.position.x,-5.7,5.7);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-4.8,4.8);
  if(len>.1)player.rotation.y=Math.atan2(ix,iz);
  camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+5,player.position.z+9),.1);
  camera.lookAt(player.position.x,1.2,player.position.z-1);
  objective.textContent='Dentro de tu casa · pulsa INTERACTUAR para salir';
 }else if(driving){
  car.position.x+=ix*speed*dt;
  car.position.z+=iz*speed*dt;
  if(len>.1)car.rotation.y=Math.atan2(ix,iz);
  camera.position.lerp(new THREE.Vector3(car.position.x,7,car.position.z+12),.1);
  camera.lookAt(car.position.x,1,car.position.z-3);
  objective.textContent='Conduciendo · pulsa INTERACTUAR para bajar';
 }else{
  player.position.x+=ix*speed*dt;
  player.position.z+=iz*speed*dt;
  if(len>.1)player.rotation.y=Math.atan2(ix,iz);
  camera.position.lerp(new THREE.Vector3(player.position.x,5.5,player.position.z+10),.1);
  camera.lookAt(player.position.x,1.2,player.position.z-2);
  objective.textContent='Busca la casa con techo rojo para entrar';
 }

 if(!inside&&!driving){
  if(dist(player,targetHouse)<10){
   prompt.style.display='block';
   prompt.textContent='Pulsa INTERACTUAR para entrar a la casa';
  }else if(dist(player,car)<5){
   prompt.style.display='block';
   prompt.textContent='Pulsa INTERACTUAR para subir al vehículo';
  }else prompt.style.display='none';
 }else{
  prompt.style.display='block';
  prompt.textContent=inside?'Pulsa INTERACTUAR para salir':'Pulsa INTERACTUAR para bajar';
 }

 renderer.render(scene,camera);
}
camera.position.set(0,6,25);
camera.lookAt(0,1,10);
requestAnimationFrame(animate);

addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
</script>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html;charset=UTF-8",
        "cache-control": "no-store"
      }
    });
  }
};
