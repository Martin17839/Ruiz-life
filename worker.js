








export default {
 async fetch(request, env) {
  return new Response(`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 1.2</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#87b9d9;font-family:Arial;color:white}
canvas{display:block;touch-action:none}
#hud,#help{position:absolute;top:10px;background:#102333df;padding:10px 12px;border-radius:13px;pointer-events:none;line-height:1.6}
#hud{left:10px;font-size:12px}
#help{right:10px;text-align:right;font-size:10px}
#joystick{position:absolute;left:22px;bottom:28px;width:115px;height:115px;border-radius:50%;background:#ffffff35;border:2px solid #ffffff80;touch-action:none}
#stick{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:#ffffffc9}
#buttons{position:absolute;right:15px;bottom:25px;display:flex;flex-direction:column;gap:8px}
button{border:0;border-radius:13px;padding:13px 15px;background:#173447ed;color:white;font-size:12px;font-weight:bold}
#interact{background:#b82f2f}
#save{background:#267447}
#message{position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#102333ee;padding:13px 17px;border-radius:12px;display:none;text-align:center;max-width:85%;font-size:14px}
#cameraHelp{position:absolute;bottom:7px;right:12px;font-size:9px;background:#102333aa;padding:6px;border-radius:8px;pointer-events:none}
</style>
</head>
<body>
<div id="hud">
<b>RUIZ LIFE 1.2</b><br>
📍 Ruiz, Nayarit<br>
🕒 <span id="clock">08:00</span><br>
💵 $<span id="money">500</span> MXN<br>
🌽 Semillas: <span id="seeds">3</span><br>
🌾 Cosecha: <span id="harvest">0</span><br>
🐄 Vacas: <span id="cows">0</span><br>
🚙 <span id="vehicleStatus">A pie</span>
</div>
<div id="help">Mover: joystick<br>Mirar: arrastra derecha<br>Zoom: pellizca<br>Interactuar: botón rojo</div>
<div id="joystick"><div id="stick"></div></div>
<div id="buttons">
<button id="run">🏃 CORRER</button>
<button id="interact">INTERACTUAR</button>
<button id="save">💾 GUARDAR</button>
</div>
<div id="message"></div>
<div id="cameraHelp">ARRASTRA PARA GIRAR LA CÁMARA</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91c5e8);
scene.fog=new THREE.Fog(0x91c5e8,100,250);

const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;
document.body.appendChild(renderer.domElement);

const ambient=new THREE.HemisphereLight(0xd9edff,0x64734a,1.8);
scene.add(ambient);

const sun=new THREE.DirectionalLight(0xffedcf,2.5);
sun.position.set(-45,75,35);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

function mat(color,roughness=.9){
 return new THREE.MeshStandardMaterial({color,roughness});
}
const M={
 grass:mat(0x638e4d),
 road:mat(0x414548),
 sidewalk:mat(0xb9b5aa),
 wall:mat(0xd9c5a7),
 roof:mat(0x934238),
 wood:mat(0x67432e),
 glass:mat(0x76b8d0,.3),
 leaves:mat(0x397b3d),
 dark:mat(0x292d30),
 white:mat(0xe9e3d5),
 dirt:mat(0x806044),
 water:mat(0x55b9db,.25)
};

const world=new THREE.Group();
scene.add(world);

function box(parent,x,y,z,w,h,d,material){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 mesh.position.set(x,y,z);
 mesh.castShadow=true;
 mesh.receiveShadow=true;
 parent.add(mesh);
 return mesh;
}
function cylinder(parent,x,y,z,r,h,material){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),material);
 mesh.position.set(x,y,z);
 mesh.castShadow=true;
 parent.add(mesh);
 return mesh;
}
function sphere(parent,x,y,z,r,material){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),material);
 mesh.position.set(x,y,z);
 mesh.castShadow=true;
 parent.add(mesh);
 return mesh;
}

// TERRENO Y CALLES
box(world,0,-.7,0,260,1.3,260,M.grass);
box(world,0,-.01,0,13,.12,190,M.road);
box(world,0,-.01,0,190,.12,13,M.road);
box(world,-8,.03,0,3,.2,190,M.sidewalk);
box(world,8,.03,0,3,.2,190,M.sidewalk);
box(world,0,.03,-8,190,.2,3,M.sidewalk);
box(world,0,.03,8,190,.2,3,M.sidewalk);

for(let z=-85;z<90;z+=15)
 box(world,0,.07,z,.16,.025,4,M.white);
for(let x=-85;x<90;x+=15)
 box(world,x,.07,0,4,.025,.16,M.white);

// ÁRBOLES
function tree(x,z){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 cylinder(g,0,1.5,0,.3,3,M.wood);
 sphere(g,0,3.5,0,1.5,M.leaves);
 sphere(g,-.8,3.2,.2,1.05,M.leaves);
 sphere(g,.8,3.25,-.2,1.05,M.leaves);
 world.add(g);
}
for(const p of [
 [-38,-12],[-38,15],[-38,42],[38,15],[42,48],
 [50,-10],[50,-50],[-48,-48],[12,-48],[48,35],
 [-50,40],[30,60],[-30,60],[55,55]
])tree(...p);

// CASAS
function house(x,z,color){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 box(g,0,2,0,10,4,9,mat(color));
 box(g,0,4.35,0,10.8,.55,9.8,M.roof);
 box(g,0,1.2,4.55,1.6,2.4,.15,M.wood);
 for(const x2 of [-3,3]){
  box(g,x2,2.5,4.57,1.8,1.5,.12,M.glass);
  box(g,x2,2.5,4.66,.1,1.55,.08,M.white);
  box(g,x2,2.5,4.66,1.85,.1,.08,M.white);
 }
 world.add(g);
}
house(-22,-23,0xe5d0aa);
house(-22,-42,0xd8bba1);
house(-22,23,0xe5e5d9);
house(22,42,0xd7c39f);
house(43,-35,0xe4d3b2);

// PLAZA
box(world,0,.08,34,20,.2,16,M.sidewalk);
cylinder(world,0,.65,34,1.5,.9,M.wood);
cylinder(world,0,1.2,34,1.1,.12,M.water);

// FAROLAS CON LUZ
const lamps=[];
function lamp(x,z){
 cylinder(world,x,2.2,z,.09,4.4,M.dark);
 sphere(world,x,4.5,z,.3,mat(0xffe4a3));
 const light=new THREE.PointLight(0xffd38a,0,13,2);
 light.position.set(x,4.5,z);
 world.add(light);
 lamps.push(light);
}
for(let z=-35;z<70;z+=25){
 lamp(-10,z);
 lamp(10,z);
}

// TIENDA
const shop=new THREE.Group();
shop.position.set(-25,0,5);
box(shop,0,2,0,11,4,9,M.wall);
box(shop,0,4.2,0,12,.6,10,M.roof);
box(shop,0,1.5,4.6,6,1.8,.12,M.glass);
box(shop,0,3.3,4.65,6,.55,.15,M.white);
box(shop,0,3.3,4.75,4,.3,.05,M.leaves);
world.add(shop);

// MERCADO
const market=new THREE.Group();
market.position.set(32,0,20);
box(market,0,1.5,0,10,3,7,M.wood);
box(market,0,3.2,0,11,.5,8,M.roof);
box(market,0,1,3.6,8,1,.2,M.wood);
world.add(market);

// CULTIVOS
const farm=new THREE.Group();
scene.add(farm);
const plots=[];
for(let i=0;i<3;i++){
 const p=new THREE.Group();
 p.position.set(38+i*6,0,-20);
 box(p,0,.1,0,5,.2,5,M.dirt);
 farm.add(p);
 plots.push({object:p,plantedAt:0,ready:false});
}

// RANCHO
const ranch=new THREE.Group();
ranch.position.set(30,0,-43);
scene.add(ranch);
box(ranch,0,.1,0,22,.2,15,M.grass);
for(let x=-11;x<=11;x+=22)box(ranch,x,1,0,.3,2,15,M.wood);
for(let z=-7;z<=7;z+=14)box(ranch,0,1,z,22,2,.3,M.wood);

function cow(x,z){
 const g=new THREE.Group();
 box(g,0,1,0,2.1,1.3,1.2,M.white);
 sphere(g,0,1.5,.8,.48,M.white);
 for(const x2 of [-.65,.65])
  for(const z2 of [-.35,.35])
   box(g,x2,.4,z2,.2,.8,.2,M.wood);
 g.position.set(x,0,z);
 ranch.add(g);
 return g;
}

// CASA PRINCIPAL E INTERIOR
const targetHouse=new THREE.Group();
targetHouse.position.set(25,0,-10);
box(targetHouse,0,2,0,11,4,9,M.wall);
box(targetHouse,0,4.3,0,12,.7,10,M.roof);
box(targetHouse,0,1.2,4.55,1.8,2.4,.15,M.wood);
world.add(targetHouse);

const interior=new THREE.Group();
scene.add(interior);
box(interior,0,-.15,0,16,.3,14,M.dirt);
box(interior,0,3,-7,16,6,.3,M.wall);
box(interior,-8,3,0,.3,6,14,M.wall);
box(interior,8,3,0,.3,6,14,M.wall);
box(interior,0,5.9,0,16,.3,14,M.wall);
box(interior,-3,.8,-3,4,1.6,1.5,M.glass);
box(interior,2,.6,2,3,1.2,2,M.wood);
box(interior,-5,.6,4,3,1.2,2,M.white);
box(interior,4,.8,-4,3,1.6,2,M.wood);
interior.visible=false;

// PERSONAJE
const player=new THREE.Group();
scene.add(player);
const playerBody=cylinder(player,0,.9,0,.42,1.5,mat(0x2454a3));
sphere(player,0,1.95,0,.4,mat(0xe5b58e));
box(player,0,.5,.35,.55,.8,.3,M.dark);
player.position.set(0,0,12);

// CAMIONETA
const car=new THREE.Group();
car.position.set(9,0,10);
box(car,0,.85,0,4,1.1,2.2,mat(0xb52d25));
box(car,0,1.55,-.2,2.3,.8,1.8,M.glass);
for(const x of [-1.4,1.4]){
 for(const z of [-.8,.8]){
  const wheel=cylinder(car,x,.38,z,.43,.3,M.dark);
  wheel.rotation.z=Math.PI/2;
 }
}
for(const x of [-1.1,1.1]){
 box(car,x,1.05,1.12,.35,.22,.08,mat(0xffe7a4));
 box(car,x,1.05,-1.12,.35,.22,.08,mat(0xb92323));
}
world.add(car);

// HABITANTES CON RUTAS
const npcs=[];
function makeNPC(x,z,color){
 const g=new THREE.Group();
 cylinder(g,0,.85,0,.4,1.5,mat(color));
 sphere(g,0,1.85,0,.36,mat(0xe0ae87));
 g.position.set(x,0,z);
 world.add(g);
 npcs.push({
  object:g,
  origin:new THREE.Vector3(x,0,z),
  phase:Math.random()*6.28,
  speed:.5+Math.random()*.3
 });
}
makeNPC(-12,20,0x2462a0);
makeNPC(13,28,0x27854a);
makeNPC(-15,-12,0xb34a35);
makeNPC(18,45,0xe0bd36);
makeNPC(-35,10,0x7149a1);

// ESTADO Y GUARDADO
const defaults={
 money:500,seeds:3,harvest:0,cows:0,
 plots:[0,0,0],playerX:0,playerZ:12,
 carX:9,carZ:10,carRotation:0,gameHour:8
};
let state={...defaults};
try{
 const saved=JSON.parse(localStorage.getItem('ruizLifeSave'));
 if(saved)state={...defaults,...saved};
}catch(e){}

player.position.set(state.playerX,0,state.playerZ);
car.position.set(state.carX,0,state.carZ);
car.rotation.y=state.carRotation;

const cows=[];
for(let i=0;i<state.cows;i++)cows.push(cow(-6+(i%4)*4,-3+Math.floor(i/4)*4));

let inside=false;
let driving=false;
let running=false;
let messageTimer;
let gameHour=state.gameHour||8;

function say(t){
 const el=document.getElementById('message');
 el.textContent=t;
 el.style.display='block';
 clearTimeout(messageTimer);
 messageTimer=setTimeout(()=>el.style.display='none',2600);
}
function updateHud(){
 document.getElementById('money').textContent=state.money;
 document.getElementById('seeds').textContent=state.seeds;
 document.getElementById('harvest').textContent=state.harvest;
 document.getElementById('cows').textContent=state.cows;
 document.getElementById('vehicleStatus').textContent=driving?'Conduciendo':'A pie';
}
function saveQuiet(){
 state.playerX=player.position.x;
 state.playerZ=player.position.z;
 state.carX=car.position.x;
 state.carZ=car.position.z;
 state.carRotation=car.rotation.y;
 state.gameHour=gameHour;
 state.plots=plots.map(p=>p.plantedAt);
 try{localStorage.setItem('ruizLifeSave',JSON.stringify(state));}catch(e){}
}
function saveGame(){
 saveQuiet();
 say('Partida guardada en este dispositivo.');
}
function distance(a,b){
 return Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
}

// VISUAL DE CULTIVOS
function cropVisual(plot){
 const old=plot.object.getObjectByName('crop');
 if(old)plot.object.remove(old);
 if(!plot.plantedAt)return;
 const group=new THREE.Group();
 group.name='crop';
 const grown=Date.now()-plot.plantedAt>=30000;
 for(let i=0;i<5;i++){
  cylinder(group,(i-2)*.55,.55,0,.06,.8,mat(0x438b37));
  if(grown)sphere(group,(i-2)*.55,1.1,0,.2,mat(0xe0b84c));
 }
 plot.object.add(group);
}
plots.forEach((p,i)=>{
 p.plantedAt=state.plots[i]||0;
 cropVisual(p);
});

// INTERACCIONES
function interact(){
 if(driving){
  driving=false;
  player.visible=true;
  player.position.copy(car.position).add(new THREE.Vector3(2,0,0));
  say('Bajaste de la camioneta.');
  updateHud();
  return;
 }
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
 if(distance(player,car)<5){
  driving=true;
  player.visible=false;
  say('¡Subiste a la camioneta! Usa el joystick para conducir.');
  updateHud();
  return;
 }
 if(distance(player,shop)<14){
  if(state.money>=30){
   state.money-=30;
   state.seeds+=3;
   say('Compraste tres paquetes de semillas.');
   updateHud();saveQuiet();
  }else say('No tienes $30 para comprar semillas.');
  return;
 }
 if(distance(player,market)<14){
  if(state.harvest>0){
   const total=state.harvest*60;
   state.money+=total;
   say('Vendiste tu cosecha por $'+total+' MXN.');
   state.harvest=0;
   updateHud();saveQuiet();
  }else say('No tienes cosechas para vender.');
  return;
 }
 if(distance(player,farm)<25){
  let nearest=null,d=Infinity;
  for(const p of plots){
   const v=distance(player,p.object);
   if(v<d){d=v;nearest=p;}
  }
  if(nearest&&d<9){
   if(!nearest.plantedAt&&state.seeds>0){
    state.seeds--;
    nearest.plantedAt=Date.now();
    cropVisual(nearest);
    say('Sembraste. Espera 30 segundos.');
   }else if(!nearest.plantedAt){
    say('Necesitas semillas. Ve a la tienda.');
   }else if(Date.now()-nearest.plantedAt>=30000){
    state.harvest++;
    nearest.plantedAt=0;
    cropVisual(nearest);
    say('¡Cosecha recogida!');
   }else say('Tu cultivo todavía está creciendo.');
   updateHud();saveQuiet();return;
  }
 }
 if(distance(player,ranch)<24){
  if(state.cows===0&&state.money>=200){
   state.money-=200;state.cows++;
   cows.push(cow(-6,-3));
   say('¡Compraste tu primera vaca!');
  }else if(state.cows===0){
   say('Necesitas $200 para comprar una vaca.');
  }else if(state.money>=10){
   state.money-=10;
   say('Alimentaste a tus vacas.');
  }else say('No tienes dinero para alimento.');
  updateHud();saveQuiet();return;
 }
 say('Acércate a un lugar para interactuar.');
}

document.getElementById('interact').onclick=interact;
document.getElementById('save').onclick=saveGame;

// CÁMARA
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
 if(e.touches.length===2)
 pinchDistance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{
 if(e.touches.length===2){
  const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  if(pinchDistance)camDistance=Math.max(4,Math.min(18,camDistance+(pinchDistance-d)*.025));
  pinchDistance=d;
 }
},{passive:true});
renderer.domElement.addEventListener('touchend',()=>pinchDistance=0);

// JOYSTICK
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

const runButton=document.getElementById('run');
runButton.addEventListener('pointerdown',()=>running=true);
runButton.addEventListener('pointerup',()=>running=false);
runButton.addEventListener('pointerleave',()=>running=false);
runButton.addEventListener('pointercancel',()=>running=false);

// CICLO DÍA Y NOCHE
function updateDayNight(dt){
 gameHour=(gameHour+dt*.035)%24;
 const daylight=Math.max(0,Math.sin((gameHour-6)/12*Math.PI));
 const night=1-daylight;
 sun.intensity=.12+daylight*2.3;
 sun.position.set(
  Math.cos(gameHour/24*Math.PI*2)*65,
  15+daylight*65,
  Math.sin(gameHour/24*Math.PI*2)*65
 );
 ambient.intensity=.3+daylight*1.5;
 const sky=new THREE.Color();
 sky.setRGB(
  .025+daylight*.52,
  .045+daylight*.65,
  .12+daylight*.72
 );
 scene.background.copy(sky);
 scene.fog.color.copy(sky);
 scene.fog.near=100;
 scene.fog.far=250;
 for(const light of lamps)light.intensity=night>.55?1.8:0;
 const hh=Math.floor(gameHour);
 const mm=Math.floor((gameHour-hh)*60);
 document.getElementById('clock').textContent=
  String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
}

// TECLADO
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='e')interact();
 if(e.key==='Shift')running=true;
});
window.addEventListener('keyup',e=>{
 if(e.key==='Shift')running=false;
});

// BUCLE
const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const right=new THREE.Vector3();
const move=new THREE.Vector3();
const cameraTarget=new THREE.Vector3();

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);

 updateDayNight(dt);

 for(const n of npcs){
  n.phase+=dt*n.speed;
  n.object.position.x=n.origin.x+Math.sin(n.phase)*3;
  n.object.position.z=n.origin.z+Math.cos(n.phase*.7)*2;
  n.object.rotation.y=Math.atan2(Math.cos(n.phase),-Math.sin(n.phase));
 }

 for(const p of plots){
  if(p.plantedAt&&Date.now()-p.plantedAt>=30000&&!p.ready){
   p.ready=true;cropVisual(p);
  }
  if(!p.plantedAt)p.ready=false;
 }

 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
 right.set(Math.cos(yaw),0,-Math.sin(yaw));
 move.set(0,0,0);
 move.addScaledVector(forward,-joy.y);
 move.addScaledVector(right,joy.x);
 if(move.length()>1)move.normalize();

 if(driving){
  const steering=joy.x;
  const throttle=-joy.y;
  car.rotation.y-=steering*dt*1.8*Math.max(.25,Math.abs(throttle));
  const carForward=new THREE.Vector3(
   -Math.sin(car.rotation.y),0,-Math.cos(car.rotation.y)
  );
  car.position.addScaledVector(carForward,throttle*12*dt);
  cameraTarget.copy(car.position);
 }else{
  player.position.addScaledVector(move,(running?9:5)*dt);
  if(move.length()>.05)player.rotation.y=Math.atan2(move.x,move.z);
  cameraTarget.copy(player.position);
 }

 cameraTarget.y+=1.4;
 const h=Math.cos(pitch)*camDistance;
 camera.position.set(
  cameraTarget.x+Math.sin(yaw)*h,
  cameraTarget.y+Math.sin(pitch)*camDistance,
  cameraTarget.z+Math.cos(yaw)*h
 );
 camera.lookAt(cameraTarget);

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
say('RUIZ LIFE 1.2: ¡el pueblo está vivo!');
</script>
</body>
</html>`,{
  headers:{"content-type":"text/html;charset=UTF-8"}
 });
 }
};
