
export default {
  async fetch(request, env, ctx) {
    const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 0.5</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#8fc1df;font-family:system-ui,sans-serif;touch-action:none}
canvas{display:block;width:100%;height:100%}
#top{position:fixed;z-index:4;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}
.pill{background:#172b27dd;color:white;border:1px solid #ffffff66;border-radius:22px;padding:12px 16px;font-weight:800;letter-spacing:1px;font-size:13px}
#hint{position:fixed;z-index:4;top:67px;left:50%;transform:translateX(-50%);background:#172b27dd;color:white;border-radius:22px;padding:10px 16px;font-size:13px;font-weight:700;white-space:nowrap}
#map{position:fixed;z-index:4;right:14px;top:112px;width:112px;height:112px;border:3px solid white;border-radius:50%;background:#4c6847;overflow:hidden;box-shadow:0 3px 12px #0004}
#map:before,#map:after{content:"";position:absolute;background:#555b57}
#map:before{width:100%;height:13px;top:48px}
#map:after{height:100%;width:13px;left:48px}
#dot{position:absolute;z-index:2;width:8px;height:8px;background:#ffe36b;border-radius:50%;left:52px;top:52px}
#joy{position:fixed;z-index:5;left:22px;bottom:28px;width:124px;height:124px;border:2px solid #ffffff88;border-radius:50%;background:#14231d66;display:grid;place-items:center}
#knob{width:48px;height:48px;border-radius:50%;background:#e2e8d8;border:2px solid white;transform:translate(0,0)}
#buttons{position:fixed;z-index:5;right:18px;bottom:34px;display:flex;flex-direction:column;gap:10px}
button{border:2px solid white;border-radius:22px;background:#14231df0;color:white;font-weight:900;letter-spacing:.5px;min-width:96px;height:76px;font-size:15px;box-shadow:0 3px 10px #0003;touch-action:none}
button:active{transform:scale(.96);background:#315747}
#toast{position:fixed;z-index:8;left:50%;bottom:180px;transform:translateX(-50%);background:#111d;color:white;padding:10px 16px;border-radius:18px;font-weight:700;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}
#loading{position:fixed;inset:0;z-index:10;background:#8fc1df;display:grid;place-items:center;color:#18332e;font-weight:900;font-size:22px}
@media(min-width:700px){#joy{width:150px;height:150px}button{height:82px;min-width:110px}}
</style>
</head>
<body>
<div id="loading">RUIZ LIFE · CARGANDO…</div>
<div id="top"><div class="pill">RUIZ LIFE · 0.5</div><div class="pill">📍 RUIZ, NAYARIT</div></div>
<div id="hint">Camina hasta el auto y pulsa SUBIR</div>
<div id="map"><div id="dot"></div></div>
<div id="joy"><div id="knob"></div></div>
<div id="buttons"><button id="action">SUBIR</button><button id="jump">↑</button></div>
<div id="toast"></div>
<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91c5e5);
scene.fog=new THREE.Fog(0x91c5e5,100,330);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf6ff,0x526344,2));
const sun=new THREE.DirectionalLight(0xfff0cf,2.1);
sun.position.set(-45,90,35);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const grass=mat(0x668b56),road=mat(0x343a39),line=mat(0xf3e7a4);
const side=mat(0xc8c1ae),trunk=mat(0x60442b),leaf=mat(0x245b32);
const roof=mat(0x875448),blue=mat(0x2853a0),skin=mat(0xc58b61);
const red=mat(0xa74735),glass=mat(0x8bb4bd,.35),tire=mat(0x17191b);

function box(w,h,d,x,y,z,m,parent=scene){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;
 parent.add(o);return o;
}
function cyl(rt,rb,h,x,y,z,m,parent=scene){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,10),m);
 o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;
}

const floor=new THREE.Mesh(new THREE.PlaneGeometry(420,420),grass);
floor.rotation.x=-Math.PI/2;floor.position.y=-.08;
floor.receiveShadow=true;scene.add(floor);

box(14,.14,360,0,0,0,road);
box(300,.12,9,0,.01,-48,road);
box(300,.12,9,0,.01,48,road);

for(let z=-170;z<180;z+=12)box(.22,.025,5,0,.09,z,line);

for(let z=-165;z<170;z+=18){
 for(const x of [-10,10]){
  box(2,.18,360,x,-.01,0,side);
  cyl(.22,.32,2.5,x,1.35,z,trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.05,10,8),leaf);
  crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown);
 }
}

function house(x,z,color,shop=false){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 box(shop?8:7,3.2,6,0,1.6,0,mat(color),g);
 box(shop?8.5:7.5,.35,6.5,0,3.35,0,roof,g);
 box(1.4,1.7,.12,0,.85,3.06,mat(0x4b3328),g);
 for(const wx of [-2.2,2.2])box(1.15,1,.12,wx,2,3.07,glass,g);
 if(shop)box(4,.45,.15,0,2.8,3.15,mat(0xf0e5c8),g);
}

house(-23,-35,0xc4b18d,true);
house(23,-35,0xd6c5a7);
house(-23,28,0xb5c7a5);
house(23,28,0xd0b18f,true);
house(-23,90,0xcbbca0);
house(23,90,0xb9c5ad);

const player=new THREE.Group();scene.add(player);
cyl(.48,.55,1.45,0,.95,0,blue,player);
cyl(.36,.36,.62,0,2.02,0,skin,player);

const car=new THREE.Group();scene.add(car);
box(2.3,.75,4.2,0,.8,0,red,car);
box(1.75,.8,2,0,1.48,-.15,glass,car);
for(const x of [-1.18,1.18]){
 for(const z of [-1.35,1.35]){
  const w=cyl(.42,.42,.25,x,.45,z,tire,car);
  w.rotation.z=Math.PI/2;
 }
}
car.position.set(3,0,8);
car.rotation.y=Math.PI;

let driving=false,joyX=0,joyY=0,keys={},speed=0,carYaw=car.rotation.y;
const joy=document.querySelector('#joy');
const knob=document.querySelector('#knob');
const action=document.querySelector('#action');
const jump=document.querySelector('#jump');
const hint=document.querySelector('#hint');
const toast=document.querySelector('#toast');

function say(t){
 toast.textContent=t;toast.style.opacity=1;
 clearTimeout(say.timer);
 say.timer=setTimeout(()=>toast.style.opacity=0,1500);
}
function nearCar(){return player.position.distanceTo(car.position)<4.5}

action.addEventListener('click',()=>{
 if(!driving){
  if(nearCar()){
   driving=true;player.visible=false;
   action.textContent='BAJAR';
   hint.textContent='Conduce · usa el joystick';
   say('Te subiste al vehículo');
  }else say('Acércate al auto para subir');
 }else{
  driving=false;player.visible=true;
  player.position.set(car.position.x+2,0,car.position.z);
  action.textContent='SUBIR';
  hint.textContent='Camina hasta el auto y pulsa SUBIR';
  say('Te bajaste del vehículo');
 }
});

let joyId=null;
function joyStart(e){
 e.preventDefault();joyId=e.pointerId;
 joy.setPointerCapture(joyId);joyMove(e);
}
function joyMove(e){
 if(joyId!==e.pointerId)return;
 const r=joy.getBoundingClientRect();
 const cx=r.left+r.width/2,cy=r.top+r.height/2;
 const dx=e.clientX-cx,dy=e.clientY-cy;
 const L=Math.hypot(dx,dy),max=r.width*.34;
 const k=Math.min(1,max/(L||1));
 joyX=dx*k/max;joyY=dy*k/max;
 knob.style.transform=\`translate(\${dx*k}px,\${dy*k}px)\`;
}
function joyEnd(e){
 if(joyId!==e.pointerId)return;
 joyId=null;joyX=joyY=0;
 knob.style.transform='translate(0,0)';
}
joy.addEventListener('pointerdown',joyStart);
joy.addEventListener('pointermove',joyMove);
joy.addEventListener('pointerup',joyEnd);
joy.addEventListener('pointercancel',joyEnd);

addEventListener('keydown',e=>{
 keys[e.key.toLowerCase()]=true;
 if(e.key===' ')e.preventDefault();
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

jump.addEventListener('click',()=>{
 if(!driving)say('Salto disponible en la siguiente mejora');
 else say('Acelera con el joystick');
});

function update(dt){
 const forward=-(joyY||((keys.w||keys.arrowup)?-1:0)+((keys.s||keys.arrowdown)?1:0));
 const steer=joyX||((keys.a||keys.arrowleft)?-1:0)+((keys.d||keys.arrowright)?1:0);

 if(driving){
  speed+=(forward*18-speed*1.7)*dt;
  speed=THREE.MathUtils.clamp(speed,-7,22);
  carYaw-=steer*dt*(.9+Math.abs(speed)*.035);
  car.rotation.y=carYaw;
  car.position.x+=Math.sin(carYaw)*speed*dt;
  car.position.z+=Math.cos(carYaw)*speed*dt;
 }else{
  const move=new THREE.Vector3(steer,0,-forward);
  if(move.lengthSq()>0){
   move.normalize();
   player.position.x+=move.x*7*dt;
   player.position.z+=move.z*7*dt;
   player.rotation.y=Math.atan2(move.x,move.z);
  }
  player.position.x=THREE.MathUtils.clamp(player.position.x,-55,55);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-170,170);
 }
}

let last=performance.now();
function loop(now){
 const dt=Math.min((now-last)/1000,.04);last=now;
 update(dt);
 const target=driving?car:player;
 const offset=driving?new THREE.Vector3(0,6,-11):new THREE.Vector3(0,5,-9);
 const behind=offset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),target.rotation.y);
 const desired=target.position.clone().add(behind);
 camera.position.lerp(desired,.09);
 camera.lookAt(target.position.x,target.position.y+1.2,target.position.z+2);
 renderer.render(scene,camera);
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
document.querySelector('#loading').remove();
</script>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=UTF-8",
        "cache-control": "no-store"
      }
    });
  }
};
