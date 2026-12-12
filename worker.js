

export default {
  async fetch() {
    const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>RUIZ LIFE 0.6</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;font-family:Arial;background:#9cc5df;touch-action:none}
canvas{display:block}
#top{position:fixed;z-index:5;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}
.pill{background:#203a37;color:white;border-radius:24px;padding:14px;font-weight:900;font-size:14px}
#hint{position:fixed;z-index:5;top:82px;left:50%;transform:translateX(-50%);background:#203a37;color:white;padding:13px 18px;border-radius:24px;font-weight:800;text-align:center;max-width:90%;font-size:14px}
#map{position:fixed;z-index:4;right:15px;top:145px;width:116px;height:116px;border:4px solid white;border-radius:50%;background:#526b4d;overflow:hidden}
#map:before,#map:after{content:"";position:absolute;background:#555b57}
#map:before{width:18px;height:100%;left:49px}
#map:after{height:18px;width:100%;top:49px}
#dot{position:absolute;z-index:2;width:10px;height:10px;border-radius:50%;background:#ffe47a;left:50%;top:50%;transform:translate(-50%,-50%)}
#joy{position:fixed;z-index:6;left:24px;bottom:34px;width:126px;height:126px;border:2px solid #ffffff88;border-radius:50%;background:#182b2b55;display:grid;place-items:center}
#knob{width:48px;height:48px;border-radius:50%;background:#e8eee0;border:3px solid white}
.controls{position:fixed;z-index:6;right:22px;bottom:42px;display:flex;flex-direction:column;gap:12px}
.ctrl{width:104px;height:86px;border-radius:26px;border:2px solid white;background:#14251f;color:white;font-size:16px;font-weight:900}
#speed{position:fixed;z-index:5;right:25px;bottom:235px;color:white;background:#203a37;border-radius:18px;padding:10px 14px;font-weight:900;display:none}
#toast{position:fixed;z-index:10;left:50%;bottom:190px;transform:translateX(-50%);background:#172b27;color:white;padding:10px 16px;border-radius:16px;display:none;font-weight:800}
</style>
</head>
<body>
<div id="top"><div class="pill">RUIZ LIFE · 0.6</div><div class="pill">📍 RUIZ, NAYARIT</div></div>
<div id="hint">Acércate al auto y pulsa SUBIR</div>
<div id="map"><div id="dot"></div></div>
<div id="speed">0 km/h</div>
<div id="joy"><div id="knob"></div></div>
<div class="controls">
<button class="ctrl" id="enter">SUBIR</button>
<button class="ctrl" id="action">↑</button>
</div>
<div id="toast"></div>
<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9cc5df);
scene.fog=new THREE.Fog(0x9cc5df,110,330);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe5f4ff,0x64734e,2));
const sun=new THREE.DirectionalLight(0xffffff,2.2);
sun.position.set(-35,65,25);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const grass=mat(0x78966b),road=mat(0x383d3b),side=mat(0xc8c3ad);
const line=mat(0xf4e59b),wood=mat(0x59402d),leaf=mat(0x174b2c);
const roof=mat(0x76513c),blue=mat(0x214b9a),skin=mat(0xb98560);
const red=mat(0xa94b38),glass=mat(0x8bb6bf,.35),tire=mat(0x17191a);

function box(w,h,d,x,y,z,m,parent=scene){
 let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;
 parent.add(o);return o;
}
function cyl(rt,rb,h,x,y,z,m,parent=scene,n=12){
 let o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);
 o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;
}

const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),grass);
ground.rotation.x=-Math.PI/2;ground.position.y=-.12;
ground.receiveShadow=true;scene.add(ground);

box(15,.12,330,0,-.03,0,road);
box(4,.14,330,-9.5,.01,0,side);
box(4,.14,330,9.5,.01,0,side);

for(let z=-155;z<165;z+=12)box(.22,.025,5,0,.06,z,line);

for(let z=-145;z<150;z+=20){
 for(let x of [-15,15]){
  cyl(.48,.65,3,x,1.5,z,wood);
  let crown=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),leaf);
  crown.position.set(x,4,z);crown.castShadow=true;scene.add(crown);
 }
}

function house(x,z,c){
 box(10,5,8,x,2.5,z,mat(c));
 box(11,.55,9,x,5.25,z,roof);
 box(1.2,2,.15,x,1,z-4.08,wood);
}
house(-25,-15,0xb5a98f);
house(25,-35,0xc2b59a);
house(-28,28,0xc1ad91);
house(29,18,0xb4a58a);

const player=new THREE.Group();
scene.add(player);
cyl(.55,.65,1.8,0,1,0,blue,player);
let head=new THREE.Mesh(new THREE.SphereGeometry(.48,14,12),skin);
head.position.y=2.15;head.castShadow=true;player.add(head);
player.position.set(-2,0,5);

const car=new THREE.Group();
scene.add(car);
box(3.1,.75,5.2,0,.75,0,red,car);
box(2.35,1.05,2.5,0,1.55,-.35,glass,car);

for(let x of [-1.65,1.65]){
 for(let z of [-1.65,1.65]){
  let w=cyl(.48,.48,.32,x,.48,z,tire,car,14);
  w.rotation.z=Math.PI/2;
 }
}
car.position.set(3,0,1);

const wheels=[];
car.traverse(o=>{
 if(o.geometry&&o.geometry.type==='CylinderGeometry')wheels.push(o);
});

let driving=false,speed=0,steer=0,joyX=0,joyY=0,keys={};
const hint=document.querySelector('#hint');
const enter=document.querySelector('#enter');
const action=document.querySelector('#action');
const speedEl=document.querySelector('#speed');
const toast=document.querySelector('#toast');

function notify(t){
 toast.textContent=t;toast.style.display='block';
 clearTimeout(notify.timer);
 notify.timer=setTimeout(()=>toast.style.display='none',1500);
}
function distance(){return player.position.distanceTo(car.position)}

function board(){
 if(!driving&&distance()<5){
  driving=true;player.visible=false;speed=0;
  hint.textContent='Conduces el auto · pulsa BAJAR para salir';
  enter.textContent='BAJAR';speedEl.style.display='block';
  notify('¡Ya estás conduciendo!');
 }else if(driving){
  driving=false;player.visible=true;
  player.position.set(car.position.x+2,0,car.position.z);
  speed=0;hint.textContent='Acércate al auto y pulsa SUBIR';
  enter.textContent='SUBIR';speedEl.style.display='none';
  notify('Has bajado del auto');
 }
}
enter.addEventListener('click',board);

action.addEventListener('click',()=>{
 if(driving)speed=Math.min(speed+3,28);
 else{
  player.position.x+=Math.sin(player.rotation.y)*1.2;
  player.position.z+=Math.cos(player.rotation.y)*1.2;
 }
});

function bindJoy(el){
 let active=false,id=null,rect;
 const knob=document.querySelector('#knob');
 function set(e){
  let dx=e.clientX-rect.left-rect.width/2;
  let dy=e.clientY-rect.top-rect.height/2;
  let L=Math.hypot(dx,dy),max=rect.width*.34;
  if(L>max){dx*=max/L;dy*=max/L}
  knob.style.transform='translate('+dx+'px,'+dy+'px)';
  joyX=dx/max;joyY=dy/max;
 }
 el.addEventListener('pointerdown',e=>{
  active=true;id=e.pointerId;rect=el.getBoundingClientRect();
  el.setPointerCapture(id);set(e);
 });
 el.addEventListener('pointermove',e=>{
  if(active&&e.pointerId===id)set(e);
 });
 function end(e){
  if(active&&e.pointerId===id){
   active=false;joyX=joyY=0;
   knob.style.transform='translate(0,0)';
  }
 }
 el.addEventListener('pointerup',end);
 el.addEventListener('pointercancel',end);
}
bindJoy(document.querySelector('#joy'));

addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
let last=performance.now();

function loop(now){
 requestAnimationFrame(loop);
 let dt=Math.min((now-last)/1000,.04);last=now;
 let forward=joyY<-.15||keys.w||keys.arrowup;
 let back=joyY>.15||keys.s||keys.arrowdown;
 let left=joyX<-.15||keys.a||keys.arrowleft;
 let right=joyX>.15||keys.d||keys.arrowright;

 if(driving){
  if(forward)speed+=18*dt;
  else if(back)speed-=22*dt;
  else speed*=Math.pow(.94,dt*60);
  speed=clamp(speed,-8,32);
  if(left)steer=clamp(steer+2.2*dt,-.65,.65);
  else if(right)steer=clamp(steer-2.2*dt,-.65,.65);
  else steer*=.9;
  car.rotation.y+=steer*(speed/18)*dt;
  car.position.x+=Math.sin(car.rotation.y)*speed*dt;
  car.position.z+=Math.cos(car.rotation.y)*speed*dt;
  for(let w of wheels)w.rotation.x+=speed*dt*1.4;
  speedEl.textContent=Math.round(Math.abs(speed)*3.6)+' km/h';
 }else{
  let v=7*dt;
  if(forward||back){
   let dir=forward?1:-1;
   player.position.x+=Math.sin(player.rotation.y)*v*dir;
   player.position.z+=Math.cos(player.rotation.y)*v*dir;
  }
  if(left)player.rotation.y+=2*dt;
  if(right)player.rotation.y-=2*dt;
  if(distance()<5)hint.textContent='Estás junto al auto · pulsa SUBIR';
  else hint.textContent='Camina hasta el auto y pulsa SUBIR';
 }

 let target=driving?
  new THREE.Vector3(car.position.x,2.2,car.position.z):
  new THREE.Vector3(player.position.x,1.4,player.position.z);
 let behind=driving?
  new THREE.Vector3(-Math.sin(car.rotation.y)*9,5.2,-Math.cos(car.rotation.y)*9):
  new THREE.Vector3(-Math.sin(player.rotation.y)*8,4.5,-Math.cos(player.rotation.y)*8);
 camera.position.lerp(target.clone().add(behind),.09);
 camera.lookAt(target);
 renderer.render(scene,camera);
}

camera.position.set(-2,5,14);
requestAnimationFrame(loop);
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
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }
};
