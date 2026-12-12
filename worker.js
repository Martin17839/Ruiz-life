










export default {
 async fetch(request, env) {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 1.4</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#8dbbd4;font-family:Arial;color:white}
canvas{display:block;touch-action:none}
#hud,#help{position:absolute;top:10px;background:#102333df;padding:11px 13px;border-radius:13px;pointer-events:none;line-height:1.65}
#hud{left:10px;font-size:12px}
#help{right:10px;text-align:right;font-size:10px}
#joystick{position:absolute;left:20px;bottom:24px;width:116px;height:116px;border-radius:50%;background:#ffffff35;border:2px solid #ffffff80;touch-action:none}
#stick{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:#ffffffd9}
#buttons{position:absolute;right:14px;bottom:22px;display:flex;flex-direction:column;gap:8px}
button{border:0;border-radius:12px;padding:13px 15px;background:#173447ed;color:white;font-size:12px;font-weight:bold}
#interact{background:#b82f2f}
#message{position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#102333ed;padding:13px 18px;border-radius:12px;display:none;text-align:center;max-width:85%;font-size:14px}
#cameraHelp{position:absolute;right:10px;bottom:5px;font-size:9px;background:#102333aa;padding:5px;border-radius:8px;pointer-events:none}
</style>
</head>
<body>
<div id="hud">
<b>RUIZ LIFE 1.4</b><br>
📍 Ruiz, Nayarit<br>
🕒 <span id="clock">08:00</span><br>
💵 $<span id="money">500</span> MXN<br>
🌱 Semillas: <span id="seeds">3</span><br>
🌾 Cosecha: <span id="harvest">0</span><br>
🐄 Vacas: <span id="cows">0</span><br>
🚙 <span id="vehicleStatus">A pie</span>
</div>
<div id="help">Mover: joystick<br>Mirar: arrastra pantalla<br>Zoom: pellizca<br>Interactuar: botón rojo</div>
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
scene.fog=new THREE.Fog(0x91c5e8,110,270);

const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({
 antialias:true,
 powerPreference:"high-performance"
});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.2;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const ambient=new THREE.HemisphereLight(0xd9edff,0x64714a,1.5);
scene.add(ambient);

const sun=new THREE.DirectionalLight(0xffe8c5,2.4);
sun.position.set(-45,75,35);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-100;
sun.shadow.camera.right=100;
sun.shadow.camera.top=100;
sun.shadow.camera.bottom=-100;
sun.shadow.bias=-.0003;
scene.add(sun);

function mat(color,roughness=.9,metalness=0){
 return new THREE.MeshStandardMaterial({
  color,roughness,metalness
 });
}

function makeTexture(base,detail,repeat=1){
 const c=document.createElement("canvas");
 c.width=c.height=512;
 const ctx=c.getContext("2d");
 ctx.fillStyle=base;
 ctx.fillRect(0,0,512,512);

 for(let i=0;i<16000;i++){
  ctx.globalAlpha=Math.random()*.23;
  ctx.fillStyle=detail;
  ctx.fillRect(
   Math.random()*512,
   Math.random()*512,
   1+Math.random()*3,
   1+Math.random()*3
  );
 }
 ctx.globalAlpha=1;

 const t=new THREE.CanvasTexture(c);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.repeat.set(repeat,repeat);
 t.colorSpace=THREE.SRGBColorSpace;
 t.anisotropy=renderer.capabilities.getMaxAnisotropy();

 return new THREE.MeshStandardMaterial({
  map:t,
  roughness:.96
 });
}

const grassMat=makeTexture("#607e48","#a0a16a",28);
const roadMat=makeTexture("#34383a","#777777",14);
const dirtMat=makeTexture("#806044","#b99a6d",8);

const concrete=mat(0xb9b5ab);
const white=mat(0xe8e1d3);
const wood=mat(0x68452f);
const glass=mat(0x78b9cf,.22,.12);
const dark=mat(0x292d30);
const leaves=mat(0x397143);
const redRoof=mat(0x91463b);
const wallColors=[
 mat(0xe3d0ae),mat(0xd5bda0),mat(0xe7e1d3),
 mat(0xd9c49e),mat(0xc9b39a)
];

const world=new THREE.Group();
scene.add(world);
const farm=new THREE.Group();
scene.add(farm);
const ranch=new THREE.Group();
scene.add(ranch);
const interior=new THREE.Group();
scene.add(interior);
interior.visible=false;

function box(parent,x,y,z,w,h,d,material){
 const m=new THREE.Mesh(
  new THREE.BoxGeometry(w,h,d),
  material
 );
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 parent.add(m);
 return m;
}

function cylinder(parent,x,y,z,r,h,material,segments=12){
 const m=new THREE.Mesh(
  new THREE.CylinderGeometry(r,r,h,segments),
  material
 );
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 parent.add(m);
 return m;
}

function sphere(parent,x,y,z,r,material){
 const m=new THREE.Mesh(
  new THREE.SphereGeometry(r,14,12),
  material
 );
 m.position.set(x,y,z);
 m.castShadow=true;
 parent.add(m);
 return m;
}

// TERRENO Y CALLES
box(world,0,-.7,0,260,1.3,260,grassMat);
box(world,0,-.01,0,13,.12,190,roadMat);
box(world,0,-.01,0,190,.12,13,roadMat);

box(world,-8,.03,0,3,.2,190,concrete);
box(world,8,.03,0,3,.2,190,concrete);
box(world,0,.03,-8,190,.2,3,concrete);
box(world,0,.03,8,190,.2,3,concrete);

for(let z=-85;z<90;z+=15){
 box(world,0,.07,z,.16,.025,4,white);
}
for(let x=-85;x<90;x+=15){
 box(world,x,.07,0,4,.025,.16,white);
}

// BANQUETAS Y DETALLES DE CALLE
for(let z=-80;z<85;z+=20){
 box(world,-9.8,.08,z,1.2,.12,7,mat(0xaaa69d));
 box(world,9.8,.08,z,1.2,.12,7,mat(0xaaa69d));
}

// ÁRBOLES
function tree(x,z,s=1){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 g.scale.setScalar(s);

 cylinder(g,0,1.6,0,.27,3.2,wood);

 for(let i=0;i<10;i++){
  const leaf=new THREE.Mesh(
   new THREE.IcosahedronGeometry(
    .85+Math.random()*.55,1
   ),
   leaves
  );
  leaf.position.set(
   (Math.random()-.5)*2,
   3.1+Math.random()*1.7,
   (Math.random()-.5)*2
  );
  leaf.castShadow=true;
  leaf.receiveShadow=true;
  g.add(leaf);
 }

 world.add(g);
 return g;
}

const treePositions=[
 [-38,-12],[-38,15],[-38,42],[38,15],
 [42,48],[50,-10],[50,-50],[-48,-48],
 [12,-48],[48,35],[-50,40],[30,60],
 [-30,60],[55,55],[60,-25],[-60,0]
];
for(const p of treePositions)tree(p[0],p[1],.9);

for(let i=0;i<24;i++){
 const x=(Math.random()-.5)*160;
 const z=(Math.random()-.5)*160;
 if(Math.abs(x)<14||Math.abs(z)<14)continue;
 tree(x,z,.55+Math.random()*.5);
}

// CASAS CON FACHADAS
function house(x,z,color=0xe2d0b5,roofColor=0x91473b){
 const g=new THREE.Group();
 g.position.set(x,0,z);

 const wall=mat(color);
 const roof=mat(roofColor);

 box(g,0,2.25,0,10,4.5,9,wall);
 box(g,0,4.65,0,10.8,.4,9.8,roof);

 // Aleros y detalles superiores
 box(g,0,4.1,4.55,10.3,.12,.4,white);

 // Ventanas
 for(const wx of [-3,3]){
  box(g,wx,2.65,4.58,1.95,1.7,.14,white);
  box(g,wx,2.65,4.68,1.65,1.4,.1,glass);
  box(g,wx,2.65,4.75,.08,1.4,.06,white);
  box(g,wx,2.65,4.75,1.65,.08,.06,white);
  box(g,wx,1.75,4.8,2,.12,.2,roof);
 }

 // Puerta
 box(g,0,1.2,4.65,1.55,2.4,.18,wood);
 sphere(g,.55,1.3,4.8,.08,mat(0xd5ad53));

 // Escalón y banqueta
 box(g,0,.1,5.3,3,.2,1.4,concrete);

 // Techo a dos aguas simplificado
 const slope1=box(g,-2.65,5.15,0,5.9,.25,10.4,roof);
 slope1.rotation.z=-.35;
 const slope2=box(g,2.65,5.15,0,5.9,.25,10.4,roof);
 slope2.rotation.z=.35;

 world.add(g);
 return g;
}

house(-22,-23,0xe5d0aa,0x93483c);
house(-22,-42,0xd8bba1,0x69433b);
house(-22,23,0xe5e5d9,0x9a5545);
house(22,42,0xd7c39f,0x784237);
house(43,-35,0xe4d3b2,0x8a4639);
house(45,5,0xd5c6aa,0x9a5943);
house(-45,55,0xd9c4a8,0x754238);

// PLAZA
box(world,0,.08,34,20,.2,16,concrete);
cylinder(world,0,.65,34,1.5,.9,wood);
cylinder(world,0,1.2,34,1.1,.12,mat(0x429fba));

for(let i=0;i<4;i++){
 const b=new THREE.Group();
 b.position.set(-6+i*4,.2,40);
 box(b,0,.5,0,2,.18,.6,wood);
 for(const x of [-.75,.75]){
  box(b,x,.25,0,.15,.5,.15,dark);
 }
 world.add(b);
}

// FAROLAS
const lamps=[];
function lamp(x,z){
 cylinder(world,x,2.2,z,.09,4.4,dark);
 box(world,x,4.4,z,.55,.12,.55,dark);

 const bulbMat=new THREE.MeshStandardMaterial({
  color:0xffdf9c,
  emissive:0xffb94d,
  emissiveIntensity:0
 });
 sphere(world,x,4.5,z,.23,bulbMat);

 const light=new THREE.PointLight(0xffc875,0,14,2);
 light.position.set(x,4.5,z);
 world.add(light);
 lamps.push({light,bulbMat});
}
for(let z=-35;z<70;z+=25){
 lamp(-10,z);
 lamp(10,z);
}

// TIENDA
const shop=new THREE.Group();
shop.position.set(-25,0,5);
box(shop,0,2,0,11,4,9,wallColors[0]);
box(shop,0,4.2,0,12,.6,10,redRoof);
box(shop,0,1.5,4.6,6,1.8,.12,glass);
box(shop,0,3.3,4.65,6,.55,.15,white);
box(shop,0,3.3,4.75,4,.3,.05,leaves);
box(shop,0,4.7,4.8,7,.65,.2,mat(0xb83c31));
world.add(shop);

// MERCADO
const market=new THREE.Group();
market.position.set(32,0,20);
box(market,0,1.5,0,10,3,7,wood);
box(market,0,3.2,0,11,.5,8,redRoof);
box(market,0,1,3.6,8,1,.2,wood);
world.add(market);

// CULTIVOS
const plots=[];
for(let i=0;i<3;i++){
 const p=new THREE.Group();
 p.position.set(38+i*6,0,-20);
 box(p,0,.1,0,5,.2,5,dirtMat);
 farm.add(p);
 plots.push({object:p,plantedAt:0});
}

// RANCHO
ranch.position.set(30,0,-43);
box(ranch,0,.1,0,22,.2,15,grassMat);
for(let x=-11;x<=11;x+=22){
 box(ranch,x,1,0,.3,2,15,wood);
}
for(let z=-7;z<=7;z+=14){
 box(ranch,0,1,z,22,2,.3,wood);
}

function cow(x,z){
 const g=new THREE.Group();
 box(g,0,1,0,2.1,1.3,1.2,white);
 sphere(g,0,1.5,.8,.48,white);

 for(const x2 of [-.65,.65]){
  for(const z2 of [-.35,.35]){
   box(g,x2,.4,z2,.2,.8,.2,wood);
  }
 }
 sphere(g,-.5,1.35,.62,.19,dark);
 sphere(g,.5,1.2,.62,.19,dark);
 g.position.set(x,0,z);
 ranch.add(g);
 return g;
}

// CASA DEL JUGADOR
const targetHouse=new THREE.Group();
targetHouse.position.set(25,0,-10);
box(targetHouse,0,2,0,11,4,9,wallColors[0]);
box(targetHouse,0,4.3,0,12,.7,10,redRoof);
box(targetHouse,0,1.2,4.55,1.8,2.4,.15,wood);
box(targetHouse,-3,2.5,4.6,1.7,1.5,.15,glass);
box(targetHouse,3,2.5,4.6,1.7,1.5,.15,glass);
world.add(targetHouse);

// INTERIOR
box(interior,0,-.15,0,16,.3,14,dirtMat);
box(interior,0,3,-7,16,6,.3,wallColors[0]);
box(interior,-8,3,0,.3,6,14,wallColors[0]);
box(interior,8,3,0,.3,6,14,wallColors[0]);
box(interior,0,5.9,0,16,.3,14,wallColors[0]);
box(interior,-3,.8,-3,4,1.6,1.5,glass);
box(interior,2,.6,2,3,1.2,2,wood);
box(interior,-5,.6,4,3,1.2,2,white);
box(interior,4,.8,-4,3,1.6,2,wood);

// JUGADOR
const player=new THREE.Group();
scene.add(player);
cylinder(player,0,.9,0,.42,1.5,mat(0x2454a3));
sphere(player,0,1.95,0,.4,mat(0xe5b58e));
box(player,0,.5,.35,.55,.8,.3,dark);
player.position.set(0,0,12);

// CAMIONETA
const car=new THREE.Group();
car.position.set(9,0,10);
box(car,0,.85,0,4,1.1,2.2,mat(0xb52d25,.55));
box(car,0,1.55,-.2,2.3,.8,1.8,glass);
box(car,0,1.1,-1.35,3.7,.65,.15,mat(0x92231e));

const wheels=[];
for(const x of [-1.4,1.4]){
 for(const z of [-.8,.8]){
  const wheel=cylinder(car,x,.38,z,.43,.3,dark);
  wheel.rotation.z=Math.PI/2;
  wheels.push(wheel);
 }
}
for(const x of [-1.1,1.1]){
 box(car,x,1.05,1.12,.35,.22,.08,mat(0xffe7a4));
 box(car,x,1.05,-1.12,.35,.22,.08,mat(0xb92323));
}
world.add(car);

// HABITANTES CON ANIMACIÓN
const npcs=[];
function makeNPC(x,z,color){
 const g=new THREE.Group();
 const body=mat(color);
 cylinder(g,0,.85,0,.4,1.5,body);
 sphere(g,0,1.85,0,.36,mat(0xe0ae87));

 const limbs=[];
 for(const side of [-1,1]){
  const leg=box(g,side*.18,.15,0,.17,.7,.2,dark);
  const arm=box(g,side*.48,.95,0,.16,.75,.16,body);
  limbs.push({leg,arm,side});
 }
 g.position.set(x,0,z);
 world.add(g);
 npcs.push({
  object:g,
  origin:new THREE.Vector3(x,0,z),
  phase:Math.random()*6.28,
  speed:.5+Math.random()*.3,
  limbs
 });
}
makeNPC(-12,20,0x2462a0);
makeNPC(13,28,0x27854a);
makeNPC(-15,-12,0xb34a35);
makeNPC(18,45,0xe0bd36);
makeNPC(-35,10,0x7149a1);

// DATOS Y GUARDADO
const defaults={
 money:500,seeds:3,harvest:0,cows:0,
 plots:[0,0,0],
 playerX:0,playerZ:12,
 carX:9,carZ:10,carRotation:0,
 gameHour:8
};
let state={...defaults};

try{
 const saved=JSON.parse(localStorage.getItem("ruizLifeSave"));
 if(saved)state={...defaults,...saved};
}catch(e){}

player.position.set(state.playerX,0,state.playerZ);
car.position.set(state.carX,0,state.carZ);
car.rotation.y=state.carRotation;

const cows=[];
for(let i=0;i<state.cows;i++){
 cows.push(cow(-6+(i%4)*4,-3+Math.floor(i/4)*4));
}

let inside=false;
let driving=false;
let running=false;
let gameHour=state.gameHour||8;
let messageTimer;

function say(text){
 const el=document.getElementById("message");
 el.textContent=text;
 el.style.display="block";
 clearTimeout(messageTimer);
 messageTimer=setTimeout(()=>el.style.display="none",2600);
}

function updateHud(){
 document.getElementById("money").textContent=state.money;
 document.getElementById("seeds").textContent=state.seeds;
 document.getElementById("harvest").textContent=state.harvest;
 document.getElementById("cows").textContent=state.cows;
 document.getElementById("vehicleStatus").textContent=
  driving?"Conduciendo":"A pie";
}

function saveQuiet(){
 state.playerX=player.position.x;
 state.playerZ=player.position.z;
 state.carX=car.position.x;
 state.carZ=car.position.z;
 state.carRotation=car.rotation.y;
 state.gameHour=gameHour;
 state.plots=plots.map(p=>p.plantedAt);
 try{
  localStorage.setItem("ruizLifeSave",JSON.stringify(state));
 }catch(e){}
}

function saveGame(){
 saveQuiet();
 say("Partida guardada en este dispositivo.");
}

function distance(a,b){
 return Math.hypot(
  a.position.x-b.position.x,
  a.position.z-b.position.z
 );
}

// CULTIVOS
function cropVisual(plot){
 const old=plot.object.getObjectByName("crop");
 if(old)plot.object.remove(old);
 if(!plot.plantedAt)return;

 const group=new THREE.Group();
 group.name="crop";
 group.userData.grown=Date.now()-plot.plantedAt>=30000;

 for(let i=0;i<5;i++){
  cylinder(group,(i-2)*.55,.55,0,.06,.8,mat(0x438b37));
  if(group.userData.grown){
   sphere(group,(i-2)*.55,1.1,0,.2,mat(0xe0b84c));
  }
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
  say("Bajaste de la camioneta.");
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
  say("Saliste de tu casa.");
  return;
 }

 if(distance(player,targetHouse)<12){
  inside=true;
  world.visible=false;
  farm.visible=false;
  ranch.visible=false;
  interior.visible=true;
  player.position.set(0,0,2);
  say("Entraste a tu casa.");
  return;
 }

 if(distance(player,car)<5){
  driving=true;
  player.visible=false;
  say("Subiste a la camioneta. Usa el joystick.");
  updateHud();
  return;
 }

 if(distance(player,shop)<14){
  if(state.money>=30){
   state.money-=30;
   state.seeds+=3;
   say("Compraste tres paquetes de semillas.");
   updateHud();
   saveQuiet();
  }else{
   say("No tienes $30 para comprar semillas.");
  }
  return;
 }

 if(distance(player,market)<14){
  if(state.harvest>0){
   const total=state.harvest*60;
   state.money+=total;
   state.harvest=0;
   say("Vendiste tu cosecha por $"+total+" MXN.");
   updateHud();
   saveQuiet();
  }else{
   say("No tienes cosechas para vender.");
  }
  return;
 }

 if(distance(player,farm)<25){
  let nearest=null;
  let d=Infinity;

  for(const p of plots){
   const v=distance(player,p.object);
   if(v<d){d=v;nearest=p;}
  }

  if(nearest&&d<9){
   if(!nearest.plantedAt&&state.seeds>0){
    state.seeds--;
    nearest.plantedAt=Date.now();
    cropVisual(nearest);
    say("Sembraste. Espera 30 segundos.");
   }else if(!nearest.plantedAt){
    say("Necesitas semillas. Ve a la tienda.");
   }else if(Date.now()-nearest.plantedAt>=30000){
    state.harvest++;
    nearest.plantedAt=0;
    cropVisual(nearest);
    say("¡Cosecha recogida!");
   }else{
    say("Tu cultivo todavía está creciendo.");
   }
   updateHud();
   saveQuiet();
   return;
  }
 }

 if(distance(player,ranch)<24){
  if(state.cows===0&&state.money>=200){
   state.money-=200;
   state.cows++;
   cows.push(cow(-6,-3));
   say("¡Compraste tu primera vaca!");
  }else if(state.cows===0){
   say("Necesitas $200 para comprar una vaca.");
  }else if(state.money>=10){
   state.money-=10;
   say("Alimentaste a tus vacas.");
  }else{
   say("No tienes dinero para alimento.");
  }
  updateHud();
  saveQuiet();
  return;
 }

 say("Acércate a un lugar para interactuar.");
}

document.getElementById("interact").onclick=interact;
document.getElementById("save").onclick=saveGame;

// CÁMARA
let yaw=0;
let pitch=.3;
let camDistance=10;
let drag=null;
let pinchDistance=0;

renderer.domElement.addEventListener("pointerdown",e=>{
 if(e.pointerType==="touch"&&e.clientX<innerWidth*.38)return;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener("pointermove",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 yaw-=(e.clientX-drag.x)*.006;
 pitch=Math.max(-.05,Math.min(1.15,pitch+(e.clientY-drag.y)*.004));
 drag.x=e.clientX;
 drag.y=e.clientY;
});

renderer.domElement.addEventListener("pointerup",()=>drag=null);
renderer.domElement.addEventListener("pointercancel",()=>drag=null);

renderer.domElement.addEventListener("wheel",e=>{
 camDistance=Math.max(4,Math.min(18,camDistance+e.deltaY*.01));
},{passive:true});

renderer.domElement.addEventListener("touchstart",e=>{
 if(e.touches.length===2){
  pinchDistance=Math.hypot(
   e.touches[0].clientX-e.touches[1].clientX,
   e.touches[0].clientY-e.touches[1].clientY
  );
 }
},{passive:true});

renderer.domElement.addEventListener("touchmove",e=>{
 if(e.touches.length===2){
  const d=Math.hypot(
   e.touches[0].clientX-e.touches[1].clientX,
   e.touches[0].clientY-e.touches[1].clientY
  );
  if(pinchDistance){
   camDistance=Math.max(
    4,Math.min(18,camDistance+(pinchDistance-d)*.025)
   );
  }
  pinchDistance=d;
 }
},{passive:true});

renderer.domElement.addEventListener("touchend",()=>pinchDistance=0);

// JOYSTICK
const joystick=document.getElementById("joystick");
const stick=document.getElementById("stick");
let joy={x:0,y:0};
let joyActive=false;

function moveJoy(e){
 const r=joystick.getBoundingClientRect();
 let dx=e.clientX-r.left-r.width/2;
 let dy=e.clientY-r.top-r.height/2;
 const len=Math.hypot(dx,dy);

 if(len>42){
  dx=dx/len*42;
  dy=dy/len*42;
 }

 joy.x=dx/42;
 joy.y=dy/42;
 stick.style.left=(32+dx)+"px";
 stick.style.top=(32+dy)+"px";
}

joystick.addEventListener("pointerdown",e=>{
 joyActive=true;
 joystick.setPointerCapture(e.pointerId);
 moveJoy(e);
});

joystick.addEventListener("pointermove",e=>{
 if(joyActive)moveJoy(e);
});

function resetJoy(){
 joyActive=false;
 joy={x:0,y:0};
 stick.style.left="32px";
 stick.style.top="32px";
}

joystick.addEventListener("pointerup",resetJoy);
joystick.addEventListener("pointercancel",resetJoy);

// CORRER
const runButton=document.getElementById("run");
runButton.addEventListener("pointerdown",()=>running=true);
runButton.addEventListener("pointerup",()=>running=false);
runButton.addEventListener("pointerleave",()=>running=false);
runButton.addEventListener("pointercancel",()=>running=false);

// DÍA Y NOCHE
function updateDayNight(dt){
 gameHour=(gameHour+dt*.035)%24;
 const daylight=Math.max(
  0,Math.sin((gameHour-6)/12*Math.PI)
 );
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

 for(const l of lamps){
  l.light.intensity=night>.55?1.8:0;
  l.bulbMat.emissiveIntensity=night>.55?1.8:0;
 }

 const hh=Math.floor(gameHour);
 const mm=Math.floor((gameHour-hh)*60);

 document.getElementById("clock").textContent=
  String(hh).padStart(2,"0")+":"+
  String(mm).padStart(2,"0");
}

// TECLADO
window.addEventListener("keydown",e=>{
 if(e.key.toLowerCase()==="e")interact();
 if(e.key==="Shift")running=true;
});

window.addEventListener("keyup",e=>{
 if(e.key==="Shift")running=false;
});

// BUCLE PRINCIPAL
const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const right=new THREE.Vector3();
const move=new THREE.Vector3();
const cameraTarget=new THREE.Vector3();

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);

 updateDayNight(dt);

 // Habitantes caminando
 for(const n of npcs){
  n.phase+=dt*n.speed;
  n.object.position.x=n.origin.x+Math.sin(n.phase)*3;
  n.object.position.z=n.origin.z+Math.cos(n.phase*.7)*2;
  n.object.rotation.y=Math.atan2(
   Math.cos(n.phase),-Math.sin(n.phase)
  );

  for(const limb of n.limbs){
   const swing=Math.sin(n.phase*3)*.35;
   limb.leg.rotation.x=swing*limb.side;
   limb.arm.rotation.x=-swing*limb.side;
  }
 }

 // Cultivos que maduran
 for(const p of plots){
  if(p.plantedAt&&Date.now()-p.plantedAt>=30000){
   const crop=p.object.getObjectByName("crop");
   if(crop&&!crop.userData.grown){
    crop.userData.grown=true;
    cropVisual(p);
   }
  }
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

  car.rotation.y-=
   steering*dt*1.8*Math.max(.25,Math.abs(throttle));

  const carForward=new THREE.Vector3(
   -Math.sin(car.rotation.y),
   0,
   -Math.cos(car.rotation.y)
  );

  car.position.addScaledVector(
   carForward,throttle*12*dt
  );

  for(const wheel of wheels){
   wheel.rotation.x+=throttle*dt*8;
  }

  cameraTarget.copy(car.position);
 }else{
  player.position.addScaledVector(
   move,(running?9:5)*dt
  );

  if(move.length()>.05){
   player.rotation.y=Math.atan2(move.x,move.z);
  }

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
updateHud();
say("¡Bienvenido a RUIZ LIFE 1.4!");

window.addEventListener("beforeunload",saveQuiet);

window.addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
</script>
</body>
</html>`;

  return new Response(html,{
   headers:{
    "content-type":"text/html;charset=UTF-8",
    "cache-control":"no-cache"
   }
  });
 }
};
