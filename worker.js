












export default {
 async fetch(request, env) {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 1.6</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#8dbbd4;font-family:Arial;color:white}
canvas{display:block;touch-action:none}
#hud,#help{position:absolute;top:10px;background:#102333e8;padding:11px;border-radius:13px;pointer-events:none;line-height:1.65}
#hud{left:10px;font-size:12px}
#help{right:10px;text-align:right;font-size:10px}
#joystick{position:absolute;left:20px;bottom:24px;width:116px;height:116px;border-radius:50%;background:#ffffff35;border:2px solid #ffffff80;touch-action:none}
#stick{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:#ffffffed}
#buttons{position:absolute;right:14px;bottom:22px;display:flex;flex-direction:column;gap:8px}
button{border:0;border-radius:12px;padding:13px 15px;background:#173447ed;color:white;font-size:12px;font-weight:bold}
#interact{background:#b82f2f}
#message{position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#102333ed;padding:13px 18px;border-radius:12px;display:none;text-align:center;max-width:85%;font-size:14px}
#cameraHelp{position:absolute;right:10px;bottom:5px;font-size:9px;background:#102333aa;padding:5px;border-radius:8px}
</style>
</head>
<body>
<div id="hud">
<b>RUIZ LIFE 1.6</b><br>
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
scene.fog=new THREE.Fog(0x91c5e8,120,310);

const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const ambient=new THREE.HemisphereLight(0xdceeff,0x596b42,1.45);
scene.add(ambient);

const sun=new THREE.DirectionalLight(0xffe8c8,2.3);
sun.position.set(-50,75,40);
sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-100;
sun.shadow.camera.right=100;
sun.shadow.camera.top=100;
sun.shadow.camera.bottom=-100;
sun.shadow.bias=-.0003;
scene.add(sun);

function mat(color,roughness=.85,metalness=0){
 return new THREE.MeshStandardMaterial({color,roughness,metalness});
}

function texture(base,detail,repeat=1){
 const c=document.createElement("canvas");
 c.width=c.height=512;
 const ctx=c.getContext("2d");
 ctx.fillStyle=base;
 ctx.fillRect(0,0,512,512);
 for(let i=0;i<17000;i++){
  ctx.globalAlpha=Math.random()*.2;
  ctx.fillStyle=detail;
  ctx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*3);
 }
 ctx.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.repeat.set(repeat,repeat);
 t.colorSpace=THREE.SRGBColorSpace;
 t.anisotropy=renderer.capabilities.getMaxAnisotropy();
 return new THREE.MeshStandardMaterial({map:t,roughness:.96});
}

const grass=texture("#587b43","#a3a16b",30);
const asphalt=texture("#303438","#777777",15);
const soil=texture("#77553b","#b99a70",9);
const concrete=mat(0xbab6ac);
const white=mat(0xece6d8);
const wood=mat(0x68442d);
const dark=mat(0x25292b);
const glass=mat(0x78b8ce,.2,.12);
const foliage=[mat(0x32683b),mat(0x407c43),mat(0x527d3e)];
const roofMat=mat(0x873e32);
const metal=mat(0x555b5c,.4,.65);

const world=new THREE.Group();
scene.add(world);
const farm=new THREE.Group();
scene.add(farm);
const ranch=new THREE.Group();
scene.add(ranch);
const interior=new THREE.Group();
scene.add(interior);
interior.visible=false;

function box(parent,x,y,z,w,h,d,m){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 o.receiveShadow=true;
 parent.add(o);
 return o;
}

function cylinder(parent,x,y,z,r,h,m,segments=16){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 o.receiveShadow=true;
 parent.add(o);
 return o;
}

function sphere(parent,x,y,z,r,m){
 const o=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 parent.add(o);
 return o;
}

function distance(a,b){
 return Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
}

// TERRENO
box(world,0,-.7,0,300,1.3,300,grass);

// Callle principal y cruces
box(world,0,-.01,0,15,.12,220,asphalt);
box(world,0,-.01,0,220,.12,15,asphalt);
box(world,-9,.04,0,2.8,.2,220,concrete);
box(world,9,.04,0,2.8,.2,220,concrete);
box(world,0,.04,-9,220,.2,2.8,concrete);
box(world,0,.04,9,220,.2,2.8,concrete);

// Líneas de carretera
for(let z=-100;z<110;z+=14)box(world,0,.065,z,.16,.025,4,white);
for(let x=-100;x<110;x+=14)box(world,x,.065,0,4,.025,.16,white);

// Pequeñas grietas decorativas y registros
for(let i=0;i<22;i++){
 const x=(Math.random()-.5)*120;
 const z=(Math.random()-.5)*120;
 if(Math.abs(x)<10||Math.abs(z)<10)continue;
 box(world,x,.012,z,.8,.025,.45,mat(0x777873));
}

// ÁRBOLES
function tree(x,z,s=1){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 g.scale.setScalar(s);

 cylinder(g,0,1.55,0,.23,3.1,wood);

 for(let i=0;i<13;i++){
  const crown=new THREE.Mesh(
   new THREE.IcosahedronGeometry(.65+Math.random()*.45,2),
   foliage[i%foliage.length]
  );
  crown.position.set(
   (Math.random()-.5)*1.8,
   3+Math.random()*1.4,
   (Math.random()-.5)*1.8
  );
  crown.castShadow=true;
  crown.receiveShadow=true;
  g.add(crown);
 }
 world.add(g);
 return g;
}

for(const p of [
 [-38,-12],[-38,15],[-38,42],[38,15],[42,48],
 [50,-10],[50,-50],[-48,-48],[12,-48],[48,35],
 [-50,40],[30,60],[-30,60],[55,55],[60,-25],
 [-65,20],[65,15],[-65,-55],[65,-55]
])tree(p[0],p[1],.9);

for(let i=0;i<35;i++){
 const x=(Math.random()-.5)*180;
 const z=(Math.random()-.5)*180;
 if(Math.abs(x)<15||Math.abs(z)<15)continue;
 tree(x,z,.55+Math.random()*.6);
}

// CASAS CON TECHO A DOS AGUAS
function createRoof(parent){
 const shape=new THREE.Shape();
 shape.moveTo(-5,0);
 shape.lineTo(0,2);
 shape.lineTo(5,0);
 shape.lineTo(-5,0);

 const geo=new THREE.ExtrudeGeometry(shape,{
  depth:9.7,
  bevelEnabled:false
 });
 geo.computeVertexNormals();

 const roof=new THREE.Mesh(geo,roofMat);
 roof.position.set(0,4.5,-4.85);
 roof.castShadow=true;
 roof.receiveShadow=true;
 parent.add(roof);

 // Fascia frontal y trasera
 box(parent,0,4.53,4.9,10.2,.16,.22,wood);
 box(parent,0,4.53,-4.9,10.2,.16,.22,wood);
}

function house(x,z,color){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 const wall=mat(color);

 box(g,0,2.25,0,10,4.5,9,wall);
 createRoof(g);

 // Puerta
 box(g,0,1.2,4.57,1.5,2.4,.17,wood);
 sphere(g,.5,1.25,4.7,.07,mat(0xd9b56b));

 // Ventanas
 for(const wx of [-3,3]){
  box(g,wx,2.65,4.59,1.95,1.7,.13,white);
  box(g,wx,2.65,4.68,1.62,1.38,.08,glass);
  box(g,wx,2.65,4.73,.07,1.38,.06,white);
  box(g,wx,2.65,4.73,1.62,.07,.06,white);
  box(g,wx,1.75,4.76,2,.12,.2,roofMat);
 }

 // Zócalo y escalón
 box(g,0,.2,4.57,10,.35,.2,mat(0xb4a68e));
 box(g,0,.1,5.3,3,.2,1.3,concrete);

 world.add(g);
 return g;
}

house(-22,-23,0xe5d0aa);
house(-22,-42,0xd8bba1);
house(-22,23,0xe5e5d9);
house(22,42,0xd7c39f);
house(43,-35,0xe4d3b2);
house(45,5,0xd5c6aa);
house(-45,55,0xd9c4a8);
house(50,58,0xdac8aa);

// PLAZA
box(world,0,.08,34,23,.2,19,concrete);
cylinder(world,0,.65,34,1.5,.9,wood);
cylinder(world,0,1.2,34,1.1,.12,mat(0x429fba));

for(let i=0;i<4;i++){
 const bench=new THREE.Group();
 bench.position.set(-7+i*4.5,.2,41);
 box(bench,0,.5,0,2.2,.18,.7,wood);
 for(const x of [-.8,.8])box(bench,x,.25,0,.14,.5,.14,dark);
 world.add(bench);
}

// FAROLAS
const lamps=[];
function lamp(x,z){
 cylinder(world,x,2.2,z,.09,4.4,dark);
 box(world,x,4.4,z,.55,.12,.55,dark);
 const bulbMat=new THREE.MeshStandardMaterial({
  color:0xffdf9c,emissive:0xffb94d,emissiveIntensity:0
 });
 sphere(world,x,4.5,z,.22,bulbMat);
 const light=new THREE.PointLight(0xffc875,0,15,2);
 light.position.set(x,4.5,z);
 world.add(light);
 lamps.push({light,bulbMat});
}
for(let z=-60;z<90;z+=25){
 lamp(-10,z);
 lamp(10,z);
}

// TIENDA
const shop=new THREE.Group();
shop.position.set(-25,0,5);
box(shop,0,2,0,11,4,9,mat(0xe3d0ae));
box(shop,0,4.2,0,12,.5,10,roofMat);
box(shop,0,1.5,4.6,6,1.8,.12,glass);
box(shop,0,3.3,4.65,6,.55,.15,white);
box(shop,0,3.3,4.75,4,.3,.05,foliage[0]);
box(shop,0,4.7,4.8,7,.65,.2,mat(0xb83c31));
world.add(shop);

// MERCADO
const market=new THREE.Group();
market.position.set(32,0,20);
box(market,0,1.5,0,10,3,7,wood);
box(market,0,3.2,0,11,.5,8,roofMat);
box(market,0,1,3.6,8,1,.2,wood);
world.add(market);

// CULTIVOS
const plots=[];
for(let i=0;i<3;i++){
 const p=new THREE.Group();
 p.position.set(38+i*6,0,-20);
 box(p,0,.1,0,5,.2,5,soil);
 farm.add(p);
 plots.push({object:p,plantedAt:0});
}

// RANCHO
ranch.position.set(30,0,-43);
box(ranch,0,.1,0,22,.2,15,grass);
for(let x=-11;x<=11;x+=22)box(ranch,x,1,0,.3,2,15,wood);
for(let z=-7;z<=7;z+=14)box(ranch,0,1,z,22,2,.3,wood);

function cow(x,z){
 const g=new THREE.Group();
 box(g,0,1,0,2.1,1.3,1.2,white);
 sphere(g,0,1.5,.8,.48,white);
 for(const x2 of [-.65,.65]){
  for(const z2 of [-.35,.35])box(g,x2,.4,z2,.2,.8,.2,wood);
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
box(targetHouse,0,2,0,11,4,9,mat(0xe3d0ae));
createRoof(targetHouse);
box(targetHouse,0,1.2,4.57,1.8,2.4,.15,wood);
box(targetHouse,-3,2.5,4.6,1.7,1.5,.15,glass);
box(targetHouse,3,2.5,4.6,1.7,1.5,.15,glass);
world.add(targetHouse);

// INTERIOR
box(interior,0,-.15,0,16,.3,14,soil);
box(interior,0,3,-7,16,6,.3,mat(0xe3d0ae));
box(interior,-8,3,0,.3,6,14,mat(0xe3d0ae));
box(interior,8,3,0,.3,6,14,mat(0xe3d0ae));
box(interior,0,5.9,0,16,.3,14,mat(0xe3d0ae));
box(interior,-3,.8,-3,4,1.6,1.5,glass);
box(interior,2,.6,2,3,1.2,2,wood);
box(interior,-5,.6,4,3,1.2,2,white);
box(interior,4,.8,-4,3,1.6,2,wood);

// PERSONAJE HUMANO
function human(shirtColor,pantsColor,skinColor){
 const g=new THREE.Group();
 const shirt=mat(shirtColor);
 const pants=mat(pantsColor);
 const skin=mat(skinColor);
 const shoe=mat(0x242323);
 const limbs={arms:[],legs:[]};

 // Cadera y torso
 box(g,0,1.02,0,.48,.3,.34,pants);
 box(g,0,1.48,0,.72,.88,.4,shirt);

 // Cuello y cabeza
 cylinder(g,0,2.03,0,.13,.2,skin);
 sphere(g,0,2.35,0,.31,skin);

 // Cabello
 sphere(g,0,2.53,-.035,.315,mat(0x30241d));
 box(g,0,2.38,.26,.42,.14,.1,mat(0x30241d));

 // Ojos y nariz
 for(const x of [-.105,.105]){
  sphere(g,x,2.37,.285,.032,mat(0x211b18));
 }
 sphere(g,0,2.28,.32,.04,skin);

 // Brazos articulados
 for(const side of [-1,1]){
  const arm=new THREE.Group();
  arm.position.set(side*.43,1.82,0);
  g.add(arm);
  box(arm,0,-.25,0,.2,.5,.2,shirt);
  sphere(arm,0,-.51,0,.115,skin);
  limbs.arms.push(arm);

  const leg=new THREE.Group();
  leg.position.set(side*.2,.9,0);
  g.add(leg);
  box(leg,0,-.25,0,.24,.55,.25,pants);
  box(leg,0,-.52,.07,.25,.16,.4,shoe);
  limbs.legs.push(leg);
 }

 g.userData.limbs=limbs;
 return g;
}

const player=human(0x2454a3,0x202b38,0xe5b58e);
scene.add(player);
player.position.set(0,0,12);

// CAMIONETA
const car=new THREE.Group();
car.position.set(9,0,10);
box(car,0,.85,0,4,1.1,2.2,mat(0xb52d25,.5));
box(car,0,1.55,-.2,2.3,.8,1.8,glass);
box(car,0,1.1,-1.35,3.7,.65,.15,mat(0x92231e));
box(car,0,1.05,.8,3.7,.18,.2,mat(0x9d2921));

const wheels=[];
for(const x of [-1.4,1.4]){
 for(const z of [-.8,.8]){
  const w=cylinder(car,x,.38,z,.43,.3,dark);
  w.rotation.z=Math.PI/2;
  wheels.push(w);
 }
}
for(const x of [-1.1,1.1]){
 box(car,x,1.05,1.12,.35,.22,.08,mat(0xffe7a4));
 box(car,x,1.05,-1.12,.35,.22,.08,mat(0xb92323));
}
world.add(car);

// HABITANTES
const npcs=[];
function makeNPC(x,z,color){
 const person=human(color,0x303030,0xd9a57e);
 person.position.set(x,0,z);
 world.add(person);
 npcs.push({
  object:person,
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

// GUARDADO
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

function say(t){
 const el=document.getElementById("message");
 el.textContent=t;
 el.style.display="block";
 clearTimeout(messageTimer);
 messageTimer=setTimeout(()=>el.style.display="none",2600);
}

function updateHud(){
 document.getElementById("money").textContent=state.money;
 document.getElementById("seeds").textContent=state.seeds;
 document.getElementById("harvest").textContent=state.harvest;
 document.getElementById("cows").textContent=state.cows;
 document.getElementById("vehicleStatus").textContent=driving?"Conduciendo":"A pie";
}

function saveQuiet(){
 state.playerX=player.position.x;
 state.playerZ=player.position.z;
 state.carX=car.position.x;
 state.carZ=car.position.z;
 state.carRotation=car.rotation.y;
 state.gameHour=gameHour;
 state.plots=plots.map(p=>p.plantedAt);
 try{localStorage.setItem("ruizLifeSave",JSON.stringify(state));}catch(e){}
}
function saveGame(){
 saveQuiet();
 say("Partida guardada en este dispositivo.");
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
   updateHud();saveQuiet();
  }else say("No tienes $30 para comprar semillas.");
  return;
 }

 if(distance(player,market)<14){
  if(state.harvest>0){
   const total=state.harvest*60;
   state.money+=total;
   state.harvest=0;
   say("Vendiste tu cosecha por $"+total+" MXN.");
   updateHud();saveQuiet();
  }else say("No tienes cosechas para vender.");
  return;
 }

 // Se comprueba cada parcela directamente
 let nearest=null;
 let nearestDistance=Infinity;
 for(const p of plots){
  const d=distance(player,p.object);
  if(d<nearestDistance){
   nearestDistance=d;
   nearest=p;
  }
 }
 if(nearest&&nearestDistance<9){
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
  }else say("Tu cultivo todavía está creciendo.");
  updateHud();saveQuiet();
  return;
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
  }else say("No tienes dinero para alimento.");
  updateHud();saveQuiet();
  return;
 }

 say("Acércate a una tienda, parcela, rancho, casa o camioneta.");
}

document.getElementById("interact").onclick=interact;
document.getElementById("save").onclick=saveGame;

// CÁMARA
let yaw=0,pitch=.28,camDistance=10,drag=null,pinchDistance=0;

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
  if(pinchDistance)camDistance=Math.max(4,Math.min(18,camDistance+(pinchDistance-d)*.025));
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
 if(len>42){dx=dx/len*42;dy=dy/len*42;}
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

// TECLADO
window.addEventListener("keydown",e=>{
 if(e.key.toLowerCase()==="e")interact();
 if(e.key==="Shift")running=true;
});
window.addEventListener("keyup",e=>{
 if(e.key==="Shift")running=false;
});

// DÍA Y NOCHE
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

 for(const l of lamps){
  l.light.intensity=night>.55?1.8:0;
  l.bulbMat.emissiveIntensity=night>.55?1.8:0;
 }

 const hh=Math.floor(gameHour);
 const mm=Math.floor((gameHour-hh)*60);
 document.getElementById("clock").textContent=
  String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0");
}

// ANIMACIÓN
const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const right=new THREE.Vector3();
const move=new THREE.Vector3();
const cameraTarget=new THREE.Vector3();
let walkPhase=0;

function animateHuman(person,phase,amount){
 const limbs=person.userData.limbs;
 for(let i=0;i<2;i++){
  const side=i===0?-1:1;
  limbs.legs[i].rotation.x=Math.sin(phase)*.55*side*amount;
  limbs.arms[i].rotation.x=-Math.sin(phase)*.42*side*amount;
 }
}

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 updateDayNight(dt);

 for(const n of npcs){
  n.phase+=dt*n.speed*2;
  n.object.position.x=n.origin.x+Math.sin(n.phase)*3;
  n.object.position.z=n.origin.z+Math.cos(n.phase*.7)*2;
  n.object.rotation.y=Math.atan2(Math.cos(n.phase),-Math.sin(n.phase));
  animateHuman(n.object,n.phase,1);
 }

 for(const p of plots){
  if(p.plantedAt&&Date.now()-p.plantedAt>=30000){
   const crop=p.object.getObjectByName("crop");
   if(crop&&!crop.userData.grown)cropVisual(p);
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
  car.rotation.y-=steering*dt*1.7*Math.max(.25,Math.abs(throttle));
  const direction=new THREE.Vector3(
   -Math.sin(car.rotation.y),0,-Math.cos(car.rotation.y)
  );
  car.position.addScaledVector(direction,throttle*13*dt);
  for(const wheel of wheels)wheel.rotation.x+=throttle*dt*8;
  cameraTarget.copy(car.position);
 }else{
  player.position.addScaledVector(move,(running?9:5)*dt);
  if(move.length()>.05){
   player.rotation.y=Math.atan2(move.x,move.z);
   walkPhase+=dt*(running?12:8);
   animateHuman(player,walkPhase,1);
  }else{
   animateHuman(player,walkPhase,0);
  }
  cameraTarget.copy(player.position);
 }

 cameraTarget.y+=1.45;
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
say("¡Bienvenido a RUIZ LIFE 1.6!");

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
