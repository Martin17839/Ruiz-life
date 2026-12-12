







export default {
 async fetch(request, env) {
 return new Response(`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 1.1</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#87b9d9;font-family:Arial;color:white}
canvas{display:block;touch-action:none}
#hud,#help{position:absolute;top:10px;background:#102333dd;padding:10px 12px;border-radius:13px;pointer-events:none;line-height:1.6}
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
<b>RUIZ LIFE 1.1</b><br>
📍 Ruiz, Nayarit<br>
💵 $<span id="money">500</span> MXN<br>
🌽 Semillas: <span id="seeds">3</span><br>
🌾 Cosecha: <span id="harvest">0</span><br>
🐄 Vacas: <span id="cows">0</span>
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

// ESCENA Y RENDERIZADO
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
renderer.toneMappingExposure=1.15;
document.body.appendChild(renderer.domElement);

// ILUMINACIÓN
scene.add(new THREE.HemisphereLight(0xd9edff,0x64734a,2));

const sun=new THREE.DirectionalLight(0xffedcf,3);
sun.position.set(-45,75,35);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-75;
sun.shadow.camera.right=75;
sun.shadow.camera.top=75;
sun.shadow.camera.bottom=-75;
scene.add(sun);

// TEXTURAS PROCEDURALES
function texture(base,detail,kind){
 const c=document.createElement('canvas');
 c.width=256;c.height=256;
 const ctx=c.getContext('2d');
 ctx.fillStyle=base;
 ctx.fillRect(0,0,256,256);
 for(let i=0;i<1800;i++){
  const x=Math.random()*256,y=Math.random()*256;
  ctx.globalAlpha=.08+Math.random()*.17;
  ctx.fillStyle=detail;
  const s=kind==='road'?Math.random()*2+1:Math.random()*5+1;
  ctx.fillRect(x,y,s,s);
 }
 ctx.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.repeat.set(4,4);
 t.colorSpace=THREE.SRGBColorSpace;
 return t;
}
const grassTex=texture('#608b48','#b3c27a','grass');
const roadTex=texture('#414548','#858585','road');
const dirtTex=texture('#806044','#c19a6b','dirt');
const wallTex=texture('#d8c5a7','#fff0d5','wall');
const roofTex=texture('#873d34','#d68b68','roof');
const sidewalkTex=texture('#b9b5a9','#eeeecc','wall');

function material(color,tex=null,rough=.9){
 return new THREE.MeshStandardMaterial({
  color:color,
  map:tex,
  roughness:rough
 });
}
const mats={
 grass:material(0xffffff,grassTex),
 road:material(0xffffff,roadTex),
 dirt:material(0xffffff,dirtTex),
 wall:material(0xffffff,wallTex),
 roof:material(0xffffff,roofTex),
 sidewalk:material(0xffffff,sidewalkTex),
 window:material(0x70b6ce,null,.3),
 wood:material(0x67432e),
 metal:material(0x42494b,.0,.5),
 leaves:material(0x367c39),
 dark:material(0x252b2d),
 white:material(0xe9e3d5)
};

const world=new THREE.Group();
scene.add(world);

function box(parent,x,y,z,w,h,d,mat){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 parent.add(m);
 return m;
}
function sphere(parent,x,y,z,r,mat){
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),mat);
 m.position.set(x,y,z);
 m.castShadow=true;
 parent.add(m);
 return m;
}

// TERRENO
box(world,0,-.7,0,260,1.3,260,mats.grass);

// CALLES
box(world,0,-.01,0,13,.12,190,mats.road);
box(world,0,-.01,0,190,.12,13,mats.road);
box(world,-8,.03,0,3,.2,190,mats.sidewalk);
box(world,8,.03,0,3,.2,190,mats.sidewalk);
box(world,0,.03,-8,190,.2,3,mats.sidewalk);
box(world,0,.03,8,190,.2,3,mats.sidewalk);

// MARCAS VIALES
for(let z=-85;z<90;z+=15)
 box(world,0,.07,z,.16,.025,4,mats.white);
for(let x=-85;x<90;x+=15)
 box(world,x,.07,0,4,.025,.16,mats.white);

// BANQUETAS Y CAMINOS
for(let i=-3;i<=3;i++){
 box(world,i*3,.04,13,2.7,.1,7,mats.sidewalk);
}

// VEGETACIÓN
function tree(x,z){
 const g=new THREE.Group();
 g.position.set(x,0,z);
 const trunk=new THREE.Mesh(
  new THREE.CylinderGeometry(.2,.45,3,10),
  mats.wood
 );
 trunk.position.y=1.5;
 trunk.castShadow=true;
 g.add(trunk);

 for(const p of [[0,3.6,0],[-.8,3.3,.3],[.8,3.4,-.2],[0,4.2,.2]]){
  const leaves=new THREE.Mesh(
   new THREE.SphereGeometry(1.15,10,8),
   mats.leaves
  );
  leaves.position.set(...p);
  leaves.castShadow=true;
  g.add(leaves);
 }
 world.add(g);
}
for(const p of [
 [-38,-12],[-38,15],[-38,42],[38,15],[42,48],
 [50,-10],[50,-50],[-48,-48],[12,-48],[48,35],
 [-50,40],[30,60],[-30,60],[55,55]
])tree(...p);

// PASTO DETALLADO
const grassMat=material(0x679449);
for(let i=0;i<180;i++){
 const x=(Math.random()-.5)*170;
 const z=(Math.random()-.5)*170;
 if(Math.abs(x)<12||Math.abs(z)<12)continue;
 const blade=new THREE.Mesh(
  new THREE.ConeGeometry(.08,.6,4),
  grassMat
 );
 blade.position.set(x,.25,z);
 world.add(blade);
}

// CONSTRUCCIONES
function house(x,z,color){
 const g=new THREE.Group();
 g.position.set(x,0,z);

 const wall=new THREE.MeshStandardMaterial({
  color:color,
  map:wallTex,
  roughness:.95
 });
 box(g,0,2,0,10,4.2,9,wall);

 // Techo
 box(g,0,4.35,0,10.8,.55,9.8,mats.roof);

 // Puerta
 box(g,0,1.2,4.55,1.6,2.4,.15,mats.wood);
 box(g,.48,1.2,4.66,.12,.12,.05,mats.white);

 // Ventanas
 for(const x2 of [-3,3]){
  box(g,x2,2.5,4.57,1.8,1.5,.12,mats.window);
  box(g,x2,2.5,4.66,.09,1.55,.08,mats.white);
  box(g,x2,2.5,4.66,1.85,.09,.08,mats.white);
 }

 // Marcos
 box(g,0,3.45,4.62,2,.12,.15,mats.white);

 // Escalón
 box(g,0,.15,5.1,2.4,.3,1.1,mats.sidewalk);

 world.add(g);
}
house(-22,-23,0xe5d0aa);
house(-22,-42,0xd8bba1);
house(-22,23,0xe5e5d9);
house(22,42,0xd7c39f);
house(43,-35,0xe4d3b2);

// PLAZA
box(world,0,.08,34,20,.2,16,mats.sidewalk);
const fountain=new THREE.Mesh(
 new THREE.CylinderGeometry(1.5,1.7,.9,20),
 material(0x9a886e)
);
fountain.position.set(0,.7,34);
world.add(fountain);
const water=new THREE.Mesh(
 new THREE.CylinderGeometry(1.1,1.1,.12,20),
 material(0x55b9db,null,.2)
);
water.position.set(0,1.2,34);
world.add(water);

// BANCAS
for(const x of [-7,7]){
 box(world,x,.7,34,3,.18,.6,mats.wood);
 box(world,x,.4,34,2.5,.6,.18,mats.wood);
}

// FAROLAS
function lamp(x,z){
 cylinder(world,x,2.2,z,.09,4.4,mats.dark);
 const head=new THREE.Mesh(
  new THREE.SphereGeometry(.3,10,8),
  new THREE.MeshStandardMaterial({
   color:0xffe7ad,
   emissive:0xffcf77,
   emissiveIntensity:.4
  })
 );
 head.position.set(x,4.5,z);
 world.add(head);
}
function cylinder(parent,x,y,z,r,h,mat){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),mat);
 m.position.set(x,y,z);
 parent.add(m);
 return m;
}
for(const z of [-35,-10,15,40,65]){
 lamp(-10,z);
 lamp(10,z);
}

// TIENDA
const shop=new THREE.Group();
shop.position.set(-25,0,5);
box(shop,0,2,0,11,4,9,mats.wall);
box(shop,0,4.2,0,12,.6,10,mats.roof);
box(shop,0,1.5,4.6,6,1.8,.12,mats.window);
box(shop,0,3.3,4.65,6,.55,.15,mats.white);
box(shop,0,3.3,4.75,4,.3,.05,mats.leaves);
world.add(shop);

// MERCADO
const market=new THREE.Group();
market.position.set(32,0,20);
box(market,0,1.5,0,10,3,7,mats.wood);
box(market,0,3.2,0,11,.5,8,mats.roof);
box(market,0,1,3.6,8,1,.2,mats.wood);
world.add(market);

// CAMPOS
const farm=new THREE.Group();
scene.add(farm);
const plots=[];
for(let i=0;i<3;i++){
 const plot=new THREE.Group();
 plot.position.set(38+i*6,0,-20);
 box(plot,0,.1,0,5,.2,5,mats.dirt);
 farm.add(plot);
 plots.push({object:plot,plantedAt:0});
}

// RANCHO
const ranch=new THREE.Group();
ranch.position.set(30,0,-43);
scene.add(ranch);
box(ranch,0,.1,0,22,.2,15,mats.grass);
for(let x=-11;x<=11;x+=22)
 box(ranch,x,1,0,.3,2,15,mats.wood);
for(let z=-7;z<=7;z+=14)
 box(ranch,0,1,z,22,2,.3,mats.wood);

// ANIMALES
function cow(x,z){
 const g=new THREE.Group();
 box(g,0,1,0,2.1,1.3,1.2,mats.white);
 sphere(g,0,1.5,.8,.48,mats.white);
 for(const x2 of [-.65,.65])
  for(const z2 of [-.35,.35])
   box(g,x2,.4,z2,.2,.8,.2,mats.wood);
 g.position.set(x,0,z);
 ranch.add(g);
 return g;
}

// CASA PRINCIPAL
const targetHouse=new THREE.Group();
targetHouse.position.set(25,0,-10);
box(targetHouse,0,2,0,11,4,9,mats.wall);
box(targetHouse,0,4.3,0,12,.7,10,mats.roof);
box(targetHouse,0,1.2,4.55,1.8,2.4,.15,mats.wood);
world.add(targetHouse);

// INTERIOR
const interior=new THREE.Group();
scene.add(interior);
box(interior,0,-.15,0,16,.3,14,mats.dirt);
box(interior,0,3,-7,16,6,.3,mats.wall);
box(interior,-8,3,0,.3,6,14,mats.wall);
box(interior,8,3,0,.3,6,14,mats.wall);
box(interior,0,5.9,0,16,.3,14,mats.wall);
box(interior,-3,.8,-3,4,1.6,1.5,mats.window);
box(interior,2,.6,2,3,1.2,2,mats.wood);
box(interior,-5,.6,4,3,1.2,2,mats.white);
box(interior,4,.8,-4,3,1.6,2,mats.wood);
interior.visible=false;

// PERSONAJE
const player=new THREE.Group();
scene.add(player);
cylinder(player,0,.9,0,.42,1.5,material(0x2454a3));
sphere(player,0,1.95,0,.4,material(0xe5b58e));
box(player,0,.5,.35,.55,.8,.3,mats.dark);
player.position.set(0,0,12);

// VEHÍCULO
const car=new THREE.Group();
car.position.set(9,0,10);
box(car,0,.8,0,4,1.1,2.2,material(0xb52d25));
box(car,0,1.55,-.2,2.3,.8,1.8,mats.window);
for(const x of [-1.4,1.4])
 for(const z of [-.8,.8])
  cylinder(car,x,.35,z,.42,.3,mats.dark).rotation.z=Math.PI/2;
world.add(car);

// HABITANTES
const npcs=[];
function npc(x,z,color){
 const g=new THREE.Group();
 cylinder(g,0,.85,0,.4,1.5,material(color));
 sphere(g,0,1.85,0,.36,material(0xe0ae87));
 g.position.set(x,0,z);
 world.add(g);
 npcs.push({
  object:g,
  origin:new THREE.Vector3(x,0,z),
  phase:Math.random()*6.28,
  speed:.5
 });
}
npc(-12,20,0x2462a0);
npc(13,28,0x27854a);
npc(-15,-12,0xb34a35);
npc(18,45,0xe0bd36);
npc(-35,10,0x7149a1);

// ESTADO Y GUARDADO
const initial={
 money:500,seeds:3,harvest:0,cows:0,
 plots:[0,0,0],playerX:0,playerZ:12
};
let state={...initial};
try{
 const saved=JSON.parse(localStorage.getItem('ruizLifeSave'));
 if(saved)state={...initial,...saved};
}catch(e){}

player.position.set(state.playerX,0,state.playerZ);
for(let i=0;i<state.cows;i++)
 cow(-6+(i%4)*4,-3+Math.floor(i/4)*4);

let messageTimer;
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
}
function saveQuiet(){
 state.playerX=player.position.x;
 state.playerZ=player.position.z;
 state.plots=plots.map(p=>p.plantedAt);
 try{
  localStorage.setItem('ruizLifeSave',JSON.stringify(state));
 }catch(e){}
}
function saveGame(){
 saveQuiet();
 say('Partida guardada en este dispositivo.');
}

// CULTIVOS
function cropVisual(plot){
 const old=plot.object.getObjectByName('crop');
 if(old)plot.object.remove(old);
 if(!plot.plantedAt)return;
 const group=new THREE.Group();
 group.name='crop';
 const grown=Date.now()-plot.plantedAt>=30000;
 for(let i=0;i<5;i++){
  cylinder(group,(i-2)*.55,.55,0,.06,.8,material(0x438b37));
  if(grown)sphere(group,(i-2)*.55,1.1,0,.2,material(0xe0b84c));
 }
 plot.object.add(group);
}
plots.forEach((p,i)=>{
 p.plantedAt=state.plots[i]||0;
 cropVisual(p);
});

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
   cow(-6,-3);
   say('¡Compraste tu primera vaca!');
  }else if(state.cows===0){
   say('Necesitas $200 para comprar una vaca.');
  }else if(state.money>=10){
   state.money-=10;
   say('Alimentaste a tus vacas.');
  }else say('No tienes dinero para alimento.');
  updateHud();saveQuiet();return;
 }
 if(distance(player,car)<5){
  say('Conducción de vehículos próximamente.');
  return;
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

// BUCLE PRINCIPAL
const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const right=new THREE.Vector3();
const move=new THREE.Vector3();

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);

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
 player.position.addScaledVector(move,(running?9:5)*dt);
 if(move.length()>.05)player.rotation.y=Math.atan2(move.x,move.z);

 const target=new THREE.Vector3(player.position.x,player.position.y+1.4,player.position.z);
 const h=Math.cos(pitch)*camDistance;
 camera.position.set(
  target.x+Math.sin(yaw)*h,
  target.y+Math.sin(pitch)*camDistance,
  target.z+Math.cos(yaw)*h
 );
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
say('RUIZ LIFE 1.1: renovación gráfica.');
</script>
</body>
</html>`,{
 headers:{"content-type":"text/html;charset=UTF-8"}
 });
 }
};
