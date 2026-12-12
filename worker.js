


export default {
  async fetch(request) {
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 0.6</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#9bc5df;font-family:Arial,sans-serif;touch-action:none}
canvas{display:block}
#hud{position:fixed;inset:0;pointer-events:none;color:white}
.pill{position:absolute;top:14px;padding:12px 15px;background:#172d29eF;border:1px solid #fff;border-radius:20px;font-weight:bold;font-size:13px}
#brand{left:12px}#place{right:12px}
#objective{position:absolute;top:70px;left:50%;transform:translateX(-50%);background:#172d29ed;padding:12px 17px;border-radius:25px;font-weight:bold;font-size:13px;white-space:nowrap}
#map{position:absolute;right:13px;top:125px;width:112px;height:112px;border:3px solid white;border-radius:50%;background:#536c4c;overflow:hidden}
#map:before{content:"";position:absolute;left:45%;width:12%;height:100%;background:#62645e}
#map:after{content:"";position:absolute;top:45%;height:12%;width:100%;background:#62645e}
#dot{position:absolute;z-index:2;left:49%;top:49%;width:8px;height:8px;background:#ffe477;border-radius:50%}
#stats{position:absolute;left:12px;top:125px;background:#172d29dd;border-radius:12px;padding:9px;font-size:12px;font-weight:bold;line-height:1.8}
#prompt{display:none;position:absolute;left:50%;bottom:175px;transform:translateX(-50%);background:#172d29ed;border:2px solid white;padding:12px 17px;border-radius:22px;font-weight:bold;white-space:nowrap}
#joy{position:absolute;left:20px;bottom:28px;width:120px;height:120px;border:2px solid #ffffff99;border-radius:50%;background:#172d2955;pointer-events:auto}
#stick{position:absolute;left:37px;top:37px;width:42px;height:42px;background:#e9eddf;border:3px solid white;border-radius:50%}
.controls{position:absolute;right:18px;bottom:28px;display:flex;flex-direction:column;gap:10px;pointer-events:auto}
button{width:100px;height:65px;border:2px solid white;border-radius:20px;background:#172d29;color:white;font-weight:bold;font-size:14px}
#toast{display:none;position:absolute;top:115px;left:50%;transform:translateX(-50%);background:white;color:#172d29;padding:12px;border-radius:12px;font-weight:bold}
</style>
</head>
<body>
<div id="hud">
<div id="brand" class="pill">RUIZ LIFE · 0.6</div>
<div id="place" class="pill">📍 RUIZ, NAYARIT</div>
<div id="objective">Explora el nuevo barrio</div>
<div id="stats">💵 $5,000 MXN<br>❤️ 100% &nbsp; 🍔 100%<br>💧 100%</div>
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

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc5df);
scene.fog = new THREE.Fog(0x9bc5df,100,330);

const camera = new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,600);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf5ff,0x59634b,2));
const sun = new THREE.DirectionalLight(0xffedc7,2.4);
sun.position.set(-60,100,50);
sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

function material(color,roughness=0.9){
 return new THREE.MeshStandardMaterial({color:color,roughness:roughness});
}
const grass=material(0x718e5e);
const asphalt=material(0x343a39);
const pavement=material(0xc9c2ad);
const cream=material(0xe9dfb7);
const brown=material(0x63472f);
const green=material(0x174b2c);
const windowMat=material(0x91b8c2,0.35);

function block(w,h,d,x,y,z,m){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 o.receiveShadow=true;
 scene.add(o);
 return o;
}
function cylinder(r1,r2,h,x,y,z,m){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 scene.add(o);
 return o;
}

// Terreno y calles
const floor=new THREE.Mesh(new THREE.PlaneGeometry(420,420),grass);
floor.rotation.x=-Math.PI/2;
floor.position.y=-0.1;
floor.receiveShadow=true;
scene.add(floor);

block(18,.12,360,0,0,0,asphalt);
block(2.5,.14,360,-10.3,.01,0,pavement);
block(2.5,.14,360,10.3,.01,0,pavement);

block(260,.12,14,0,0,-52,asphalt);
block(260,.14,2,0,.01,-61,pavement);
block(260,.14,2,0,.01,-43,pavement);

for(let z=-170;z<175;z+=10){
 block(.16,.025,3,0,.08,z,cream);
}

for(const x of [-48,48]){
 block(10,.12,300,x,0,-10,asphalt);
 block(2,.14,300,x-6,.01,-10,pavement);
 block(2,.14,300,x+6,.01,-10,pavement);
}

// Casas y comercios
const houseColors=[
 0xd8c69f,0xe0d4bd,0xc88f78,0xd5d0b8,0xb9c7b2,0xe7d8c2
];
function house(x,z,index,shop){
 const w=shop?15:12;
 const d=shop?13:11;
 const h=shop?5.2:4.2;
 block(w,h,d,x,h/2,z,material(houseColors[index%houseColors.length]));
 block(w+.35,.35,d+.35,x,h+.12,z,material(0x86664a));
 block(2.2,2.8,.16,x,h/2-.6,z-d/2-.1,brown);
 block(1.8,1.4,.15,x-w*.28,h*.63,z-d/2-.11,windowMat);
 block(1.8,1.4,.15,x+w*.28,h*.63,z-d/2-.11,windowMat);
 if(shop){
  block(w*.9,.7,.25,x,h*.62,z-d/2-.3,material(0x91483b));
  block(1.4,1.5,.2,x,h*.28,z-d/2-.32,brown);
 }
}
for(let z=-130;z<=130;z+=32){
 house(-27,z,Math.abs(z/32),false);
 house(27,z,Math.abs(z/32)+2,false);
 house(-68,z,3,false);
 house(68,z,4,false);
}

// Plaza del pueblo
block(48,.18,40,-95,.02,-60,material(0xc8bda5));
cylinder(5,5,.4,-95,.35,-60,material(0xa5ad94));
cylinder(.25,.35,3,-95,1.8,-60,brown);
cylinder(3.2,3.2,.25,-95,3.45,-60,material(0x8b4937));

for(let a=0;a<8;a++){
 const angle=a*Math.PI/4;
 const x=-95+Math.cos(angle)*5;
 const z=-60+Math.sin(angle)*5;
 const bench=block(2,.55,.35,x,.8,z,brown);
 bench.rotation.y=-angle;
}

// Iglesia
block(13,10,10,-95,5,-91,material(0xe0d6c5));
block(3,5,1,-95,2.5,-85.7,brown);
cylinder(1.1,1.1,5,-95,13,-91,material(0xbcae91));
cylinder(1.3,1.3,.35,-95,15.5,-91,material(0x9b6247));

// Árboles
function tree(x,z,s){
 cylinder(.35*s,.5*s,3*s,x,1.5*s,z,brown);
 const crown=new THREE.Mesh(
  new THREE.SphereGeometry(1.8*s,12,10),green
 );
 crown.position.set(x,4*s,z);
 crown.castShadow=true;
 scene.add(crown);
}
for(let z=-165;z<=165;z+=15){
 tree(-14,z,.8);
 tree(14,z,.8);
 tree(-40,z,1);
 tree(40,z,1);
}
for(let x=-115;x<-65;x+=12){
 tree(x,-38,.85);
 tree(x,-82,.85);
}

// Tienda
house(-27,-20,2,true);

// Personaje
const player=new THREE.Group();
scene.add(player);
const body=new THREE.Mesh(
 new THREE.CapsuleGeometry(.62,1,4,8),material(0x234a91)
);
body.position.y=1.15;
body.castShadow=true;
player.add(body);
const head=new THREE.Mesh(
 new THREE.SphereGeometry(.43,14,12),material(0xb9855d)
);
head.position.y=2.25;
head.castShadow=true;
player.add(head);
player.position.set(0,0,16);

// Camioneta
const car=new THREE.Group();
scene.add(car);
function carPart(w,h,d,x,y,z,m){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);
 o.castShadow=true;
 o.receiveShadow=true;
 car.add(o);
}
const red=material(0x9e4434);
const black=material(0x171a1a);
carPart(3.2,.85,5.7,0,.95,0,red);
carPart(2.7,1.15,2.3,0,1.85,-.7,windowMat);
for(const x of [-1.65,1.65]){
 for(const z of [-1.8,1.8]){
  const wheel=new THREE.Mesh(
   new THREE.CylinderGeometry(.48,.48,.28,16),black
  );
  wheel.rotation.z=Math.PI/2;
  wheel.position.set(x,.55,z);
  car.add(wheel);
 }
}
car.position.set(3,0,10);

// Controles
let driving=false;
let running=false;
let moveX=0;
let moveY=0;
let joyActive=false;
let joyCenter={x:0,y:0};
let keys={};
let toastTimer;

const prompt=document.getElementById('prompt');
const toast=document.getElementById('toast');
const objective=document.getElementById('objective');
const stick=document.getElementById('stick');

function notify(message){
 toast.textContent=message;
 toast.style.display='block';
 clearTimeout(toastTimer);
 toastTimer=setTimeout(function(){
  toast.style.display='none';
 },2200);
}
function distance(a,b){
 return a.position.distanceTo(b.position);
}
function interact(){
 if(driving){
  driving=false;
  player.visible=true;
  player.position.copy(car.position);
  player.position.x+=3;
  notify('Te bajaste de la camioneta');
  return;
 }
 if(distance(player,car)<5){
  driving=true;
  player.visible=false;
  notify('Subiste a la camioneta');
  return;
 }
 if(Math.abs(player.position.x+27)<8 &&
    Math.abs(player.position.z+20)<8){
  notify('Tienda: compras disponibles próximamente');
  return;
 }
 if(distance(player,new THREE.Vector3(-95,0,-60))<20){
  notify('Llegaste a la plaza de Ruiz');
  return;
 }
 notify('Acércate a la camioneta, tienda o plaza');
}
document.getElementById('action').addEventListener('click',interact);

const joy=document.getElementById('joy');
joy.addEventListener('pointerdown',function(e){
 joyActive=true;
 joy.setPointerCapture(e.pointerId);
 const r=joy.getBoundingClientRect();
 joyCenter={x:r.left+r.width/2,y:r.top+r.height/2};
 setJoy(e);
});
joy.addEventListener('pointermove',function(e){
 if(joyActive)setJoy(e);
});
function setJoy(e){
 let dx=e.clientX-joyCenter.x;
 let dy=e.clientY-joyCenter.y;
 const length=Math.hypot(dx,dy);
 const max=42;
 if(length>max){
  dx=dx/length*max;
  dy=dy/length*max;
 }
 moveX=dx/max;
 moveY=dy/max;
 stick.style.transform='translate('+dx+'px,'+dy+'px)';
}
function stopJoy(){
 joyActive=false;
 moveX=0;
 moveY=0;
 stick.style.transform='translate(0,0)';
}
joy.addEventListener('pointerup',stopJoy);
joy.addEventListener('pointercancel',stopJoy);

document.getElementById('run').addEventListener('pointerdown',function(){
 running=true;
});
document.getElementById('run').addEventListener('pointerup',function(){
 running=false;
});
document.getElementById('run').addEventListener('pointercancel',function(){
 running=false;
});

addEventListener('keydown',function(e){
 keys[e.key.toLowerCase()]=true;
 if(e.key.toLowerCase()==='e')interact();
 if(e.key==='Shift')running=true;
});
addEventListener('keyup',function(e){
 keys[e.key.toLowerCase()]=false;
 if(e.key==='Shift')running=false;
});

// Cámara y movimiento
let last=performance.now();
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.04);
 last=now;

 let ix=moveX+(keys.d?1:0)-(keys.a?1:0);
 let iz=moveY+(keys.s?1:0)-(keys.w?1:0);
 const length=Math.hypot(ix,iz);
 if(length>1){ix/=length;iz/=length;}

 const speed=running?12:7;

 if(driving){
  car.position.x+=ix*speed*dt;
  car.position.z+=iz*speed*dt;
  car.position.x=THREE.MathUtils.clamp(car.position.x,-120,120);
  car.position.z=THREE.MathUtils.clamp(car.position.z,-175,175);
  if(length>.1)car.rotation.y=Math.atan2(ix,iz);

  camera.position.lerp(
   new THREE.Vector3(car.position.x,car.position.y+7,car.position.z+12),.09
  );
  camera.lookAt(car.position.x,1,car.position.z-3);
  objective.textContent='Conduciendo · pulsa INTERACTUAR para bajar';
 }else{
  player.position.x+=ix*speed*dt;
  player.position.z+=iz*speed*dt;
  player.position.x=THREE.MathUtils.clamp(player.position.x,-125,125);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-180,180);
  if(length>.1)player.rotation.y=Math.atan2(ix,iz);

  camera.position.lerp(
   new THREE.Vector3(player.position.x,player.position.y+5.2,player.position.z+9),.09
  );
  camera.lookAt(player.position.x,1.2,player.position.z-2);
  objective.textContent='Explora el barrio · encuentra la plaza y la tienda';
 }

 const nearCar=distance(player,car)<5;
 const nearShop=Math.abs(player.position.x+27)<8 &&
                Math.abs(player.position.z+20)<8;
 if(!driving && (nearCar||nearShop)){
  prompt.style.display='block';
  prompt.textContent=nearCar?'Pulsa INTERACTUAR para SUBIR':'Pulsa INTERACTUAR en la tienda';
 }else{
  prompt.style.display='none';
 }

 document.getElementById('dot').style.transform=
  'translate('+Math.max(-25,Math.min(25,player.position.x/5))+'px,'+
  Math.max(-25,Math.min(25,player.position.z/8))+'px)';

 renderer.render(scene,camera);
}
camera.position.set(0,6,25);
camera.lookAt(0,1,10);
requestAnimationFrame(animate);

addEventListener('resize',function(){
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
