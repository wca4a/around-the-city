'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
const touchWalkTargets=[null,null];
function setTouchWalkTarget(x,y){if(modalOpen()||map||scene==='subway'||vehicle||themeParkRide||(scene==='inside'&&currentBuilding?.name==='Stunt show'&&stuntWatching)||(scene==='inside'&&currentBuilding?.name==='Football stadium'&&footballSpectating))return;touchWalkTargets[secondTurn?1:0]={x,y,scene,room:currentBuilding,stuck:0};audioStart()}
function touchPointToWorld(x,y,width,height){const wide=scene==='inside'&&['Golf course','Horse racing fair','Touch a Truck'].includes(currentBuilding.name);const scale=scene==='inside'?Math.min(width/(wide?1060:860),height/700)*(viewZoom/1.6):Math.min(1,width/650+.2)*viewZoom;const cx=scene==='inside'&&viewZoom<=1.6?(wide?530:430):p.x,cy=scene==='inside'&&viewZoom<=1.6?340:p.y;return {x:cx+(x-width/2)/scale,y:cy+(y-height/2)/scale}}
canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;if(modalOpen())return;e.preventDefault();const r=canvas.getBoundingClientRect(),screenX=(e.clientX-r.left)*W/r.width,screenY=(e.clientY-r.top)*H/r.height,width=twoPlayers?W/2:W;const choose=()=>{const point=touchPointToWorld(screenX%width,screenY,width,H);setTouchWalkTarget(point.x,point.y)};if(twoPlayers&&screenX>=width)asPlayerTwo(choose);else choose()});
function modalOpen(){return [...document.querySelectorAll('dialog')].some(d=>d.open)}
const $=s=>document.querySelector(s),keys={},WORLD={w:3600,h:2600,river:3000};
let shopDestination='';
try{shopDestination=localStorage.getItem('around-city-destination')||''}catch{}
let viewZoom=1.6;
try{viewZoom=Math.max(.8,Math.min(3,Number(localStorage.getItem('around-city-zoom'))||1.6))}catch{}
let W,H,zoom=1,map=false,last=0,time=0,scene='city',vehicle=null,near=null,trip=0,currentBuilding=null,moving=false,travel=null,flash=0,toastTimer=0,stepTimer=0;
const p={x:520,y:560,phase:0},cam={x:520,y:560},visited=new Set(),particles=[];
let stuntWatching=false,stuntDriver=null;
let subwayDwell=0,subwayReadyTime=0;let destinationPlayer=1;let twoPlayers=false,secondTurn=false;let playerTwo={x:570,y:560,phase:0,scene:'city',vehicle:null,near:null,trip:0,currentBuilding:null,moving:false,travel:null,busJourney:null,boatJourney:null,derbyRace:null,playgroundRide:null,busPickup:null,lastBus:null,themeParkRide:null};let playerOneView=null;
function playerSnapshot(){return {...p,scene,vehicle,near,trip,currentBuilding,moving,travel,busJourney,boatJourney,derbyRace,playgroundRide,busPickup,lastBus,shopDestination,themeParkRide,subwayDwell,subwayReadyTime,buildingFloor,elevatorTrip,footballSpectating,footballRun,footballShot,footballBoxMode,stuntDriver,stuntWatching}}
function loadPlayer(s){Object.assign(p,{x:s.x,y:s.y,phase:s.phase});scene=s.scene;stuntWatching=!!s.stuntWatching;stuntDriver=s.stuntDriver||null;footballBoxMode=s.footballBoxMode||'';footballSpectating=!!s.footballSpectating;footballRun=!!s.footballRun;footballShot=s.footballShot||null;buildingFloor=s.buildingFloor||1;elevatorTrip=s.elevatorTrip||null;subwayDwell=s.subwayDwell||0;subwayReadyTime=s.subwayReadyTime||0;vehicle=s.vehicle;near=s.near;trip=s.trip;currentBuilding=s.currentBuilding;moving=s.moving;travel=s.travel;busJourney=s.busJourney;boatJourney=s.boatJourney;derbyRace=s.derbyRace;playgroundRide=s.playgroundRide;busPickup=s.busPickup||null;lastBus=s.lastBus||null;themeParkRide=s.themeParkRide||null;if(s.shopDestination!==undefined)shopDestination=s.shopDestination;}
function asPlayerTwo(fn){const first=playerSnapshot();playerOneView=first;const oldKeys={...keys};loadPlayer(playerTwo);secondTurn=true;keys.ArrowUp=!!oldKeys.w;keys.ArrowDown=!!oldKeys.s;keys.ArrowLeft=!!oldKeys.a;keys.ArrowRight=!!oldKeys.d;keys.w=keys.a=keys.s=keys.d=false;try{fn();playerTwo=playerSnapshot()}finally{loadPlayer(first);secondTurn=false;Object.assign(keys,oldKeys);playerOneView=null}}
function toggleTwoPlayers(){twoPlayers=!twoPlayers;releaseKeys();if(twoPlayers){playerTwo={...playerSnapshot(),x:p.x+45,y:p.y+25,stuntWatching:false,stuntDriver:null,footballBoxMode:'',footballSpectating:false,footballRun:false,footballShot:null,vehicle:null,travel:null,busJourney:null,boatJourney:null,derbyRace:null,playgroundRide:null,busPickup:null,lastBus:null,themeParkRide:null}}$('#two-players').textContent=twoPlayers?'👥 Two players on':'👥 Play two players';notify(twoPlayers?'Player 1: arrows + E. Player 2: WASD + F. H / G to honk.':'One player mode');updateUI()}
function drawOtherPlayer(){if(!twoPlayers)return;const other=secondTurn?playerOneView:playerTwo;if(!other||other.scene!==scene||(scene==='inside'&&other.currentBuilding!==currentBuilding))return;if(other.themeParkRide)return;if(scene==='inside'&&currentBuilding.name==='Stunt show'&&other.stuntDriver){drawStuntDriver(other.stuntDriver,other.x,other.y,secondTurn?'1':'2');return;}if(scene==='inside'&&currentBuilding.name==='Stunt show'&&other.stuntWatching){drawFootballSpectator(other.x,other.y,'#b5d5ab');return}if(scene==='inside'&&currentBuilding.name==='Football stadium'&&other.footballBoxMode)return;if(scene==='inside'&&currentBuilding.name==='Football stadium'&&other.footballSpectating){drawFootballSpectator(other.x,other.y,'#b5d5ab');text(secondTurn?'1':'2',other.x,other.y-49,14,'#267cb6');return}if(atMonsterStadium(other)&&other.y===480&&other.x===(secondTurn?430:480))drawFootballSpectator(other.x,other.y,'#b5d5ab');
else if(!other.vehicle)person(other.x,other.y,other.phase,false,'#b5d5ab');else person(other.x,other.y-10,other.phase,false,'#b5d5ab');text(secondTurn?'1':'2',other.x,other.y-49,14,'#267cb6')}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const monsterStadiumName='Monster truck stadium';
const buildings=[
{x:2700,y:360,w:250,h:100,name:monsterStadiumName,color:'#a7c3ce'},
{x:1510,y:2100,w:200,h:150,name:'Soda bar',color:'#e9b6cd'},
{x:1040,y:1920,w:180,h:100,name:'Stunt show',color:'#d5c0dc'},
{x:2700,y:1280,w:260,h:100,name:'Baseball stadium',color:'#b5d5ab'},
{x:1750,y:1920,w:300,h:100,name:'Football stadium',color:'#b5d5ab'},
{x:80,y:800,w:150,h:180,name:'Maple Apartments',color:'#c9a084'},
{x:80,y:1430,w:150,h:180,name:'Skyline Hotel',color:'#a7bbc3'},
{x:1200,y:35,w:250,h:120,name:'Park Apartments',color:'#b89780'},
{x:2360,y:1920,w:200,h:140,name:'Glass Building',color:'#b9d8e7'},
{x:1040,y:800,w:130,h:180,name:'Phone shop',color:'#aacbd4'},
{x:80,y:2250,w:160,h:140,name:'Nintendo store',color:'#d96359'},
{x:1260,y:1950,w:240,h:170,name:'Apple orchard',color:'#b7d3a4'},
{x:750,y:2100,w:250,h:180,name:'Spy lab',color:'#b9a0cf'},
{x:2440,y:2100,w:250,h:190,name:'School',color:'#efd27d'},
{x:1750,y:1270,w:220,h:140,name:'Touch a Truck',color:'#e5c870'},
{x:1040,y:1300,w:130,h:140,name:'Airport',color:'#a6cde1'},
{x:1040,y:200,w:200,h:170,name:'Horse racing fair',color:'#d8c875'},
{x:80,y:1230,w:200,h:170,name:'Golf course',color:'#b7d3a4'},
{x:80,y:150,w:160,h:170,name:'Golf cart track',color:'#c6d8b5'},
{x:2440,y:1270,w:230,h:140,name:'Trampoline park',color:'#c6d8cb'},
{x:1200,y:1270,w:250,h:140,name:'Theme park',color:'#e9c6ac'},
{x:750,y:1270,w:200,h:150,name:'Delivery house',color:'#d8cab5'},
{x:1200,y:820,w:250,h:190,name:'Police station',color:'#bdcddd'},
{x:280,y:190,w:150,h:260,name:'The skinny tower',color:'#e8ddbd'},
{x:750,y:240,w:220,h:170,name:'Café',color:'#e5c9bb'},
{x:280,y:850,w:230,h:160,name:'Library',color:'#d8e0c8'},
{x:800,y:820,w:220,h:190,name:'Garage',color:'#d3dde0'},
{x:1300,y:220,w:190,h:210,name:'Art studio',color:'#e3d6e1'},
{x:1840,y:210,w:240,h:220,name:'Bakery',color:'#e9c6ac'},
{x:2440,y:260,w:230,h:170,name:'Post office',color:'#c6d4dc'},
{x:1790,y:850,w:240,h:190,name:'Music shop',color:'#ddd0df'},
{x:2430,y:820,w:220,h:230,name:'Museum',color:'#e4d6b6'},
{x:280,y:1510,w:240,h:200,name:'Flower shop',color:'#d8dcb8'},
{x:900,y:1550,w:260,h:180,name:'Fire station',color:'#e3bcb0'},
{x:1790,y:1530,w:230,h:200,name:'Toy shop',color:'#d0dccb'},
{x:2430,y:1510,w:230,h:180,name:'Lighthouse',color:'#d7e0dd'},
{x:1200,y:1510,w:240,h:190,name:'Car store',color:'#c8dbe5'},
{x:1810,y:2100,w:240,h:180,name:'Bank',color:'#cbd3c0'},
{x:280,y:2100,w:220,h:190,name:'Bookshop',color:'#e4cbb5'},
{x:1000,y:2100,w:220,h:190,name:'Observatory',color:'#d3d5e5'},
{x:2450,y:2070,w:260,h:190,name:'Station café',color:'#e5c9bb'}];
const docks=[{x:2940,y:780,name:'Market dock'},{x:2940,y:1870,name:'South dock'}];
const cars=[{x:590,y:550,type:'little car',color:'#e3b85e'},{x:900,y:560,type:'bus',color:'#c7d2b0'},{x:600,y:1080,type:'bicycle',color:'#c9b4d6'},{x:1180,y:560,type:'truck',color:'#aacbd4'},{x:3080,y:780,type:'boat',color:'#e2ba9d',dock:0},{x:2160,y:550,type:'taxi',color:'#e5c870'},{x:1400,y:1810,type:'fire engine',color:'#d89a85'},{x:2110,y:1810,type:'scooter',color:'#b7cec5'},{x:2800,y:1150,type:'little car',color:'#b5c9de'},{x:520,y:610,type:'motorcycle',color:'#c48c73'},{x:2010,y:1170,type:'motorcycle',color:'#9dbcc4'},{x:1320,y:1120,type:'police car',color:'#e5e9e8'},{x:2280,y:1830,type:'police car',color:'#e5e9e8'}].map(v=>({...v,speed:0,phase:0,face:1,tilt:0}));
// Interior vehicles are the same objects that later appear on city streets.
for(const room of ['Garage','Fire station']){
  cars.push({x:270,y:260,type:room==='Garage'?'truck':'fire engine',color:'#d7b09a',room,speed:0,phase:0,face:1,tilt:0});
  cars.push({x:550,y:260,type:'little car',color:'#e3b85e',room,speed:0,phase:0,face:1,tilt:0});
}
cars.push({x:270,y:430,type:'golf cart',color:'#c6d8b5',room:'Golf cart track',speed:0,phase:0,face:1,tilt:0});
cars.push({x:190,y:430,type:'golf cart',color:'#e5c870',room:'Golf cart track',speed:0,phase:0,face:1,tilt:0});
for(const [x,color] of [[300,'#535f6c'],[560,'#687b68']])cars.push({x,y:290,room:'Spy lab',type:'spy truck',color,speed:0,phase:0,face:1});
cars.push({x:430,y:270,room:'Post office',type:'mail truck',color:'#e8e9e3',speed:0,phase:0,face:1});
cars.push({x:2650,y:540,type:'mail truck',color:'#e8e9e3',speed:0,phase:0,face:1});
cars.push({x:1300,y:1150,type:'limousine',color:'#ecebe5',speed:0,phase:0,face:1,tilt:0});
for(const owner of [1,2])cars.push({x:1000+(owner-1)*220,y:560,type:'double decker bus',pickupOwner:owner,color:owner===1?'#c95c55':'#83b6cf',speed:0,phase:0,face:1,tilt:0});
cars.push({x:1640,y:1120,type:'trolleybus',color:'#b5cbb9',speed:0,phase:0,face:1,tilt:0});
cars.push({x:430,y:350,type:'police motorcycle',color:'#e5e9e8',room:'Police station',speed:0,phase:0,face:1,tilt:0});
cars.push({x:2280,y:1120,type:'police motorcycle',color:'#e5e9e8',speed:0,phase:0,face:1,tilt:0});
cars.push({x:530,y:390,type:'police car',color:'#e5e9e8',room:'Police station',speed:0,phase:0,face:1,tilt:0});
cars.push({x:430,y:340,type:'motorcycle',color:'#c48c73',room:'Garage',speed:0,phase:0,face:1,tilt:0});
function positionVehicleForDriving(v){if(v.type==='boat'){v.dock=0;p.x=docks[0].x+140;p.y=docks[0].y;notify('Your boat is at Market dock. Sail with the arrows!')}else if(v.type==='train'){trip=stations.findIndex(s=>s.name==='West tunnel station');scene='subway';travel=null;subwayDwell=20;subwayCabin=true;subwaySeat=1;p.x=stations[trip].x;p.y=stations[trip].y;v.room='Underground subway';notify('Your subway car is underground! Choose a seat and use Ride to travel.')}v.x=p.x;v.y=p.y;if(['bus','taxi','trolleybus','double decker bus','limousine'].includes(v.type))parkBusOnRoad(v)}
function driveOutside(){scene='city';vehicle.room=null;Object.assign(p,door(currentBuilding.name));p.y+=30;vehicle.x=p.x;vehicle.y=p.y;positionVehicleForDriving(vehicle);vehicle.speed=0;if(vehicle.id)saveOwnedCars();flash=.2;sound('door');notify(vehicle.type==='boat'?'Boat launched at Market dock! Use arrows to sail.':vehicle.type==='train'?'Your subway car is underground! Choose a seat, then click Ride to travel.':'Your '+vehicle.type+' is out! Keep driving around the city.');}
const stations=[{x:1080,y:470,name:'Market station'},{x:550,y:1200,name:'Park station'},{x:2840,y:1080,name:'River station'},{x:2190,y:1800,name:'Toy town station'},{x:1450,y:2330,name:'Starlight station'},{x:180,y:2400,name:'West tunnel station'},{x:2820,y:2400,name:'East tunnel station'},{x:1125,y:1450,name:'Airport station'}];
const npcs=[
{name:'Pip',color:'#b4c9a0',path:[[480,690],[1080,690]],speed:35},
{name:'Bea',color:'#d7ae92',path:[[1820,490],[2130,490]],speed:30},
{name:'Lou',color:'#a6becb',path:[[270,1060],[530,1060]],speed:26},
{name:'Kit',color:'#d1b2cc',path:[[1200,480],[1490,480]],speed:32},
{name:'Bo',color:'#ddc16e',path:[[2300,1210],[2870,1210]],speed:37},
{name:'Rae',color:'#bacda7',path:[[150,1810],[500,1810]],speed:28},
{name:'Max',color:'#b4bfd8',path:[[1720,1830],[2090,1830]],speed:33},
{name:'Wren',color:'#c9b59a',path:[[1110,2400],[1560,2400]],speed:24}].map(n=>({...n,x:n.path[0][0],y:n.path[0][1],target:1,phase:0}));
const quests=[
{title:'A little helping hand',detail:'Find Pip by Doodle Park and press E to say hello.',target:()=>npcs[0],event:'talk:Pip',done:'Pip: Bea at the bakery needs a delivery helper!'},
{title:'Special delivery',detail:'Enter the Bakery to pick up a warm bread parcel.',target:()=>door('Bakery'),event:'enter:Bakery',done:'One warm parcel! Take it to Lou at the Library.'},
{title:'Bread for a bookworm',detail:'Enter the Library to deliver Bea’s bread.',target:()=>door('Library'),event:'enter:Library',done:'Lou: Thank you! Now help our bus visit three stops.'},
{title:'The little bus route',detail:'Drive a bus to Market, Park, and River stations. Stop close to each green M.',target:()=>stations[[0,1,2].find(i=>!busStops.has(i))??0],event:'bus',done:'Three stops visited! Time for an adventure on the river.'},
{title:'River explorer',detail:'Board a boat at a dock and sail through all three golden river rings.',target:()=>vehicle?.type==='boat'?buoys.find(b=>!b.collected)??docks[0]:docks[0],event:'river',done:'River explored! Kit has one last idea for the sketchbook.'},
{title:'A view worth drawing',detail:'Visit the skinny tower, then enter the Art studio to finish your city sketchbook.',target:()=>door(towerSeen?'Art studio':'The skinny tower'),event:'sketch',done:'Your city sketchbook is complete. Keep exploring—there’s a whole city to enjoy!'}];
let questIndex=0,towerSeen=false;const busStops=new Set(),buoys=[{x:3230,y:620},{x:3420,y:1280},{x:3180,y:2100}];
try{const saved=JSON.parse(localStorage.getItem('around-city-quests-v2')||'null');if(saved){questIndex=Math.max(0,Math.min(6,saved.questIndex||0));(saved.busStops||[]).forEach(i=>busStops.add(i));towerSeen=!!saved.towerSeen;buoys.forEach((b,i)=>b.collected=!!saved.buoys?.[i])}}catch{}
function save(){try{localStorage.setItem('around-city-quests-v2',JSON.stringify({questIndex,busStops:[...busStops],towerSeen,buoys:buoys.map(b=>!!b.collected)}))}catch{}}
function door(name){if(name==='Horse parking lot')name='Horse racing fair';if(name==='Airport terminal')name='Airport';const b=buildings.find(b=>b.name===name)||buildings.find(b=>b.name==='Theme park');return {x:b.x+b.w/2,y:b.y+b.h+40}}
const action=$('#action'),ride=$('#ride');
function resize(){W=innerWidth;H=$('main').clientHeight;canvas.width=W*devicePixelRatio;canvas.height=H*devicePixelRatio;c.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}addEventListener('resize',resize);resize();
// All audio is synthesized locally, with no downloads or microphone access.
let audio=null,engine=null,engineGain=null,muted=false;
function audioStart(){if(muted)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();engine=audio.createOscillator();engineGain=audio.createGain();engine.type='triangle';engineGain.gain.value=0;engine.connect(engineGain);engineGain.connect(audio.destination);engine.start()}if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(freq,duration=.12,type='sine',volume=.05,delay=0,end=freq){if(!audio||muted)return;const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),at+duration);g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(volume,at+.015);g.gain.exponentialRampToValueAtTime(.001,at+duration);o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+duration+.03)}
function sound(kind){audioStart();if(kind==='door'){tone(170,.14,'triangle',.05,0,90);tone(270,.12,'sine',.025,.1)}else if(kind==='board'){tone(90,.16,'triangle',.05,0,180)}else if(kind==='bell'){tone(880,.45,'sine',.055);tone(1320,.3,'sine',.025,.05)}else if(kind==='talk'){tone(440,.09);tone(550,.12,'sine',.04,.1)}else if(kind==='success'){[523,659,784,1047].forEach((f,i)=>tone(f,.25,'sine',.055,i*.12))}else if(kind==='subway'){tone(660,.3);tone(520,.3,'sine',.04,.35)}else if(kind==='step')tone(90,.045,'triangle',.022,0,45);else if(kind==='horn'){if(vehicle?.type==='bicycle'||vehicle?.type==='scooter')sound('bell');else{tone(vehicle?.type==='boat'?130:220,.3,'sawtooth',.022);tone(vehicle?.type==='boat'?195:280,.3,'sine',.04)}}}
function audioUpdate(){if(!engineGain)return;const running=!muted&&!modalOpen()&&document.visibilityState!=='hidden';let gain=0,freq=60;if(running&&vehicle&&vehicle.type!=='bicycle'){const r=vehicle.speed/350;gain=.015+r*.025;freq=(vehicle.type==='boat'?45:vehicle.type==='train'?55:vehicle.type==='bus'?55:['motorcycle','police motorcycle'].includes(vehicle.type)?125:vehicle.type==='scooter'?110:70)+r*85+Math.sin(time*25)*3}if(running&&travel){gain=.03;freq=65+Math.sin(travel.elapsed/travel.duration*Math.PI)*65}engineGain.gain.setTargetAtTime(gain,audio.currentTime,.12);engine.frequency.setTargetAtTime(freq,audio.currentTime,.12)}
function notify(message){$('#toast').textContent=message;$('#toast').classList.add('show');toastTimer=6}
function complete(event){if(questIndex>=quests.length||quests[questIndex].event!==event)return;notify(quests[questIndex].done);questIndex++;sound('success');for(let i=0;i<20;i++)particles.push({x:p.x,y:p.y-20,vx:(Math.random()-.5)*120,vy:-60-Math.random()*60,life:1.4});save()}
function line(points,col='#53564c',width=2){c.strokeStyle=col;c.lineWidth=width;c.beginPath();points.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.stroke()}
function rect(x,y,w,h,fill){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}line([[x,y+2],[x+w*.48,y-1],[x+w,y+3],[x+w-2,y+h],[x+w*.45,y+h+2],[x+1,y+h],[x,y+2]])}
function text(t,x,y,size=17,col='#53564c'){c.fillStyle=col;c.font=`${size}px "Bradley Hand","Comic Sans MS",cursive`;c.textAlign='center';c.fillText(t,x,y)}
function circle(x,y,r,fill){c.beginPath();c.ellipse(x,y,r,r*1.06,.1,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle='#53564c';c.lineWidth=2;c.stroke()}
function building(b){
if(b.name==='Glass Building'){for(let xx=b.x+8;xx<b.x+b.w-10;xx+=32)for(let yy=b.y-90;yy<b.y;yy+=30)rect(xx,yy,27,26,'#aacbd4')}const urban=![monsterStadiumName,'Theme park','Horse racing fair','Airport','Playground','Golf cart track'].includes(b.name);
if(urban){
const levels=2+(Math.floor(b.x/200)%4),roof=b.y-levels*38;
rect(b.x+8,roof,b.w-16,levels*38,b.name.includes('tower')?'#a7bbc3':'#b89780');
for(let yy=roof+12;yy<b.y-8;yy+=32)for(let xx=b.x+21;xx<b.x+b.w-20;xx+=38){rect(xx,yy,20,22,'#b8d1d7');line([[xx+3,yy+3],[xx+14,yy+12]],'#fff8ed',1)}
rect(b.x+3,roof-8,b.w-6,10,'#77796a');
const ex=b.x+b.w-40;
for(let yy=roof+32;yy<b.y;yy+=38){line([[ex-28,yy],[ex+13,yy]],'#53564c',2);line([[ex-28,yy-10],[ex-28,yy],[ex+13,yy],[ex+13,yy-10]],'#53564c',1);line([[ex-20,yy],[ex+8,yy+36]],'#53564c',2)}
line([[b.x+45,roof],[b.x+45,roof-24]],'#77796a',3);rect(b.x+26,roof-50,38,26,'#9b8068');line([[b.x+22,roof-50],[b.x+45,roof-65],[b.x+68,roof-50]],'#77796a',2);
if(b.name.includes('tower')){rect(b.x+b.w/2-30,roof-60,60,60,'#a7bbc3');rect(b.x+b.w/2-17,roof-105,34,45,'#a7bbc3');line([[b.x+b.w/2,roof-105],[b.x+b.w/2,roof-155]],'#77796a',3)}
}
rect(b.x+7,b.y+8,b.w,b.h,'#ded8c6');rect(b.x,b.y,b.w,b.h,b.color);
// Subtle masonry and roof edges keep the pencil city readable.
for(let yy=12;yy<b.h-48;yy+=24){line([[b.x+4,b.y+yy],[b.x+b.w-4,b.y+yy]],'#a49a8540',1);for(let xx=12+(yy%48?0:20);xx<b.w-8;xx+=40)line([[b.x+xx,b.y+yy],[b.x+xx,b.y+yy+22]],'#a49a8540',1)}
if(b.name.includes('tower')){c.fillStyle=b.color;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+b.w/2,b.y-150);c.lineTo(b.x+b.w,b.y);c.fill();line([[b.x,b.y],[b.x+b.w/2,b.y-150],[b.x+b.w,b.y]]);line([[b.x+b.w/2,b.y-150],[b.x+b.w/2,b.y-188],[b.x+b.w/2+26,b.y-171],[b.x+b.w/2,b.y-171]])}
else{rect(b.x-5,b.y-11,b.w+10,13,'#aaa58f');rect(b.x+12,b.y-27,23,16,'#b7aa95');line([[b.x-3,b.y+4],[b.x+b.w+3,b.y+4]],'#77796a',3)}
for(let yy=25;yy<b.h-75;yy+=55)for(let xx=25;xx<b.w-25;xx+=55){rect(b.x+xx,b.y+yy,24,28,'#b8d1d7');line([[b.x+xx+3,b.y+yy+3],[b.x+xx+17,b.y+yy+16]],'#f8f2df',1);line([[b.x+xx+12,b.y+yy],[b.x+xx+12,b.y+yy+28]]);line([[b.x+xx,b.y+yy+14],[b.x+xx+24,b.y+yy+14]]);rect(b.x+xx-3,b.y+yy+28,30,4,'#aaa58f')}
const shop=!b.name.includes('tower')&&!b.name.includes('Lighthouse');if(shop){rect(b.x+12,b.y+b.h-56,b.w-24,12,'#f8f2df');for(let xx=15;xx<b.w-16;xx+=16)rect(b.x+xx,b.y+b.h-55,8,10,b.color);for(const xx of [15,b.w-48]){rect(b.x+xx,b.y+b.h-40,32,29,'#b8d1d7');line([[b.x+xx+3,b.y+b.h-36],[b.x+xx+20,b.y+b.h-20]],'#f8f2df',1)}}
rect(b.x+b.w/2-16,b.y+b.h-42,32,42,'#f8f2df');rect(b.x+b.w/2-11,b.y+b.h-36,22,23,'#b8d1d7');circle(b.x+b.w/2+10,b.y+b.h-10,2,'#77796a');line([[b.x+b.w/2-22,b.y+b.h+3],[b.x+b.w/2+22,b.y+b.h+3]],'#77796a',3);text(b.name,b.x+b.w/2,b.y+b.h+26)
}
function tree(x,y){line([[x,y],[x,y-42]]);circle(x,y-55,23,'#d2dfbf');line([[x-11,y-64],[x+7,y-48]])}
function person(x,y,phase=0,isWalking=false,color='#f8f2df',wave=false){
const a=reduced.matches?0:isWalking?Math.sin(phase)*8:0,bob=reduced.matches?0:isWalking?Math.abs(Math.sin(phase))*2:Math.sin(time*2)*.6;y-=bob;
const shirt=color==='#f8f2df'?'#83b6cf':color;const playerOfficer=color==='#f8f2df';
// Keep the child's simple silhouette, with a face and hand-drawn clothing.
circle(x,y-23,8,'#edd0ac');line([[x-7,y-26],[x-5,y-32],[x+2,y-33],[x+7,y-28]],'#77705c',3);
circle(x-3,y-23,.8,'#53564c');circle(x+3,y-23,.8,'#53564c');line([[x-3,y-19],[x,y-17],[x+3,y-19]],'#77705c',1);
c.fillStyle=shirt;c.beginPath();c.moveTo(x-6,y-14);c.lineTo(x+6,y-14);c.lineTo(x+8,y+3);c.lineTo(x-8,y+3);c.closePath();c.fill();c.stroke();
if(playerOfficer){text('★',x+2,y-4,9,'#d5ad44');rect(x+7,y,6,9,'#77705c');line([[x+8,y-2],[x+14,y-2],[x+14,y+1],[x+10,y+1],[x+10,y+5]],'#53564c',2)}
line([[x-3,y+4],[x-7-a*.65,y+16]],'#687b8e',4);line([[x+3,y+4],[x+7+a*.65,y+16]],'#687b8e',4);
line([[x-7-a*.65,y+17],[x-12-a*.65,y+17]],'#53564c',3);line([[x+7+a*.65,y+17],[x+12+a*.65,y+17]],'#53564c',3);
line([[x-6,y-9],[x-12,y-2+a*.7]],'#edd0ac',3);const handY=y-2-a*.7-(wave?14:0);line([[x+6,y-9],[x+12,handY]],'#edd0ac',3);
if(wave)line([[x+12,handY],[x+15+(reduced.matches?0:Math.sin(time*8)*3),y-23]],'#edd0ac',3)
}
function golfWheel(x,y,v){circle(x,y,13,'#383b39');const a=reduced.matches?0:v.phase||0;for(let i=0;i<12;i++){const t=a+i*Math.PI/6;line([[x+Math.cos(t)*10.5,y+Math.sin(t)*10.5],[x+Math.cos(t+.08)*12.5,y+Math.sin(t+.08)*12.5]],'#77796a',1.4)}circle(x,y,8,'#bfc4c4');for(let i=0;i<5;i++){const t=a+i*Math.PI*2/5;line([[x+Math.cos(t)*3,y+Math.sin(t)*3],[x+Math.cos(t)*7,y+Math.sin(t)*7]],'#77796a',2)}circle(x,y,2.5,'#e8e7dd')}
function wheel(x,y,r,v){circle(x,y,r,'#f8f2df');const a=reduced.matches?0:v.phase||0;for(let i=0;i<3;i++){const angle=a+i*Math.PI/3;line([[x+Math.cos(angle)*r*.75,y+Math.sin(angle)*r*.75],[x-Math.cos(angle)*r*.75,y-Math.sin(angle)*r*.75]],'#77796a',1)}}
function drawCar(v){let {x,y,type,color}=v;const trolley=type==='trolleybus';if(trolley||type==='double decker bus')type='bus';const policeBike=type==='police motorcycle';if(policeBike)type='motorcycle';const active=vehicle===v,anim=!reduced.matches,bob=anim?(type==='boat'?Math.sin(time*2+v.x)*2:active&&v.speed>5?Math.sin(time*18)*1.5:0):0;
const jumpHeight=anim&&v.jump?Math.sin(v.jump/.9*Math.PI)*45:0;if(jumpHeight){c.save();c.globalAlpha=.2;circle(x,y+14,19,'#53564c');c.restore()}c.save();c.translate(x,y+bob-jumpHeight);c.scale(v.face||1,1);c.rotate(anim?(v.tilt||0):0);
if(type==='boat'){
if(active&&v.speed>5)for(let i=0;i<3;i++){const off=(time*40+i*14)%65;line([[-42-off,-10-off*.25],[-47-off,0],[-42-off,10+off*.25]],'#92b4b8',2)}
c.fillStyle=color;c.beginPath();c.moveTo(-48,-13);c.lineTo(48,-13);c.quadraticCurveTo(32,20,-28,16);c.closePath();c.fill();c.stroke();
rect(-20,-34,39,21,'#f5efd9');rect(-12,-29,12,12,'#aacbd4');rect(4,-29,10,12,'#aacbd4');line([[-27,-37],[24,-37]],'#53564c',3);
line([[-37,0],[28,0]],'#77796a',2);circle(27,-19,6,'#f8f2df');circle(27,-19,3,color);line([[-6,-37],[-6,-56],[12,-48],[-6,-48]]);rect(-47,-9,8,21,'#77796a')
}
else if(type==='airport shuttle'){c.beginPath();c.moveTo(-54,10);c.lineTo(-54,-24);c.quadraticCurveTo(-54,-40,-36,-40);c.lineTo(27,-40);c.quadraticCurveTo(43,-37,47,-19);c.lineTo(58,-10);c.lineTo(58,10);c.closePath();c.fillStyle='#f8f2df';c.fill();c.strokeStyle='#53564c';c.lineWidth=2;c.stroke();rect(-52,-3,107,11,color);for(let x=-44;x<5;x+=24){rect(x,-32,20,21,'#a6cde1');line([[x+3,-29],[x+13,-26]],'#fff8ed',1)}rect(7,-33,19,34,'#a6cde1');line([[7,-7],[25,-7]],'#77796a',2);line([[30,-34],[38,-32],[44,-17],[31,-17],[30,-34]],'#64889d',4);line([[46,-23],[55,-27],[59,-27]],'#77796a',2);rect(54,-28,6,9,'#77796a');line([[-42,-43],[14,-43]],'#77796a',3);rect(-37,-54,25,11,'#947d9d');rect(-7,-52,17,9,'#c6d8b5');rect(51,-10,7,5,'#fff0a2');rect(-55,-9,4,6,'#c77755');line([[-56,10],[59,10]],'#77796a',3);circle(-33,13,13,'#383b39');circle(33,13,13,'#383b39');wheel(-33,13,8,v);wheel(33,13,8,v);text('AIRPORT SHUTTLE',-7,5,8);person(34,-9,0,false,'#83b6cf');rect(27,-42,14,3,'#77796a')}else if(type==='bumper car'){c.beginPath();c.ellipse(0,9,43,16,0,0,Math.PI*2);c.fillStyle='#383b39';c.fill();c.strokeStyle='#53564c';c.stroke();c.beginPath();c.moveTo(-35,5);c.quadraticCurveTo(-40,-11,-22,-17);c.lineTo(-11,-21);c.lineTo(19,-21);c.quadraticCurveTo(40,-14,36,5);c.quadraticCurveTo(0,21,-35,5);c.fillStyle=color;c.fill();c.stroke();line([[-32,8],[-15,13],[17,13],[35,5]],'#bfc4c4',2);rect(-20,-29,15,23,'#5f6261');rect(-20,-7,32,7,'#5f6261');line([[-17,-25],[-9,-25]],'#8e9694',2);line([[12,-4],[20,-18]],'#77796a',3);circle(23,-20,8);line([[17,-20],[29,-20]],'#77796a',1);line([[23,-27],[23,-13]],'#77796a',1);circle(34,-7,4,'#fff0a2');circle(-32,-3,3,'#c77755');line([[-29,-16],[-28,-59],[-23,-65]],'#77796a',2);circle(-23,-65,4,'#e5c870');text('★',-2,-2,12,'#f8f2df')}else if(type==='golf cart'){golfWheel(-25,14,v);golfWheel(26,14,v);rect(-39,-9,79,21,color);rect(-30,-42,65,7,'#f8f2df');line([[-25,-35],[-25,-9]],'#77796a',3);line([[28,-35],[32,-8]],'#77796a',3);rect(13,-34,15,22,'#c8dde1');line([[15,-31],[25,-28]],'#fff8ed',2);rect(-19,-24,10,17,'#8b715b');rect(-19,-10,29,7,'#8b715b');line([[11,-7],[18,-23],[24,-23]],'#53564c',3);circle(22,-23,6);rect(32,-6,7,6,'#fff0a2');rect(-40,-4,6,5,'#c77755');line([[-41,12],[41,12]],'#77796a',3);rect(-43,-24,12,24,'#947d9d');for(let i=0;i<3;i++)line([[-40+i*4,-24],[-43+i*4,-37],[-38+i*4,-37]],'#77796a',2);line([[-5,5],[19,5]],'#77796a',2)}else if(type==='motorcycle'){
// A pencil-drawn road motorcycle: thick tires, tank, engine, forks and exhaust.
for(const wx of [-31,32]){circle(wx,14,16,'#53564c');wheel(wx,14,11,v);circle(wx,14,3,'#b6b5a5')}
line([[-31,14],[-17,-10],[11,-8],[0,13],[-31,14]],'#53564c',3);
line([[32,14],[18,-22],[14,-29],[27,-31]],'#77796a',4);
line([[27,14],[13,-22]],'#b6b5a5',2);
c.fillStyle=color;c.beginPath();c.moveTo(-10,-17);c.quadraticCurveTo(3,-30,16,-16);c.lineTo(10,-7);c.lineTo(-9,-7);c.closePath();c.fill();c.stroke();
rect(-29,-21,22,7,'#53564c');rect(-13,-1,22,14,'#b6b5a5');
for(let yy=2;yy<13;yy+=3)line([[-12,yy],[8,yy]],'#77796a',1);
line([[5,10],[-8,20],[-33,20]],'#77796a',4);
line([[-41,0],[-30,-5],[-21,-2]],'#53564c',3);line([[22,0],[32,-4],[42,1]],'#53564c',3);
circle(25,-22,5,'#ebd69a');circle(-36,-13,3,'#d89a85');
line([[18,-29],[15,-39],[21,-40]],'#53564c',2);
if(policeBike){text('★',1,-10,12,'#d5ad44');circle(25,-29,3,anim&&Math.sin(time*8)>0?'#e96b63':'#6eaddb');if(!active){person(0,-10,0,false,'#6992bd');rect(-7,-43,14,4,'#57778f')}}if(active){circle(0,-36,9,color);line([[-7,-33],[8,-33]],'#53564c',2)}
}
else if(type==='taxi'){
c.beginPath();c.roundRect(-52,-22,104,35,8);c.fillStyle='#f2c747';c.fill();c.stroke();c.beginPath();c.moveTo(-38,-22);c.lineTo(-23,-43);c.lineTo(23,-43);c.lineTo(40,-22);c.closePath();c.fillStyle='#f2c747';c.fill();c.stroke();
rect(-22,-38,20,15,'#aacbd4');rect(3,-38,20,15,'#aacbd4');line([[-19,-36],[-9,-28]],'#fff8ed',1);line([[8,-36],[18,-28]],'#fff8ed',1);
rect(-16,-54,34,12,'#f2c747');text('TAXI',1,-45,9,'#282c2c');for(let k=0;k<12;k++)for(let row=0;row<2;row++)rect(-42+k*7,-5+row*4,7,4,(k+row)%2?'#fff8ed':'#383b39');
circle(0,-13,9,'#383b39');text('T',0,-9,11,'#f2c747');for(const xx of [-32,33]){circle(xx,14,13,'#282c2c');wheel(xx,14,8,v)}rect(45,-12,8,8,'#fff8d4');rect(-53,-12,6,8,'#d96359');line([[-52,9],[53,9]],'#bfc4c4',3);line([[-17,-16],[-10,-16]],'#53564c',2);line([[20,-16],[27,-16]],'#53564c',2)
}
else if(type==='spy truck'){color='#38434e';rect(-54,-44,78,56,color);rect(24,-30,35,42,color);rect(29,-25,24,20,'#384b5a');rect(-44,-35,22,17,'#384b5a');text('🕵',-12,-12,20);line([[-40,-44],[-47,-74]],'#383b39',2);circle(-47,-74,3,'#83b6cf');line([[-4,-45],[9,-58],[18,-52]],'#bfc4c4',3);rect(-18,-47,33,6,'#777d89');for(const xx of [-35,37]){circle(xx,15,15,'#282c2c');wheel(xx,15,8,v)}rect(53,-9,8,8,'#fff0a2');line([[-50,9],[59,9]],'#bfc4c4',3);text('SECRET',-12,6,7,'#f8f2df');rect(-57,7,17,10,'#383b39');rect(50,7,17,10,'#383b39');for(const xx of [-35,37]){circle(xx,15,16,'#282c2c');circle(xx,15,9,'#777d89');for(let k=0;k<10;k++){const a=k*Math.PI/5;line([[xx+Math.cos(a)*12,15+Math.sin(a)*12],[xx+Math.cos(a+.15)*16,15+Math.sin(a+.15)*16]],'#9da9ad',2)}}rect(-46,-10,26,17,'#777d89');line([[-33,-10],[-33,7]],'#383b39',1);circle(-25,-2,2,'#bfc4c4');line([[-45,-44],[-45,-19]],'#bfc4c4',2);for(let yy=-40;yy<-20;yy+=6)line([[-48,yy],[-42,yy]],'#bfc4c4',2);line([[-8,-48],[-8,-65]],'#777d89',3);c.beginPath();c.arc(-8,-70,16,.15,Math.PI-.15);c.strokeStyle='#bfc4c4';c.lineWidth=4;c.stroke();line([[-8,-70],[5,-84]],'#bfc4c4',2);circle(5,-84,3,'#83b6cf');rect(13,-45,9,6,'#83b6cf');rect(-12,-37,23,15,'#383b39');text('📡',0,-25,12);line([[25,-28],[49,-28]],'#bfc4c4',2);
rect(-49,-39,66,32,'#202832');rect(-44,-34,26,20,'#85d3b2');for(let yy=-30;yy<-15;yy+=5)line([[-40,yy],[-22,yy]],'#284c43',1);text('RADAR',-4,-24,8,'#85d3b2');circle(-3,-17,5,'#85d3b2');line([[-3,-17],[2,-21]],'#283d37',1);
line([[-22,-47],[-22,-70]],'#bfc4c4',5);c.beginPath();c.moveTo(-51,-94);c.quadraticCurveTo(-22,-54,10,-94);c.closePath();c.fillStyle='#aab6bf';c.fill();c.strokeStyle='#383b39';c.lineWidth=2;c.stroke();line([[-22,-77],[-15,-105]],'#bfc4c4',3);circle(-15,-105,5,'#85d3b2');
for(let j=0;j<3;j++){c.beginPath();c.arc(28,-74,12+j*7,-1.1,.35);c.strokeStyle='#83b6cf';c.lineWidth=2;c.stroke()}
rect(24,-36,36,7,'#383b39');for(const xx of [29,39,49])circle(xx,-33,2,'#83b6cf');text('SPY HQ',-14,6,8,'#f4d44d')}
else if(type==='mail truck'){rect(-46,-48,66,61,'#e8e9e3');rect(20,-35,32,48,'#e8e9e3');rect(25,-30,22,22,'#aacbd4');line([[-44,-3],[51,-3]],'#568ea9',7);text('✉',-14,-16,27,'#568ea9');text('CITY MAIL',-14,7,8);for(const xx of [-28,33]){circle(xx,15,13,'#282c2c');wheel(xx,15,7,v)}rect(47,-4,7,8,'#fff0a2');line([[19,-33],[19,9]],'#77796a',1)}
else if(type==='limousine'){
c.beginPath();c.roundRect(-108,-24,216,37,9);c.fillStyle=color;c.fill();c.strokeStyle='#53564c';c.stroke();
c.beginPath();c.moveTo(-79,-24);c.lineTo(-59,-49);c.quadraticCurveTo(-54,-54,-43,-54);c.lineTo(54,-54);c.quadraticCurveTo(63,-54,67,-45);c.lineTo(83,-24);c.closePath();c.fillStyle=color;c.fill();c.stroke();
for(let xx=-53;xx<57;xx+=27){rect(xx,-47,23,20,'#526b7b');line([[xx+3,-44],[xx+14,-34]],'#b8d1d7',1)}
line([[-103,-22],[102,-22]],'#c9d2d1',3);line([[-100,6],[100,6]],'#c9d2d1',4);
for(const xx of [-78,76]){circle(xx,14,15,'#282c2c');circle(xx,14,10,'#c9d2d1');wheel(xx,14,7,v);circle(xx,14,3,'#e5e8e6')}
for(const xx of [-33,2,37]){line([[xx,-20],[xx,4]],'#9da9ad',1);line([[xx+6,-13],[xx+15,-13]],'#777d89',2)}
rect(98,-15,10,10,'#fff0a2');rect(-108,-15,7,10,'#d96359');line([[87,-26],[96,-30],[102,-28]],'#777d89',3);
rect(-112,3,12,8,'#bfc4c4');rect(101,3,12,8,'#bfc4c4');line([[87,-5],[97,-5]],'#53564c',2);
}
else if(v.type==='double decker bus'){
c.beginPath();c.roundRect(-59,-80,118,95,12);c.fillStyle=color;c.fill();c.strokeStyle='#53564c';c.lineWidth=2;c.stroke();
for(const row of [-69,-36])for(let x=-48;x<30;x+=22){rect(x,row,17,23,'#aacbd4');line([[x+3,row+3],[x+12,row+10]],'#fff8ed',1);line([[x,row+23],[x+17,row+23]],'#383b39',2)}
rect(36,-68,16,24,'#aacbd4');rect(35,-36,18,47,'#aacbd4');line([[44,-36],[44,11]],'#53564c',2);
line([[-56,-41],[56,-41]],'#f5e4ca',3);rect(-43,-8,60,13,'#f8f2df');text('CITY EXPRESS',-13,2,8,'#53564c');
rect(-40,-78,78,6,'#383b39');text('CITY TOUR',0,-72,6,'#fff0a2');
for(const x of [-37,37]){circle(x,16,14,'#282c2c');circle(x,16,10,'#77796a');wheel(x,16,7,v);circle(x,16,3,'#c9d2d1')}
line([[55,-42],[65,-42],[65,-29]],'#53564c',2);rect(62,-31,7,12,'#383b39');
rect(51,-5,7,8,'#fff0a2');rect(-58,-5,5,8,'#d96359');line([[-56,13],[57,13]],'#77796a',4);
for(let x=-50;x<-35;x+=4)line([[x,1],[x,8]],'#53564c',1);
}
else if(type==='bus'&&!v.schoolBus){rect(-64,-43,128,55,'#e8e9e3');line([[-62,-2],[62,-2]],'#568ea9',7);for(let xx=-53;xx<29;xx+=22){rect(xx,-33,18,23,'#aacbd4');line([[xx+3,-30],[xx+12,-23]],'#fff8ed',1)}rect(36,-34,19,44,'#aacbd4');line([[45,-34],[45,10]],'#53564c',2);rect(-48,-45,95,12,'#282c2c');text('M42  CROSSTOWN',0,-36,7,'#f4d44d');for(let led=-43;led<44;led+=4)circle(led,-42,.65,'#c49d43');for(const xx of [-42,42]){circle(xx,14,14,'#282c2c');wheel(xx,14,8,v)}rect(55,-13,10,14,'#53564c');for(const yy of [-9,-2]){circle(61,yy,3,'#fff8d4');circle(61,yy,1,'#ffffff')}rect(-65,-13,7,14,'#53564c');circle(-62,-9,2.5,'#d96359');circle(-62,-2,2.5,'#edaa55');for(const xx of [-57,-29,0,29,57])circle(xx,-42,1.7,'#edaa55');rect(55,6,7,3,'#edaa55');rect(-63,6,7,3,'#d96359');line([[60,-32],[71,-32],[71,-20]],'#53564c',2);rect(-27,-52,45,7,'#bfc4c4');rect(-21,-34,19,43,'#aacbd4');line([[-12,-34],[-12,9]],'#53564c',2);for(let yy=2;yy<11;yy+=4){line([[36,yy],[54,yy]],'#d0c9b6',2);line([[-21,yy],[-3,yy]],'#d0c9b6',2)}rect(56,-36,8,20,'#526b7b');rect(-60,-39,26,7,'#383b39');text('M42',-47,-33,6,'#fff0a2');text('NEW YORK CITY',-15,8,7,'#385675');for(let xx=-57;xx<-33;xx+=5)line([[xx,-8],[xx,-2]],'#77796a',1);text('♿',24,7,11,'#fff8ed');line([[-60,12],[63,12]],'#77796a',3)}
else if(type==='bus'&&v.schoolBus){rect(-65,-42,104,54,'#f2c747');rect(39,-22,32,34,'#f2c747');rect(63,-15,13,24,'#f2c747');for(let x=-56;x<23;x+=19){rect(x,-34,14,19,'#aacbd4');line([[x+2,-32],[x+10,-26]],'#fff8ed',1)}rect(25,-34,12,44,'#aacbd4');line([[31,-34],[31,10]],'#53564c',2);for(let y of [-9,-3,3])line([[-64,y],[23,y]],'#383b39',3);rect(-50,-48,75,8,'#f2c747');text('SCHOOL BUS',-12,-41,8,'#383b39');for(let x of [-51,24]){circle(x,-44,3,'#d96359');circle(x+7,-44,3,'#ebd69a')}for(let x of [-43,49]){circle(x,12,13,'#383b39');wheel(x,12,7,v)}rect(68,-15,8,7,'#fff0a2');line([[38,-35],[49,-35],[49,-22]],'#53564c',2);rect(-71,-3,10,15,'#d96359');text('STOP',-66,7,5,'#fff8ed');line([[-67,15],[78,15]],'#77796a',3)}
else if(type==='scooter'){circle(-26,14,9,'#383b39');circle(27,14,9,'#383b39');wheel(-26,14,5,v);wheel(27,14,5,v);rect(-26,5,45,6,color);line([[-12,4],[-12,-15]],'#77796a',4);rect(-36,-25,44,13,'#282c2c');line([[-33,-21],[5,-21]],'#929894',2);line([[-33,-15],[4,-15]],'#535957',1);line([[17,8],[24,8],[17,-43]],'#77796a',4);line([[6,-44],[28,-44]],'#53564c',4);line([[10,-44],[10,-39]],'#77796a',1);line([[17,-38],[24,2]],'#53564c',1);circle(19,-36,3,'#fff0a2');line([[-33,8],[-29,3],[-21,3]],'#77796a',2);line([[-18,5],[8,5]],'#53564c',1)}
else if(type==='bicycle'){for(const wx of [-29,30]){circle(wx,13,18,'#383b39');circle(wx,13,15,'#f8f2df');const angle=reduced.matches?0:v.phase||0;for(let i=0;i<10;i++){const t=angle+i*Math.PI/5;line([[wx,13],[wx+Math.cos(t)*14,13+Math.sin(t)*14]],'#8e9694',.8)}circle(wx,13,3,'#77796a')}line([[-29,13],[-13,-17],[13,-17],[-3,13],[-29,13]],color,4);line([[-13,-17],[-3,13],[30,13],[13,-17]],color,4);line([[30,13],[15,-29],[27,-31]],'#77796a',3);line([[15,-29],[18,-35],[29,-35]],'#53564c',3);line([[26,-34],[25,-29]],'#77796a',1);line([[-13,-17],[-15,-27]],'#77796a',3);line([[-25,-28],[-7,-28]],'#53564c',5);circle(-3,13,7,'#bfc4c4');line([[-28,10],[-3,6]],'#77796a',1);line([[-28,16],[-3,20]],'#77796a',1);const pedal=reduced.matches?0:v.phase||0;const px=-3+Math.cos(pedal)*10,py=13+Math.sin(pedal)*10;line([[-3,13],[px,py]],'#77796a',2);line([[px-5,py],[px+5,py]],'#53564c',3);line([[-35,-2],[-18,-6]],'#77796a',2);circle(24,-35,3,'#d8c875');rect(-32,-7,5,4,'#c77755')}
else if(type==='train'){drawSubwayCar(0,0,true,v.phase||0)}
else{
const train=type==='train',bus=type==='bus',truck=type==='truck'||type==='fire engine';const w=train?150:bus?104:truck?90:70;
if(bus||train){rect(-w/2,-39,w,50,color);for(let i=-w/2+8;i<w/2-16;i+=24){rect(i,-32,17,18,'#aacbd4');line([[i+2,-29],[i+12,-21]],'#f8f2df',1)}rect(w/2-16,-32,12,40,'#f8f2df');line([[-w/2+3,-8],[w/2-19,-8]],'#77796a',2);if(bus)text('CITY BUS',-9,3,10);if(train){line([[-36,-47],[23,-47],[29,-39]],'#53564c',3);rect(-70,7,140,7,'#77796a');circle(68,-19,5,'#ebd69a')}}
else if(truck){rect(-45,-30,55,40,color);rect(10,-38,29,48,color);rect(16,-32,17,17,'#aacbd4');line([[10,-10],[39,-10]]);rect(40,-4,6,10,'#ebd69a');if(type==='fire engine'){line([[-38,-37],[5,-37]],'#77796a',4);for(let i=-33;i<5;i+=10)line([[i,-43],[i,-32]]);rect(15,-45,15,6,anim&&active&&Math.sin(time*9)>0?'#e5aa7a':'#d66e59');circle(-16,-9,9,'#f8f2df');circle(-16,-9,5,color)}else for(let i=-37;i<8;i+=11)line([[i,-26],[i,5]],'#77796a',1)}
else{c.fillStyle=color;c.beginPath();c.moveTo(-35,9);c.lineTo(-36,-11);c.lineTo(-23,-17);c.lineTo(-13,-34);c.lineTo(14,-34);c.lineTo(27,-17);c.lineTo(36,-10);c.lineTo(36,9);c.closePath();c.fill();c.stroke();rect(-12,-28,12,13,'#aacbd4');rect(4,-28,12,13,'#aacbd4');line([[2,-13],[2,7]],'#77796a',1);line([[7,-8],[13,-8]],'#53564c',2);rect(30,-11,7,6,'#ebd69a');rect(-37,-9,5,6,'#d89a85');if(type==='police car'){rect(-11,-41,22,6,'#77796a');rect(-10,-40,9,4,anim&&Math.sin(time*8)>0?'#e96b63':'#a65351');rect(2,-40,9,4,anim&&Math.sin(time*8)<=0?'#6eaddb':'#4d7494');rect(-11,-12,23,18,'#57778f');text('★',0,1,15,'#e5c870')}if(type==='taxi'){rect(-9,-42,20,7,'#e5c870');text('TAXI',1,-20,8)}}
for(const wx of [-w/3,w/3]){circle(wx,13,12,'#53564c');wheel(wx,13,8,v);circle(wx,13,2,'#77796a')}
line([[-w/2-3,8],[w/2+3,8]],'#77796a',3)
}if(type==='motorcycle'&&!active)text('motorcycle',0,-48,13);if(type==='boat'){person(-12,-19,0,false,'#83b6cf');rect(-19,-53,14,3,'#f8f2df')}if(patrolRoutes.get(v)?.prisoner){person(type==='motorcycle'?-18:-13,-10,0,false,'#b9b9ab');text('TO JAIL',0,-61,10)}if(type==='police car'&&!active){person(12,-10,0,false,'#6992bd');rect(5,-43,14,4,'#57778f')}if(type==='taxi'){person(15,-10,0,false,'#83b6cf')}if(type==='limousine'){person(61,-20,0,false,'#777d89');rect(54,-53,14,3,'#383b39')}if(trolley){line([[-25,-39],[2,-75],[17,-75]],'#53564c',2);line([[-4,-39],[23,-75],[38,-75]],'#53564c',2)}if(v.type==='double decker bus'&&v.pickupOwner)text('PLAYER '+v.pickupOwner,0,-91,12);if(v.schoolBus)text('SCHOOL BUS',0,-55,12,'#463716');if(type==='bus'){person(34,-7,0,false,'#83b6cf');text('DRIVER',34,-48,9)}if(type==='golf cart'&&v.driver){person(15,-10,0,false,'#83b6cf');rect(8,-43,14,3,'#77796a')}if(active)person(type==='bus'?-18:type==='taxi'||(type==='golf cart'&&v.driver)?-13:0,-10,p.phase,type==='bicycle'&&v.speed>5);c.restore()}
function targetMarker(t,label,blue=false){if(!t)return;const rise=reduced.matches?0:Math.sin(time*3)*4;text('↓',t.x,t.y-55+rise,blue?42:30,blue?'#267cb6':'#a46d3e');circle(t.x,t.y,blue?34:28,blue?'#75bae455':'#e4cb7a33');if(map)text(label||'GO HERE',t.x,t.y-80,24,blue?'#267cb6':'#986236')}
const policeChases=[{officer:{x:700,y:540},robber:{x:1120,y:540},waypoint:0,caught:0,phase:0},{officer:{x:1650,y:1830},robber:{x:2130,y:1830},waypoint:2,caught:0,phase:0}];
const chaseLoop=[[665,540],[2265,540],[2265,1830],[665,1830]];
const patrolRoutes=new Map();
function updatePoliceCars(dt){
for(const car of cars.filter(v=>['police car','police motorcycle'].includes(v.type)&&!v.room&&!v.id)){
if(vehicle===car){const previous=patrolRoutes.get(car);if(previous?.prisoner){previous.prisoner.transport=null;previous.prisoner.caught=18}patrolRoutes.delete(car);continue}
let patrol=patrolRoutes.get(car);if(!patrol){patrol={route:[],target:null,prisoner:null,replan:0};patrolRoutes.set(car,patrol)}
if(!patrol.prisoner){patrol.replan-=dt;if(patrol.replan<=0){patrol.target=policeChases.filter(ch=>(!ch.caught||ch.awaitingPickup)&&!ch.transport&&!ch.jailed).sort((a,b)=>Math.hypot(a.robber.x-car.x,a.robber.y-car.y)-Math.hypot(b.robber.x-car.x,b.robber.y-car.y))[0];patrol.route=patrol.target?busRoadRoute(car,patrol.target.robber)||[]:busRoadRoute(car,{x:1320,y:1120})||[];patrol.replan=.8}
if(patrol.target&&(!patrol.target.caught||patrol.target.awaitingPickup)&&Math.hypot(car.x-patrol.target.robber.x,car.y-patrol.target.robber.y)<75){const ch=patrol.target;ch.caught=999;ch.awaitingPickup=false;ch.transport=car;patrol.prisoner=ch;patrol.route=busRoadRoute(car,{x:1320,y:1120})||[];notify('Police caught a robber! Taking them to the station.');sound('bell')}
}
const next=patrol.route[0];if(next){const dx=next.x-car.x,dy=next.y-car.y,d=Math.hypot(dx,dy);if(d<2)patrol.route.shift();else{const step=Math.min(d,150*dt);car.x+=dx/d*step;car.y+=dy/d*step;car.speed=150;car.phase+=step*.1;if(dx)car.face=dx>0?1:-1}}else{car.speed=0;if(patrol.prisoner){const ch=patrol.prisoner;ch.transport=null;ch.jailed=true;ch.caught=60;patrol.prisoner=null;patrol.target=null;notify('The robber is in a Police station jail cell.');sound('bell')}}
if(patrol.prisoner){patrol.prisoner.robber.x=car.x;patrol.prisoner.robber.y=car.y}
}}

function updatePolice(dt){for(const chase of policeChases){chase.phase+=dt*8;if(chase.transport||chase.awaitingPickup)continue;if(chase.caught>0){chase.caught-=dt;if(chase.caught<=0){chase.jailed=false;chase.waypoint=(chase.waypoint+1)%chaseLoop.length;chase.robber.x=chaseLoop[chase.waypoint][0];chase.robber.y=chaseLoop[chase.waypoint][1];chase.waypoint=(chase.waypoint+1)%chaseLoop.length}continue}const r=chase.robber,o=chase.officer,target=chaseLoop[chase.waypoint];let dx=target[0]-r.x,dy=target[1]-r.y,d=Math.hypot(dx,dy);if(d<5)chase.waypoint=(chase.waypoint+1)%chaseLoop.length;else{r.x+=dx/d*Math.min(d,62*dt);r.y+=dy/d*Math.min(d,62*dt)}dx=r.x-o.x;dy=r.y-o.y;d=Math.hypot(dx,dy);if(d<22){chase.caught=18;if(scene==='city'&&Math.hypot(p.x-o.x,p.y-o.y)<600){notify('The police caught a robber! The city is safe.');sound('bell')}}else{const step=Math.min(d,92*dt);if(!blocked(o.x+dx/d*step,o.y,14))o.x+=dx/d*step;if(!blocked(o.x,o.y+dy/d*step,14))o.y+=dy/d*step}}}
function drawPolice(){for(const chase of policeChases){if(chase.transport||chase.jailed)continue;const o=chase.officer,r=chase.robber;person(o.x,o.y,chase.phase,!chase.caught,'#6992bd');rect(o.x-9,o.y-35,18,5,'#57778f');rect(o.x-6,o.y-41,12,6,'#57778f');text('★',o.x+3,o.y-5,9,'#d5ad44');rect(o.x+7,o.y-1,7,10,'#77705c');line([[o.x+8,o.y-3],[o.x+15,o.y-3],[o.x+15,o.y],[o.x+11,o.y],[o.x+11,o.y+5]],'#53564c',3);person(r.x,r.y,chase.phase,!chase.caught,'#b9b9ab');line([[r.x-7,r.y-25],[r.x+7,r.y-25]],'#53564c',3);for(let yy=-10;yy<3;yy+=4)line([[r.x-5,r.y+yy],[r.x+5,r.y+yy]],'#53564c',1);text(chase.caught?'Caught!':'Robber',r.x,r.y-46,13);text('Police',o.x,o.y-48,13);if(chase.caught){line([[o.x+12,o.y-2],[r.x-12,r.y-2]],'#77796a',1)}}}
const cityLetters=[];
function sendCityLetter(destination){cityLetters.push({from:door('Post office'),to:door(destination),name:destination,elapsed:0});notify('Your letter is on its way to '+destination+'!');sound('bell')}
function updateCityLetters(dt){for(let j=cityLetters.length-1;j>=0;j--){const letter=cityLetters[j];letter.elapsed+=dt;if(letter.elapsed>=5){notify('Your letter arrived at '+letter.name+'!');sound('bell');cityLetters.splice(j,1)}}}
function drawCityLetters(){for(const letter of cityLetters){const t=letter.elapsed/5,x=letter.from.x+(letter.to.x-letter.from.x)*t,y=letter.from.y+(letter.to.y-letter.from.y)*t-Math.sin(t*Math.PI)*80;rect(x-13,y-9,26,18,'#f8f2df');line([[x-13,y-9],[x,y+2],[x+13,y-9]],'#77796a',1)}}
let deliveryJob={wait:0,stage:'ready',number:1};try{const saved=JSON.parse(localStorage.getItem('around-city-delivery'));if(saved)deliveryJob=saved}catch{}
function saveDelivery(){try{localStorage.setItem('around-city-delivery',JSON.stringify(deliveryJob))}catch{}}
function updateDelivery(dt){if(deliveryJob.stage==='waiting'){deliveryJob.wait-=dt;if(deliveryJob.wait<=0){deliveryJob.stage='ready';deliveryJob.number++;saveDelivery();notify('New delivery job! Collect a package at the Post office.');sound('bell')}}$('#delivery-job').textContent=deliveryJob.stage==='waiting'?'📦 Next job: '+Math.ceil(deliveryJob.wait/60)+' min':deliveryJob.stage==='carrying'?'📦 Deliver to house':'📦 Package job';}
function guideDelivery(){shopDestination=deliveryJob.stage==='carrying'?'Delivery house':'Post office';$('#shop-select').value=shopDestination;try{localStorage.setItem('around-city-destination',shopDestination)}catch{}if(deliveryJob.stage==='waiting')notify('The next delivery job arrives in '+Math.ceil(deliveryJob.wait/60)+' minutes.');else notify(deliveryJob.stage==='carrying'?'Follow the arrow to the house and press E at the door.':'Pick up your package at the Post office door with E.');updateUI()}
function deliveryInteraction(){if(scene!=='city'||deliveryJob.stage==='waiting')return null;const name=deliveryJob.stage==='carrying'?'Delivery house':'Post office',point=door(name);if(Math.hypot(point.x-p.x,point.y-p.y)<85)return {kind:'delivery',label:deliveryJob.stage==='carrying'?'Deliver package':'Pick up delivery package'};return null}
function doDelivery(){if(deliveryJob.stage==='ready'){deliveryJob.stage='carrying';shopDestination='Delivery house';notify('Package picked up! Take it to the house.')}else if(deliveryJob.stage==='carrying'){deliveryJob.stage='waiting';deliveryJob.wait=600;activityState.coins+=10;saveActivities();notify('Delivered! You earned 10 play coins. Another job in ten minutes.');sound('success')}saveDelivery();updateUI()}
const themeRides=[{x:245,y:360,name:'Ferris wheel'},{x:465,y:350,name:'Carousel'},{x:650,y:370,name:'Roller coaster'}];let themeParkRide=null;
function themePassengers(name,x,y){const riders=[];if(themeParkRide?.name===name)riders.push({color:secondTurn?'#b5d5ab':'#83b6cf',number:secondTurn?'2':'1'});const other=secondTurn?playerOneView:playerTwo;if(twoPlayers&&other?.scene==='inside'&&other.currentBuilding?.name==='Theme park'&&other.themeParkRide?.name===name)riders.push({color:secondTurn?'#83b6cf':'#b5d5ab',number:secondTurn?'1':'2'});riders.forEach((r,j)=>{const xx=x+(riders.length>1?(j?7:-7):0);person(xx,y,0,false,r.color);text(r.number,xx,y-36,10)})}
function visitParkArea(name){scene='inside';currentBuilding=name==='Trampoline park'?buildings.find(b=>b.name===name):{name,color:'#c6d8cb'};vehicle=null;p.x=430;p.y=480;themeParkRide=null;activityRoom='';updateUI()}
function drawPool(){rect(170,180,520,280,'#e4d6b6');rect(210,220,440,200,'#9dc9da');for(let y=245;y<410;y+=35)line([[220,y],[640,y]],'#f8f2df',1);for(let x=250;x<650;x+=90)line([[x,225],[x,415]],'#e5c870',2);line([[620,200],[620,250],[635,250],[635,200]],'#77796a',3);if(themeParkRide?.name==='Swim')person(430+Math.sin(time)*70,330+Math.sin(time*2)*10,time*7,true);text('THEME PARK POOL',430,150,25);text('Use Swim in the activity panel!',430,450,18)}
function drawArcade(){for(let j=0;j<3;j++){const x=210+j*145;rect(x,200,100,170,['#b5c9de','#e3b6cc','#e5c870'][j]);rect(x+12,215,76,65,'#53564c');text(['★','🏁','●'][j],x+50,260,30,'#f8f2df');rect(x+12,300,76,20,'#77796a');circle(x+35,305,5,'#d89a85');text('1 COIN',x+50,348,14)}text('THEME PARK ARCADE',430,160,25);text('Pick a game on the left!',430,430,21)}

const golfHoles=[{x:240,y:440,hx:280,hy:230},{x:500,y:450,hx:570,hy:210},{x:790,y:440,hx:865,hy:235},{x:820,y:400,hx:715,hy:290},{x:580,y:420,hx:480,hy:310},{x:310,y:440,hx:190,hy:315}];
const golfRounds=[{hole:0,roll:0,done:false},{hole:0,roll:0,done:false}];
function drawGolfCourse(){rect(130,130,800,420,'#b7d3a4');for(const [x,y] of [[350,250],[690,320],[180,190]]){circle(x,y,28,'#e5d2a2')}line([[430,525],[430,485],[880,485],[880,190],[190,190],[190,485],[430,485]],'#d8c9a7',34);line([[190,365],[880,365]],'#d8c9a7',30);line([[430,485],[430,365],[570,365],[570,190]],'#d8c9a7',30);line([[430,525],[430,485],[880,485],[880,190],[190,190],[190,485],[430,485]],'#f5efdb',2);text('CART PATH',700,505,14);for(let i=0;i<golfHoles.length;i++){const h=golfHoles[i];circle(h.hx,h.hy,48,'#91ba7d');circle(h.hx,h.hy,7,'#53564c');line([[h.hx,h.hy],[h.hx,h.hy-60]],'#53564c',3);line([[h.hx,h.hy-60],[h.hx+25,h.hy-50],[h.hx,h.hy-40]],'#c77755',4);text(String(i+1),h.hx+12,h.hy-65,18)}for(let i=0;i<(twoPlayers?2:1);i++){const r=golfRounds[i],h=golfHoles[r.hole];if(!r.done)circle(h.x+(h.hx-h.x)*r.roll,h.y+(h.hy-h.y)*r.roll,8,i?'#a6cde1':'#fff8ed')}for(const v of cars.filter(v=>v.room==='Golf course'))drawCar(v);text('Hop out · walk to your ball · E / F to putt',430,175,16)}
function puttGolf(){const r=golfRounds[secondTurn?1:0];if(r.done){r.done=false;r.hole=0;r.roll=0;return}if(!r.roll){r.roll=.001;sound('bell');notify('Nice putt!')}}
function updateGolfCourse(dt){const r=golfRounds[secondTurn?1:0];if(!r.roll||r.done)return;r.roll=Math.min(1,r.roll+dt*.65);if(r.roll===1){r.roll=0;r.hole++;if(r.hole===golfHoles.length){r.hole=golfHoles.length-1;r.done=true;notify('All six holes finished! Great golfing!');sound('success')}else notify('In the hole! Walk to the next ball.')}}
function visitGolfArea(name){currentBuilding=buildings.find(b=>b.name===name);scene='inside';p.x=430;p.y=480;if(vehicle){vehicle.room=name;vehicle.x=p.x;vehicle.y=p.y}activityRoom='';updateUI();sound('door')}

const bumperCars=[{x:240,y:320,type:'bumper car',color:'#e89a96',room:'Bumper cars',speed:0,phase:0,face:1},{x:620,y:320,type:'bumper car',color:'#a6cde1',room:'Bumper cars',speed:0,phase:0,face:1},{x:420,y:230,type:'bumper car',color:'#d9c677',room:'Bumper cars',speed:0,phase:0,face:1,computer:true,vx:75,vy:55}];cars.push(...bumperCars);
function drawBumperArena(){rect(175,170,510,280,'#d4c5de');for(let x=190;x<680;x+=45)line([[x,180],[x,440]],'#b9a7c2',1);rect(180,175,500,12,'#77796a');rect(180,440,500,12,'#77796a');text('BUMPER CARS',430,150,24);for(const v of bumperCars){drawCar(v);if(v.computer)person(v.x,v.y-12,v.phase,false,'#d9c677')}text('Arrows / WASD to drive · E / F to hop out',430,500,16)}
function startBumperCars(){visitParkArea('Bumper cars');const other=secondTurn?playerOneView:playerTwo;const cart=bumperCars.find(v=>!v.computer&&v!==other?.vehicle);vehicle=cart;p.x=cart.x;p.y=cart.y;notify('Bump! Drive around with your movement keys.');updateUI()}
function updateBumperCars(dt){if(scene!=='inside'||currentBuilding.name!=='Bumper cars')return;if(!secondTurn){const npc=bumperCars[2];npc.x+=npc.vx*dt;npc.y+=npc.vy*dt;if(npc.x<210||npc.x>650)npc.vx*=-1;if(npc.y<210||npc.y>410)npc.vy*=-1;npc.x=Math.max(210,Math.min(650,npc.x));npc.y=Math.max(210,Math.min(410,npc.y));npc.phase+=dt*6}if(vehicle?.type==='bumper car'){vehicle.bumpCooldown=Math.max(0,(vehicle.bumpCooldown||0)-dt);for(const other of bumperCars){if(other===vehicle)continue;let dx=p.x-other.x,dy=p.y-other.y,d=Math.hypot(dx,dy);if(d<60){if(!vehicle.bumpCooldown){activityState.coins++;saveActivities();vehicle.bumpCooldown=.8;notify('Bump! +1 play coin');}if(d<1){dx=1;dy=0;d=1}p.x=Math.max(210,Math.min(650,other.x+dx/d*60));p.y=Math.max(210,Math.min(410,other.y+dy/d*60));vehicle.x=p.x;vehicle.y=p.y;vehicle.speed*=.3;flash=.12;if(other.computer){other.vx*=-1;other.vy*=-1}sound('bell')}}}}
function drawHorse(x,y,phase,color,riderColor,number=1){c.save();c.translate(x,y);const kick=reduced.matches?0:Math.sin(phase)*8;c.beginPath();c.ellipse(-2,-2,31,15,-.08,0,Math.PI*2);c.fillStyle=color;c.fill();c.strokeStyle='#53564c';c.lineWidth=2;c.stroke();line([[19,-4],[27,-27],[36,-31],[45,-25],[49,-16],[38,-14]],color,9);line([[24,-17],[23,-32],[29,-36]],'#665446',4);line([[30,-34],[29,-44],[34,-37],[38,-43],[39,-34]],color,3);line([[-29,-6],[-42,0],[-46,17]],'#665446',5);for(const [lx,shift] of [[-22,kick],[-13,-kick],[14,kick],[23,-kick]]){line([[lx,5],[lx+shift*.4,16],[lx+shift,29]],color,5);line([[lx+shift-3,30],[lx+shift+4,30]],'#53564c',4)}circle(40,-25,2,'#53564c');line([[42,-18],[50,-18]],'#77796a',2);line([[35,-31],[38,-15],[47,-15]],'#8b715b',2);rect(-16,-13,34,24,riderColor);line([[-16,-11],[-16,12],[18,12],[18,-11]],'#f8f2df',2);line([[21,-8],[21,13]],'#8b715b',3);rect(-10,-16,27,6,'#8b715b');line([[38,-19],[10,-16]],'#8b715b',1);text(String(number),1,9,19,'#26352b');line([[-5,-18],[14,-34]],riderColor,9);line([[12,-32],[27,-23],[35,-21]],'#8b715b',3);line([[-4,-16],[-12,-4],[3,2]],'#53564c',4);circle(20,-39,7,'#e9c6ac');c.beginPath();c.arc(20,-42,9,Math.PI,Math.PI*2);c.fillStyle=riderColor;c.fill();c.strokeStyle='#53564c';c.stroke();line([[11,-42],[32,-42]],'#53564c',2);line([[24,-35],[27,-33]],'#77796a',1);c.restore()}
function drawHorseStadium(){for(let row=0;row<3;row++){rect(170,120+row*17,720,16,['#c9bea3','#d7cbb0','#e5dac3'][row]);for(let i=0;i<21;i++){circle(187+i*34,120+row*17,4,['#a6cde1','#e4b3d0','#d8c875'][i%3])}}for(const x of [165,895]){line([[x,310],[x,130]],'#77796a',5);rect(x-15,120,30,10,'#f8e8ac')}for(let a=0;a<Math.PI*2;a+=.12){const x=530+365*Math.cos(a),y=350+145*Math.sin(a);line([[x,y],[x,y-15]],'#f8f2df',2)}text('CITY HORSE STADIUM',530,110,22)}
const horseShuttles=[{x:260,y:345,type:'golf cart',color:'#c6d8b5',room:'Horse parking lot',driver:true,speed:0,phase:0,face:1},{x:420,y:345,type:'golf cart',color:'#e5c870',room:'Horse parking lot',driver:true,speed:0,phase:0,face:1}];cars.push(...horseShuttles,{x:260,y:255,type:'little car',color:'#a6cde1',room:'Horse parking lot',speed:0,phase:0,face:1},{x:580,y:255,type:'little car',color:'#c48c73',room:'Horse parking lot',speed:0,phase:0,face:1});
function drawHorseParking(){rect(165,175,530,290,'#b8b5a4');for(let x=200;x<590;x+=160){line([[x,230],[x,385],[x+115,385],[x+115,230]],'#fff8ed',3)}text('GOLF CART PARKING',430,205,24);text('SHUTTLE → HORSE STADIUM',430,440,19);cars.filter(v=>v.room==='Horse parking lot').forEach(drawCar)}
function rideHorseShuttle(){if(scene!=='inside'||currentBuilding.name!=='Horse parking lot')visitParkArea('Horse parking lot');const other=secondTurn?playerOneView:playerTwo;const cart=horseShuttles.find(v=>v!==other?.vehicle);vehicle=cart;p.x=cart.x;p.y=cart.y;themeParkRide={name:'Horse shuttle',elapsed:0,cart};notify('The golf cart driver is taking you to the horse stadium!');updateUI()}
function horseTrackPoint(t){const a=t*Math.PI*2;return {x:530+285*Math.cos(a),y:350+100*Math.sin(a)}}
let horseAnnouncerOn=false,horseAnnouncementTimer=0,lastHorseLeader=null;
const horseSpeeds=['Medium','Medium'];let selectedRacer=4;
function chooseRacer(number){selectedRacer=number;notify('Controlling horse '+number);activityRoom='';updateUI()}
function setSelectedRacerSpeed(speed){if(selectedRacer<=3)setOtherHorseSpeed(selectedRacer,speed);else setHorseSpeed(speed)}
function setHorseSpeed(speed){horseSpeeds[secondTurn?1:0]=speed;notify('Horse speed: '+speed);sound('bell')}
function horsePlayerProgress(number){const currentNumber=secondTurn?5:4;const other=twoPlayers?(secondTurn?playerOneView:playerTwo):null;const ride=number===currentNumber?themeParkRide:other?.themeParkRide;return (ride?.distance??horseRaceClock*.12)+.06*Math.sin(horseRaceClock*.7+(number===4?Math.PI/3:Math.PI))}
const otherHorseSpeeds=['Medium','Medium','Medium'],otherHorseOffsets=[0,0,0];
function setOtherHorseSpeed(number,speed){otherHorseSpeeds[number-1]=speed;notify('Horse '+number+': '+speed);sound('bell')}
function horseRaceProgress(i){return horseRaceClock*.12+otherHorseOffsets[i]+.05*Math.sin(horseRaceClock*.7+i*Math.PI*2/3)}
function horseStandings(){const racers=[1,2,3].map((number,i)=>({number,progress:horseRaceProgress(i)}));if(themeParkRide?.name==='Horse race')racers.push({number:secondTurn?5:4,progress:horsePlayerProgress(secondTurn?5:4)});const other=twoPlayers?(secondTurn?playerOneView:playerTwo):null;if(other?.currentBuilding?.name==='Horse racing fair'&&other.themeParkRide?.name==='Horse race')racers.push({number:secondTurn?4:5,progress:horsePlayerProgress(secondTurn?4:5)});return racers.sort((a,b)=>b.progress-a.progress||a.number-b.number)}
function horseAnnouncement(){const leaders=horseStandings();return (lastHorseLeader===null?'Horse number ':'Now horse number ')+leaders[0].number+' is in first place!'}
function speakHorseAnnouncer(){const leader=horseStandings()[0].number;if(leader===lastHorseLeader)return;const message=horseAnnouncement();lastHorseLeader=leader;notify('Announcer: '+message);if(!muted&&typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){speechSynthesis.cancel();const words=new SpeechSynthesisUtterance(message);words.rate=.85;speechSynthesis.speak(words)}}
function toggleHorseAnnouncer(){horseAnnouncerOn=!horseAnnouncerOn;horseAnnouncementTimer=2;lastHorseLeader=null;if(horseAnnouncerOn)speakHorseAnnouncer();else if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();activityRoom='';updateUI()}
function drawHorseRadio(){rect(760,175,135,90,'#a6cde1');rect(770,186,113,39,'#fff8ed');person(823,222,0,false,'#d8c875');circle(823,189,13);line([[810,185],[810,199]],'#77796a',4);line([[836,185],[836,199]],'#77796a',4);line([[836,199],[830,205]],'#77796a',2);line([[850,223],[850,205]],'#77796a',3);circle(850,202,5,'#77796a');line([[830,175],[830,150],[850,143]],'#77796a',3);text('RACE RADIO',825,252,14);const order=horseStandings();rect(730,270,170,58,'#f8e3a1');text('1st: Horse '+order[0].number,815,289,16);text('2nd: '+order[1].number+'   3rd: '+order[2].number,815,315,14)}
function drawHorseFair(){rect(150,170,760,340,'#c6d8b5');drawHorseStadium();c.beginPath();c.ellipse(530,350,355,135,0,0,Math.PI*2);c.fillStyle='#d8b997';c.fill();c.strokeStyle='#77796a';c.stroke();c.beginPath();c.ellipse(530,350,235,65,0,0,Math.PI*2);c.fillStyle='#c6d8b5';c.fill();for(const x of [180,740]){line([[x,245],[x+60,185],[x+120,245],[x,245]],'#c77755',8);rect(x+5,245,110,40,'#f1d66c');line([[x+55,248],[x+55,285]],'#77796a',3)}rect(455,180,150,55,'#a6cde1');rect(470,190,60,28,'#fff8ed');circle(580,239,10,'#383b39');circle(580,239,10,'#383b39');text('CANDY & SNOW CONES',530,175,13);drawHorseRadio();for(let i=0;i<3;i++){const pos=horseTrackPoint(((horseRaceProgress(i)%1)+1)%1);drawHorse(pos.x,pos.y,time*14,['#aa8064','#e2cfac','#77796a'][i],['#e4b3d0','#a6cde1','#d9c677'][i],i+1)}const riders=[[{currentBuilding,themeParkRide},secondTurn?'#b5d5ab':'#83b6cf'],[twoPlayers?(secondTurn?playerOneView:playerTwo):null,secondTurn?'#83b6cf':'#b5d5ab']];for(const [state,color] of riders)if(state?.currentBuilding?.name==='Horse racing fair'&&state.themeParkRide?.name==='Horse race'){const pos=horseTrackPoint(((horsePlayerProgress(color==='#b5d5ab'?5:4)%1)+1)%1);drawHorse(pos.x,pos.y+18,state.themeParkRide.elapsed*14,'#c48c73',color,color==='#b5d5ab'?5:4)}rect(345,500,170,22,'#d9c9ab');text('CROSSING',430,517,15);line([[165,490],[370,490]],'#f8f2df',5);line([[490,490],[895,490]],'#f8f2df',5);for(let x=165;x<=895;x+=30)if(x<370||x>490)line([[x,477],[x,506]],'#77796a',3);rect(730,475,160,35,'#e5c870');text('🚚 TRUCK EVENT →',810,499,14);for(const x of [370,490]){line([[x,475],[x,507]],'#77796a',5);circle(x,473,4,'#d8c875')}if(horseGateOpen>0){line([[370,490],[370,453]],'#b5d5ab',6);line([[490,490],[490,453]],'#b5d5ab',6)}else line([[370,490],[490,490]],'#c77755',6);text(horseGateOpen>0?'GATES OPEN · cross now!':'Gates open when the race ends',430,525,15)}
let horseGateOpen=0,horseRaceClock=0,horseGateRound=0;
function updateHorseGates(dt){for(let i=0;i<3;i++)otherHorseOffsets[i]+=dt*({'Slow':.06,'Medium':.12,'Super Fast':.24}[otherHorseSpeeds[i]]-.12);if(horseAnnouncerOn&&scene==='inside'&&currentBuilding.name==='Horse racing fair'){horseAnnouncementTimer-=dt;if(horseAnnouncementTimer<=0){horseAnnouncementTimer=2;speakHorseAnnouncer()}}horseGateOpen=Math.max(0,horseGateOpen-dt);horseRaceClock+=dt;if(Math.floor(horseRaceClock/24)>horseGateRound){horseGateRound=Math.floor(horseRaceClock/24);horseGateOpen=8;if(scene==='inside'&&currentBuilding.name==='Horse racing fair')notify('Race finished! The gates are open for 8 seconds.')}}
function startHorseRace(){horseGateOpen=0;themeParkRide={name:'Horse race',elapsed:0,distance:horseRaceClock*.12};sound('bell');notify('You’re racing a horse! Two laps around the track.')}
function drawPlane(x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);c.strokeStyle='#53564c';c.lineWidth=2;function shape(points,fill){c.beginPath();c.moveTo(...points[0]);for(const point of points.slice(1))c.lineTo(...point);c.closePath();c.fillStyle=fill;c.fill();c.stroke()}shape([[-78,-4],[-102,-48],[-83,-49],[-50,-7]],'#a6cde1');shape([[-72,4],[-104,28],[-86,30],[-46,7]],'#a6cde1');shape([[-8,-8],[-42,-65],[-20,-68],[52,-7]],'#d9e4e5');shape([[-8,5],[-43,57],[-19,60],[53,6]],'#d9e4e5');for(const [ex,ey] of [[3,-35],[4,30]]){rect(ex-15,ey-7,40,14,'#bdc7c8');circle(ex+25,ey,7,'#77796a');circle(ex+25,ey,3,'#383b39');line([[ex-12,ey-4],[ex+10,ey-4]],'#f8f2df',1)}c.beginPath();c.moveTo(-100,0);c.quadraticCurveTo(-85,-17,-62,-17);c.lineTo(65,-17);c.quadraticCurveTo(95,-15,116,0);c.quadraticCurveTo(97,13,65,14);c.lineTo(-66,14);c.quadraticCurveTo(-91,13,-100,0);c.fillStyle='#f8f2df';c.fill();c.stroke();line([[-75,6],[85,6]],'#64889d',3);shape([[76,-13],[90,-9],[100,-3],[82,-3]],'#64889d');for(let wx=-57;wx<64;wx+=15){rect(wx,-9,7,8,'#a6cde1')}rect(-70,-11,9,22,'#e4e4d9');rect(57,-11,9,22,'#e4e4d9');line([[-55,14],[-55,23]],'#77796a',3);line([[75,12],[75,23]],'#77796a',3);circle(-55,24,6,'#383b39');circle(-46,24,6,'#383b39');circle(75,24,5,'#383b39');text('DOODLE AIR',6,1,8,'#64889d');circle(-80,-39,5,'#e5c870');c.restore()}
function drawAirport(){if(themeParkRide?.name==='Airplane flight'){rect(130,130,600,420,'#a6cde1');for(let i=0;i<5;i++){const x=160+((i*150-themeParkRide.elapsed*90)%650+650)%650;circle(x,220+(i%2)*130,26,'#fff8ed');circle(x+30,230+(i%2)*130,35,'#fff8ed')}drawPlane(430,330+Math.sin(themeParkRide.elapsed*2)*8,1.3);text('Flying to '+themeParkRide.destination,430,480,21);return}rect(155,170,550,320,'#b8b5a4');c.save();c.translate(230,65);rect(395,155,34,155,'#d9e4e5');rect(370,155,84,42,'#a6cde1');for(let x=377;x<450;x+=19){rect(x,162,14,23,'#64889d');line([[x+2,164],[x+10,168]],'#fff8ed',1)}line([[365,155],[412,139],[459,155]],'#77796a',4);line([[412,140],[412,116]],'#77796a',3);circle(412,115,8,'#d8c875');const radarAngle=reduced.matches?0:time;line([[412,115],[412+Math.cos(radarAngle)*24,115+Math.sin(radarAngle)*8]],'#77796a',3);line([[440,145],[440,126]],'#77796a',2);circle(440,126,3,'#c77755');text('CONTROL TOWER',413,328,14);c.restore();line([[180,360],[680,360]],'#f8f2df',4);for(let x=200;x<670;x+=65)rect(x,355,25,10,'#f8f2df');rect(190,180,180,90,'#a6cde1');for(let x=205;x<350;x+=35)rect(x,195,24,30,'#fff8ed');text('AIRPORT TERMINAL',280,252,14);drawPlane(535,250,.85);drawPlane(540,430,.8);const shuttle=themeParkRide?.name==='Airport shuttle';const progress=shuttle?Math.min(1,themeParkRide.elapsed/2):0;const cartX=260+progress*90,cartY=420-progress*140;drawCar({x:cartX,y:cartY,type:'airport shuttle',color:'#e5c870',driver:true,phase:shuttle?time*8:0,speed:shuttle?140:0,face:1});if(shuttle)person(cartX-13,cartY-10,0,false,secondTurn?'#b5d5ab':'#83b6cf');rect(605,185,60,70,'#c9bea3');for(let y=195;y<250;y+=9)line([[608,y],[662,y]],'#77796a',2);rect(610,165,48,24,'#b5d5ab');text('M',635,182,20);text('SUBWAY ↓',635,275,13);text('SHUTTLE → TERMINAL',290,470,15)}
function enterAirportSubway(){vehicle=null;themeParkRide=null;trip=stations.findIndex(s=>s.name==='Airport station');scene='subway';map=false;sound('subway');notify('Underground at Airport station! Click Ride train.');updateUI()}
function startAirportShuttle(){themeParkRide={name:'Airport shuttle',elapsed:0};notify('The shuttle driver is taking you to the terminal.')}
function flyToPlace(destination){themeParkRide={name:'Airplane flight',destination,elapsed:0};sound('board');notify('Your pilot is flying you to '+destination+'!');updateUI()}
const touchTrucks=[{x:240,y:290,type:'truck',color:'#aacbd4'},{x:440,y:290,type:'fire engine',color:'#d89a85'},{x:620,y:290,type:'bus',color:'#c7d2b0'}].map(v=>({...v,room:'Touch a Truck',displayOnly:true,speed:0,phase:0,face:1}));cars.push(...touchTrucks);for(const [i,type] of ['little car','motorcycle','boat','train','taxi','bicycle','scooter','police car','police motorcycle','trolleybus','golf cart','airport shuttle'].entries())touchTrucks.push({x:210+(i%4)*170,y:220+Math.floor(i/4)*100,type,color:['#aacbd4','#d89a85','#c7d2b0'][i%3],room:'Touch a Truck',displayOnly:true,speed:0,phase:0,face:1});cars.push(...touchTrucks.slice(3));touchTrucks.forEach((v,i)=>{v.x=210+(i%4)*170;v.y=215+Math.floor(i/4)*75});
function drawTouchTrucks(){rect(155,170,720,320,'#e5dcc4');text('TOUCH A TRUCK!',530,175,28);for(const v of cars.filter(v=>v.room==='Touch a Truck'))drawCar(v);for(let x=200;x<690;x+=100){line([[x,405],[x+12,375],[x+24,405],[x,405]],'#c77755',5)}text('Climb in · honk · exhibits stay parked!',530,475,20)}
function boardTouchTruck(type){const other=secondTurn?playerOneView:playerTwo;const truck=touchTrucks.find(v=>v.type===type&&v!==other?.vehicle);if(!truck){notify('That truck is in use. Try another one!');return}if(!truck.room){truck.room='Touch a Truck';truck.x=type==='truck'?240:type==='fire engine'?440:620;truck.y=290}vehicle=truck;p.x=truck.x;p.y=truck.y;sound('board');notify('You’re in! Press H for the horn, or G for Player Two.');updateUI()}
function drawGolfTrack(){rect(155,165,550,320,'#c6d8b5');rect(190,195,490,275,'#d0c9b6');rect(260,260,350,130,'#c6d8b5');line([[220,435],[220,230],[650,230],[650,435],[220,435]],'#f8f2df',2);for(let y=414;y<466;y+=12)for(let x=280;x<305;x+=12)rect(x,y,12,12,(x+y)%24?'#53564c':'#f8f2df');text('GOLF CART LOOP',430,300,24);text('Drive around the grass island!',430,340,17);for(const v of cars.filter(v=>v.room==='Golf cart track'))drawCar(v);if(vehicle?.type==='golf cart')text('Laps: '+(vehicle.golfLaps||0),430,380,19)}
function updateGolfTrack(){if(scene!=='inside'||currentBuilding.name!=='Golf cart track'||vehicle?.type!=='golf cart')return;const gates=[[640,430],[640,230],[220,230],[220,430]];const gate=gates[vehicle.golfGate||0];if(Math.hypot(p.x-gate[0],p.y-gate[1])<55){vehicle.golfGate=((vehicle.golfGate||0)+1)%4;if(!vehicle.golfGate){vehicle.golfLaps=(vehicle.golfLaps||0)+1;sound('bell');notify('Golf cart lap '+vehicle.golfLaps+' complete!')}}}
const trampolines=[{x:270,y:260},{x:270,y:350},{x:270,y:440}];
const indoorPlay=[{name:'Bounce house',x:540,y:270},{name:'Little slide',x:470,y:415},{name:'Play set',x:635,y:410}];
function startIndoorPlay(name){themeParkRide={name,elapsed:0};sound('bell');notify('Have fun on the '+name.toLowerCase()+'!')}
function drawIndoorPlay(){rect(440,225,190,85,'#e4b3d0');rect(455,270,160,40,'#a6cde1');for(const x of [435,605]){rect(x,200,30,105,'#d8c875');circle(x+15,200,15,'#e4b3d0')}rect(505,240,65,62,'#77796a');text('BOUNCE HOUSE',535,330,14);line([[425,440],[425,350],[460,350],[530,445]],'#d6a35e',12);for(let y=370;y<440;y+=15)line([[410,y],[438,y]],'#77796a',2);line([[445,350],[445,325],[464,325]],'#77796a',3);rect(600,365,60,45,'#d8c875');line([[590,365],[630,335],[670,365]],'#c77755',7);line([[605,410],[605,455]],'#8b715b',5);line([[655,410],[655,455]],'#8b715b',5);line([[585,455],[620,380]],'#77796a',3);for(let i=0;i<4;i++)line([[590+i*7,441-i*15],[608+i*7,447-i*15]],'#77796a',2);for(const [state,color] of [[{currentBuilding,themeParkRide},secondTurn?'#b5d5ab':'#83b6cf'],[twoPlayers?(secondTurn?playerOneView:playerTwo):null,secondTurn?'#83b6cf':'#b5d5ab']]){if(state?.currentBuilding?.name!=='Trampoline park')continue;const ride=state.themeParkRide;if(!ride)continue;const t=ride.elapsed;if(ride.name==='Bounce house')person(540,280-(reduced.matches?0:Math.abs(Math.sin(t*5))*45),0,false,color);if(ride.name==='Little slide'){const f=(t%3)/3;person(455+70*f,350+95*f,0,false,color)}if(ride.name==='Play set')person(630,405-(reduced.matches?0:Math.sin(t*2)*10),0,false,color)}}
function drawTrampolinePark(){rect(160,170,540,315,'#d8e0c8');text('TRAMPOLINE PARK',300,200,22);drawIndoorPlay();for(const t of trampolines){rect(t.x-65,t.y-40,130,80,'#83b6cf');rect(t.x-49,t.y-27,98,54,'#77796a');for(let x=t.x-45;x<t.x+50;x+=13){line([[x,t.y-39],[x,t.y-27]],'#f8f2df',2);line([[x,t.y+27],[x,t.y+39]],'#f8f2df',2)}const rider=themeParkRide?.name==='Trampoline'&&themeParkRide.x===t.x;const other=secondTurn?playerOneView:playerTwo;const otherRider=twoPlayers&&other?.currentBuilding?.name==='Trampoline park'&&other.themeParkRide?.x===t.x;if(rider||otherRider){const bounce=reduced.matches?0:Math.abs(Math.sin(time*4))*50;if(rider)person(t.x+(otherRider?-12:0),t.y-10-bounce,0,false,secondTurn?'#b5d5ab':'#83b6cf');if(otherRider)person(t.x+12,t.y-10-bounce,0,false,secondTurn?'#83b6cf':'#b5d5ab')}}text('Walk to a mat and press '+(secondTurn?'F':'E')+' to bounce!',430,510,17)}
const ferrisWheelPeriod=16;
function ferrisWheelAngle(elapsed){
  return Math.PI/2+elapsed/ferrisWheelPeriod*2*Math.PI;
}
function startThemeRide(name,lookOut=false){
  const other=twoPlayers?(secondTurn?playerOneView:playerTwo):null;
  const sharedWheel=name==='Ferris wheel'&&other?.scene==='inside'&&other.currentBuilding?.name==='Theme park'&&other.themeParkRide?.name===name;
  themeParkRide={name,elapsed:sharedWheel?other.themeParkRide.elapsed:0,lookOut};
  touchWalkTargets[secondTurn?1:0]=null;
  if(name==='Ferris wheel'){
    Object.assign(p,{x:245,y:370});
    activityRoom='';
    sound('board');
    notify(lookOut?'You’re on the Ferris wheel. Look out at the park!':'You’re on the Ferris wheel. Use Look out for the window view.');
  }else notify('Enjoy the '+name+'!');
}
function toggleFerrisLookout(){
  if(scene!=='inside'||currentBuilding.name!=='Theme park')return;
  if(themeParkRide?.name==='Ferris wheel'){
    themeParkRide.lookOut=!themeParkRide.lookOut;
    activityRoom='';
  }else startThemeRide('Ferris wheel',true);
}
function drawFerrisLookout(ride){
  const angle=reduced.matches?Math.PI*1.3:ferrisWheelAngle(ride.elapsed);
  const height=(1-Math.sin(angle))/2;
  const window=[154,158,552,322],ridge=255+height*56;
  rect(130,130,600,420,'#e3cfaa');
  c.save();c.beginPath();c.rect(...window);c.clip();
  c.fillStyle='#c4dfeb';c.fillRect(...window);
  for(const [x,y,r] of [[226,196,15],[521,184,19],[644,220,13]]){
    circle(x,y+height*9,r,'#f8f1df');
    circle(x+r,y+height*9,r*.75,'#f8f1df');
  }
  for(let i=0;i<12;i++){
    const x=157+i*48,h=25+(i*17)%44;
    rect(x,ridge-h,35,h,['#9eb4bd','#b1bec2','#b4b5aa'][i%3]);
    for(let row=ridge-h+8;row<ridge-5;row+=11)for(const dx of [7,21]){
      c.fillStyle='#e3edf0';c.fillRect(x+dx,row,5,5);
    }
  }
  c.fillStyle='#c9d6ac';c.fillRect(154,ridge,552,480-ridge);
  const scale=1.03-height*.25,pan=Math.cos(angle)*24;
  c.translate(426-480*scale+pan,ridge-223*scale);
  c.scale(scale,scale);
  line([[95,374],[310,366],[445,380],[600,365],[777,374]],'#eee3c6',22);
  line([[338,393],[380,340],[425,324]],'#eee3c6',13);
  for(const [x,y] of [[225,318],[291,291],[343,331],[543,301],[711,340],[736,348]])tree(x,y);
  for(const [x,y,color] of [[300,372,'#d88b7d'],[397,380,'#83b6cf'],[549,371,'#bd94c4'],[684,384,'#e5c870']]){
    c.save();c.translate(x,y);c.scale(.47,.47);person(0,0,0,false,color);c.restore();
  }
  drawThemeCarousel(angle,false);
  drawThemeCoaster(reduced.matches?0:time,false);
  rect(315,318,61,28,'#d3ad82');rect(311,313,69,9,'#d89188');text('🍿',346,339,16);
  c.restore();
  rect(154,158,552,322);
  line([[154,159],[705,159],[705,480],[154,480],[154,159]],'#6f6d64',9);
  line([[429,160],[429,479]],'#6f6d64',7);
  line([[174,175],[222,218]],'#e3eff1',3);
  line([[450,175],[482,206]],'#e3eff1',3);
  rect(174,481,514,17,'#9c8269');
  text('🎡  FERRIS WHEEL',430,105,28);
  text('🎠  THEME PARK  🎢',430,532,20);
}
function drawThemePark(){
rect(145,160,570,330,'#d8e0c8');text('WELCOME TO THE THEME PARK',430,187,20);const angle=reduced.matches?0:time*.7;
const other=twoPlayers?(secondTurn?playerOneView:playerTwo):null;
const ride=themeParkRide?.name==='Ferris wheel'?themeParkRide:other?.themeParkRide;
const wheelAngle=ride?.name==='Ferris wheel'?ferrisWheelAngle(ride.elapsed):angle;
// Steel wheel, braced supports, and upright enclosed cabins.
line([[245,265],[202,365]],'#8b958f',7);line([[245,265],[288,365]],'#8b958f',7);line([[213,335],[277,335]],'#77796a',3);circle(245,265,68);circle(245,265,62);circle(245,265,8,'#e5c870');
for(let j=0;j<10;j++){const a=wheelAngle+j*Math.PI/5,x=245+Math.cos(a)*68,y=265+Math.sin(a)*68;line([[245,265],[x,y]],'#8b958f',2);line([[x,y],[x,y+7]],'#77796a',2);rect(x-11,y+7,22,21,['#d89a85','#b5c9de','#e5c870'][j%3]);rect(x-7,y+10,14,9,'#c7dee0');line([[x-14,y+6],[x+14,y+6]],'#77796a',3);if(j===0)themePassengers('Ferris wheel',x,y+13)}text('FERRIS WHEEL',245,397,14);
drawThemeCarousel(angle);
drawThemeCoaster(time);
text('Walk up and press '+(secondTurn?'F':'E')+' to ride!',430,455,19);
}
function drawThemeCarousel(angle,riders=true){
// A striped canopy, gold poles, horses, and a rotating platform.
c.fillStyle='#e3b6cc';c.beginPath();c.moveTo(405,275);c.quadraticCurveTo(421,255,465,226);c.quadraticCurveTo(510,255,525,275);c.closePath();c.fill();c.stroke();for(let x=417;x<520;x+=20)line([[465,226],[x,275]],'#f8f2df',4);circle(465,225,4,'#e5c870');rect(405,275,120,10,'#e5c870');rect(405,347,120,12,'#d89a85');line([[465,283],[465,348]],'#77796a',4);
for(let j=0;j<3;j++){const x=465+Math.sin(angle+j*2)*43,y=326+Math.sin(angle*2+j)*4;line([[x,285],[x,348]],'#cea144',2);rect(x-13,y-5,26,12,['#f8f2df','#e9c6ac','#b5c9de'][j]);line([[x+10,y-3],[x+15,y-15],[x+22,y-13],[x+16,y-6]],'#77796a',3);line([[x-9,y+6],[x-14,y+17]],'#77796a',2);line([[x+7,y+6],[x+12,y+17]],'#77796a',2);if(riders&&j===0)themePassengers('Carousel',x,y-10)}if(riders)text('CAROUSEL',465,397,14);
}
function drawThemeCoaster(clock,riders=true){
// Smooth coaster hills with cross ties and a linked train.
const trackY=u=>300-Math.sin(u*Math.PI*3)*37;for(let x=560;x<=704;x+=18){const u=(x-560)/144;line([[x,trackY(u)],[x,369]],'#a49a85',2)}
for(let offset=0;offset<=7;offset+=7){const points=[];for(let j=0;j<=48;j++)points.push([560+j*3,trackY(j/48)+offset]);line(points,'#77796a',2)}for(let j=0;j<=24;j++){const u=j/24,x=560+u*144;line([[x,trackY(u)],[x,trackY(u)+7]],'#77796a',1)}
for(let j=0;j<3;j++){const u=((clock*.17-j*.07)%1+1)%1,x=560+u*144,y=trackY(u)-12;rect(x-9,y,18,11,['#d89a85','#e5c870','#b5c9de'][j]);circle(x-5,y+12,3,'#53564c');circle(x+5,y+12,3,'#53564c');line([[x-9,y],[x-9,y-5],[x-3,y-5]],'#77796a',2);if(riders&&j===0)themePassengers('Roller coaster',x,y-4)}if(riders)text('ROLLER COASTER',635,397,13);}

function updateThemeRide(dt){if(!themeParkRide)return false;themeParkRide.elapsed+=dt;if(themeParkRide.name===monsterPracticeRide){updateMonsterPractice(themeParkRide,dt);return true}if(themeParkRide.name==='Ferris wheel')return true;if(themeParkRide.name==='Hayride'){if(themeParkRide.elapsed>=20){themeParkRide=null;notify('Back at the welcome house!');updateUI()}return true}if(themeParkRide.name==='Horse race'){themeParkRide.distance=(themeParkRide.distance||0)+dt*({'Slow':.06,'Medium':.12,'Super Fast':.24}[horseSpeeds[secondTurn?1:0]]);const round=Math.floor(themeParkRide.elapsed/6);if(round>(themeParkRide.round||0)){themeParkRide.round=round;horseGateOpen=8;sound('bell');notify('Two more laps finished! Keep riding, or press '+(secondTurn?'F':'E')+' to get off.')}audioUpdate();return true}if(themeParkRide.name==='Airport shuttle'){if(themeParkRide.elapsed>=2){visitParkArea('Airport terminal');notify('At the terminal! Choose a place to fly.')}return true}if(themeParkRide.name==='Airplane flight'){if(themeParkRide.elapsed>=8){const destination=themeParkRide.destination;if(['Arcade','Pool'].includes(destination))shopDestination=destination;themeParkRide=null;vehicle=null;scene='city';Object.assign(p,destinationPoint(destination));p.y+=60;sound('bell');notify('Your plane landed near '+destination+'!');updateUI()}return true}if(themeParkRide.name==='Horse shuttle'){p.x=Math.min(665,p.x+dt*75);vehicle.x=p.x;vehicle.y=p.y;vehicle.phase+=dt*8;if(themeParkRide.elapsed>=6){const cart=themeParkRide.cart;cart.x=secondTurn?420:260;cart.y=345;visitParkArea('Horse racing fair');sound('bell');notify('Welcome to the horse stadium!')}return true;}if(themeParkRide.elapsed>=8){if(themeParkRide.name==='Horse race'){horseGateOpen=8;horseRaceClock=0}themeParkRide=null;sound('bell');notify('Ride finished! Try another one.');updateUI()}audioUpdate();return true}
const derbyRamps=[{x:400,y:1910},{x:600,y:2010}];
const derbyGate={x:300,y:2040},derbyPoints=[[140,2010],[140,1910],[820,1910],[820,2010]];let derbyRace=null;
let derbyChooserTwo=false;
function chooseDerby(){derbyChooserTwo=secondTurn;releaseKeys();$('#derby-choice').showModal()}
function startDerby(race=false){$('#derby-choice').close();if(vehicle&&!['motorcycle','police motorcycle'].includes(vehicle.type)){notify('Hop out first to ride a derby motorcycle.');return}if(!vehicle){let bike=cars.find(v=>v.derby&&v.derbyPlayer===(secondTurn?2:1));if(!bike){bike={x:300,y:2010,type:'motorcycle',color:'#c48c73',derby:true,derbyPlayer:secondTurn?2:1,speed:0,phase:0,face:1};cars.push(bike)}vehicle=bike}p.x=vehicle.x=300;p.y=vehicle.y=2010;derbyRace={elapsed:0,checkpoint:0,rival:race?{x:300,y:2020,type:'motorcycle',color:'#b5c9de',speed:150,phase:0,face:-1,index:0,finished:false}:null};sound('bell');notify('Motorcycle derby! Follow the gold rings around the track.');updateUI()}
function drawDerby(){for(const y of [1840,2060]){rect(90,y,780,30,'#c7b493');for(let row=0;row<3;row++)line([[90,y+row*10],[870,y+row*10]],'#77796a',2);for(let x=100;x<870;x+=90)line([[x,y+30],[x,y+37]],'#77796a',2)}line([[90,1810],[90,1850]],'#77796a',3);line([[870,1810],[870,1850]],'#77796a',3);line([[90,1810],[300,1820],[650,1820],[870,1810]],'#77796a',2);for(let x=120;x<850;x+=55){line([[x,1818],[x,1830]],'#77796a',1);circle(x,1833,5,'#f4df8b')}for(let j=0;j<14;j++){const x=100+j*55,y=j%2?1850:2070;person(x,y,j*.7,false,['#e3b6cc','#b5c9de','#c9d0ac','#e9c6ac'][j%4],!!derbyRace)}rect(80,1865,800,190,'#d6dfbc');rect(115,1885,730,145,'#d2c8ad');rect(170,1940,620,45,'#d6dfbc');line([[115,2015],[115,1885],[845,1885],[845,2030],[115,2030]],'#f8f2df',3);for(const ramp of derbyRamps){c.fillStyle='#c8a87c';c.beginPath();c.moveTo(ramp.x-22,ramp.y+14);c.lineTo(ramp.x+22,ramp.y-8);c.lineTo(ramp.x+22,ramp.y+14);c.closePath();c.fill();c.stroke();line([[ramp.x-22,ramp.y+14],[ramp.x+22,ramp.y-8]],'#77796a',3);text('JUMP',ramp.x,ramp.y-20,11)}text('MOTORCYCLE DERBY',480,1877,18);text('START / FINISH',300,2048,14);for(let j=0;j<derbyPoints.length;j++){const [x,y]=derbyPoints[j];circle(x,y,16,derbyRace?.checkpoint===j?'#efcf70':'#f8f2df');text(String(j+1),x,y+5,13)}if(derbyRace?.rival){drawCar(derbyRace.rival);person(derbyRace.rival.x,derbyRace.rival.y-10,0,false,'#c9d0ac');text('Racer',derbyRace.rival.x,derbyRace.rival.y-55,13)}if(derbyRace)text('Ring '+(derbyRace.checkpoint+1)+'/4 · '+derbyRace.elapsed.toFixed(1)+' sec',480,1968,17)}
function updateDerby(dt){if(vehicle&&['motorcycle','police motorcycle'].includes(vehicle.type)){vehicle.jump=Math.max(0,(vehicle.jump||0)-dt);vehicle.jumpCooldown=Math.max(0,(vehicle.jumpCooldown||0)-dt);if(!vehicle.jumpCooldown&&vehicle.speed>50&&derbyRamps.some(r=>Math.hypot(r.x-p.x,r.y-p.y)<25)){vehicle.jump=.9;vehicle.jumpCooldown=1.5;sound('bell');notify('Wheee! Motorcycle jump!')}}if(!derbyRace)return;if(!vehicle||!['motorcycle','police motorcycle'].includes(vehicle.type)){derbyRace=null;return}derbyRace.elapsed+=dt;const rival=derbyRace.rival;if(rival&&!rival.finished){const [rx,ry]=derbyPoints[rival.index],dx=rx-rival.x,dy=ry-rival.y,d=Math.hypot(dx,dy);if(d<4){rival.index++;if(rival.index===4){rival.finished=true;notify('The other rider finished! Keep going to finish your lap.')}}else{const step=Math.min(d,150*dt);rival.x+=dx/d*step;rival.y+=dy/d*step;rival.phase+=step*.1;if(dx)rival.face=dx>0?1:-1}}const [x,y]=derbyPoints[derbyRace.checkpoint];if(Math.hypot(p.x-x,p.y-y)<35){derbyRace.checkpoint++;sound('bell');if(derbyRace.checkpoint===4){notify((derbyRace.rival?(derbyRace.rival.finished?'You finished second! ':'You won the race! '):'Derby complete! ')+'Your time: '+derbyRace.elapsed.toFixed(1)+' seconds.');sound('success');derbyRace=null}}}
const playground=[{x:185,y:765,kind:'swing',label:'Play on the swing'},{x:395,y:780,kind:'slide',label:'Go down the slide'}];let playgroundRide=null;
function drawPlayground(){rect(115,700,420,140,'#d7dfbf');text('PLAYGROUND',325,690,21);line([[135,810],[160,720],[260,720],[285,810]],'#77796a',4);line([[160,720],[260,720]],'#77796a',4);
for(const [x,phase] of [[185,0],[235,2]]){const sway=reduced.matches?0:Math.sin(time*2+phase)*13;line([[x,722],[x+sway,780]],'#77796a',2);rect(x+sway-12,780,24,5,'#d89a85');if(x===235)person(x+sway,773,time*3,false,'#e3b6cc');if(x===185&&playgroundRide?.kind==='swing')person(x+sway,773,0,false)}
rect(355,720,40,12,'#b5c9de');line([[355,732],[355,810]],'#77796a',3);line([[373,732],[373,810]],'#77796a',3);for(let y=740;y<808;y+=14)line([[355,y],[373,y]],'#77796a',2);line([[395,725],[470,802],[495,802]],'#b5c9de',10);line([[395,725],[470,802],[495,802]],'#77796a',2);
const t=(time*.25)%1;person(395+75*t,729+73*t,0,false,'#c9d0ac');if(playgroundRide?.kind==='slide'){const u=Math.min(1,playgroundRide.elapsed/2);person(395+75*u,729+73*u,0,false)}
}
function updatePlayground(dt){if(!playgroundRide)return false;playgroundRide.elapsed+=dt;if(playgroundRide.elapsed>playgroundRide.duration){p.x=playgroundRide.kind==='slide'?495:185;p.y=825;playgroundRide=null;notify('That was fun! Try another ride.');updateUI()}moving=false;audioUpdate();return true}
const canalBridges=[600,1570,2200].map(x=>({x,lift:0}));
// Keep the whole hull in the connected canal and river, including at the corner.
const boatWater={left:52,right:3548,top:40,bottom:2550,riverLeft:3052,canalTop:663,canalBottom:692};
function boatOnWater(x,y){return x>=boatWater.left&&x<=boatWater.right&&y>=boatWater.top&&y<=boatWater.bottom&&(x>=boatWater.riverLeft||(y>=boatWater.canalTop&&y<=boatWater.canalBottom))}
function boatPassageClear(x,y){return boatOnWater(x,y)&&!canalBridges.some(bridge=>bridge.lift<.85&&x+52>bridge.x&&x-52<bridge.x+130&&y>=boatWater.canalTop&&y<=boatWater.canalBottom)}
function keepBoatOnWater(){if(boatOnWater(p.x,p.y))return;const clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),river={x:clamp(p.x,boatWater.riverLeft,boatWater.right),y:clamp(p.y,boatWater.top,boatWater.bottom)},canal={x:clamp(p.x,boatWater.left,boatWater.right),y:clamp(p.y,boatWater.canalTop,boatWater.canalBottom)};Object.assign(p,Math.hypot(p.x-river.x,p.y-river.y)<=Math.hypot(p.x-canal.x,p.y-canal.y)?river:canal);if(vehicle){vehicle.x=p.x;vehicle.y=p.y}}
function moveBoat(dx,dy){keepBoatOnWater();const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/6)),sx=dx/steps,sy=dy/steps;for(let step=0;step<steps;step++){if(boatPassageClear(p.x+sx,p.y+sy)){p.x+=sx;p.y+=sy}else{if(boatPassageClear(p.x+sx,p.y))p.x+=sx;if(boatPassageClear(p.x,p.y+sy))p.y+=sy}}}
function boatWaterRoute(target){return [{x:3080,y:p.y},{x:3080,y:target.y},{x:target.x+140,y:target.y}]}

function updateCanalBridges(dt){for(const bridge of canalBridges){const approaching=cars.some(v=>v.type==='boat'&&!v.room&&Math.abs(v.y-677)<65&&Math.abs(v.x-(bridge.x+65))<260);bridge.lift+=((approaching?1:0)-bridge.lift)*Math.min(1,dt*4)}}
function drawCanal(){rect(0,640,3000,75,'#b4d5df');for(let x=30;x<3000;x+=95){const wave=reduced.matches?0:Math.sin(time*2+x*.01)*3;line([[x,665],[x+17,668+wave],[x+35,665]],'#7eaeb8',1.5)}for(const bridge of canalBridges){const x=bridge.x,lift=bridge.lift;rect(x,625,130,105,'#d9c9ab');for(let y=635;y<725;y+=15)line([[x,y],[x+130,y]],'#b7a98e',1);for(const edge of [x+5,x+125]){line([[edge,617],[edge,734]],'#77796a',4);for(let y=625;y<730;y+=20)line([[edge-4,y],[edge+4,y]],'#77796a',3)}line([[x+65,635],[x+65,660]],'#fff8ed',2);line([[x+65,690],[x+65,715]],'#fff8ed',2);if(lift>.02){rect(x+9,641,112,73,'#b4d5df');const reach=36*(1-lift);rect(x+9,641,112,reach,'#d9c9ab');rect(x+9,714-reach,112,reach,'#d9c9ab');line([[x+12,641],[x+12+lift*28,641-lift*35]],'#77796a',5);line([[x+12,714],[x+12+lift*28,714+lift*35]],'#77796a',5);circle(x+124,629,5,'#d96359');circle(x+124,721,5,'#d96359')}}text('CANAL BRIDGES',1100,625,19)}
function drawCityPedestrians(){
const colors=['#83b6cf','#c48c73','#b5d5ab','#c9b4d6','#e3b85e','#d89a85'];
for(let i=0;i<36;i++){
const row=Math.floor(i/9),base=170+(i%9)*300,y=[618,1228,1908,2488][row];
const walk=reduced.matches?0:Math.sin(time*.35+i)*65;
person(base+walk,y+(i%2)*5,time*(5+i%3),!reduced.matches,colors[i%colors.length]);
if(i%5===0)rect(base+walk+10,y+2+(i%2)*5,9,12,'#d9c9ab');
}
}
const hotDogCarts=[[900,625],[1900,1235],[2550,1915]];
function drawNewYorkStreets(){
for(const y of [465,610,1075,1220,1755,1900,2335,2485]){rect(35,y,2900,25,'#ddd9cf');for(let x=35;x<2935;x+=55)line([[x,y],[x,y+25]],'#b2ada1',1)}
for(const [x,y] of hotDogCarts){
rect(x,y-30,60,28,'#c3c7c7');circle(x+10,y,7,'#383b39');circle(x+50,y,7,'#383b39');line([[x+30,y-30],[x+30,y-80]],'#77796a',2);
c.beginPath();c.moveTo(x-9,y-57);c.lineTo(x+30,y-85);c.lineTo(x+69,y-57);c.closePath();c.fillStyle='#e5c870';c.fill();c.stroke();for(let stripe=0;stripe<6;stripe++){c.beginPath();c.moveTo(x+30,y-85);c.lineTo(x-9+stripe*13,y-57);c.lineTo(x+4+stripe*13,y-57);c.closePath();c.fillStyle=['#e96b63','#edaa55','#f4d44d','#85ad75','#83b6cf','#ab85bd'][stripe];c.fill();line([[x-9+stripe*13,y-57],[x+4+stripe*13,y-57]],'#fff8ed',2)}rect(x-3,y-34,66,6,'#e5e8e6');rect(x+40,y-65,18,26,'#aacbd4');line([[x+40,y-65],[x+58,y-65]],'#77796a',3);rect(x+4,y-26,18,10,'#53564c');rect(x+37,y-26,19,10,'#fff8ed');text(x===1900?'🥨':'🌭',x+30,y-38,20);
for(const xx of [x+8,x+20]){rect(xx,y-49,6,14,xx===x+8?'#d96359':'#e5c870');rect(xx+1,y-53,4,4,'#fff8ed')}
rect(x-7,y-28,80,39,'#77796a');for(const [stripe,color] of ['#e96b63','#edaa55','#f4d44d','#85ad75','#83b6cf','#ab85bd'].entries())rect(x-5+stripe*13,y-26,13,35,color);
rect(x-2,y-24,69,11,'#fff8ed');text('NEW YORK STREET EATS',x+32,y-16,5.5,'#383b39');
rect(x-1,y-11,31,17,'#fff8ed');rect(x+34,y-11,31,17,'#fff8ed');text(x===1900?'🥨':'🌭',x+14,y+2,15);text('2 COINS',x+49,y,6,'#383b39');
line([[x+3,y+8],[x+64,y+8]],'#fff0a2',2);person(x+78,y-2,0,false,'#f8f2df');text('🌭',x+78,y-43,17);
}
for(const {x,y} of stations){rect(x-55,y+12,110,55,'#77796a');for(let step=0;step<7;step++)rect(x-48+step*3,y+15+step*7,96-step*6,5,'#c9c5b7');line([[x-56,y],[x-56,y+68]],'#383b39',4);line([[x+56,y],[x+56,y+68]],'#383b39',4);line([[x,y],[x,y-60]],'#383b39',4);circle(x,y-60,10,'#85ad75');rect(x+15,y-70,100,24,'#383b39');text('SUBWAY',x+65,y-53,13,'#fff8ed');for(let k=0;k<3;k++){circle(x+30+k*26,y-25,10,['#d96359','#e5c870','#83b6cf'][k]);text(String(k+1),x+30+k*26,y-21,10,'#fff8ed')}}
for(let i=0;i<12;i++){const x=1000+i*95,h=95+(i%4)*42;rect(x,180-h,78,h,['#a7bbc3','#9caaa9','#b4aa9a'][i%3]);for(let yy=188-h;yy<173;yy+=18)for(let xx=x+8;xx<x+70;xx+=17)rect(xx,yy,8,10,'#d8e9ed');if(i===5){rect(x+18,180-h-35,42,35,'#a7bbc3');line([[x+39,145-h],[x+39,98-h]],'#77796a',3)}}

for(const [x,y,name] of [[650,540,'BROADWAY'],[1620,1150,'5TH AVENUE'],[2260,1830,'PARK AVENUE']]){
line([[x-65,y-75],[x-65,y-5]],'#53564c',4);rect(x-106,y-79,83,18,'#527c68');text(name,x-65,y-66,9,'#fff8ed');
line([[x+40,y-80],[x+40,y-20]],'#53564c',4);rect(x+30,y-84,20,42,'#53564c');circle(x+40,y-75,4,'#d96359');circle(x+40,y-63,4,'#ebd69a');circle(x+40,y-51,4,'#85ad75');
for(let n=0;n<6;n++)rect(x-40+n*14,y+25,8,45,'#fff8ed');
}
text('NEW YORK DOODLE CITY',1350,95,32,'#53564c');
}
let footballRun=false,footballShot=null,footballSpectating=false,footballBoxMode='';
const footballTeams=[{name:'Doodle Dragons',icon:'🐉',color:'#568ebd'},{name:'River Rockets',icon:'🚀',color:'#b65d59'},{name:'Park Panthers',icon:'🐆',color:'#527c68'},{name:'Skyline Stars',icon:'⭐',color:'#916ab0'},{name:'Thunder Tigers',icon:'🐅',color:'#b87930'},{name:'Golden Eagles',icon:'🦅',color:'#86742c'}];
let footballMatch=[footballTeams[0],footballTeams[1]],footballChoosingTeams=false;
const footballPlaySeconds=4;
let footballGame={scores:[0,0],elapsed:0,plays:0,possession:0,lastPlay:'',entrance:0,finished:false,winner:null,celebration:0};
function resetFootballGame(){footballGame={scores:[0,0],elapsed:0,plays:0,possession:0,lastPlay:'',entrance:0,finished:false,winner:null,celebration:0}}
function footballScoreLine(){return footballMatch.map((team,i)=>team.name+' '+footballGame.scores[i]).join(' — ')}
function footballLeaderLabel(){if(footballGame.finished)return footballMatch[footballGame.winner].name+' win!';const [home,away]=footballGame.scores;return home===away?'Tied game':footballMatch[home>away?0:1].name+' are winning!'}
function footballNextPlayLabel(){if(footballGame.finished)return 'FINAL · First to 100 points';return footballRun||footballShot?'Your turn on the field':'Next play in '+Math.ceil(footballPlaySeconds-footballGame.elapsed)+'s'}
function announceFootballScore(){const message=footballScoreLine()+'. '+footballLeaderLabel();notify(message);if(!muted&&typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(message);voice.rate=.85;speechSynthesis.speak(voice)}}
function awardFootballPoints(team,points){if(footballGame.finished)return false;footballGame.scores[team]+=points;if(footballGame.scores[team]>=100){footballGame.finished=true;footballGame.winner=team;footballGame.entrance=3;footballGame.celebration=6;footballGame.possession=team;footballGame.elapsed=footballPlaySeconds;footballRun=false;footballShot=null;if(twoPlayers){playerTwo.footballRun=false;playerTwo.footballShot=null;if(playerOneView){playerOneView.footballRun=false;playerOneView.footballShot=null}}activityRoom='';announceFootballScore()}return true}
function restartFootballMatch(){resetFootballGame();footballRun=false;footballShot=null;footballChoosingTeams=false;if(twoPlayers){playerTwo.footballRun=false;playerTwo.footballShot=null;if(playerOneView){playerOneView.footballRun=false;playerOneView.footballShot=null}}activityRoom='';announceFootballMatch();updateUI()}
function updateFootballMatch(dt){if(secondTurn)return;const here=scene==='inside'&&currentBuilding?.name==='Football stadium',other=twoPlayers&&playerTwo.scene==='inside'&&playerTwo.currentBuilding?.name==='Football stadium';if(!here&&!other)return;if(footballGame.finished){footballGame.celebration=Math.max(0,footballGame.celebration-dt);return}footballGame.entrance=Math.min(3,footballGame.entrance+dt);if((here&&(footballRun||footballShot))||(other&&(playerTwo.footballRun||playerTwo.footballShot)))return;footballGame.elapsed+=dt;while(footballGame.elapsed>=footballPlaySeconds){footballGame.elapsed-=footballPlaySeconds;const team=footballGame.possession;awardFootballPoints(team,6);footballGame.lastPlay=footballMatch[team].name+' touchdown! +6 points';footballGame.plays++;if(footballGame.finished)break;footballGame.possession=Math.floor((footballGame.plays+1)/2)%2;if(here){sound('success');notify(footballGame.lastPlay+' · '+footballLeaderLabel())}}}
function drawFootballScoreboard(){rect(200,50,460,120,'#35434a');text('FOOTBALL SCOREBOARD',430,40,22);footballMatch.forEach((team,i)=>{const x=315+i*230;rect(x-105,60,210,29,team.color);text(team.icon+' '+team.name,x,80,15,'#fff8ed');text(String(footballGame.scores[i]),x,116,29,'#fff8ed')});text(footballLeaderLabel(),430,143,16,'#f1d45b');text(footballNextPlayLabel(),430,162,13,'#fff8ed')}
function footballMatchLabel(){return footballMatch[0].name+' vs '+footballMatch[1].name}
function chooseFootballMatch(){footballChoosingTeams=false;const previous=footballMatch.map(team=>team.name).sort().join('|'),choices=[];for(let home=0;home<footballTeams.length;home++)for(let away=home+1;away<footballTeams.length;away++){const pair=[footballTeams[home],footballTeams[away]];if(pair.map(team=>team.name).sort().join('|')!==previous)choices.push(pair)}footballMatch=choices[Math.floor(Math.random()*choices.length)];resetFootballGame();activityRoom='';return footballMatch}
function selectFootballTeam(side,name){if(scene!=='inside'||currentBuilding.name!=='Football stadium'||![0,1].includes(side))return false;const team=footballTeams.find(team=>team.name===name);if(!team)return false;const previous=footballMatch[side];if(previous===team)return true;resetFootballGame();footballMatch=[...footballMatch];if(footballMatch[1-side]===team)footballMatch[1-side]=previous;footballMatch[side]=team;footballChoosingTeams=true;activityRoom='';updateUI();return true}
function watchChosenFootballTeams(){if(!footballGame.finished)footballGame.entrance=0;footballChoosingTeams=false;activityRoom='';if(footballBoxMode){enterFootballBox('lookout');announceFootballMatch()}else if(footballSpectating){announceFootballMatch();updateUI()}else watchFootball()}
function announceFootballMatch(){const message='Today at the stadium: the '+footballMatch[0].name+' are playing the '+footballMatch[1].name+'!';notify(message);if(!muted&&typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(message);voice.rate=.85;speechSynthesis.speak(voice)}}

function buyFootballBox(){if(scene!=='inside'||currentBuilding.name!=='Football stadium')return false;if(!activityState.footballBoxOwned){if(activityState.coins<1){notify('You need one play coin to buy a stadium box.');return false}activityState.coins-=1;activityState.footballBoxOwned=true;saveActivities()}enterFootballBox();return true}
function enterFootballBox(mode='inside'){if(scene!=='inside'||currentBuilding.name!=='Football stadium')return false;if(!activityState.footballBoxOwned){notify('Buy your stadium box for one play coin first.');return false}footballChoosingTeams=false;footballSpectating=true;footballRun=false;footballShot=null;footballBoxMode=mode;vehicle=null;themeParkRide=null;touchWalkTargets[secondTurn?1:0]=null;p.x=680;p.y=secondTurn?364:310;moving=false;notify(mode==='lookout'?'Watching '+footballMatchLabel()+' from your private box!':'Welcome to your private stadium box! Click Look out from box to watch the game.');activityRoom='';updateUI();return true}
const sodaDrinks=[['🥤','Cola','#794c39'],['🍒','Cherry fizz','#d5636a'],['🌈','Rainbow soda','#b38bd1'],['🍊','Orange pop','#e8ac55']];
function drawSodaBar(){rect(190,170,480,80,'#b888be');text('FIZZY SODA BAR',430,205,28,'#fff8ed');text('🥤 🍒 🌈 🍊',430,237,26);rect(200,320,460,65,'#d3b28a');rect(190,310,480,18,'#f0dfbf');for(let i=0;i<4;i++){const x=250+i*120;rect(x,260,32,50,sodaDrinks[i][2]);line([[x+26,260],[x+26,244],[x+38,244]],'#dce5d9',4);text(sodaDrinks[i][0],x+16,294,22);circle(x+16,423,20,['#e9b6cd','#83b6cf','#e5c870','#b7d3a4'][i]);line([[x+16,443],[x+16,470]],'#77796a',5)}person(430,285,0,false,'#b7d3a4');text('🥤  🪙 1',430,495,24)}
function watchStuntShow(){if(scene!=='inside'||currentBuilding.name!=='Stunt show')return;stuntWatching=true;stuntDriver=null;vehicle=null;themeParkRide=null;touchWalkTargets[secondTurn?1:0]=null;p.x=680;p.y=secondTurn?430:370;moving=false;notify('You are seated! Watch the jets, monster trucks and jumping dirt bikes. Press '+(secondTurn?'F':'E')+' to stand up.')}
function leaveStuntSeat(){stuntDriver=null;stuntWatching=false;p.x=570;p.y=500;moving=false;notify('You can walk around again!')}
function chooseStuntDriver(kind){if(scene!=='inside'||currentBuilding.name!=='Stunt show')return;stuntWatching=false;vehicle=null;themeParkRide=null;stuntDriver={kind,progress:kind==='bike'?-5:0,altitude:0,flipTime:0};touchWalkTargets[secondTurn?1:0]=null;notify('You are the '+(kind==='jet'?'jet pilot':kind==='truck'?'monster truck driver':'motorcycle rider')+'! Use left and right to move. Jets use up and down too. E / F returns to your seat.');updateStuntDriver(0)}
function flipStuntDriver(){if(!stuntDriver||scene!=='inside'||currentBuilding.name!=='Stunt show'||stuntDriver.flipTime>0)return;stuntDriver.flipTime=.9;sound('bell');notify('Flip! 🔄')}
function updateStuntDriver(dt){if(!stuntDriver||scene!=='inside'||currentBuilding.name!=='Stunt show')return false;stuntDriver.flipTime=Math.max(0,(stuntDriver.flipTime||0)-dt);const dx=(keys.ArrowRight||(!twoPlayers&&keys.d)?1:0)-(keys.ArrowLeft||(!twoPlayers&&keys.a)?1:0),dy=(keys.ArrowDown||(!twoPlayers&&keys.s)?1:0)-(keys.ArrowUp||(!twoPlayers&&keys.w)?1:0);stuntDriver.progress=Math.max(stuntDriver.kind==='bike'?-5:0,Math.min(stuntDriver.kind==='bike'?6.8:11.8,stuntDriver.progress+dx*dt*3));stuntDriver.altitude=Math.max(-35,Math.min(35,stuntDriver.altitude+dy*dt*65));const pose=stuntPose(stuntDriver.progress,stuntDriver.kind);p.x=stuntDriver.kind==='jet'?190+stuntDriver.progress/12*490:pose.x;p.y=stuntDriver.kind==='jet'?195+stuntDriver.altitude:pose.y;if(stuntDriver.kind!=='jet'&&stuntDriver.flipTime>0)p.y-=Math.sin((1-stuntDriver.flipTime/.9)*Math.PI)*85;moving=!!(dx||dy);audioUpdate();return true}
function drawStuntDriver(driver,x,y,label){const base=stuntPose(driver.progress,driver.kind),baseX=driver.kind==='jet'?190+driver.progress/12*490:base.x,baseY=driver.kind==='jet'?195+driver.altitude:base.y;c.save();c.translate(x,y);if(driver.flipTime>0&&!reduced.matches)c.rotate((1-driver.flipTime/.9)*Math.PI*2);c.translate(-baseX,-baseY);if(driver.kind==='jet'){c.save();c.translate(0,driver.altitude-Math.sin(driver.progress/12*Math.PI*2)*24);drawStuntJet(driver.progress/12*9);c.restore()}else if(driver.kind==='truck')drawStuntMonster(driver.progress);else{const pose=stuntPose(driver.progress,'bike');drawCar({type:'motorcycle',x:pose.x,y:pose.y,color:'#83b6cf',speed:0,phase:driver.progress*8,face:1,tilt:reduced.matches?0:-pose.jump*.003});drawStuntRider(pose)}c.restore();text('▼ '+label,x,y-65,16,'#267cb6')}
function stuntPose(t,kind){const phase=((t+(kind==='bike'?5:0))%12+12)%12/12,x=245+phase*370,flight=Math.max(0,Math.min(1,(x-345)/150)),jump=x>=345&&x<=495?Math.sin(flight*Math.PI)*(kind==='bike'?100:65):0;return {x,y:(kind==='bike'?440:355)-jump,jump,phase}}
function drawStuntJet(t,offset=0){const phase=((t/9+offset)%1+1)%1,x=190+phase*490,y=195+Math.sin(phase*Math.PI*2)*24;c.save();c.translate(x,y);c.rotate(Math.cos(phase*Math.PI*2)*.07);const shape=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.fill();c.stroke()};for(let trail=0;trail<5;trail++)line([[-51-trail*16,-4],[-62-trail*16,-4]],'#c5cdd1',3);shape([[-12,-5],[-30,-40],[-20,-40],[17,-5]],'#9daebc');shape([[-32,-3],[-49,-24],[-40,-25],[-18,-3]],'#345b7d');shape([[-45,-7],[-21,-12],[24,-8],[52,0],[28,8],[-22,11],[-48,5]],'#d6dde0');shape([[-8,3],[-33,36],[-20,37],[21,5]],'#a8b8c4');shape([[-31,4],[-46,21],[-37,23],[-16,5]],'#345b7d');shape([[-36,-5],[-39,-27],[-31,-27],[-18,-5]],'#436c8e');shape([[12,-8],[24,-7],[34,-2],[11,-1]],'#6db4d4');line([[19,-7],[20,-1]],'#e7edf0',1);line([[-27,0],[5,0]],'#7c929f',1);rect(-45,-5,10,10,'#485560');circle(-44,0,3,'#edb86a');line([[34,0],[50,0]],'#758995',1);text('07',-8,-2,8,'#345b7d');c.restore()}
function drawStuntMonster(t){drawMonsterTruck(stuntPose(t,'truck'),t)}
function drawMonsterTire(x,y,angle,rubber,sidewall){
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  circle(0,0,25,rubber);
  for(let i=0;i<14;i++){
    c.save();
    c.rotate(i*Math.PI/7);
    c.fillStyle='#333a3e';
    c.beginPath();
    c.moveTo(18,-4);c.lineTo(22,-7);c.lineTo(26,-5);
    c.lineTo(26,0);c.lineTo(22,1);c.lineTo(21,5);c.lineTo(18,4);
    c.closePath();c.fill();
    line([[22,-6],[25,-4]],'#80878a',1.2);
    c.restore();
  }
  circle(0,0,18,sidewall);
  circle(0,0,13,'#343f45');
  circle(0,0,10.7,'#aebdc3');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    circle(Math.cos(a)*11.2,Math.sin(a)*11.2,.85,'#e9eef0');
  }
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    line([[Math.cos(a)*4,Math.sin(a)*4],[Math.cos(a)*8,Math.sin(a)*8]],'#52636b',2.8);
  }
  circle(0,0,3.9,'#dfe8ea');
  c.restore();
}
function drawMonsterTruck(pose,t,{
  paint='#ae443e',trim='#cf7160',tire='#292e30',sidewall='#444b4e',decal,
}={},number=7){
  const scale=pose.scale??1,heading=pose.heading??1;
  const wheelSpin=reduced.matches?0:t*3;
  c.save();
  c.translate(pose.x,pose.y);
  c.scale(scale*heading,scale);
  c.rotate(reduced.matches?0:pose.rotation??(-pose.jump*.002));
  const shape=(points,color,outline='#40484a',weight=1.7)=>{
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=color;c.fill();
    c.strokeStyle=outline;c.lineWidth=weight;c.stroke();
  };

  // The raised body leaves room to see the ladder frame and long shocks.
  shape([[-49,-12],[49,-12],[39,-5],[12,-4],[0,3],[-13,-4],[-40,-5]],'#40484a');
  line([[-42,-8],[-30,13],[0,10],[31,13],[43,-8]],'#30383b',4.6);
  line([[-32,13],[32,13]],'#59676d',4.5);
  circle(0,12,5,'#adb8ba');
  for(const side of [-1,1]){
    c.save();
    c.scale(side,1);
    line([[18,-12],[30,13]],'#cad0cd',4.6);
    line([[18,-12],[30,13]],'#57666e',2.1);
    line([[16,-10],[23,-10],[19,-6],[25,-5],[21,-2],[27,-1],[23,3],[29,4],[25,8]],trim,2.9);
    line([[9,-7],[28,11]],'#a2aeb4',2.6);
    c.restore();
  }
  shape([[-49,-26],[-22,-26],[-16,-43],[-10,-47],[13,-47],[20,-42],[28,-27],[44,-26],[51,-22],[52,-10],[43,-7],[-46,-7],[-51,-12]],paint);
  shape([[-49,-25],[-23,-25],[-19,-22],[-44,-22]],'#3d474d');
  line([[-43,-22],[-38,-33],[-22,-33],[-19,-26]],'#45525b',3.5);
  line([[-38,-32],[-32,-23]],'#a1abb0',1.8);
  shape([[-13,-40],[-9,-43],[12,-43],[17,-39],[23,-27],[-17,-27]],'#517f98','#344956');
  shape([[-11,-38],[-8,-41],[11,-41],[18,-29],[-15,-29]],'#92bacb','#648fa1',1);
  line([[-5,-42],[-8,-27]],'#3e525c',2.7);
  line([[13,-41],[16,-28]],'#3e525c',2.5);
  line([[-5,-39],[2,-30]],'#d1e3ea',1.8);
  line([[0,-41],[4,-35]],'#d1e3ea',1.2);
  shape([[11,-29],[8,-33],[10,-36],[13,-36],[15,-31],[17,-29]],'#455561','#455561',1);
  line([[25,-30],[29,-28]],'#3a454c',3);
  circle(29,-28,2.4,'#a3b0b6');
  line([[-19,-26],[-20,-18],[-18,-8]],'#443b3a',1.4);
  line([[23,-27],[24,-19],[20,-8]],'#443b3a',1.4);
  line([[16,-21],[21,-21]],'#e3ded1',2.1);
  line([[-46,-10],[45,-10]],'#c1c6c4',1.8);
  if(decal){
    line([[-44,-12],[43,-12]],trim,3);
    for(const stripe of decal)line(stripe,trim,2.8);
    line([[30,-24],[44,-22]],trim,2.8);
  }else{
    line([[-46,-12],[41,-12]],trim,3);
    shape([[-37,-14],[-43,-21],[-34,-18],[-28,-24],[-30,-18],[-20,-20],[-26,-13]],'#efb857','#955e3c',1);
  }
  shape([[47,-23],[52,-21],[52,-12],[47,-11]],'#485760');
  for(let dy=-21;dy<=-13;dy+=3)line([[47,dy],[51,dy]],'#bbc1bc',1.1);
  line([[38,-19],[46,-18]],'#fff3b6',4);
  line([[-50,-18],[-46,-17]],'#f19468',3);
  line([[-52,-10],[-44,-8]],'#a5adb0',3.9);
  line([[45,-8],[54,-9]],'#a5adb0',3.9);
  line([[-14,-48],[16,-48]],'#3d484c',4);
  for(const x of [-10,1,12])circle(x,-49,2.4,'#f5dfa0');
  c.save();c.translate(10,-14);
  if(heading<0)c.scale(-1,1);
  circle(0,-4,6.4,'#34424a');
  text(number,0,-1,10.5,'#fff5d9');
  c.restore();

  for(const x of [-32,32]){
    c.strokeStyle='#40474b';c.lineWidth=5;
    c.beginPath();c.ellipse(x,13,27,26,0,Math.PI,Math.PI*2);c.stroke();
    drawMonsterTire(x,17,wheelSpin,tire,sidewall);
  }
  c.restore();
}
function drawStuntRider(bike){c.save();c.translate(bike.x,bike.y);c.rotate(reduced.matches?0:-bike.jump*.003);line([[-12,-12],[-20,0],[-3,3]],'#344c65',7);line([[2,-13],[11,-3],[4,6]],'#476b8c',7);line([[-8,-18],[2,-35]],'#e1a74e',14);line([[1,-33],[12,-23],[24,-19]],'#e9b85f',6);line([[24,-19],[29,-18]],'#343b3d',5);line([[-3,3],[6,4]],'#343b3d',5);line([[4,6],[13,6]],'#343b3d',5);circle(4,-43,11,'#e7b344');rect(3,-48,13,8,'#374e60');line([[1,-36],[14,-36]],'#ece6d5',3);line([[-12,-25],[-1,-20]],'#fff0d2',3);c.restore()}
function drawStuntShow(){rect(150,150,560,355,'#b9c9b2');rect(225,240,410,245,'#d7c6a2');text('STUNT SHOW',430,120,29);text('✈️   🚚   🏍️',430,145,22);for(const side of [170,665])for(let row=0;row<4;row++){rect(side-18,280+row*60,45,35,'#bfc4c4');person(side,292+row*60,0,false,['#d89a85','#83b6cf','#c9b4d6','#e5c870'][row])}for(const y of [365,450]){line([[240,y],[620,y]],'#947052',3);c.fillStyle='#a28b70';c.beginPath();c.moveTo(310,y);c.lineTo(345,y-35);c.lineTo(350,y);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(490,y);c.lineTo(495,y-35);c.lineTo(530,y);c.closePath();c.fill();c.stroke()}const showTime=reduced.matches?2:time;drawStuntMonster(showTime);const bike=stuntPose(showTime,'bike');drawCar({type:'motorcycle',x:bike.x,y:bike.y,color:'#83b6cf',speed:0,phase:showTime*8,face:1,tilt:reduced.matches?0:-bike.jump*.003});drawStuntRider(bike);drawStuntJet(showTime);drawStuntJet(showTime,.35);text('Watch from the seats · E / F to stand up',430,540,16);if(stuntDriver)drawStuntDriver(stuntDriver,p.x,p.y,'YOU');if(stuntWatching){drawFootballSpectator(p.x,p.y);text('YOU',p.x,p.y-45,13,'#267cb6')}}
const monsterShowTrucks=[
  {name:'Flame Fang',number:1,paint:'#b64136',trim:'#ffd16d',tire:'#8a3129',sidewall:'#e17740',
    decal:[[[-42,-18],[-35,-23],[-28,-17],[-20,-23],[-12,-17],[-4,-22]]]},
  {name:'Boom Boom',number:7,paint:'#176e70',trim:'#ffe179',tire:'#234d50',sidewall:'#56ccba',
    decal:[[[-43,-19],[-35,-20],[-37,-24],[-29,-22],[-25,-25],[-23,-21],[-15,-23],[-18,-18],[-12,-16],[-23,-16],[-27,-13],[-31,-17],[-43,-19]]]},
  {name:'Blue Thunder',number:2,paint:'#36689b',trim:'#d6f0ff',tire:'#264a8e',sidewall:'#61a8e2',
    decal:[[[-40,-21],[-21,-21],[-28,-16],[-9,-20]]]},
  {name:'Green Crusher',number:3,paint:'#4e7941',trim:'#daeb8c',tire:'#306044',sidewall:'#89bc61',
    decal:[-42,-34,-26,-18].map(x=>[[x,-16],[x+5,-23]])},
  {name:'Purple Vortex',number:4,paint:'#71488e',trim:'#e9bcff',tire:'#653280',sidewall:'#ad79d4',
    decal:[[[-42,-23],[-35,-17],[-28,-23],[-21,-17],[-14,-23],[-7,-17]]]},
  {name:'Sunset Stomper',number:5,paint:'#ab542c',trim:'#ffe082',tire:'#a05023',sidewall:'#efa34d',
    decal:[[[-43,-23],[-5,-23]],[[-40,-18],[-8,-18]]]},
  {name:'Pink Rocket',number:6,paint:'#a93468',trim:'#ffe1f2',tire:'#9c3169',sidewall:'#e787be',
    decal:[-39,-29,-19].map(x=>[[x,-23],[x+6,-19],[x,-16]])},
];
const monsterStadiumSnacks=[['🍿','popcorn'],['🍬','candy'],['🍭','cotton candy'],['🍕','pizza'],['🥤','Cola']];
const monsterCrushCars=[{x:538,paint:'#8eb6c9'},{x:450,paint:'#e1b653'},{x:362,paint:'#b994bc'}];
const monsterTunnelYs=[244,290,336],monsterCrushStart=13;
const monsterTruckTurn=18,dragonEntrance=monsterTruckTurn*monsterShowTrucks.length;
const dragonBreathTime=dragonEntrance+4,dragonChompStart=dragonBreathTime+3;
const dragonCarPaints=['#daa83d','#80aacc','#8db06d','#b994bc'];
const dragonChompTurn=6.5,dragonSpitAt=3.55;
let monsterShowClock=0,monsterRemoteFlame=0,monsterStageFlame=0,dragonIgnitedCar=-1;
const monsterPracticeRide='Monster truck practice';

function atMonsterStadium(player){
  return player?.scene==='inside'&&player.currentBuilding?.name===monsterStadiumName;
}
function sayMonsterShow(message){
  if(muted||typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined')return;
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(message));
}
function sitAtMonsterShow(){
  if(themeParkRide?.name===monsterPracticeRide){
    themeParkRide=null;
    activityRoom='';
  }
  touchWalkTargets[secondTurn?1:0]=null;
  Object.assign(p,{x:secondTurn?480:430,y:480});
  moving=false;
}
function startMonsterShow(){
  monsterShowClock=0;
  monsterRemoteFlame=0;
  monsterStageFlame=0;
  dragonIgnitedCar=-1;
  sitAtMonsterShow();
  sayMonsterShow('Welcome to the monster truck stadium! First up, '+monsterShowTrucks[0].name+'!');
}
function chooseMonsterTruck(truck){
  if(scene!=='inside'||currentBuilding.name!==monsterStadiumName)return;
  themeParkRide={name:monsterPracticeRide,elapsed:0,truck,x:261,y:320,face:1,airTime:0,flip:false,
    cars:monsterCrushCars.map(()=>0)};
  touchWalkTargets[secondTurn?1:0]=null;
  Object.assign(p,{x:261,y:320});
  activityRoom='';
  sound('board');
  const message='You’re driving '+truck.name+'! Use '+(secondTurn?'A and D':'left and right')+
    ' to drive over the jumps. Head down to crush the stunt cars.';
  notify(message);
  sayMonsterShow(message);
}
function flipMonsterTruck(){
  if(themeParkRide?.name!==monsterPracticeRide)return false;
  if(!themeParkRide.flip){
    themeParkRide.airTime=.95;
    themeParkRide.flip=true;
    sound('bell');
  }
  return true;
}
function updateMonsterPractice(driver,dt){
  const dx=(keys.ArrowRight||(!twoPlayers&&keys.d)?1:0)-(keys.ArrowLeft||(!twoPlayers&&keys.a)?1:0);
  const dy=(keys.ArrowDown||(!twoPlayers&&keys.s)?1:0)-(keys.ArrowUp||(!twoPlayers&&keys.w)?1:0);
  const oldX=driver.x;
  driver.x=Math.max(260,Math.min(648,driver.x+dx*142*dt));
  if(dx)driver.face=dx;
  driver.y=Math.max(320,Math.min(360,driver.y+dy*86*dt));
  driver.airTime=Math.max(0,driver.airTime-dt);
  if(!driver.airTime){
    driver.flip=false;
    if(driver.y<339&&[365,515].some(x=>(oldX<x&&driver.x>=x)||(oldX>x&&driver.x<=x)))driver.airTime=.95;
  }
  if(driver.y>=343&&driver.airTime===0){
    for(const [i,car] of monsterCrushCars.entries()){
      if(Math.abs(driver.x+driver.face*24-car.x)>29)continue;
      if(driver.cars[i]===0)tone(120,.15,'triangle',.07,0,40);
      driver.cars[i]=Math.min(1,driver.cars[i]+dt*7);
    }
  }
  Object.assign(p,{x:driver.x,y:driver.y});
}
function useMonsterDragonRemote(){
  if(monsterShowClock<dragonBreathTime){
    const message='The dragon remote is ready when the dragon rolls into the arena.';
    notify(message);
    sayMonsterShow(message);
    return;
  }
  monsterRemoteFlame=2.5;
  sound('bell');
}
function launchMonsterStageFire(){
  monsterStageFlame=1.6;
}
function updateMonsterShow(dt){
  const here=scene==='inside'&&currentBuilding?.name===monsterStadiumName&&themeParkRide?.name!==monsterPracticeRide;
  const otherWatching=twoPlayers&&atMonsterStadium(playerTwo)&&playerTwo.themeParkRide?.name!==monsterPracticeRide;
  if(!here&&!otherWatching)return;
  const before=monsterShowClock;
  monsterShowClock=before+dt;
  const chomp=dragonChompPose(monsterShowClock);
  monsterRemoteFlame=Math.max(0,monsterRemoteFlame-dt);
  monsterStageFlame=Math.max(0,monsterStageFlame-dt);
  const fire=dragonFireState(monsterShowClock,chomp);
  if(fire.mouth||fire.target)dragonIgnitedCar=chomp?.index??0;
  for(let i=1;i<monsterShowTrucks.length;i++){
    const start=i*monsterTruckTurn;
    if(before<start&&monsterShowClock>=start)sayMonsterShow('Here comes '+monsterShowTrucks[i].name+'!');
  }
  const turn=Math.floor(before/monsterTruckTurn);
  const elapsed=before-turn*monsterTruckTurn;
  if(turn<monsterShowTrucks.length&&elapsed>=monsterCrushStart&&elapsed+dt<monsterTruckTurn){
    const oldPose=stadiumTruckPose(elapsed,monsterTunnelYs[turn%monsterTunnelYs.length]);
    const newPose=stadiumTruckPose(elapsed+dt,monsterTunnelYs[turn%monsterTunnelYs.length]);
    if(monsterCrushCars.some(car=>crushCarAmount(car,oldPose)<.4&&crushCarAmount(car,newPose)>=.4)){
      tone(119,.15,'triangle',.07,0,40);
      tone(202,.085,'sawtooth',.022,0,67);
    }
  }
  if(before<dragonEntrance&&monsterShowClock>=dragonEntrance)sayMonsterShow('And now, the giant metal dragon!');
  if(before<dragonChompStart&&monsterShowClock>=dragonChompStart)sayMonsterShow('Here comes a whole line of stunt cars for the dragon!');
  if(chomp){
    const previous=before-dragonChompStart-chomp.index*dragonChompTurn;
    if(previous<2.4&&chomp.elapsed>=2.4)tone(155,.16,'triangle',.06,0,49);
    if(previous<dragonSpitAt&&chomp.elapsed>=dragonSpitAt)tone(318,.25,'triangle',.045,0,76);
  }
}

function drawMonsterTunnel(x,y,number){
  c.fillStyle='#8c9aa0';
  c.beginPath();
  c.moveTo(x-36,y+29);
  c.lineTo(x-36,y-13);
  c.quadraticCurveTo(x-36,y-57,x,y-57);
  c.quadraticCurveTo(x+36,y-57,x+36,y-13);
  c.lineTo(x+36,y+29);
  c.closePath();c.fill();c.stroke();
  c.fillStyle='#343c46';
  c.beginPath();
  c.moveTo(x-26,y+29);
  c.lineTo(x-26,y-13);
  c.quadraticCurveTo(x-26,y-46,x,y-46);
  c.quadraticCurveTo(x+26,y-46,x+26,y-13);
  c.lineTo(x+26,y+29);
  c.closePath();c.fill();c.stroke();
  for(const dx of [-31,31])for(const dy of [-20,-2,16])circle(x+dx,y+dy,2,'#d5dce0');
  text(number,x,y-34,15,'#fff2bd');
}
function dragonChompPose(clock){
  const timeSinceStart=clock-dragonChompStart;
  if(timeSinceStart<0)return null;
  const index=Math.floor(timeSinceStart/dragonChompTurn);
  const paint=dragonCarPaints[index%dragonCarPaints.length];
  const elapsed=timeSinceStart-index*dragonChompTurn;
  const reach=elapsed<1.2?elapsed/1.2:Math.max(0,1-(elapsed-1.2)/1.2);
  const holding=elapsed>=1.2&&elapsed<dragonSpitAt;
  const chew=elapsed>=2.4&&elapsed<dragonSpitAt;
  const spit=Math.max(0,Math.min(1,(elapsed-dragonSpitAt)/1.5));
  const jaw=chew ? .21+.25*Math.abs(Math.sin((elapsed-2.4)*10)) : .58*reach;
  return {paint,index,elapsed,reach,holding,chew,spit,jaw};
}
function dragonFireState(clock,chomp){
  const remote=monsterRemoteFlame>0;
  const openingBreath=clock>=dragonBreathTime&&clock<dragonChompStart;
  const spitBreath=chomp&&chomp.elapsed>=dragonSpitAt&&chomp.elapsed<dragonSpitAt+1.1;
  const outside=(openingBreath||remote||spitBreath)&&!chomp?.holding;
  const mouth=chomp?.holding&&(chomp.chew||remote);
  const car=outside?dragonStuntCarPose(chomp):null;
  const target=car&&car.x>=530&&car.x<=690?car:null;
  return {outside,mouth,target};
}
function drawMonsterDragon(x,y,fire,chomp){
  c.save();c.translate(x,y);
  const outline='#48545d',steel='#8da2af',light='#c8d3d7';
  line([[-24,-16],[-76,-31],[-112,-57]],outline,21);
  line([[-24,-18],[-76,-33],[-112,-59]],steel,13);
  const plate=(points,color)=>{
    c.beginPath();
    points.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));
    c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=outline;c.lineWidth=3;c.stroke();
  };
  plate([[-50,-31],[-76,-99],[-27,-77],[-1,-54],[26,-43]],steel);
  plate([[-73,-93],[-31,-68],[-18,-49],[-47,-48]],'#a9bac3');
  line([[-61,-79],[-38,-69],[-20,-51]],'#e0e8ec',2.4);
  line([[-55,-65],[-48,-52],[-35,-42]],'#657984',2);
  for(const [sx,sy] of [[-66,-80],[-52,-66],[-33,-51],[-15,-48]])circle(sx,sy,2,'#e0e8ec');
  plate([[-62,-22],[-46,-46],[21,-49],[48,-28],[34,-6],[-48,-6]],steel);
  plate([[-50,-19],[-34,-38],[15,-42],[34,-26],[28,-13],[-44,-11]],'#657a88');
  line([[-45,-20],[-32,-35],[13,-39],[24,-32]],'#b9cbd4',2.5);
  for(const dx of [-94,-78,-59])line([[dx-4,-53+(dx+94)*.51],[dx+4,-65+(dx+94)*.51]],'#ced6da',2.5);
  const reach=Math.max(chomp?.reach??0,fire.target&&fire.target.x<x+120 ? .65 : 0);
  const headY=-70+28*reach,headAngle=.9*reach;
  plate([[20,-35],[31,headY+3],[49,headY-16],[67,headY],[65,-45],[45,-22]],light);
  line([[27,-34],[40,headY+8],[53,headY-8]],'#788e9a',4);
  for(const dy of [4,13,22])line([[38,headY+dy],[52,headY+dy+5]],'#859aa5',2);
  for(const dx of [-37,-12,13]){
    circle(dx,-26,5,light);
    line([[dx-2,-28],[dx+2,-24]],'#647480',1.6);
  }
  for(let dx=-31;dx<=8;dx+=9)line([[dx,-16],[dx+4,-19]],'#b8c9d0',1.5);
  for(const dx of [-37,22]){
    line([[dx,-15],[dx+13,4],[dx+8,14]],outline,12);
    line([[dx+5,-15],[dx+17,3],[dx+13,11]],'#a4b1b8',4);
    circle(dx+13,3,3.5,'#cdd7da');
    rect(dx-4,11,29,8,steel);
  }
  const tread=[[-52,20],[48,20],[57,27],[48,37],[-49,37],[-58,29]];
  plate(tread,'#343f47');
  for(const dx of [-43,-22,-1,20,41]){
    circle(dx,28,6.5,'#8195a1');
    circle(dx,28,2.5,'#d5dfe2');
  }
  for(let dx=-45;dx<=48;dx+=9)line([[dx,36],[dx+3,33]],'#a3afb5',2);
  line([[-14,-48],[-22,-72]],outline,3);
  circle(-22,-74,3,'#e98b46');
  c.save();
  c.translate(53,headY);
  c.rotate(headAngle);
  const jaw=fire.outside ? .37 : (chomp?.jaw??.12);
  plate([[7,6],[64,6],[61,14+36*jaw],[9,15]],'#444753');
  if(fire.mouth){
    const flicker=reduced.matches?0:Math.sin(time*18)*4;
    plate([[45,23],[51,12],[57,16],[63,4-flicker],[69,12],[78,7+flicker],[80,18],[87,14],[93,23],[79,26],[60,25]],'#ed8041');
    plate([[56,22],[64,13],[69,18],[77,12],[84,22],[74,24]],'#ffdc64');
    circle(89,5-flicker,2,'#f8b94d');
  }
  if(chomp?.holding){
    c.save();
    c.translate(70,22);
    c.rotate(-headAngle);
    c.scale(.68,.68);
    drawStuntCarBody(chomp.paint,chomp.chew ? .28 : 0);
    c.restore();
  }
  c.save();
  c.translate(9,10);
  c.rotate(jaw);
  plate([[0,0],[56,1],[61,8],[43,14],[0,12]],light);
  line([[7,10],[32,11],[53,7]],'#edf1f1',2);
  for(const dx of [22,36,51])plate([[dx,1],[dx+5,-8],[dx+9,1]],'#fff4d4');
  c.restore();
  plate([[-10,-1],[-16,-34],[7,-17],[17,-42],[23,-16],[49,-13],[69,-3],[65,9],[6,9]],steel);
  plate([[-12,-29],[7,-13],[19,-32],[22,-13],[53,-8],[64,-3],[45,0],[8,-2]],'#b8c9d1');
  line([[14,4],[32,4],[44,0],[62,1]],'#5e727f',2);
  for(const dx of [24,39,54])plate([[dx,9],[dx+10,9],[dx+5,20]],'#fff4d4');
  circle(32,-7,7,'#52646f');
  circle(32,-7,4.6,'#f4c658');
  line([[33,-10],[33,-4]],'#533c31',1.6);
  line([[50,-3],[56,-3]],outline,3);
  circle(7,8,5.5,light);
  circle(7,8,2.5,'#727f88');
  c.restore();
  if(fire.outside){
    const mouthX=53+Math.cos(headAngle)*67-Math.sin(headAngle)*16;
    const mouthY=headY+Math.sin(headAngle)*67+Math.cos(headAngle)*16;
    const dx=fire.target?fire.target.x-x-mouthX:102;
    const dy=fire.target?fire.target.y-16-y-mouthY:-9;
    c.save();
    c.translate(mouthX,mouthY);
    c.rotate(Math.atan2(dy,dx));
    c.scale(Math.max(.15,Math.hypot(dx,dy)/100),1);
    const tip=reduced.matches?105:105+Math.sin(time*18)*5;
    plate([[0,0],[14,-8],[34,-4],[56,-15],[77,-6],[tip,0],[79,11],[58,17],[35,10],[12,6]],'#e97638');
    plate([[4,0],[35,-2],[59,-7],[90,0],[60,8],[37,5]],'#ffcc55');
    line([[4,0],[35,0],[58,2]],'#fff1b2',2);
    c.restore();
  }
  c.restore();
}
function stadiumTruckHeading(angle){
  const side=Math.cos(angle);
  return Math.sign(side||1)*Math.max(.38,Math.abs(side));
}
function crushCarAmount(car,pose){
  if(!pose?.crush)return 0;
  const frontTire=pose.x-24;
  return Math.max(0,Math.min(1,(car.x+26-frontTire)/52));
}
function drawStuntCarBody(paint,amount,burning=false){
  c.save();
  c.scale(1+.11*amount,1-.74*amount);
  const burnt=burning&&amount>.35,body=burnt?'#615752':paint;
  c.fillStyle=body;
  c.beginPath();
  c.moveTo(-30,-9);c.quadraticCurveTo(-32,-17,-27,-20);
  c.lineTo(-16,-23);c.quadraticCurveTo(-12,-32,-6,-33);
  c.lineTo(8,-33);c.quadraticCurveTo(13,-31,19,-22);
  c.lineTo(27,-20);c.quadraticCurveTo(32,-18,31,-10);
  c.lineTo(24,-7);c.lineTo(-25,-7);c.closePath();c.fill();
  c.strokeStyle='#55504c';c.lineWidth=2;c.stroke();
  c.fillStyle=burnt?'#a49d9a':'#b8d6df';
  c.beginPath();
  c.moveTo(-14,-22);c.lineTo(-7,-30);c.lineTo(8,-30);c.lineTo(16,-22);
  c.closePath();c.fill();c.stroke();
  line([[2,-30],[2,-22]],'#4e6069',2);
  line([[-7,-28],[-1,-23]],'#edf0e8',1.6);
  line([[18,-21],[17,-13],[12,-10],[-9,-10],[-11,-21]],'#53564c',1.2);
  line([[6,-19],[10,-19]],'#ede2cc',1.8);
  line([[-27,-17],[-21,-17]],'#d16953',2.6);
  line([[24,-17],[29,-15]],'#fff0b6',3);
  line([[-28,-9],[29,-9]],'#8f9798',1.8);
  for(const wx of [-19,19]){
    circle(wx,-6,7.5,'#363c42');
    circle(wx,-6,4,'#aebac0');
    circle(wx,-6,1.6,'#606b75');
  }
  if(amount>.35)line([[10,-30],[4,-22],[9,-17],[4,-11]],'#605452',2);
  c.restore();
}
function drawStadiumCrushCar(car,amount){
  const y=391;
  c.save();c.translate(car.x,y);
  drawStuntCarBody(car.paint,amount);
  c.restore();
  if(amount>.18&&amount<.85&&!reduced.matches){
    const puff=amount*16;
    circle(car.x-17-puff,y-22-puff,5,'#edcf9e');
    circle(car.x+17+puff,y-22-puff,6,'#edcf9e');
    text('✦',car.x+9,y-29-puff,18,'#a96235');
  }
}
function dragonStuntCarPose(chomp){
  if(chomp?.holding)return null;
  let x=590,y=380,damage=0,tilt=0;
  if(chomp?.elapsed>=dragonSpitAt){
    const {spit,elapsed}=chomp;
    const rollOut=Math.max(0,(elapsed-dragonSpitAt-1.5)/(dragonChompTurn-dragonSpitAt-1.5));
    x=566+80*spit+86*rollOut;
    y=293+97*spit-49*Math.sin(Math.PI*spit);
    damage=.7;
    if(!reduced.matches)tilt=Math.sin(Math.PI*spit)*.7;
  }else if(chomp){
    const entryDistance=chomp.index>0?198:56;
    x=534+entryDistance*Math.max(0,1-chomp.elapsed/.95);
  }
  return {x,y,damage,tilt,paint:chomp?.paint??dragonCarPaints[0]};
}
function drawDragonStuntCar(chomp){
  const car=dragonStuntCarPose(chomp);
  if(!car)return;
  const burning=dragonIgnitedCar===(chomp?.index??0);
  const {x,y,damage,tilt,paint}=car;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(.72,.72);
  drawStuntCarBody(paint,damage,burning);
  if(burning){
    const roof=-28*(1-.74*damage);
    for(const [i,offset] of [-18,-3,13,22].entries()){
      const height=15+(reduced.matches?0:5*Math.sin(time*14+i*2));
      c.fillStyle='#e66c31';
      c.beginPath();c.moveTo(offset-8,roof+1);
      c.quadraticCurveTo(offset-12,roof-9,offset-3,roof-height);
      c.quadraticCurveTo(offset-4,roof-5,offset+6,roof-height-4);
      c.quadraticCurveTo(offset+13,roof-3,offset+7,roof+2);c.fill();
      line([[offset,roof-2],[offset+2,roof-9]],'#ffde72',3);
    }
  }
  c.restore();
  if(burning){
    for(let i=0;i<3;i++){
      const drift=reduced.matches?i/3:(time*1.2+i/3)%1;
      c.save();c.globalAlpha=.32*(1-drift);
      c.fillStyle='#5e6065';c.beginPath();
      c.ellipse(x-6-drift*20,y-36-drift*24,4+drift*7,3+drift*5,0,0,Math.PI*2);
      c.fill();c.restore();
    }
  }
}
function drawMonsterFireLaunchers(firing){
  for(const [i,x] of [258,685].entries()){
    rect(x-12,381,24,13,'#696560');
    line([[x-8,384],[x+8,384]],'#ebc35f',3);
    if(!firing)continue;
    const height=reduced.matches?43:43+Math.sin(time*17+i)*8;
    const flame=(width,tip,fill)=>{
      c.fillStyle=fill;
      c.beginPath();c.moveTo(x-width,381);
      c.quadraticCurveTo(x-width-5,368,x-4,381-tip);
      c.lineTo(x+2,369-tip);
      c.quadraticCurveTo(x+width+6,364,x+width,381);
      c.closePath();c.fill();
    };
    flame(12,height,'#e67738');
    flame(6,height*.58,'#ffe291');
    circle(x+8,362-height,2.5,'#efb64e');
  }
}
function stadiumTruckPose(elapsed,tunnelY){
  const trackY=322,donutX=630,donutRadius=27,scale=.83;
  if(elapsed<3){
    const progress=elapsed/3;
    return {x:202+100*progress,y:tunnelY+(trackY-tunnelY)*progress,jump:0,scale};
  }
  if(elapsed>=8&&elapsed<monsterCrushStart){
    const spin=-Math.PI/2+3*Math.PI*(elapsed-8)/5;
    const heading=stadiumTruckHeading(spin+Math.PI/2);
    return {x:donutX+donutRadius*Math.cos(spin),y:trackY+11+11*Math.sin(spin),jump:0,scale,heading,donut:true};
  }
  if(elapsed>=monsterCrushStart){
    const progress=(elapsed-monsterCrushStart)/(monsterTruckTurn-monsterCrushStart);
    const x=donutX-428*progress;
    const rise=Math.max(0,...monsterCrushCars.map(car=>12*(1-Math.min(1,Math.abs(x-24-car.x)/36))));
    return {x,y:344+15*Math.min(1,progress*10)-rise,jump:0,scale,heading:-1,crush:true};
  }
  const x=302+(donutX-302)*(elapsed-3)/5;
  for(const [i,start] of [363,513].entries()){
    if(x<=start||x>=start+97)continue;
    const progress=(x-start)/97;
    const angle=progress*Math.PI*2;
    const jump=59*Math.sin(progress*Math.PI);
    return {
      x,y:trackY-jump,jump,scale,
      heading:i&&!reduced.matches?stadiumTruckHeading(angle):1,
      rotation:i ? .18*Math.sin(angle) : -angle,
      trick:i?'360 spin!':'Backflip!',
    };
  }
  return {x,y:trackY,jump:0,scale};
}
function drawMonsterStadium(){
  const clock=monsterShowClock;
  const driver=themeParkRide?.name===monsterPracticeRide?themeParkRide:null;
  const turn=Math.min(monsterShowTrucks.length,Math.floor(clock/monsterTruckTurn));
  const truck=monsterShowTrucks[turn],elapsed=clock-turn*monsterTruckTurn;
  const pose=truck?stadiumTruckPose(elapsed,monsterTunnelYs[turn%monsterTunnelYs.length]):null;
  const chomp=dragonChompPose(clock);
  rect(153,140,554,263,'#dacaab');
  rect(160,145,540,33,'#475761');
  const trick=pose?.trick||(pose?.donut?'Donuts!':pose?.crush?'Car crush!':'');
  const act=driver?'You’re driving '+driver.truck.name:truck?truck.name+(trick?' · '+trick:''):'Metal dragon finale';
  text(act,430,167,23,'#fff4d4');
  for(const [i,y] of monsterTunnelYs.entries())drawMonsterTunnel(205,y,String(i+1));
  line([[243,379],[685,379]],'#a28b70',3);
  for(const ramp of [325,475]){
    c.beginPath();c.moveTo(ramp,358);c.lineTo(ramp+32,330);c.lineTo(ramp+48,330);c.lineTo(ramp+80,358);c.closePath();
    c.fillStyle='#a98661';c.fill();c.stroke();
    line([[ramp+10,352],[ramp+34,333],[ramp+46,333],[ramp+70,352]],'#efdbb5',3);
  }
  for(let i=0;i<(driver?0:turn);i++){
    const finished=monsterShowTrucks[i],x=308+i*60;
    drawMonsterTruck({x,y:212,jump:0,scale:.43},0,finished,finished.number);
  }
  if(driver){
    monsterCrushCars.forEach((car,i)=>drawStadiumCrushCar(car,driver.cars[i]));
    const phase=1-driver.airTime/.95;
    const jump=Math.sin(phase*Math.PI)*67;
    const rotation=driver.flip?-phase*2*Math.PI:-jump*.003;
    drawMonsterTruck({x:driver.x,y:driver.y-jump,jump,scale:.83,heading:driver.face,rotation},driver.elapsed,driver.truck,driver.truck.number);
    text('▼ '+(secondTurn?'2':'YOU'),driver.x,driver.y-jump-58,15,'#267cb6');
  }else if(truck){
    for(const car of monsterCrushCars)drawStadiumCrushCar(car,crushCarAmount(car,pose));
    c.save();c.beginPath();c.rect(216,181,484,221);c.clip();
    c.save();
    c.globalAlpha=pose.jump>0 ? .16 : .27;
    c.fillStyle='#645642';c.beginPath();
    c.ellipse(pose.x,pose.y+pose.jump+34,42-pose.jump*.25,5,0,0,Math.PI*2);
    c.fill();c.restore();
    if(pose.donut){
      c.beginPath();c.ellipse(630,359,31,12,0,0,Math.PI*2);
      c.strokeStyle='#8e735d';c.lineWidth=4;c.stroke();
      if(!reduced.matches){
        const dust=Math.sin(elapsed*5);
        for(let i=0;i<4;i++)circle(pose.x-pose.heading*(16+i*9),pose.y+26+3*dust,5+i*2,'#e2c8a3');
      }
    }
    drawMonsterTruck(pose,elapsed,truck,truck.number);
    c.restore();
  }else{
    const progress=Math.min(1,(clock-dragonEntrance)/4);
    const fire=dragonFireState(clock,chomp);
    c.save();c.beginPath();c.rect(216,181,485,220);c.clip();
    drawMonsterDragon(224+progress*223,343,fire,chomp);
    drawDragonStuntCar(chomp);
    c.restore();
  }
  const spitBurst=chomp&&chomp.elapsed>=dragonSpitAt&&chomp.elapsed<dragonSpitAt+.85;
  const truckExitBurst=truck&&elapsed>=monsterTruckTurn-.85;
  drawMonsterFireLaunchers(monsterStageFlame>0||!driver&&(spitBurst||truckExitBurst));
  for(const y of [430,480]){
    rect(158,y-7,349,25,'#788f9f');
    for(let i=0;i<7;i++){
      const x=182+i*48;
      if(y===430||i<5)drawFootballSpectator(x,y,monsterShowTrucks[i%3].trim);
    }
  }
  rect(537,418,155,78,'#c0996d');
  rect(530,409,169,24,'#a74443');
  text('🍿  🍬  🍭  🍕  🥤',615,475,19);
  text('SNACKS',615,427,17,'#fff4d4');
  text('🪙 1 each',614,521,16);
}
function buyStadiumTicket(sport){return buyItem(sport+' stadium ticket',1)}
const baseballClubList=[{name:'City Comets',color:'#568ebd',colorName:'blue'},{name:'Harbor Hawks',color:'#b65d59',colorName:'red'},{name:'River Rockets',color:'#527c68',colorName:'green'},{name:'Skyline Stars',color:'#916ab0',colorName:'purple'},{name:'Sunset Sluggers',color:'#b87930',colorName:'orange'},{name:'Mountain Bears',color:'#86742c',colorName:'gold'}];
let baseballTeams=baseballClubList.slice(0,2);
function chooseBaseballTeams(){const previous=baseballTeams.map(team=>team.name).sort().join('|'),pairs=[];for(let a=0;a<baseballClubList.length;a++)for(let b=a+1;b<baseballClubList.length;b++){const pair=[baseballClubList[a],baseballClubList[b]];if(pair.map(team=>team.name).sort().join('|')!==previous)pairs.push(pair)}baseballTeams=pairs[Math.floor(Math.random()*pairs.length)];baseballMatch={scores:[0,0],clock:0,side:0,plays:0,breakTime:0,inning:1,outs:0,strikes:0,lastPlay:0,byInning:[[],[]],runners:[],exiting:[]};activityRoom='';announceBaseballTeams();updateUI()}

let baseballMatch={scores:[0,0],clock:0,side:0,plays:0,breakTime:0,inning:1,outs:0,strikes:0,lastPlay:0,byInning:[[],[]],runners:[],exiting:[]};
function baseballScoreText(){return baseballTeams.map((team,i)=>team.name+' '+baseballMatch.scores[i]).join(' — ')}
function speakBaseball(message){notify(message);if(!muted&&typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){speechSynthesis.cancel();const words=new SpeechSynthesisUtterance(message);words.rate=.85;speechSynthesis.speak(words)}}
function announceBaseballTeams(){speakBaseball(baseballTeams.map(team=>'The '+team.colorName+' team is the '+team.name).join('. ')+'. Welcome to baseball!')}
function announceBaseballScore(){speakBaseball(baseballTeams.map((team,i)=>team.name+', '+baseballMatch.scores[i]+' runs').join('. ')+'. '+baseballDisplayedOuts()+' outs.')}
function baseballRunner(base=0){const bases=[[430,440],[550,330],[430,220],[310,330],[430,440]],progress=baseballMissPlay()||baseballFoulPlay()||(baseballCatchPlay()&&!baseballGroundOut())?0:Math.max(0,Math.min(1,(baseballMatch.clock-1)/2));return {x:bases[base][0]+(bases[base+1][0]-bases[base][0])*progress,y:bases[base][1]+(bases[base+1][1]-bases[base][1])*progress,moving:progress>0&&progress<1}}
function baseballMissPlay(){return baseballMatch.plays%12===9}
function baseballCatchPlay(){return baseballMatch.plays%4===2}
function baseballFoulPlay(){return baseballMatch.plays%4===3}
function baseballGroundOut(){return baseballMatch.plays%8===6}
function baseballOutBase(){const desired=1+Math.floor(baseballMatch.plays/4)%3;return Array.from({length:desired-1},(_,i)=>i+1).every(base=>baseballMatch.runners.includes(base))?desired:1}
function baseballForceTarget(){return [{x:567,y:312},{x:445,y:204},{x:321,y:310}][baseballOutBase()-1]}
function advanceBaseballRunners(outBase=0){const remaining=baseballMatch.runners.filter(base=>base!==outBase-1),runs=remaining.filter(base=>base===3).length;baseballMatch.runners=remaining.filter(base=>base<3).map(base=>base+1);if(outBase!==1)baseballMatch.runners.push(1);if(baseballMatch.outs<3){baseballMatch.scores[baseballMatch.side]+=runs;const innings=baseballMatch.byInning[baseballMatch.side];innings[baseballMatch.inning-1]=(innings[baseballMatch.inning-1]||0)+runs}return runs}
function baseballFoulFielder(){const t=Math.max(0,Math.min(1,(baseballMatch.clock-1)/4));return {x:552+(665-552)*t,y:320+(438-320)*t}}
function drawBaseballRunner(base){const runner=baseballRunner(base),color=baseballTeams[baseballMatch.side].color;person(runner.x,runner.y,time*8,runner.moving,color);c.beginPath();c.arc(runner.x,runner.y-26,10,Math.PI,Math.PI*2);c.fillStyle=color;c.fill();c.stroke();rect(runner.x+6,runner.y-26,5,9,color);line([[runner.x-10,runner.y-26],[runner.x+13,runner.y-26]],'#35434a',3)}
function baseballHitBase(){return baseballGroundOut()?baseballOutBase():baseballCatchPlay()||baseballFoulPlay()||baseballMissPlay()?0:baseballMatch.plays%3+1}
function baseballBall(){if(baseballMissPlay()){const t=Math.min(1,baseballMatch.clock/1.3);return {x:430+15*t,y:330+130*t}}if(baseballMatch.clock<.8){const t=baseballMatch.clock/.8;return {x:430+20*t,y:330+113*t}}const ground=baseballFoulPlay()||baseballHitBase()>0,t=Math.min(1,(baseballMatch.clock-.8)/((baseballGroundOut()?2:4)-.8)),base=baseballHitBase(),target=baseballFoulPlay()?{x:680,y:430}:base>0?[{x:567,y:312},{x:445,y:204},{x:321,y:310}][base-1]:{x:315+Math.sin(time*3+4)*7,y:192};return {x:450+(target.x-450)*t,y:440+(target.y-440)*t-(ground?0:Math.sin(t*Math.PI)*85)}}
function updateBaseball(dt){if(secondTurn)return;const here=scene==='inside'&&currentBuilding?.name==='Baseball stadium',other=twoPlayers&&playerTwo.scene==='inside'&&playerTwo.currentBuilding?.name==='Baseball stadium';if(!here&&!other)return;for(const runner of baseballMatch.exiting)runner.elapsed+=dt;baseballMatch.exiting=baseballMatch.exiting.filter(runner=>runner.elapsed<2.5);if(baseballMatch.breakTime>0){baseballMatch.breakTime=Math.max(0,baseballMatch.breakTime-dt);return}baseballMatch.clock+=dt;while(baseballMatch.clock>=6){baseballMatch.clock-=6;const caught=baseballCatchPlay(),foul=baseballFoulPlay(),miss=baseballMissPlay();if(miss){baseballMatch.strikes++;if(here)notify('Swing and a miss! The catcher catches it. Strike '+baseballMatch.strikes+'.');if(baseballMatch.strikes===3){baseballMatch.outs++;baseballMatch.strikes=0;baseballMatch.exiting.push({x:450,y:443,team:baseballMatch.side,elapsed:0})}}else if(foul){if(here)notify('Foul ball! Outside the lines. No out; runners stay on base.')}else if(caught){baseballMatch.strikes=0;const outBase=baseballGroundOut()?baseballOutBase():0;const atBase=[[450,443],[550,330],[430,220],[310,330]][outBase];baseballMatch.exiting.push({x:atBase[0],y:atBase[1],team:baseballMatch.side,elapsed:0});baseballMatch.outs++;if(outBase)advanceBaseballRunners(outBase);if(here)notify((baseballGroundOut()?'Throw to '+['','first','second','third'][outBase]+' base! Runner out. ':'Caught in the glove! ')+ 'Out '+baseballMatch.outs+' of 3.')}else{baseballMatch.strikes=0;const runs=advanceBaseballRunners();if(here)notify(runs?baseballTeams[baseballMatch.side].name+' score a run!':'Hit! The runners advance and wait on their bases.')}baseballMatch.plays++;if(baseballMatch.outs===3){baseballMatch.side=1-baseballMatch.side;baseballMatch.outs=0;baseballMatch.strikes=0;baseballMatch.runners=[];if(baseballMatch.side===0)baseballMatch.inning++;baseballMatch.breakTime=2;baseballMatch.clock=0;break}}}
function baseballDisplayedOuts(){return baseballMatch.breakTime>0?3:baseballMatch.outs}
function baseballExitPosition(runner){const t=Math.min(1,runner.elapsed/2.5);return {x:runner.x+((runner.team===0?175:655)-runner.x)*t,y:runner.y+(470-runner.y)*t}}
function drawBaseballExits(){for(const runner of baseballMatch.exiting){const position=baseballExitPosition(runner),color=baseballTeams[runner.team].color;person(position.x,position.y,time*8,true,color);c.beginPath();c.arc(position.x,position.y-26,10,Math.PI,Math.PI*2);c.fillStyle=color;c.fill();c.stroke();line([[position.x-10,position.y-26],[position.x+13,position.y-26]],'#35434a',3);text('OUT',position.x,position.y-43,12,'#b65d59')}}
function drawBaseballScoreboard(){rect(195,5,470,150,'#303d36');rect(202,12,456,136,'#1e3029');text('CITY BALLPARK',430,29,18,'#f1d45b');text('TEAM',280,49,10,'#fff8ed');for(let inning=1;inning<=9;inning++){text(String(inning),355+inning*22,49,10,'#f1d45b');line([[345+inning*22,53],[345+inning*22,103]],'#526352',1)}text('RUNS',622,49,11,'#fff8ed');for(let side=0;side<2;side++){const y=70+side*27;rect(211,y-15,132,22,baseballTeams[side].color);text(baseballTeams[side].name,277,y,13,'#fff8ed');for(let inning=1;inning<=9;inning++){const runs=baseballMatch.byInning[side][inning-1];text(runs!==undefined?String(runs):inning<baseballMatch.inning||inning===baseballMatch.inning&&side<=baseballMatch.side?'0':'–',355+inning*22,y,13,'#f1d45b')}text(String(baseballMatch.scores[side]),622,y+1,23,'#f1d45b');text(side===baseballMatch.side?'⚾':'',351,y,14,'#fff8ed')}line([[209,106],[650,106]],'#7b8a71',2);text('OUT',275,132,18,'#fff8ed');for(let out=0;out<3;out++){const x=350+out*38;circle(x,126,12,baseballDisplayedOuts()>out?'#f3594d':'#475047');if(baseballDisplayedOuts()>out)circle(x-3,123,3,'#ffcf9c')}text((baseballMatch.side===0?'▲ ':'▼ ')+baseballMatch.inning,502,132,19,'#f1d45b');text(baseballMatch.breakTime>0?'CHANGE SIDES':'INNING',586,132,11,'#fff8ed')}
function drawBaseballBatter(){const x=450,y=443,color=baseballTeams[baseballMatch.side].color;person(x,y,0,false,color);c.beginPath();c.arc(x,y-26,10,Math.PI,Math.PI*2);c.fillStyle=color;c.fill();c.stroke();rect(x+6,y-26,5,9,color);line([[x-10,y-26],[x+13,y-26]],'#35434a',3);const swing=baseballMatch.clock<.8?0:Math.min(1,(baseballMatch.clock-.8)/.25);line([[x+10,y-10],[x+29-swing*32,y-45+swing*24]],'#947052',5)}
function drawBaseballCatcher(){const x=430,y=481,color=baseballTeams[1-baseballMatch.side].color;circle(x,y-18,10,color);rect(x-8,y-22,16,14,'#edd0ac');for(const yy of [-23,-18,-13])line([[x-10,y+yy],[x+10,y+yy]],'#35434a',2);for(const xx of [-6,0,6])line([[x+xx,y-25],[x+xx,y-9]],'#35434a',1.5);rect(x-11,y-5,22,20,color);for(let pad=0;pad<4;pad++)line([[x-9,y-2+pad*4],[x+9,y-2+pad*4]],'#35434a',2);line([[x-7,y+14],[x-17,y+21],[x-21,y+12]],'#687b8e',6);line([[x+7,y+14],[x+17,y+21],[x+21,y+12]],'#687b8e',6);for(const side of [-1,1]){rect(x+side*19-4,y+10,8,15,color);line([[x+side*20,y+27],[x+side*28,y+27]],'#35434a',4)}line([[x+9,y],[445,460]],'#edd0ac',4);circle(445,460,9,'#947052');line([[439,456],[451,464]],'#dbc39c',2)}
function drawBaseballStadium(){rect(150,140,560,365,'#a8c592');c.beginPath();c.moveTo(430,455);c.lineTo(235,220);c.quadraticCurveTo(430,100,625,220);c.closePath();c.fillStyle='#72a06a';c.fill();c.stroke();const bases=[[430,440],[550,330],[430,220],[310,330]];c.beginPath();bases.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle='#cba97f';c.fill();c.stroke();line([...bases,bases[0]],'#fff8ed',3);line([[235,220],[430,455],[625,220]],'#fff8ed',3);for(const [x,y] of bases)rect(x-6,y-6,12,12,'#fff8ed');circle(430,330,18,'#cba97f');for(const [i,baseX,baseY] of [[0,430,330],[1,552,320],[2,430,212],[3,306,318],[4,300,200],[5,430,180],[6,560,200]]){let x=baseX,y=baseY;if(i===1&&baseballFoulPlay())({x,y}=baseballFoulFielder());const wave=reduced.matches||i>=1&&i<=3?0:Math.sin(time*3+i)*7;if(baseballMatch.breakTime<=0){person(x+wave,y,time*5,true,baseballTeams[1-baseballMatch.side].color);circle(x+wave+15,y-8,7,'#947052');line([[x+wave+11,y-12],[x+wave+19,y-4]],'#dbc39c',1)}line([[x-8+wave,y-30],[x+7+wave,y-30]],'#35434a',4)}for(const [team,x] of [[0,175],[1,655]]){rect(x-30,385,60,110,'#77796a');rect(x-27,389,54,18,baseballTeams[team].color);text('DUGOUT',x,402,9,'#fff8ed');for(let bench=0;bench<3;bench++)person(x,430+bench*22,0,false,baseballTeams[team].color)}if(baseballMatch.breakTime<=0){for(const base of baseballMatch.runners)drawBaseballRunner(base);if((!baseballCatchPlay()||baseballGroundOut())&&!baseballFoulPlay()&&!baseballMissPlay()&&baseballMatch.clock>=1)drawBaseballRunner(0)}if(baseballMatch.breakTime<=0){drawBaseballCatcher();if(baseballMatch.clock<1||baseballFoulPlay()||baseballMissPlay()||baseballCatchPlay()&&!baseballGroundOut())drawBaseballBatter()}if(baseballMatch.breakTime<=0){const ball=baseballBall(),target=baseballHitBase();if(target>0){const base=bases[target];circle(base[0],base[1],15,'#e5c870');text(String(target),base[0],base[1]+4,12,'#35434a')}circle(ball.x,ball.y,6,'#fff8ed')}for(const side of [175,675])for(let row=0;row<5;row++){rect(side-16,210+row*50,32,30,'#bfc4c4');person(side,218+row*50,0,false,['#d89a85','#e5c870','#c9b4d6'][row%3])}drawBaseballExits();text('Watch the pitcher and batter!',430,500,18);drawBaseballScoreboard()}
function drawFootballVenue(){
if(footballBoxMode==='inside'){
rect(150,120,560,415,'#e0d2b9');rect(155,390,550,140,'#c2ac8b');text('YOUR PRIVATE STADIUM BOX',430,110,24);
text(footballScoreLine(),430,143,14);rect(215,160,430,225,'#b9d8e7');c.save();c.beginPath();c.rect(222,167,416,211);c.clip();c.translate(430,272);c.scale(.62,.62);c.translate(-430,-335);drawFootballStadium();c.restore();
line([[430,165],[430,380]],'#77796a',5);line([[215,385],[645,385]],'#77796a',7);text(footballLeaderLabel(),430,410,17);
rect(235,438,200,50,'#936b58');rect(245,430,180,35,'#b58673');for(const x of [265,325,385])rect(x,445,45,35,'#c6a28c');rect(490,449,90,33,'#c79862');text('🍿 🥤',535,468,21);line([[500,482],[500,507]],'#77705c',4);line([[570,482],[570,507]],'#77705c',4);drawFootballSpectator(340,465);text('YOU',340,425,13,'#267cb6');text('Use the yellow Look out from box button',430,548,18);
}else{drawFootballStadium();if(footballBoxMode==='lookout'){rect(140,88,580,13,'#77796a');rect(140,88,10,455,'#77796a');rect(710,88,10,455,'#77796a');rect(140,535,580,22,'#a17e5d');line([[150,102],[205,145]],'#e6f1ef',3);line([[665,102],[708,145]],'#e6f1ef',3);text('VIEW FROM YOUR PRIVATE BOX',430,578,20)}}
}
function watchFootball(){if(scene!=='inside'||currentBuilding.name!=='Football stadium')return;footballChoosingTeams=false;activityRoom='';footballBoxMode='';footballRun=false;footballShot=null;footballSpectating=true;vehicle=null;themeParkRide=null;touchWalkTargets[secondTurn?1:0]=null;p.x=680;p.y=secondTurn?364:310;moving=false;notify('You are in the stands! Watch the teams, or press '+(secondTurn?'F':'E')+' to return to the field.');announceFootballMatch();updateUI()}
function leaveFootballStands(){footballBoxMode='';footballSpectating=false;p.x=570;p.y=480;moving=false;notify('You are back beside the field!');updateUI()}
function footballPlayers(t=time){const phase=(footballGame.finished?0:t)*Math.PI/6,attacking=footballGame.possession,progress=Math.min(1,footballGame.elapsed/footballPlaySeconds),runnerY=attacking===0?410-progress*195:250+progress*200;return Array.from({length:10},(_,i)=>{const team=i<5?0:1,slot=i%5,carrier=team===attacking&&slot===2,player={x:290+slot*66+Math.sin(phase+slot)*14,y:carrier?runnerY:Math.max(245,Math.min(420,runnerY+(team===attacking?25:-25)+Math.cos(phase*2+slot)*14)),team,number:slot+1,color:footballMatch[team].color,teamName:footballMatch[team].name};if(footballGame.entrance<3){player.waitingInTunnel=footballGame.entrance<slot*.18;const startX=team?655:205,startY=team?380:310,delay=slot*.18,run=Math.max(0,Math.min(1,(footballGame.entrance-delay)/(3-delay)));player.x=startX+(player.x-startX)*run;player.y=startY+(player.y-startY)*run}return player})}
function drawFootballTunnels(){for(const [i,x,y] of [[0,205,310],[1,655,380]]){const team=footballMatch[i];rect(x-27,y-29,54,58,'#77796a');c.beginPath();c.ellipse(x,y,18,27,0,0,Math.PI*2);c.fillStyle='#283039';c.fill();c.strokeStyle=team.color;c.lineWidth=6;c.stroke();for(const edge of [-12,0,12])line([[x-18,y+edge],[x+18,y+edge]],'#48515a',1);text(team.icon,x,y-37,22);text('TUNNEL',x,y+44,9);drawFootballTunnelSparkles(x,y,team.color)}}
function drawFootballFireworks(){const victory=footballGame.finished&&footballGame.celebration>0;if((footballGame.finished&&!victory)||(!footballGame.finished&&footballGame.entrance>=3))return;const colors=victory?[footballMatch[footballGame.winner].color,'#e5c870','#83b6cf','#d89a85','#c9b4d6']:['#e5c870','#83b6cf','#d89a85','#b5d5ab','#c9b4d6'],clock=victory?6-footballGame.celebration:footballGame.entrance,count=victory?6:4;for(let burst=0;burst<count;burst++){const x=(victory?[240,620,300,560,370,490]:[260,600,320,540])[burst],y=victory?[240,240,460,460,230,480][burst]:190-(burst%2)*12;if(reduced.matches){text('✦',x,y,23,colors[burst%colors.length]);continue}const age=(clock+burst*.38)%1.4,radius=5+age*33;c.save();c.globalAlpha=Math.max(0,1-age/1.4);for(let ray=0;ray<12;ray++){const angle=ray*Math.PI/6;line([[x+Math.cos(angle)*radius*.65,y+Math.sin(angle)*radius*.65+age*age*8],[x+Math.cos(angle)*radius,y+Math.sin(angle)*radius+age*age*8]],colors[(ray+burst)%colors.length],2)}c.restore()}if(!victory)text('THE TEAMS ARE RUNNING OUT!',430,520,15)}
function drawFootballTunnelSparkles(x,y,color){for(let sparkle=0;sparkle<8;sparkle++){const angle=sparkle*Math.PI/4+(reduced.matches?0:time*.12),size=11+(reduced.matches?0:Math.sin(time*1.2+sparkle)*1.5);text('✦',x+Math.cos(angle)*34,y+Math.sin(angle)*43,size,sparkle%2?'#e5c870':color)}}
function drawFootballPlayer(player,phase=time*8){
const x=player.x,y=player.y,a=reduced.matches?0:Math.sin(phase+player.number)*5,face=player.team?-1:1,color=player.color;
c.save();c.fillStyle='rgba(60,65,49,.18)';c.beginPath();c.ellipse(x,y+19,17,4,0,0,Math.PI*2);c.fill();
// Football pants, knee pads, long socks and cleats follow the running stride.
for(const side of [-1,1]){const hip=x+side*5,knee=hip+side*a,foot=knee+side*3;line([[hip,y-1],[knee,y+9]],'#eee9db',9);line([[hip+side*3,y-1],[knee+side*3,y+8]],color,2);circle(knee,y+9,3,'#dad9ce');line([[knee,y+12],[foot,y+18]],'#eee9db',4);line([[foot-side*2,y+19],[foot+face*7,y+19]],'#353e42',5);for(let stud=0;stud<3;stud++)line([[foot+face*stud*2,y+21],[foot+face*stud*2,y+23]],'#53564c',1)}
// Broad shoulder pads under the jersey, with bent arms and white gloves.
c.fillStyle=color;c.strokeStyle='#53564c';c.lineWidth=2;c.beginPath();for(const [i,point] of [[0,[-15,-20]],[1,[-8,-24]],[2,[8,-24]],[3,[15,-20]],[4,[13,-12]],[5,[9,-13]],[6,[8,1]],[7,[-8,1]],[8,[-9,-13]],[9,[-13,-12]]]){if(!i)c.moveTo(x+point[0],y+point[1]);else c.lineTo(x+point[0],y+point[1])}c.closePath();c.fill();c.stroke();
for(const side of [-1,1]){const handY=y-7+side*a;line([[x+side*13,y-15],[x+side*18,y-6],[x+side*13,handY]],'#bd906e',5);line([[x+side*10,y-19],[x+side*15,y-18]],'#fff8ed',2);circle(x+side*13,handY,3,'#fff8ed')}
line([[x-7,y],[x+7,y]],'#353e42',3);text(String(player.number),x,y-7,13,'#fff8ed');
// Helmet shell, center stripe, ear pad, dark visor, chin strap and metal face cage.
circle(x,y-33,10,color);line([[x-2,y-42],[x-2,y-33]],'#fff8ed',3);rect(x+face*2-(face<0?8:0),y-35,8,7,'#35434a');circle(x-face*5,y-31,3,'#e7e5dc');line([[x+face*6,y-36],[x+face*14,y-34],[x+face*14,y-26],[x+face*3,y-24]],'#c7cccd',2);line([[x+face*5,y-30],[x+face*14,y-30]],'#c7cccd',1.5);line([[x-face*3,y-25],[x+face*4,y-22],[x+face*8,y-27]],'#fff8ed',1.5);c.restore()
}
function drawFootballSpectator(x,y,color='#83b6cf'){rect(x-13,y-9,26,20,'#568ebd');circle(x,y-27,8,'#edd0ac');rect(x-7,y-17,14,17,color);line([[x-5,y],[x+5,y+6],[x+13,y+6],[x+13,y+18]],'#687b8e',4);line([[x+5,y],[x+15,y+3],[x+22,y+3],[x+22,y+15]],'#687b8e',4);line([[x-6,y-13],[x+3,y-4],[x+11,y-4]],'#edd0ac',3)}
function startFootballRun(){if(footballGame.finished){notify('Game over! Click Play again for a new match.');return false}footballBoxMode='';footballSpectating=false;footballRun=true;footballShot=null;p.x=430;p.y=450;notify('Run to the far end zone for a touchdown!')}
function kickFootball(){if(footballGame.finished){notify('Game over! Click Play again for a new match.');return false}footballBoxMode='';footballSpectating=false;p.x=430;p.y=450;footballRun=false;footballShot={elapsed:0};notify('Up goes the kick!')}
function updateFootball(dt){if(footballGame.finished){footballRun=false;footballShot=null;return}if(scene!=='inside'||currentBuilding.name!=='Football stadium')return;
if(footballShot){footballShot.elapsed+=dt;if(footballShot.elapsed>=2){footballShot=null;activityState.footballScore=(activityState.footballScore||0)+3;awardFootballPoints(secondTurn?1:0,3);saveActivities();sound('success');if(!footballGame.finished)notify('Field goal! Three points!')}}
if(footballRun&&p.y<240&&p.x>260&&p.x<610){footballRun=false;activityState.footballScore=(activityState.footballScore||0)+6;awardFootballPoints(secondTurn?1:0,6);saveActivities();sound('success');if(!footballGame.finished)notify('Touchdown! Six points!')}}
function drawFootballStadium(){
rect(150,140,560,365,'#b7aa95');
for(const side of [165,650])for(let row=0;row<5;row++){rect(side,175+row*54,40,42,'#bfc4c4');for(let seat=0;seat<2;seat++)if(!(side===650&&seat===1&&(row===2||row===3)))person(side+11+seat*19,202+row*54,time*.2,false,['#83b6cf','#d89a85','#c9b4d6','#e5c870'][row%4])}
rect(230,195,400,275,'#85ad75');rect(230,195,400,38,footballMatch[0].color);rect(230,432,400,38,footballMatch[1].color);text(footballMatch[0].name.toUpperCase(),430,222,20,'#fff8ed');text(footballMatch[1].name.toUpperCase(),430,458,20,'#fff8ed');
for(let yard=0;yard<7;yard++){const yy=237+yard*30;line([[237,yy],[623,yy]],'#fff8ed',2);if(yard>0&&yard<6){text(String(10*Math.min(yard,6-yard)),264,yy-5,12,'#fff8ed');text(String(10*Math.min(yard,6-yard)),595,yy-5,12,'#fff8ed')}for(const x of [400,455])line([[x,yy-6],[x,yy+6]],'#fff8ed',2)}
line([[430,190],[430,174],[380,174],[380,145]],'#f4d44d',5);line([[430,174],[480,174],[480,145]],'#f4d44d',5);
drawFootballScoreboard();
rect(220,480,165,28,'#c79862');text('🍬 🍿 🍕',302,499,22);
drawFootballTunnels();const teamPlayers=footballPlayers().sort((a,b)=>a.y-b.y);for(const player of teamPlayers)if(!player.waitingInTunnel)drawFootballPlayer(player,footballGame.finished?0:time*8);drawFootballFireworks();
if(!footballGame.finished&&!footballRun&&!footballShot&&footballGame.entrance>=3){const pass=Math.min(1,footballGame.elapsed/(footballPlaySeconds*.3)),from=teamPlayers.find(player=>player.team===footballGame.possession&&player.number===2),to=teamPlayers.find(player=>player.team===footballGame.possession&&player.number===3);text('🏈',from.x+(to.x-from.x)*pass,from.y+(to.y-from.y)*pass-12-Math.sin(pass*Math.PI)*25,18)}
if(footballSpectating&&!footballBoxMode){drawFootballSpectator(p.x,p.y);text('YOU',p.x,p.y-45,13,'#267cb6');text('Watching from the stands',430,530,18)}
if(footballGame.finished){rect(265,280,330,95,'#f0dfb6');text('🏆 GAME OVER',430,310,24);text(footballMatch[footballGame.winner].name+' WIN!',430,342,23);text('Play again for another match',430,365,14)}
if(footballRun)text('🏈',p.x+13,p.y-6,20);else if(footballShot){const t=footballShot.elapsed/2;text('🏈',430,440-270*t-Math.sin(t*Math.PI)*90,24)};
}
function drawBusCabin(){
const floor=vehicle.passengerFloor||1,cx=p.x,cy=p.y;
rect(cx-420,cy-240,840,460,'#d9d4c6');text(floor===2?'DOUBLE-DECKER · TOP FLOOR':'DOUBLE-DECKER · BOTTOM FLOOR',cx,cy-205,24);
for(let j=0;j<4;j++){const x=cx-390+j*200;rect(x,cy-180,180,160,'#aacbd4');c.save();c.beginPath();c.rect(x+4,cy-176,172,152);c.clip();rect(x,cy-180,180,160,'#b9d8e7');for(let k=0;k<5;k++){const drift=reduced.matches?0:p.x*.18%44,bx=x+k*44-drift,by=cy-105-(k%3)*25+(floor===2?30:0);rect(bx,by,37,135,'#b89780');for(let yy=by+7;yy<cy-20;yy+=20)for(let xx=bx+5;xx<bx+32;xx+=13)rect(xx,yy,8,12,'#d5e8eb')}c.restore();line([[x+6,cy-172],[x+65,cy-110]],'#fff8ed',2)}
rect(cx-390,cy+5,780,185,'#b9b6ae');for(let seat=0;seat<6;seat++){const x=cx-340+seat*125;rect(x,cy+60,90,80,'#b65d59');rect(x+5,cy+68,80,40,'#c87870');line([[x+7,cy+140],[x+7,cy+165]],'#77796a',4);line([[x+83,cy+140],[x+83,cy+165]],'#77796a',4)}person(cx-45,cy+65,0,false);for(const x of [cx-210,cx+190])line([[x,cy-180],[x,cy+170]],'#bfc4c4',6);text('Use Bottom floor / Top floor, or Look outside',cx,cy+210,16)
}
function city(){if(vehicle?.type==='double decker bus'&&vehicle.insideView){drawBusCabin();return}
c.fillStyle='#ece7d8';c.fillRect(2200,720,800,120);for(let x=2280;x<2980;x+=80)line([[x,780],[x+35,780]],'#b7b3a3');for(const y of [480,1090,1770,2350])c.fillRect(0,y,WORLD.river,120);for(const x of [600,1570,2200])c.fillRect(x,0,130,WORLD.h);
for(const y of [540,1150,1830,2410])for(let x=20;x<WORLD.river;x+=80)line([[x,y],[x+35,y+1]],'#b7b3a3');for(const x of [665,1635,2265])for(let y=20;y<WORLD.h;y+=80)line([[x,y],[x+1,y+35]],'#b7b3a3');
c.fillStyle='#c7dee0';c.fillRect(WORLD.river,0,WORLD.w-WORLD.river,WORLD.h);for(let y=25;y<WORLD.h;y+=70)for(let x=WORLD.river+30;x<WORLD.w;x+=110){const wob=reduced.matches?0:Math.sin(time*1.5+y*.02)*4;line([[x,y],[x+15,y+3+wob],[x+31,y]],'#93b6ba',1)}line([[3000,0],[2997,900],[3002,1800],[3000,2600]]);
drawCanal();rect(145,2425,2740,105,'#343c43');rect(150,2425,2730,22,'#777d89');for(let x=160;x<2860;x+=65){rect(x,2430,60,13,'#58616a');rect(x+15,2451,22,5,'#fff0a2')}for(const xx of [145,2815]){rect(xx,2410,70,120,'#77796a');rect(xx+8,2443,54,78,'#282c2c');line([[xx,2410],[xx+70,2410]],'#bfc4c4',5);circle(xx+35,2386,17,'#527c68');text('M',xx+35,2393,22,'#fff8ed');text('SUBWAY',xx+35,2430,9,'#fff8ed')}line([[180,2465],[2850,2465]],'#8b8c7e',3);line([[180,2495],[2850,2495]],'#8b8c7e',3);for(let x=180;x<2850;x+=35)line([[x,2457],[x,2503]],'#a7a293',2);text('UNDERGROUND SUBWAY · TUNNEL CUTAWAY',1450,2555,17);docks.forEach(d=>{rect(d.x-30,d.y-35,160,70,'#ddcba5');text(d.name,d.x-10,d.y-55)});
for(const b of buoys){circle(b.x,b.y,30,b.collected?'#c6d9bc':'#ead589');circle(b.x,b.y,23,'#c7dee0');text(b.collected?'✓':'☆',b.x,b.y+7,22);if(questIndex===4&&!b.collected)targetMarker(b)}
for(let x=100;x<2900;x+=260)for(const y of [720,1320,1990])tree(x+(Math.sin(x)*30),y);text('DOODLE PARK',300,730,25);text('MARKET QUARTER',1940,690,26);text('TOY TOWN',1900,2000,27);text('STARLIGHT GARDENS',700,2180,27);text('THE LONG RIVER',3310,360,27);
drawNewYorkStreets();drawCityLetters();drawDerby();drawPlayground();buildings.forEach(building);drawScooterRacks();stations.forEach(s=>{rect(s.x-27,s.y-22,54,44,'#cbd8bc');text('M',s.x,s.y+7,25);text(s.name,s.x,s.y+47,14);if(busStops.has(stations.indexOf(s)))text('✓',s.x+40,s.y,20,'#6c8854')});cars.filter(v=>!v.room).forEach(drawCar);
drawCityPedestrians();drawPolice();npcs.forEach(n=>{const close=Math.hypot(n.x-p.x,n.y-p.y)<100;person(n.x,n.y,n.phase,!close,n.color,close);text(n.name,n.x,n.y-42,14);if(close)text('hello!',n.x+28,n.y-62,13)});drawOtherPlayer();if(!vehicle&&!playgroundRide){person(p.x,p.y,p.phase,moving);if(activityState.carriedIndex!==null){rect(p.x+8,p.y-12,22,18,'#f1d66c');line([[p.x+11,p.y],[p.x+19,p.y-8],[p.x+27,p.y]],'#8c9874',1)}}if(shopDestination)targetMarker(destinationPoint(shopDestination),shopDestination,true);else if(questIndex<quests.length)targetMarker(quests[questIndex].target(),'TASK');particles.forEach(q=>text('✦',q.x,q.y,15,'#bc8b42'));
}
const original=new Image();original.src='assets/original-drawing.png';
let schoolGrade='Kindergarten',schoolTeacherMode=false,schoolSubject='Art';
function announceSchoolTrip(){const message='Teacher: Our field trip is ready! We can visit the Museum, Library, Theme Park, or Playground. Choose a yellow bus field trip button when you are ready.';notify(message);if(!muted&&typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(message.replace('Teacher: ',''));voice.rate=.85;speechSynthesis.speak(voice)}}
function schoolFieldTrip(place){const d=door('School');let bus=cars.find(v=>v.schoolBus&&v!==(secondTurn?playerOneView?.vehicle:playerTwo?.vehicle));if(!bus){bus={type:'bus',schoolBus:true,color:'#f2c747',x:d.x,y:d.y,speed:0,phase:0,face:1};cars.push(bus)}scene='city';currentBuilding=null;vehicle=bus;p.x=bus.x;p.y=bus.y;shopDestination=place;lastBus=bus;askBusDriver();activityRoom='';updateUI()}
function drawSchool(){rect(190,160,460,90,'#c6d8b5');text(schoolGrade+' CLASSROOM',430,198,22);text(schoolSubject+' CLASS',430,228,18);if(!schoolTeacherMode)person(575,290,0,false,'#bd8fb2');text(schoolTeacherMode?'YOU ARE THE TEACHER':'TEACHER',575,320,13);for(let row=0;row<2;row++)for(let col=0;col<3;col++){const x=245+col*110,y=335+row*75;person(x,y-15,time*.15,false,['#83b6cf','#e4b3d0','#b5d5ab'][col]);rect(x-30,y,60,25,'#d9c9ab');rect(x-12,y+3,24,14,'#fff8ed')}text('Yellow school buses for field trips!',430,495,17);for(let x=225;x<590;x+=110){if(schoolSubject==='Computer Science'){rect(x,340,42,27,'#77796a');rect(x+4,343,34,19,'#aacbd4');line([[x+10,370],[x+34,370]],'#53564c',3)}else if(schoolSubject==='Science'){circle(x+20,345,9,'#aacbd4');line([[x+20,335],[x+20,322]],'#77796a',3)}else if(schoolSubject==='Music')text('♫',x+20,346,25);else if(schoolSubject==='Spanish')text('Hola!',x+20,348,15);else{rect(x,336,42,23,'#fff8ed');line([[x+5,351],[x+17,341],[x+34,353]],'#c77755',2)}}}
function isResidence(name){return name.endsWith('Apartments')||name==='Skyline Hotel'}
function myResidenceRoom(){activityState.rooms=activityState.rooms||{};return activityState.rooms[currentBuilding.name+':'+buildingFloor]}
function claimResidenceRoom(){activityState.rooms=activityState.rooms||{};const key=currentBuilding.name+':'+buildingFloor;if(!activityState.rooms[key]&&isResidence(currentBuilding.name)){if(activityState.coins<1){notify('A room costs one play coin.');return}activityState.coins--}if(!activityState.rooms[key])activityState.rooms[key]={wall:'#fff8ed',sofa:'#b65d59',rug:'#d9c9ab',plant:false};saveActivities();activityRoom='';updateRoomActivities();notify('This is your room on floor '+buildingFloor+'!')}
function decorateResidence(kind){const room=myResidenceRoom();if(!room){notify('Choose Get my room first.');return}const palettes={wall:['#fff8ed','#c8e2e8','#e4b3d0','#c6d8b5','#d5c6e4'],sofa:['#b65d59','#568ebd','#85ad75','#ab85bd'],rug:['#d9c9ab','#e5c870','#83b6cf','#d4a1ba']};if(kind==='plant')room.plant=!room.plant;else{const colors=palettes[kind];room[kind]=colors[(colors.indexOf(room[kind])+1)%colors.length]}saveActivities();notify('Room decoration saved!')}
let buildingFloor=1,elevatorTrip=null;
function takeElevator(floor){if(elevatorTrip)return;if(currentBuilding.name==='Glass Building'&&floor===4&&!activityState.bag.includes('Glass tower ticket')){notify('Buy a Glass tower ticket on your phone first!');return}elevatorTrip={from:buildingFloor,to:floor,elapsed:0};notify('Elevator going to floor '+floor);sound('bell')}
function drawGlassFloor(){
rect(155,145,550,355,'#d7e6e8');text(currentBuilding.name+' · FLOOR '+buildingFloor,430,175,24);
if(isResidence(currentBuilding.name)){const room=myResidenceRoom();rect(160,185,390,300,room?.wall||'#fff8ed');rect(190,205,320,110,room?.wall||'#fff8ed');text((currentBuilding.name==='Skyline Hotel'?'HOTEL ROOM ':'APARTMENT ')+buildingFloor+'01',350,240,20);rect(220,270,160,55,room?.sofa||'#b65d59');rect(210,250,180,25,room?.sofa||'#c87870');rect(245,335,115,45,'#c79862');rect(410,230,65,90,'#a7bbc3');text('📚',445,285,26);rect(200,400,300,55,room?.rug||'#d9c9ab');if(room?.plant){rect(460,380,30,30,'#c79862');tree(475,380)}
if(currentBuilding.name==='Skyline Hotel'){
rect(190,248,240,150,'#8b715b');rect(196,256,228,132,'#fff8ed');rect(196,302,228,86,room?.sofa||'#568ebd');rect(210,266,88,30,'#fff8ed');rect(320,266,88,30,'#fff8ed');line([[205,310],[415,310]],'#fff8ed',3);rect(186,238,248,20,'#8b715b');
for(const x of [166,450]){rect(x,295,30,47,'#b88758');line([[x+15,294],[x+15,270]],'#77796a',3);c.beginPath();c.moveTo(x+2,270);c.lineTo(x+8,252);c.lineTo(x+23,252);c.lineTo(x+29,270);c.closePath();c.fillStyle='#fff0a2';c.fill();c.stroke()}
rect(205,195,220,38,'#aacbd4');for(const x of [205,402]){rect(x,194,23,46,room?.sofa||'#568ebd');for(let k=4;k<21;k+=6)line([[x+k,195],[x+k,239]],'#77796a',1)}
rect(449,360,60,12,'#77796a');line([[455,372],[501,405]],'#77796a',3);line([[501,372],[455,405]],'#77796a',3);rect(456,334,46,27,'#b88758');line([[467,334],[467,327],[487,327],[487,334]],'#53564c',2);text('SKYLINE HOTEL · ROOM '+buildingFloor+'01',350,435,14)
}text('Floor '+buildingFloor+' · Welcome home!',350,435,19)}else if(buildingFloor===4){for(let i=0;i<5;i++){const x=175+i*100;rect(x,200,90,190,'#aacbd4');for(let k=0;k<3;k++){rect(x+8+k*25,290-(k%2)*35,20,85+(k%2)*35,'#9daeb7')}line([[x+6,210],[x+65,270]],'#fff8ed',2)}text('GLASS LOOKOUT',430,425,25);text('See the city through the glass!',430,460,17)}else{rect(200,235,175,90,'#fff8ed');text(['','WELCOME LOBBY','SKY GARDEN','CITY GALLERY'][buildingFloor]||'UPSTAIRS',290,280,19);for(let i=0;i<3;i++)tree(240+i*100,410)}
const progress=elevatorTrip?Math.min(1,elevatorTrip.elapsed/3):1,level=elevatorTrip?elevatorTrip.from+(elevatorTrip.to-elevatorTrip.from)*progress:buildingFloor;
rect(570,195,95,275,'#777d89');for(let floor=1;floor<=(isResidence(currentBuilding.name)?5:4);floor++){const y=470-floor*50;line([[575,y],[660,y]],'#c9d2d1',2);text(String(floor),680,y+15,15)}
const ly=440-(level-1)*50;
for(const xx of [579,656]){line([[xx,198],[xx,470]],'#a9b2b5',4);line([[xx+2,198],[xx+2,470]],'#fff8ed',1)}
for(const xx of [603,612,621])line([[xx,195],[xx,ly-55]],'#383b39',2);
rect(574,ly-56,88,77,'#bfc4c4');rect(579,ly-50,78,65,'#aacbd4');rect(581,ly-47,35,59,'#c8e2e8');rect(620,ly-47,35,59,'#c8e2e8');line([[618,ly-50],[618,ly+14]],'#53564c',3);line([[585,ly-42],[610,ly-17]],'#fff8ed',2);line([[625,ly-42],[650,ly-17]],'#fff8ed',2);
rect(575,ly-60,87,7,'#777d89');rect(579,ly+13,78,7,'#777d89');for(let xx=582;xx<657;xx+=5)line([[xx,ly+14],[xx,ly+19]],'#c9d2d1',1);
rect(599,ly-71,35,12,'#282c2c');text((elevatorTrip?(elevatorTrip.to>elevatorTrip.from?'↑ ':'↓ '):'')+Math.round(level),616,ly-62,9,'#f4d44d');
rect(665,ly-37,16,40,'#bfc4c4');for(let floor=1;floor<=(isResidence(currentBuilding.name)?5:4);floor++){circle(673,ly-34+floor*7,2.5,floor===(elevatorTrip?.to||buildingFloor)?'#f4d44d':'#77796a')}
line([[583,ly-3],[653,ly-3]],'#777d89',2);if(elevatorTrip)person(615,ly-8,0,false);text('GLASS ELEVATOR',615,490,12)
}
let orchardOutside=true;
const orchardRoute=[[330,450],[620,450],[650,370],[650,240],[460,210],[200,230],[185,340],[330,450]];
function hayridePoint(elapsed){const parts=orchardRoute.length-1,pos=Math.min(.9999,elapsed/20)*parts,index=Math.floor(pos),f=pos-index,a=orchardRoute[index],b=orchardRoute[index+1];return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,face:b[0]>=a[0]?1:-1}}
function drawAppleOrchard(){
if(!orchardOutside){rect(155,145,550,350,'#e4d1ad');rect(190,180,180,110,'#aacbd4');tree(275,290);rect(460,200,170,75,'#b88758');text('WELCOME TO THE ORCHARD',430,165,20);text('🍎',545,250,32);rect(385,350,90,145,'#b88758');text('Go outside to pick apples and ride!',430,325,17);return}

rect(150,145,570,350,'#b7d3a4');line(orchardRoute,'#d8c3a0',55);line([[165,410],[705,410]],'#b7a181',3);line([[165,469],[705,469]],'#b7a181',3);for(const yy of [426,454])line([[170,yy],[700,yy]],'#c2ac88',2);text('HAYRIDE LANE',630,494,13);text('APPLE ORCHARD',430,180,25);
for(let row=0;row<2;row++)for(let col=0;col<4;col++){const x=220+col*130,y=265+row*100;line([[x,y],[x,y-60]],'#8b715b',10);line([[x,y-30],[x-20,y-57]],'#8b715b',5);for(const [dx,dy] of [[-20,-60],[18,-62],[0,-82]])circle(x+dx,y+dy,26,'#85ad75');for(const [dx,dy] of [[-26,-63],[-8,-82],[18,-61],[4,-52],[21,-79]]){circle(x+dx,y+dy,6,'#d96359');line([[x+dx,y+dy-5],[x+dx+2,y+dy-10]],'#77705c',1)}}
const riding=themeParkRide?.name==='Hayride',t=riding?themeParkRide.elapsed/8:0,point=riding?hayridePoint(themeParkRide.elapsed):{x:330,y:450,face:1},wx=point.x,wy=point.y;c.save();c.translate(wx,wy);c.scale(point.face,1);c.translate(-wx,-wy);
rect(wx-66,wy-26,143,28,'#b88758');for(const yy of [-55,-42,-29])rect(wx-70,wy+yy,151,8,'#c79862');for(const xx of [-65,-2,74])rect(wx+xx,wy-60,6,64,'#8b715b');for(const dx of [-42,49]){circle(wx+dx,wy+9,16,'#383b39');circle(wx+dx,wy+9,8,'#b7b9b1');circle(wx+dx,wy+9,3,'#77796a')}
for(let k=-48;k<65;k+=38){rect(wx+k,wy-31,30,21,'#e5c870');for(let j=3;j<30;j+=6)line([[wx+k+j,wy-29],[wx+k+j-2,wy-12]],'#c49d43',1);line([[wx+k+8,wy-31],[wx+k+8,wy-10]],'#a58952',2)}
line([[wx-70,wy],[wx-102,wy]],'#77796a',5);
const tx=wx-137;rect(tx-31,wy-47,55,32,'#638a54');rect(tx+18,wy-26,28,20,'#85ad75');rect(tx-37,wy-42,12,26,'#a7b0a5');for(let yy=-38;yy<-19;yy+=5)line([[tx-35,wy+yy],[tx-27,wy+yy]],'#53564c',2);
rect(tx-7,wy-69,6,24,'#53564c');rect(tx+19,wy-59,19,6,'#383b39');line([[tx+31,wy-53],[tx+31,wy-20]],'#77796a',3);line([[tx+13,wy-57],[tx+7,wy-41]],'#77796a',2);
for(const [dx,r] of [[27,24],[-25,15]]){circle(tx+dx,wy+2,r,'#282c2c');circle(tx+dx,wy+2,r*.55,'#e5c870');for(let k=0;k<10;k++){const angle=k*Math.PI/5;line([[tx+dx+Math.cos(angle)*(r-5),wy+2+Math.sin(angle)*(r-5)],[tx+dx+Math.cos(angle+.12)*r,wy+2+Math.sin(angle+.12)*r]],'#77796a',2)}}
person(tx+28,wy-40,0,false,'#83b6cf');if(riding)person(wx+10,wy-30,0,false);c.restore();text('Pick apples or take a hayride!',430,510,18)
}
function interior(){if(currentBuilding.name==='Theme park'&&themeParkRide?.name==='Ferris wheel'&&themeParkRide.lookOut){drawFerrisLookout(themeParkRide);return}rect(130,130,600,420,currentBuilding.color);rect(390,510,80,40,'#f5efdb');text(currentBuilding.name,430,100,30);text('EXIT',430,585);if(currentBuilding.name===monsterStadiumName){drawMonsterStadium()}else if(currentBuilding.name==='Soda bar'){drawSodaBar()}else if(currentBuilding.name==='Stunt show'){drawStuntShow()}else if(currentBuilding.name==='Baseball stadium'){drawBaseballStadium()}else if(currentBuilding.name==='Football stadium'){drawFootballVenue()}else if(isResidence(currentBuilding.name)||currentBuilding.name==='Glass Building'||(['Museum','Library'].includes(currentBuilding.name)&&buildingFloor>1)){drawGlassFloor()}else if(currentBuilding.name==='Post office'){cars.filter(v=>v.room==='Post office').forEach(drawCar);text('CITY MAIL GARAGE',430,180,24)}else if(currentBuilding.name==='Phone shop'){rect(200,200,460,85,'#aacbd4');text('📱 PHONE SHOP',430,250,30);for(let i=0;i<4;i++){rect(240+i*100,330,40,65,'#383b39');rect(245+i*100,339,30,44,'#aacbd4')}}else if(currentBuilding.name==='Nintendo store'){rect(180,150,500,80,'#d96359');text('GAME DEMO SHOP',430,195,27,'#fff8ed');for(let i=0;i<3;i++){const x=220+i*165;rect(x,260,120,85,'#383b39');rect(x+8,268,104,65,'#aacbd4');text(i===0?'🏎️':i===1?'🎄':'🎮',x+60,310,30);rect(x+43,345,35,25,'#77796a');rect(x+20,375,80,22,'#d96359')}text('Try a homemade game demo!',430,440,21)}else if(currentBuilding.name==='Apple orchard'){drawAppleOrchard()}else if(currentBuilding.name==='Spy lab'){rect(180,170,500,110,'#777d89');text('SECRET COMPUTER DEFENSE',430,205,22,'#fff8ed');for(let x=230;x<640;x+=130){rect(x,300,90,65,'#53564c');rect(x+7,307,76,45,'#a6cde1');text('🔒',x+45,338,22);rect(x+20,370,50,8,'#77796a')}person(600,440,0,false,'#b9a0cf');cars.filter(v=>v.room==='Spy lab').forEach(drawCar);text('Stop the pretend data thieves!',430,480,18)}else if(currentBuilding.name==='School'){drawSchool()}else if(currentBuilding.name==='Touch a Truck'){drawTouchTrucks()}else if(['Airport','Airport terminal'].includes(currentBuilding.name)){drawAirport()}else if(currentBuilding.name==='Horse parking lot'){drawHorseParking()}else if(currentBuilding.name==='Horse racing fair'){drawHorseFair()}else if(currentBuilding.name==='Bumper cars'){drawBumperArena()}else if(currentBuilding.name==='Golf course'){drawGolfCourse()}else if(currentBuilding.name==='Golf cart track'){drawGolfTrack()}else if(currentBuilding.name==='Pool'){drawPool()}else if(currentBuilding.name==='Arcade'){drawArcade()}else if(currentBuilding.name==='Trampoline park'){drawTrampolinePark()}else if(currentBuilding.name==='Theme park'){drawThemePark()}else if(currentBuilding.name==='Police station'){rect(180,180,210,60,'#bdcddd');text('POLICE DESK',285,220,20);person(285,285,0,false,'#6992bd');for(let x=475;x<690;x+=90){rect(x,190,70,130,'#e5e2d5');if(policeChases.filter(ch=>ch.jailed)[Math.round((x-475)/90)])person(x+35,275,0,false,'#b9b9ab');for(let xx=x+10;xx<x+70;xx+=12)line([[xx,190],[xx,320]],'#77796a',2)}cars.filter(v=>v.room==='Police station').forEach(drawCar);text('GARAGE · drive down to EXIT',430,465,18)}else if(currentBuilding.name==='Art studio'){rect(190,170,170,230,'#f8f1dd');if(original.complete&&original.naturalWidth){c.save();c.translate(270,285);c.rotate(-Math.PI/2);c.drawImage(original,-100,-75,200,150);c.restore()}text('The first drawing',270,440);text(questIndex===6?'Our finished city sketchbook!':'A city starts with a pencil.',510,340,19)}else if(currentBuilding.name==='Library'||currentBuilding.name==='Toy shop'||currentBuilding.name==='Museum'){for(let x=190;x<650;x+=140){rect(x,190,90,180,'#d6c3a1');for(let i=0;i<7;i++)rect(x+8+i*10,210,7,70,['#d4b5a7','#a9c5c5','#c9d0ac'][i%3])}text(currentBuilding.name==='Library'?'Stories & warm bread.':'Little treasures, big ideas.',430,420)}else if(currentBuilding.name==='Garage'||currentBuilding.name==='Fire station'||currentBuilding.name==='Car store'){cars.filter(v=>v.room===currentBuilding.name).forEach(drawCar);text(currentBuilding.name==='Car store'?'Buy your wheels on the left. Drive out here!':'Hop in with E. Drive down through the exit!',430,400,18)}else{for(let x=230;x<=600;x+=180){circle(x,280,36,'#f0dfb6');rect(x-15,340,30,35,'#c6d5ba')}text(currentBuilding.name.includes('tower')?'The whole city is waiting for your pencil.':currentBuilding.name==='Bakery'?'Fresh bread for our neighbors.':'Stay a while. Look around.',430,430,19)}if(['Car store','Toy shop','Flower shop','Music shop','Bakery','Bookshop','Café','Bank','Library','Museum','Art studio'].includes(currentBuilding.name)){rect(645,375,50,35,'#53564c');rect(650,380,40,24,'#aacbd4');text('🔒',670,399,16)}if(currentBuilding.name==='Museum')drawGallery();drawRoomActivity();drawOtherPlayer();if(!vehicle&&!themeParkRide&&!(currentBuilding.name==='Stunt show'&&(stuntWatching||stuntDriver))&&!(currentBuilding.name==='Football stadium'&&footballSpectating)){
  if(currentBuilding.name===monsterStadiumName&&p.y===480&&p.x===(secondTurn?480:430))drawFootballSpectator(p.x,p.y);
  else person(p.x,p.y,p.phase,moving);
}}
function drawSubwayCar(x,y,cab=false,phase=0){
c.save();c.translate(x,y);rect(-76,-42,152,55,'#c9d2d1');rect(-73,-39,146,5,'#f8f2df');line([[-73,1],[72,1]],'#568ea9',5);
for(const xx of [-65,-11,43]){rect(xx,-32,21,21,'#b4d5df');line([[xx+3,-29],[xx+14,-18]],'#f8f2df',1)}
for(const xx of [-55,-1,53]){circle(xx,-23,4,'#edd0ac');rect(xx-4,-18,8,6,['#83b6cf','#c9b4d6','#b5d5ab'][Math.abs(xx)%3]);line([[xx-3,-27],[xx+2,-28],[xx+4,-25]],'#77705c',2)}
for(const xx of [-37,16]){if(scene==='subway'&&!travel&&subwayDwell>0){rect(xx,-34,22,45,'#343c43');rect(xx-4,-34,5,45,'#ece7d8');rect(xx+21,-34,5,45,'#ece7d8');continue}rect(xx,-34,22,45,'#ece7d8');line([[xx+11,-32],[xx+11,9]],'#77796a',1);rect(xx+3,-29,6,15,'#b4d5df');rect(xx+13,-29,6,15,'#b4d5df')}
rect(-67,11,134,7,'#77796a');for(const xx of [-54,-37,38,55]){circle(xx,20,8,'#53564c');wheel(xx,20,5,{phase})}
rect(-21,-49,42,7,'#77796a');if(cab){rect(63,-35,11,26,'#b4d5df');circle(73,-3,3,'#ebd69a');text('M',-55,-16,13,'#267cb6')}else line([[76,10],[86,10]],'#53564c',3);
c.restore()
}
let subwayCabin=false,subwaySeat=1,subwayAisleX=0;
function subway(){
const cx=p.x,cy=p.y,progress=travel?travel.elapsed/travel.duration:0;if(subwayCabin){rect(cx-410,cy-210,820,410,'#c9d2d1');for(let j=0;j<3;j++){const x=cx-365+j*250;rect(x,cy-175,210,135,'#aacbd4');c.save();c.beginPath();c.rect(x+3,cy-172,204,124);c.clip();rect(x+3,cy-172,204,124,'#343c43');
const tunnelShift=travel&&!reduced.matches?(time*150)%60:0;
for(let k=-1;k<5;k++){const wallX=x+k*60-tunnelShift;rect(wallX,cy-171,58,120,'#58616a');line([[wallX+5,cy-172],[wallX+5,cy-49]],'#2a3036',5);rect(wallX+20,cy-146,25,7,'#fff0a2')}
for(const yy of [-115,-106,-97])line([[x,cy+yy],[x+215,cy+yy]],'#858d8e',2);
if(!travel){rect(x,cy-100,215,45,'#dedbd0');for(let yy=cy-98;yy<cy-55;yy+=14)for(let xx=x;xx<x+215;xx+=32)rect(xx,yy,30,12,'#eee9dc');rect(x+24,cy-89,160,20,'#3e6555');text(stations[trip].name,x+104,cy-75,11,'#fff8ed');rect(x,cy-55,215,10,'#e5c870')}
c.restore();text(travel?'Passing the city':'At '+stations[trip].name,x+105,cy-52,12)}rect(cx-390,cy+30,780,140,'#ece7d8');for(let seat=1;seat<=6;seat++){const x=cx-325+(seat-1)*125;rect(x,cy+50,90,75,seat===subwaySeat?'#e5c870':'#83b6cf');rect(x,cy+110,90,20,'#77796a');text(String(seat),x+45,cy+93,23);if(seat===subwaySeat){circle(x+45,cy+69,9,'#edd0ac');rect(x+37,cy+80,16,25,'#83b6cf');line([[x+40,cy+105],[x+34,cy+116],[x+22,cy+116]],'#687b8e',5);line([[x+50,cy+105],[x+56,cy+116],[x+68,cy+116]],'#687b8e',5);line([[x+36,cy+87],[x+30,cy+102]],'#edd0ac',3);line([[x+54,cy+87],[x+60,cy+102]],'#edd0ac',3)}}for(const x of [cx-210,cx+45,cx+290]){line([[x,cy-185],[x,cy+160]],'#7c898e',7);line([[x-2,cy-180],[x-2,cy+155]],'#f8f2df',2)}
line([[cx-385,cy-187],[cx+385,cy-187]],'#7c898e',5);
for(let x=cx-330;x<cx+350;x+=95){line([[x,cy-187],[x,cy-148]],'#77796a',2);c.beginPath();c.arc(x,cy-140,9,0,Math.PI*2);c.strokeStyle='#53564c';c.stroke()}
rect(cx-95,cy-170,190,135,'#b5c0c3');for(const x of [cx-83,cx+8]){rect(x,cy-160,75,112,'#dce1df');rect(x+10,cy-148,55,57,'#aacbd4');rect(x+58,cy-79,5,22,'#77796a')}
rect(cx-360,cy-207,720,12,'#fff0a2');
rect(cx-100,cy-25,200,35,'#fff8ed');line([[cx-83,cy-8],[cx+83,cy-8]],'#d96359',3);for(let x=cx-70;x<cx+90;x+=35)circle(x,cy-8,4,'#53564c');
for(let y=cy+35;y<cy+165;y+=22)line([[cx-385,y],[cx+385,y]],'#b5b8b1',1);
if(!subwaySeat)person(cx+subwayAisleX,cy+150,p.phase,moving);text(subwaySeat?'YOUR TRAIN SEAT '+subwaySeat:'Walk left / right, then press E to sit',cx,cy-215,20);text('NEXT: '+stations[(trip+1)%stations.length].name,cx,cy+190,16);return}
rect(cx-440,cy-220,880,425,'#ddd9c9');
const darkTunnel=stations[trip].name.includes('tunnel');if(darkTunnel)rect(cx-440,cy-220,880,425,'#202832');
// Tile wall, stairs up to the street, and suspended station lights.
for(let yy=-170;yy<45;yy+=28)for(let xx=-420;xx<420;xx+=60)rect(cx+xx,cy+yy,58,26,darkTunnel?'#3c4650':'#e9e6dc');
rect(cx-400,cy-170,150,150,'#c9c5b7');for(let j=0;j<8;j++){const xx=cx-392+j*17,yy=cy-35-j*16;line([[xx,yy],[xx+17,yy],[xx+17,yy-16]],'#77796a',2)}line([[cx-395,cy-70],[cx-260,cy-195]],'#53564c',3);text('↑ STREET',cx-320,cy-187,16);
for(let xx=-180;xx<=360;xx+=180){line([[cx+xx,cy-216],[cx+xx,cy-164]],'#77796a',2);rect(cx+xx-30,cy-164,60,9,'#f5df91');line([[cx+xx-20,cy-148],[cx+xx+20,cy-148]],'#e8d496',3)}
rect(cx-90,cy-139,240,34,'#568ea9');text(stations[trip].name,cx+30,cy-116,21,'#f8f2df');
rect(cx-430,cy+67,860,52,'#c7c3b5');line([[cx-425,cy+70],[cx+425,cy+70]],'#e5c870',6);line([[cx-425,cy+140],[cx+425,cy+140]],'#77796a',3);line([[cx-425,cy+164],[cx+425,cy+164]],'#77796a',3);
for(let xx=-420;xx<420;xx+=30)line([[cx+xx,cy+131],[cx+xx,cy+174]],'#9b9788',2);
if(subwayDwell>0&&!travel){text('DOORS OPEN · '+Math.ceil(subwayDwell)+'s',cx,cy-75,18,'#e5c870');for(let i=0;i<5;i++){const f=reduced.matches?.5:((20-subwayDwell+i*1.3)%6)/6;person(cx-200+i*90,cy-20+f*55,time*5,!reduced.matches,['#83b6cf','#c9b4d6','#b5d5ab'][i%3])}}const shift=travel&&!reduced.matches?Math.sin(progress*Math.PI)*1000:0;
for(let j=-1;j<=1;j++)drawSubwayCar(cx+j*166+shift,cy+40,j===1,travel?time*12:0);
rect(cx+265,cy+20,100,9,'#b7aa8b');line([[cx+280,cy+29],[cx+280,cy+59]]);line([[cx+350,cy+29],[cx+350,cy+59]]);person(cx,cy+104,0,false);person(cx-160,cy+98,0,false,'#c9d0ac');
for(let i=0;i<16;i++){const walk=reduced.matches?0:Math.sin(time*.4+i)*12;person(cx-355+i*45+walk,cy-15+(i%3)*17,time*5,!reduced.matches,['#83b6cf','#c9b4d6','#e3b85e','#b5d5ab'][i%4])}
const passing=subwayDwell>0||reduced.matches?0:((time*170)%1500)-750;
line([[cx-425,cy+190],[cx+425,cy+190]],'#77796a',3);
for(let j=-1;j<=1;j++)drawSubwayCar(cx+j*166+passing,cy+210,j===1,reduced.matches?0:time*12);

text(travel?'Riding to '+stations[travel.to].name:'Next stop: '+stations[(trip+1)%stations.length].name,cx,cy+194,22)
}
function scooterRack(b){const d=door(b.name);return {x:d.x+65,y:d.y}}
function drawScooterRacks(){buildings.forEach(b=>{const r=scooterRack(b);rect(r.x-25,r.y-4,50,8,'#c2c7c4');for(const x of [-16,0,16])line([[r.x+x,r.y],[r.x+x,r.y-26],[r.x+x+9,r.y-26],[r.x+x+9,r.y]],'#777d7c',3);text('BIKE RACK',r.x,r.y+21,9,'#53695c')})}
function nearest(){if(scene==='inside'&&currentBuilding.name==='Stunt show'&&stuntDriver)return {kind:'stuntdriver',label:'Return to seats'};if(scene==='inside'&&currentBuilding.name==='Stunt show'&&stuntWatching)return {kind:'stuntseat',label:'Stand up from seat'};if(scene==='inside'&&currentBuilding.name==='Football stadium'&&footballSpectating)return {kind:'footballstands',label:footballBoxMode?'Leave private box':'Return to field'};if(scene==='city'&&['scooter','bicycle','motorcycle','police motorcycle'].includes(vehicle?.type)){const rack=buildings.map(scooterRack).find(r=>Math.hypot(p.x-r.x,p.y-r.y)<90);if(rack)return {kind:'scooterpark',object:rack,label:'Park '+vehicle.type+' on rack'}}if(themeParkRide)return {kind:'stopride',label:themeParkRide.name===monsterPracticeRide?'Return to stands':themeParkRide.name==='Ferris wheel'?'Get off Ferris wheel':'Get off'};if(travel)return null;const delivery=deliveryInteraction();if(delivery)return delivery;if(scene==='inside'){
if(currentBuilding.name==='Golf course'&&!vehicle){const r=golfRounds[secondTurn?1:0],h=golfHoles[r.hole];if(Math.hypot(p.x-h.x,p.y-h.y)<65)return {kind:'golf',label:r.done?'Play golf again':'Putt the golf ball'}}if(['Airport','Airport terminal'].includes(currentBuilding.name)&&!vehicle&&Math.hypot(p.x-635,p.y-240)<70)return {kind:'airportsubway',label:'Go downstairs to subway'};if(currentBuilding.name==='Touch a Truck'&&!vehicle&&p.y>=475)return {kind:'exit',label:'Go back outside'};if(currentBuilding.name==='Horse racing fair'&&!vehicle&&p.y<450)return {kind:'horserace',label:'Race a horse'};if(currentBuilding.name==='Trampoline park'&&!vehicle&&p.y<465){const toy=indoorPlay.find(t=>Math.hypot(t.x-p.x,t.y-p.y)<65);if(toy)return {kind:'indoorplay',object:toy,label:'Play on '+toy.name};const mat=trampolines.find(t=>Math.hypot(t.x-p.x,t.y-p.y)<75);if(mat)return {kind:'trampoline',object:mat,label:themeParkRide?'Stop bouncing':'Bounce on trampoline'}}if(currentBuilding.name==='Theme park'){const ride=themeRides.find(r=>Math.hypot(r.x-p.x,r.y-p.y)<85);if(ride)return {kind:'themeride',object:ride,label:themeParkRide?'Finish ride':'Ride '+ride.name}}
if(!vehicle&&p.y<450&&roomActivity()&&!cars.some(v=>v.room===currentBuilding.name&&Math.hypot(p.x-v.x,p.y-v.y)<85))return roomActivity();
if(vehicle?.type==='golf cart'&&['Golf course','Golf cart track'].includes(currentBuilding.name))return {kind:'leave',label:'Hop out of golf cart'};if(vehicle?.displayOnly)return {kind:'leave',label:'Climb out of the '+vehicle.type};if(vehicle?.type==='bumper car')return {kind:'leave',label:'Hop out of bumper car'};if(vehicle)return Math.hypot(p.x-430,p.y-525)<90?{kind:'driveout',label:'Drive outside'}:{kind:'leave',label:'Hop out of the '+vehicle.type};
const parked=cars.filter(v=>v.room===currentBuilding.name&&Math.hypot(p.x-v.x,p.y-v.y)<85).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];
return parked?{kind:'vehicle',object:parked,label:'Drive the '+parked.type}:{kind:'exit',label:'Go back outside'};
}if(scene==='city'&&!vehicle){const cart=hotDogCarts.find(([x,y])=>Math.hypot(p.x-(x+30),p.y-y)<85);if(cart)return {kind:'hotdog',food:cart[0]===1900?'pretzel':'hot dog',label:cart[0]===1900?'🥨 Buy pretzel · 2 coins':'🌭 Buy hot dog · 2 coins'}}if(scene==='city'&&!derbyRace&&Math.hypot(p.x-derbyGate.x,p.y-derbyGate.y)<85&&(!vehicle||['motorcycle','police motorcycle'].includes(vehicle.type)))return {kind:'derby',label:'Start motorcycle derby'};if(scene==='city'&&!vehicle){const ride=playground.find(r=>Math.hypot(r.x-p.x,r.y-p.y)<75);if(ride)return {kind:'playground',object:ride,label:playgroundRide?'Finish playing':ride.label}}if(scene==='city'){const robber=policeChases.find(chase=>!chase.caught&&Math.hypot(chase.robber.x-p.x,chase.robber.y-p.y)<85);if(robber)return {kind:'catchrobber',object:robber,label:'Catch robber'}}if(scene==='subway'&&stations[trip].name==='Airport station')return {kind:'train',label:'Return to airport terminal'};if(scene==='subway')return {kind:'traincabin',label:subwayCabin?(subwaySeat?'Stand up in the aisle':'Sit in this train seat'):'Choose a train seat / look out'};if(vehicle){if(vehicle.type==='boat'){const d=docks.find(d=>Math.hypot(p.x-(d.x+140),p.y-d.y)<150);return d?{kind:'leave',dock:d,label:'Tie up at '+d.name}:{kind:'water',label:'Sail to a dock to get out'}}return {kind:'leave',label:'Hop out of the '+vehicle.type}}let candidates=[];cars.filter(v=>!v.room&&(!twoPlayers||v!==(secondTurn?playerOneView?.vehicle:playerTwo.vehicle))).forEach(v=>{const d=docks[v.dock||0];candidates.push({kind:'vehicle',object:v,x:v.type==='boat'?d.x:v.x,y:v.type==='boat'?d.y:v.y,label:'Drive the '+v.type})});buildings.forEach(b=>{const area=b.name==='Theme park'&&['Pool','Arcade'].includes(shopDestination)?{name:shopDestination,color:b.color}:b;candidates.push({kind:'building',object:area,...door(b.name),label:'Enter '+area.name})});stations.forEach(s=>candidates.push({kind:'station',object:s,x:s.x,y:s.y,label:'Walk downstairs to subway'}));npcs.forEach(n=>candidates.push({kind:'npc',object:n,x:n.x,y:n.y,label:'Say hello to '+n.name}));const nearbyVehicle=candidates.some(o=>o.kind==='vehicle'&&Math.hypot(p.x-o.x,p.y-o.y)<85);return candidates.filter(o=>Math.hypot(p.x-o.x,p.y-o.y)<85&&!(nearbyVehicle&&o.kind==='station')).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0]}
function enterEvent(name){complete('enter:'+name);stuntDriver=null;stuntWatching=false;if(name===monsterStadiumName){const other=secondTurn?playerOneView:playerTwo;if(!twoPlayers||!atMonsterStadium(other))startMonsterShow();else sitAtMonsterShow()}if(name==='Stunt show'){watchStuntShow();if(!muted&&typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance('Welcome to the stunt show! Watch the jets fly over, the monster trucks jump, and the dirt bikes fly over the ramps.'))}}if(name==='Baseball stadium'){p.x=675;p.y=420;const other=twoPlayers?(secondTurn?playerOneView:playerTwo):null;if(other?.scene==='inside'&&other.currentBuilding?.name===name)announceBaseballTeams();else chooseBaseballTeams()}if(name==='Football stadium'){const other=twoPlayers?(secondTurn?playerOneView:playerTwo):null;if(!(other?.scene==='inside'&&other.currentBuilding?.name===name))chooseFootballMatch();announceFootballMatch()}if(questIndex===5){if(name==='The skinny tower'){towerSeen=true;save();notify('What a view! Bring your ideas to the Art studio.');sound('bell')}else if(name==='Art studio'&&towerSeen)complete('sketch')}}
function destinationPoint(name){if(name==='Motorcycle derby')return {...derbyGate};if(name==='Playground')return {x:300,y:825};if(name==='Find a robber'){const chase=policeChases.filter(c=>!c.caught).sort((a,b)=>Math.hypot(a.robber.x-p.x,a.robber.y-p.y)-Math.hypot(b.robber.x-p.x,b.robber.y-p.y))[0]||policeChases[0];return {x:chase.robber.x,y:chase.robber.y}}const station=stations.find(s=>s.name===name);if(station)return {x:station.x,y:station.y};const dock=docks.find(d=>d.name===name);return dock?{x:dock.x,y:dock.y}:door(name)}
function onBusRoad(x,y){return x>=35&&x<=2960&&((x>=2240&&y>=748&&y<=812)||[480,1090,1770,2350].some(top=>y>=top+28&&y<=top+92)||[600,1570,2200].some(left=>x>=left+28&&x<=left+102))}
function parkBusOnRoad(v){let best=null;for(let y=40;y<2560;y+=40)for(let x=40;x<2960;x+=40)if(onBusRoad(x,y)&&!blocked(x,y,32)){const d=Math.hypot(x-v.x,y-v.y);if(!best||d<best.d)best={x,y,d}}if(best){v.x=p.x=best.x;v.y=p.y=best.y}}
let boatJourney=null;
function askBoatCaptain(){if(boatJourney){boatJourney=null;if(vehicle)vehicle.speed=0;notify('Captain stopped. You can steer again.');updateUI();return}if(vehicle?.type!=='boat'||scene!=='city')return;const from=docks.reduce((best,d)=>Math.hypot(d.x+140-p.x,d.y-p.y)<Math.hypot(best.x+140-p.x,best.y-p.y)?d:best,docks[0]);const to=docks.find(d=>d!==from);keepBoatOnWater();boatJourney={to,route:boatWaterRoute(to)};sound('board');notify('Captain: Sailing to '+to.name+'!');updateUI()}
function updateBoatJourney(dt){if(!boatJourney)return false;if(vehicle?.type!=='boat'||scene!=='city'){boatJourney=null;return false}keepBoatOnWater();const dock=boatJourney.to;if(!boatJourney.route)boatJourney.route=boatWaterRoute(dock);while(boatJourney.route.length&&Math.hypot(boatJourney.route[0].x-p.x,boatJourney.route[0].y-p.y)<.1)boatJourney.route.shift();const next=boatJourney.route[0];if(!next){p.x=vehicle.x=dock.x+140;p.y=vehicle.y=dock.y;vehicle.dock=docks.indexOf(dock);vehicle.speed=0;boatJourney=null;if(vehicle.id)saveOwnedCars();sound('bell');notify('Captain: Arrived at '+dock.name+'! Press E to get out.');updateUI()}else{const dx=next.x-p.x,dy=next.y-p.y,d=Math.hypot(dx,dy),step=Math.min(d,170*dt),oldX=p.x,oldY=p.y;moveBoat(dx/d*step,dy/d*step);const moved=Math.hypot(p.x-oldX,p.y-oldY);vehicle.x=p.x;vehicle.y=p.y;vehicle.speed=moved>0?170:0;vehicle.phase+=moved*.1;if(dx)vehicle.face=dx>0?1:-1}audioUpdate();return true}
let lastBus=null;
let busPickup=null,busJourney=null;
let trackerType='bus';
function openSpyMap(){trackerType='spy';document.querySelector('#bus-tracker').hidden=false;notify('Spy radar: red dots are cartoon robbers. Blue is you!')}
function guideSpyTarget(){setSpokenDestination('Find a robber');openSpyMap()}
function drawBusTracker(){
const panel=$('#bus-tracker');if(panel.hidden)return;$('#tracker-title').textContent=trackerType==='taxi'?'🚕 My taxi map':'🚌 My bus map';$('#tracker-legend').textContent='🔵 You · 🔴 '+(trackerType==='taxi'?'Taxi':'Bus');const mc=$('#bus-map-canvas').getContext('2d'),sx=216/WORLD.w,sy=150/WORLD.h;mc.clearRect(0,0,216,150);mc.fillStyle='#eee7d2';mc.fillRect(0,0,216,150);mc.fillStyle='#b4d5df';mc.fillRect(3000*sx,0,600*sx,150);mc.fillStyle='#b8b5a4';for(const y of [480,1090,1770,2350])mc.fillRect(0,y*sy,3000*sx,120*sy);for(const x of [600,1570,2200])mc.fillRect(x*sx,0,130*sx,150);mc.fillRect(2200*sx,720*sy,800*sx,120*sy);mc.fillStyle='#d2c8ad';mc.fillRect(80*sx,1865*sy,800*sx,190*sy);mc.fillStyle='#c9bea3';for(const b of buildings)mc.fillRect(b.x*sx,b.y*sy,b.w*sx,b.h*sy);
if(scene==='subway'){$('#tracker-title').textContent=trackerType==='spy'?'🕵️ Spy map · Subway':'🚇 Subway journey';$('#tracker-legend').textContent='🔵 Your train · ⚪ Stations';mc.strokeStyle='#568ea9';mc.lineWidth=2;mc.beginPath();stations.forEach((station,i)=>{if(i===0)mc.moveTo(station.x*sx,station.y*sy);else mc.lineTo(station.x*sx,station.y*sy)});mc.stroke();for(let i=0;i<stations.length;i++){const station=stations[i];mc.fillStyle=i===trip?'#e5c870':'#fff8ed';mc.beginPath();mc.arc(station.x*sx,station.y*sy,4,0,Math.PI*2);mc.fill()}const from=stations[trip],to=travel?stations[travel.to]:from,f=travel?Math.min(1,travel.elapsed/travel.duration):0;mc.fillStyle='#267cb6';mc.beginPath();mc.arc((from.x+(to.x-from.x)*f)*sx,(from.y+(to.y-from.y)*f)*sy,5,0,Math.PI*2);mc.fill();$('#bus-eta').textContent=travel?'🚇 Going to '+to.name+' · '+Math.ceil(travel.duration-travel.elapsed)+'s':'📍 At '+from.name+' · Next: '+stations[(trip+1)%stations.length].name;return}
if(trackerType==='spy'){$('#tracker-title').textContent='🕵️ Spy radar';$('#tracker-legend').textContent='🔵 You · 🔴 Robbers · 🟢 Computers';for(const chase of policeChases.filter(q=>!q.caught&&!q.jailed)){mc.fillStyle='#d96359';mc.beginPath();mc.arc(chase.robber.x*sx,chase.robber.y*sy,4,0,Math.PI*2);mc.fill()}for(const b of buildings.filter(b=>['Bank','Library','Toy shop','Museum','Art studio'].includes(b.name))){mc.fillStyle='#527c68';mc.fillRect((b.x+b.w/2)*sx-2,(b.y+b.h)*sy-2,4,4)}mc.fillStyle='#267cb6';mc.beginPath();mc.arc(p.x*sx,p.y*sy,4,0,Math.PI*2);mc.fill();$('#bus-eta').textContent='Follow the robber guide. Inside shops, protect the computers!';return}
const bus=trackerType==='taxi'?(busPickup?.bus.type==='taxi'?busPickup.bus:vehicle?.type==='taxi'?vehicle:cars.find(v=>v.id&&v.type==='taxi'&&!v.room)||cars.find(v=>v.type==='taxi'&&!v.room)):busPickup?.bus||lastBus||cars.find(v=>v.id&&v.type==='bus'&&!v.room)||cars.find(v=>v.type==='bus'&&!v.room);const route=(busPickup?.bus.type===trackerType||(trackerType==='bus'&&busPickup?.bus.type==='double decker bus'))?busPickup.route:(vehicle?.type===trackerType||(trackerType==='bus'&&vehicle?.type==='double decker bus'))?busJourney?.route:null;if(route){mc.strokeStyle='#d96359';mc.lineWidth=2;mc.beginPath();mc.moveTo(bus.x*sx,bus.y*sy);for(const n of route)mc.lineTo(n.x*sx,n.y*sy);mc.stroke()}
mc.fillStyle='#a46d3e';mc.font='16px sans-serif';mc.textAlign='center';
for(const [name,icon] of [['Theme park','🎡'],[monsterStadiumName,'🛻']]){
  const landmark=buildings.find(b=>b.name===name);
  if(landmark)mc.fillText(icon,(landmark.x+landmark.w/2)*sx,(landmark.y+landmark.h/2)*sy);
}
function dot(x,y,color,r){mc.fillStyle=color;mc.beginPath();mc.arc(x*sx,y*sy,r,0,Math.PI*2);mc.fill()}dot(p.x,p.y,'#267cb6',5);if(bus)dot(bus.x,bus.y,'#d96359',4);
let message=trackerType==='taxi'?'Red shows your taxi. Get in and ask the driver.':'Call your bus to see when it arrives.';if(route){let total=0,prev=bus;for(const n of route){total+=Math.hypot(n.x-prev.x,n.y-prev.y);prev=n}message=(busJourney&&vehicle===bus?'To '+busJourney.name+' · ':trackerType==='taxi'?'Arriving in about ':'Coming in about ')+Math.ceil(total/180)+' seconds'}else if(vehicle?.type===trackerType)message=busJourney?'You’re riding to '+busJourney.name:'You’re in your '+trackerType;else if(bus&&Math.hypot(bus.x-p.x,bus.y-p.y)<120)message='Your '+trackerType+' is here! Press E nearby.';$('#bus-eta').textContent=message
}
function callMyTaxi(){callMyBus('taxi')}
function callMyBus(type='bus'){
if(scene!=='city'){notify('Go outside to call your bus.');return}if(vehicle?.type===type){notify('You are already in your '+type+'!');return}
let bus=(type==='bus'&&twoPlayers?cars.find(v=>v.type==='double decker bus'&&v.pickupOwner===(secondTurn?2:1)&&!v.room&&v!==(secondTurn?playerOneView?.vehicle:playerTwo.vehicle)):null)||(type==='bus'?lastBus:null)||cars.find(v=>v.id&&v.type===type&&!v.room&&v!==vehicle&&v!==(secondTurn?playerOneView?.vehicle:playerTwo.vehicle)&&(!twoPlayers||!v.pickupOwner||v.pickupOwner===(secondTurn?2:1)))||cars.find(v=>v.type===type&&!v.room&&v!==vehicle&&v!==(secondTurn?playerOneView?.vehicle:playerTwo.vehicle)&&(!twoPlayers||!v.pickupOwner||v.pickupOwner===(secondTurn?2:1)));if(!bus&&twoPlayers){bus={x:940,y:560,type,color:type==='bus'?'#b5d5ab':'#e5c870',speed:0,phase:0,face:1};cars.push(bus)}if(bus&&twoPlayers)bus.pickupOwner=secondTurn?2:1;if(!bus){notify('Drive your '+type+' out of the Car store first.');return}
const pickup=boatJourney?boatJourney.to:vehicle?.type==='boat'?docks.reduce((a,d)=>Math.hypot(d.x-p.x,d.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?d:a,docks[0]):p;
const route=busRoadRoute(bus,pickup);if(!route){notify('The bus cannot reach that road.');return}if(type==='bus')lastBus=bus;busPickup={bus,route};trackerType=type;$('#bus-tracker').hidden=false;sound('horn');notify('Your '+type+' is driving to pick you up!')
}
function updateBusPickup(dt){if(!busPickup)return;const {bus,route}=busPickup;if(vehicle===bus){busPickup=null;return}const next=route[0];if(!next){bus.speed=0;busPickup=null;if(bus.id)saveOwnedCars();sound('horn');notify('Your '+bus.type+' has arrived! Walk to it and press E.');updateUI();return}const dx=next.x-bus.x,dy=next.y-bus.y,d=Math.hypot(dx,dy),step=Math.min(d,180*dt);if(d<2)route.shift();else{bus.x+=dx/d*step;bus.y+=dy/d*step;bus.speed=180;bus.phase+=step*.1;if(dx)bus.face=dx>0?1:-1}}

function setSpokenDestination(name){if(twoPlayers&&destinationPlayer===2&&!secondTurn)return asPlayerTwo(()=>setSpokenDestination(name));shopDestination=name;$('#shop-select').value=name;try{localStorage.setItem('around-city-destination',name)}catch{}updateUI();if(['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle?.type)&&scene==='city'){busJourney=null;askBusDriver()}else notify('The blue arrow points to '+name+'!')}
let destinationListener=null;
function tellDriver(){
audioStart();const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!Recognition){$('#voice-destinations').hidden=false;notify('This browser cannot listen. Tap a picture, or tell me where you want to go.');return}
if(destinationListener){destinationListener.stop();return}
const listener=new Recognition();destinationListener=listener;listener.lang='en-US';listener.interimResults=false;listener.maxAlternatives=1;$('#speak-destination').textContent='🎤 Listening…';
listener.onresult=e=>{const words=e.results[0][0].transcript.toLowerCase();const places=[['monster truck',monsterStadiumName],['soda','Soda bar'],['cola','Soda bar'],['stunt show','Stunt show'],['stunt stadium','Stunt show'],['baseball','Baseball stadium'],['football','Football stadium'],['stadium','Football stadium'],['south dock','South dock'],['market dock','Market dock'],['touch a truck','Touch a Truck'],['truck touch','Touch a Truck'],['airport station','Airport station'],['airport','Airport'],['plane','Airport'],['horse','Horse racing fair'],['golf cart','Golf cart track'],['golf','Golf course'],['pool','Pool'],['arcade','Arcade'],['trampoline','Trampoline park'],['theme park','Theme park'],['post office','Post office'],['delivery house','Delivery house'],['derby','Motorcycle derby'],['race','Motorcycle derby'],['playground','Playground'],['park','Playground'],['robber','Find a robber'],['bad guy','Find a robber'],['police','Police station'],['train station','Market station'],['subway','Market station'],['market station','Market station'],['park station','Park station'],['river station','River station'],['toy town station','Toy town station'],['starlight station','Starlight station'],['boat','Market dock'],['dock','Market dock'],['bank','Bank'],['toy','Toy shop'],['flower','Flower shop'],['music','Music shop'],['bakery','Bakery'],['bread','Bakery'],['bookshop','Bookshop'],['book shop','Bookshop'],['library','Library'],['museum','Museum'],['art','Art studio'],['garage','Garage'],['car','Car store'],['cafe','Café'],['coffee','Café']];const found=places.find(([word])=>words.includes(word));if(found)setSpokenDestination(found[1]);else{notify('Try saying Bank, Toy shop, Library, or Car store.');$('#voice-destinations').hidden=false}};
listener.onerror=()=>{notify('I could not hear you. Try again or tap a picture.');$('#voice-destinations').hidden=false};listener.onend=()=>{destinationListener=null;$('#speak-destination').textContent='🎤 Tell the driver'};try{listener.start()}catch{listener.onend();listener.onerror()}
}
function busRoadRoute(origin,goal){
const nodes=[];const size=40;for(let y=40;y<2560;y+=size)for(let x=40;x<2960;x+=size)if(onBusRoad(x,y)&&!blocked(x,y,32))nodes.push({x,y,key:x+','+y});
const closest=t=>nodes.reduce((best,n)=>Math.hypot(n.x-t.x,n.y-t.y)<Math.hypot(best.x-t.x,best.y-t.y)?n:best,nodes[0]);const start=closest(origin),end=closest(goal),lookup=new Map(nodes.map(n=>[n.key,n])),queue=[start],parents=new Map([[start.key,null]]);
for(let q=0;q<queue.length&&!parents.has(end.key);q++){const n=queue[q];for(const [dx,dy] of [[40,0],[-40,0],[0,40],[0,-40]]){const next=lookup.get((n.x+dx)+','+(n.y+dy));if(next&&!parents.has(next.key)){parents.set(next.key,n);queue.push(next)}}}
if(!parents.has(end.key))return null;
const route=[];let n=end;while(n){route.unshift(n);n=parents.get(n.key)}return route;
}
function startBusTour(){if(!['bus','trolleybus','double decker bus'].includes(vehicle?.type)||scene!=='city')return;const stops=[['The skinny tower','Look up! Our first pencil tower reaches for the sky.'],['Art studio','Artists make pictures here and carry them to the Museum.'],['Museum','Our city gallery holds your drawings.'],['Market dock','Captains sail down the long river from here.'],['Police station','Our officers help keep the city safe.'],['Toy shop','The toy shop is full of little treasures.']];parkBusOnRoad(vehicle);lastBus=vehicle;const goal=destinationPoint(stops[0][0]);goal.y+=55;busJourney={route:busRoadRoute(p,goal)||[],name:stops[0][0],tour:stops,index:0,wait:0};notify('Welcome aboard the city tour! First stop: the skinny tower.');updateUI()}
function askBusDriver(){
if(busJourney){busJourney=null;vehicle.speed=0;notify('Driver stopped. You can drive again.');updateUI();return}
if(!vehicle||!['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle.type)||scene!=='city')return;if(['bus','double decker bus'].includes(vehicle.type))lastBus=vehicle;
if(!shopDestination){notify('Choose a place in the yellow menu, then ask the bus driver.');return}
parkBusOnRoad(vehicle);const goal=destinationPoint(shopDestination);goal.y+=55;
const route=busRoadRoute(p,goal);if(!route){notify('The driver cannot reach that road.');return}busJourney={route,name:shopDestination};releaseKeys();sound('board');notify('Driver: Next stop, '+shopDestination+'!');updateUI()
}
function updateBusJourney(dt){
if(!busJourney)return false;if(!vehicle||!['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle.type)||scene!=='city'){busJourney=null;return false}
if(busJourney.wait>0){busJourney.wait-=dt;vehicle.speed=0;return true}const next=busJourney.route[0];if(!next){if(busJourney.tour){const tour=busJourney.tour;notify('Tour guide: '+tour[busJourney.index][1]);sound('bell');busJourney.index++;if(busJourney.index<tour.length){busJourney.name=tour[busJourney.index][0];const goal=destinationPoint(busJourney.name);goal.y+=55;busJourney.route=busRoadRoute(p,goal)||[];busJourney.wait=4;return true}notify('City tour complete! Thanks for riding.')}const name=busJourney.name;busJourney=null;vehicle.speed=0;if(vehicle.id)saveOwnedCars();sound('bell');notify('Driver: We arrived at '+name+'! Press E to hop out.');updateUI();return true}
const dx=next.x-p.x,dy=next.y-p.y,d=Math.hypot(dx,dy),step=Math.min(d,180*dt);if(d<2)busJourney.route.shift();else{p.x+=dx/d*step;p.y+=dy/d*step;vehicle.x=p.x;vehicle.y=p.y;vehicle.speed=180;if(dx)vehicle.face=dx>0?1:-1;vehicle.phase+=step*.1;p.phase+=step*.09}moving=false;audioUpdate();return true
}
function blocked(x,y,pad=14){if(canalBridges.some(b=>b.lift>.15&&x>b.x&&x<b.x+130&&y>640&&y<715))return true;if(y>640&&y<715&&x<3000&&![600,1570,2200].some(left=>x>=left+14&&x<=left+116))return true;return buildings.some(b=>x>b.x-pad&&x<b.x+b.w+pad&&y>b.y-pad&&y<b.y+b.h+pad)}
function safeExit(v){for(const [dx,dy] of [[55,45],[-55,45],[55,-45],[-55,-45],[0,70]]){let x=Math.max(30,Math.min(2960,p.x+dx)),y=Math.max(40,Math.min(2550,p.y+dy));if(!blocked(x,y)){p.x=x;p.y=y;return}}}
function interact(){if(scene==='inside'&&currentBuilding.name==='Stunt show'&&stuntDriver){watchStuntShow();return;}audioStart();if(modalOpen())return;near=nearest();if(!near||near.kind==='water')return;flash=.2;if(near.kind==='stuntseat'){leaveStuntSeat()}else if(near.kind==='footballstands'){leaveFootballStands()}else if(near.kind==='traincabin'){subwayCabin=!subwayCabin;notify(subwayCabin?'Choose your seat in the buttons on the left!':'You are on the platform.')}else if(near.kind==='hotdog'){buyItem(near.food||'hot dog',2)}else if(near.kind==='scooterpark'){const rack=near.object;vehicle.x=rack.x;vehicle.y=rack.y-8;vehicle.speed=0;if(vehicle.id)saveOwnedCars();vehicle=null;p.x=rack.x-40;p.y=rack.y+28;sound('board');notify('Parked on the rack! Press '+(secondTurn?'F':'E')+' nearby to ride again.')}else if(near.kind==='airportsubway'){enterAirportSubway()}else if(near.kind==='horserace'){startHorseRace()}else if(near.kind==='stopride'){if(themeParkRide.name==='Horse shuttle')vehicle=null;if(themeParkRide.name===monsterPracticeRide)sitAtMonsterShow();if(themeParkRide?.name==='Ferris wheel')activityRoom='';themeParkRide=null;sound('bell');notify('You’re off! You can walk around now.')}else if(near.kind==='indoorplay'){startIndoorPlay(near.object.name)}else if(near.kind==='golf'){puttGolf()}else if(near.kind==='trampoline'){themeParkRide=themeParkRide?null:{name:'Trampoline',x:near.object.x,elapsed:0};sound('bell');notify('Boing! You’re bouncing!')}else if(near.kind==='themeride'){startThemeRide(near.object.name)}else if(near.kind==='delivery'){doDelivery()}else if(near.kind==='derby'){chooseDerby()}else if(near.kind==='playground'){if(playgroundRide)playgroundRide=null;else{playgroundRide={kind:near.object.kind,elapsed:0,duration:near.object.kind==='swing'?6:2.5};sound('bell');notify(near.object.kind==='swing'?'Wheee! You’re on the swing.':'Wheee! Down the slide!')}}else if(near.kind==='catchrobber'){near.object.caught=999;near.object.awaitingPickup=true;near.object.officer.x=near.object.robber.x-22;near.object.officer.y=near.object.robber.y;sound('success');notify('You caught the robber! The police will take over.')}else if(near.kind==='roomactivity'){runRoomActivity()}else if(near.kind==='driveout'){driveOutside()}else if(near.kind==='leave'){if(vehicle.displayOnly){p.x=430;p.y=480}else if(vehicle.type==='boat'){const d=near.dock;vehicle.dock=docks.indexOf(d);vehicle.x=d.x+140;vehicle.y=d.y;p.x=d.x;p.y=d.y+45}else if(scene==='inside'){p.x=Math.max(160,Math.min(700,p.x+55));p.y=Math.min(500,p.y+45)}else safeExit(vehicle);vehicle.speed=0;if(vehicle.id)saveOwnedCars();vehicle=null;sound('door')}else if(near.kind==='vehicle'){vehicle=near.object;p.x=vehicle.x;p.y=vehicle.y;visited.add(vehicle.type);if(['bus','double decker bus'].includes(vehicle.type))lastBus=vehicle;if(['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle.type)&&scene==='city')parkBusOnRoad(vehicle);sound(vehicle.type==='bicycle'?'bell':'board')}else if(near.kind==='building'){currentBuilding=near.object;footballBoxMode='';footballSpectating=false;footballRun=false;footballShot=null;buildingFloor=1;elevatorTrip=null;if(currentBuilding.name==='Apple orchard')orchardOutside=true;map=false;scene='inside';p.x=430;p.y=480;visited.add(currentBuilding.name);sound('door');enterEvent(currentBuilding.name);if(currentBuilding.name==='Horse racing fair')visitParkArea('Horse parking lot')}else if(near.kind==='exit'){scene='city';Object.assign(p,door(currentBuilding.name));sound('door')}else if(near.kind==='station'){trip=stations.indexOf(near.object);map=false;scene='subway';subwayDwell=20;subwayReadyTime=0;visited.add('subway');sound('subway')}else if(near.kind==='train'){scene='city';p.x=stations[trip].x;p.y=stations[trip].y+65;if(stations[trip].name==='Airport station')visitParkArea('Airport terminal');sound('door')}else if(near.kind==='npc'){sound('talk');if(questIndex===0&&near.object.name==='Pip')complete('talk:Pip');else{const messages={Pip:'Pip: The map shows your next task. Follow the golden arrow!',Bea:'Bea: Stop by my Bakery for something warm.',Lou:'Lou: The Library is always open. Come in!',Kit:'Kit: Your first drawing is in the Art studio.',Bo:'Bo: Boats can tie up at either of our two docks.',Rae:'Rae: I like the gardens down south.',Max:'Max: Try ringing the bicycle bell! Press H.',Wren:'Wren: The subway goes all the way to Starlight.'};notify(messages[near.object.name])}}updateUI()}
function rideTrain(){audioStart();if(scene!=='subway'||travel)return;if(subwayDwell>0){notify('Doors are open for boarding: '+Math.ceil(subwayDwell)+' seconds left.');return}travel={elapsed:0,duration:3,to:(trip+1)%stations.length};sound('subway');updateUI()}
let passengerRenderKey="",passengerVehicle=null;
function updatePassengerView(){
let panel=document.querySelector('#passenger-view');
if(!panel){panel=document.createElement('section');panel.id='passenger-view';panel.style.cssText='position:absolute;left:20px;bottom:115px;z-index:12;background:#fff8ed;border:2px solid #77796a;border-radius:12px;padding:10px;max-width:280px';document.querySelector('main').appendChild(panel)}
const renderKey=[scene,subwayCabin,subwaySeat,vehicle?.insideView,vehicle?.passengerFloor,vehicle?.type].join(':');if(renderKey===passengerRenderKey&&passengerVehicle===vehicle)return;passengerRenderKey=renderKey;passengerVehicle=vehicle;panel.hidden=!vehicle&&scene!=='subway';if(scene==='subway'){
panel.replaceChildren();const boarding=document.createElement('strong');boarding.style.cssText='display:block;background:#282c2c;color:#f4d44d;font-size:22px;padding:8px;margin-bottom:6px';boarding.textContent=travel?'🚇 Riding':subwayDwell>0?'🚪 '+Math.ceil(subwayDwell)+' seconds':'🚇 Ready to leave';panel.appendChild(boarding);
for(let seat=1;seat<=6;seat++){const b=document.createElement('button');b.textContent='🪑 '+seat;b.style.background='#f4d44d';b.style.color='#463716';b.style.borderColor='#b49221';b.onclick=()=>{subwaySeat=seat;subwayCabin=true;updatePassengerView()};panel.appendChild(b)}
const walk=document.createElement('button');walk.textContent='🚶 Walk inside train';walk.onclick=()=>{subwayCabin=true;subwaySeat=0;updatePassengerView()};panel.appendChild(walk);const outside=document.createElement('button');outside.textContent='🪟 Look out from my seat';outside.style.background='#f4d44d';outside.onclick=()=>{subwayCabin=true;updatePassengerView()};panel.appendChild(outside);
const leave=document.createElement('button');leave.textContent='⬆️ Back to street';leave.onclick=()=>{subwayCabin=false;travel=null;vehicle=null;scene='city';p.x=stations[trip].x;p.y=stations[trip].y+(stations[trip].name.includes('tunnel')?-100:100);updateUI()};panel.appendChild(leave);return}
if(!vehicle)return;
const v=vehicle;
panel.replaceChildren();
const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(label.includes('Look outside')){b.style.background='#f4d44d';b.style.color='#463716';b.style.borderColor='#b49221'}panel.appendChild(b)};
button(v.insideView?'🌳 Look outside':'🪑 Look inside',()=>{v.insideView=!v.insideView;updatePassengerView()});
if(v.type==='spy truck'){button('🕵️ Spy map',openSpyMap);button('📡 Find cartoon robber',guideSpyTarget);button('💻 Secure truck computer',spyDefenseGame)}if(v.type==='double decker bus'){
button('⬆️ Top floor',()=>{v.passengerFloor=2;v.insideView=true;updatePassengerView()});
button('⬇️ Bottom floor',()=>{v.passengerFloor=1;v.insideView=true;updatePassengerView()});
}
if(v.insideView){const view=document.createElement('div');view.style.cssText='margin-top:8px;background:#d9e9ed;border:3px solid #77796a;border-radius:14px;padding:12px;text-align:center;font-size:25px';
view.textContent=(v.type==='double decker bus'?(v.passengerFloor===2?'⬆️ Upstairs':'⬇️ Downstairs'):'Inside your '+v.type)+' 🪟';
const seats=document.createElement('div');seats.style.cssText='background:#efe3c5;margin-top:8px;white-space:pre-line;line-height:1.7';seats.textContent=`🪑 🪑   🪑 🪑
🪑 🧒   🪑 🪑`+(v.type==='double decker bus'?`
🚶 🪜`:'');view.appendChild(seats);panel.appendChild(view)}
}
function updateUI(){let p2Exit=document.querySelector('#p2-subway-exit');if(!p2Exit){p2Exit=document.createElement('button');p2Exit.id='p2-subway-exit';document.querySelector('main').appendChild(p2Exit)}p2Exit.textContent='⬆️ Player 2: back to street';p2Exit.style.cssText='position:absolute;right:20px;top:65px;z-index:30;background:#b5d5ab;padding:12px;border:2px solid #527c68;border-radius:10px';p2Exit.hidden=!(twoPlayers&&playerTwo.scene==='subway');p2Exit.onclick=()=>asPlayerTwo(()=>{travel=null;scene='city';vehicle=null;p.x=stations[trip].x;p.y=stations[trip].y+(stations[trip].name.includes('tunnel')?-100:100);updateUI()});updatePassengerView();updateRoomActivities();$('#destination-player').hidden=!twoPlayers;$('#destination-player').textContent=destinationPlayer===1?'Send Player 1':'Send Player 2';$('#p2-bus').hidden=!twoPlayers;$('#p2-taxi').hidden=!twoPlayers;$('#p2-derby').hidden=!(twoPlayers&&playerTwo.scene==='city'&&playerTwo.x>=70&&playerTwo.x<=900&&playerTwo.y>=1800&&playerTwo.y<=2110);$('#p2-derby').textContent=playerTwo.vehicle?'Player 2: restart derby':'Player 2: get derby motorcycle';$('#bus-tour').style.display=scene==='city'&&['bus','trolleybus','double decker bus'].includes(vehicle?.type)?'inline-block':'none';$('#boat-captain').style.display=scene==='city'&&vehicle?.type==='boat'?'inline-block':'none';$('#boat-captain').textContent=boatJourney?'Stop the captain':'⚓ Sail to other dock';$('#bus-driver').style.display=scene==='city'&&['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle?.type)?'inline-block':'none';$('#bus-driver').textContent=busJourney?'Stop the driver':vehicle?.type==='limousine'?'● Ask limousine driver':vehicle?.type==='taxi'?'● Ask taxi driver':'● Ask bus driver';$('#shop-distance').textContent=shopDestination?(scene==='inside'&&currentBuilding.name===shopDestination?'You’re here!':scene==='city'?Math.round(Math.hypot(destinationPoint(shopDestination).x-p.x,destinationPoint(shopDestination).y-p.y))+' steps · follow the arrow':'Return outside to follow the arrow'):'Choose a place to follow its arrow';$('#zoom-level').textContent=Math.round(viewZoom*100)+'%';$('#zoom-in').disabled=viewZoom>=3;$('#zoom-out').disabled=viewZoom<=.8;$('#map').textContent=map?'Back to city · M':'Map · M';near=nearest();action.textContent=travel?'Subway on its way…':near?near.label+' · E':'Explore a little further';action.disabled=!near||near.kind==='water';ride.style.display=scene==='subway'?'inline-block':'none';ride.disabled=!!travel||subwayDwell>0;ride.textContent=subwayDwell>0?'Doors open · '+Math.ceil(subwayDwell)+'s':travel?'Riding…':'Ride to '+stations[(trip+1)%stations.length].name;$('#place').textContent=scene==='inside'?currentBuilding.name:scene==='subway'?travel?'On the subway':stations[trip].name:vehicle?'Out in the '+vehicle.type:'Your paper city';$('#status').textContent=scene==='subway'?'Five stops, one big city. Choose your next ride.':scene==='inside'?(vehicle?'Drive down to the EXIT to take this vehicle outside.':currentBuilding.name==='Garage'||currentBuilding.name==='Fire station'||currentBuilding.name==='Car store'?'Walk up to a vehicle and press E. Drive it out through the EXIT.':roomActivity()?'Walk up to the blue activity counter and press E. Use the blue buttons for more things to do.':'Have a look around. Press E to head outside.'):vehicle?vehicle.type==='train'?'Left / right to drive on tracks · E to hop out.':'Arrows / WASD to drive · H for horn or bell.':'Walk, drive, explore—and say hello to the neighbors.';$('#badge').textContent=`${questIndex}/6 tasks · ${visited.size} discoveries`;$('#quest-title').textContent=questIndex<6?`${questIndex+1}. ${quests[questIndex].title}`:'City sketchbook complete!';let detail=questIndex<6?quests[questIndex].detail:'You helped the city. Keep exploring wherever you like.';if(questIndex===3)detail+=` (${busStops.size}/3 stops)`;if(questIndex===4)detail+=` (${buoys.filter(b=>b.collected).length}/3 rings)`;$('#quest-detail').textContent=detail;const target=questIndex<6?quests[questIndex].target():null;$('#distance').textContent=target&&scene==='city'?`${Math.round(Math.hypot(target.x-p.x,target.y-p.y))} steps away · golden arrow on map`:''}
function update(dt,matchDt=dt){updateFootball(dt);if(elevatorTrip){elevatorTrip.elapsed+=dt;if(elevatorTrip.elapsed>=3){buildingFloor=elevatorTrip.to;elevatorTrip=null;activityRoom='';sound('bell');notify('Floor '+buildingFloor+'!');updateUI()}}if(!secondTurn)updateArcade(dt);const pause=modalOpen()||document.visibilityState==='hidden';if(pause){moving=false;audioUpdate();return}if(!secondTurn){time+=dt;updateBaseball(matchDt);updateFootballMatch(matchDt);updateMonsterShow(matchDt);updateCanalBridges(dt);updateHorseGates(dt);updateDelivery(dt);updateCityLetters(dt);}if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('#toast').classList.remove('show')}flash=Math.max(0,flash-dt);particles.forEach(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=120*dt});for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);
updateBusPickup(dt);if(!secondTurn){updatePolice(dt);updatePoliceCars(dt);}
if(!secondTurn)for(const n of npcs){if(scene==='city'&&!vehicle&&Math.hypot(n.x-p.x,n.y-p.y)<100)continue;const dest=n.path[n.target],dx=dest[0]-n.x,dy=dest[1]-n.y,d=Math.hypot(dx,dy);if(d<3)n.target=1-n.target;else{const step=Math.min(d,n.speed*dt);n.x+=dx/d*step;n.y+=dy/d*step;n.phase+=dt*7}}
if(travel){travel.elapsed+=dt;if(travel.elapsed>=travel.duration){trip=travel.to;travel=null;subwayDwell=20;sound('bell');notify('Doors open for twenty seconds at '+stations[trip].name)}moving=false;audioUpdate();return}if(scene==='subway'){const before=Math.ceil(subwayDwell);if(subwayDwell>0){subwayDwell=Math.max(0,subwayDwell-dt);subwayReadyTime=0}else{subwayReadyTime+=dt;if(subwayReadyTime>=8){subwayDwell=20;subwayReadyTime=0}}if(Math.ceil(subwayDwell)!==before){ride.disabled=subwayDwell>0;ride.textContent=subwayDwell>0?'Doors open · '+Math.ceil(subwayDwell)+'s':'Ride to '+stations[(trip+1)%stations.length].name;const timer=document.querySelector('#passenger-view strong');if(timer)timer.textContent=subwayDwell>0?'🚪 '+Math.ceil(subwayDwell)+' seconds':'🚇 Ready to leave'}moving=false;audioUpdate();return}
if(scene==='inside'&&(currentBuilding.name==='Football stadium'&&footballSpectating||currentBuilding.name==='Stunt show'&&stuntWatching)){moving=false;audioUpdate();return}
if(updateStuntDriver(dt))return;
if(updateThemeRide(dt)||updatePlayground(dt)||updateBoatJourney(dt)||updateBusJourney(dt))return;
let dx=(keys.ArrowRight||(!twoPlayers&&keys.d)?1:0)-(keys.ArrowLeft||(!twoPlayers&&keys.a)?1:0),dy=(keys.ArrowDown||(!twoPlayers&&keys.s)?1:0)-(keys.ArrowUp||(!twoPlayers&&keys.w)?1:0);const touchIndex=secondTurn?1:0,target=touchWalkTargets[touchIndex];if(dx||dy)touchWalkTargets[touchIndex]=null;else if(target){if(target.scene!==scene||target.room!==currentBuilding||vehicle||themeParkRide)touchWalkTargets[touchIndex]=null;else{const distance=Math.hypot(target.x-p.x,target.y-p.y);if(distance<9)touchWalkTargets[touchIndex]=null;else{dx=(target.x-p.x)/distance;dy=(target.y-p.y)/distance}}}if(vehicle?.type==='train'&&scene==='city'){if(!dx&&dy)dx=-dy;dy=0}if(vehicle?.displayOnly){dx=0;dy=0;vehicle.speed=0}const input=!!(dx||dy);if(dx&&dy){dx*=.707;dy*=.707}let speed=150;if(vehicle){const max=vehicle.type==='bumper car'?160:vehicle.type==='golf cart'?180:vehicle.type==='train'?420:['motorcycle','police motorcycle'].includes(vehicle.type)?400:vehicle.type==='bicycle'?200:vehicle.type==='boat'?250:vehicle.type==='scooter'?240:['bus','trolleybus','double decker bus'].includes(vehicle.type)?280:350;vehicle.speed+=(input?max-vehicle.speed:-vehicle.speed)*Math.min(1,dt*5);speed=vehicle.speed;if(dx)vehicle.face=dx>0?1:-1;vehicle.tilt+=(dy*.08-vehicle.tilt)*Math.min(1,dt*6)}
if(scene==='subway'&&subwayCabin){if(!subwaySeat){subwayAisleX=Math.max(-325,Math.min(325,subwayAisleX+dx*140*dt));p.phase+=input?dt*7:0}dx=0;dy=0}
const oldX=p.x,oldY=p.y;let nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;if(scene==='inside'){if(currentBuilding.name==='Horse racing fair'&&(horseGateOpen<=0||nx<385||nx>475)){const margin=vehicle?25:14;if(p.y>=490&&ny<490+margin)ny=p.y;else if(p.y<490&&ny>490-margin)ny=p.y;}p.x=Math.max(160,Math.min(['Golf course','Horse racing fair','Touch a Truck'].includes(currentBuilding.name)?910:700,nx));p.y=Math.max(150,Math.min(525,ny));if(vehicle?.type==='bumper car'){p.x=Math.max(210,Math.min(650,p.x));p.y=Math.max(210,Math.min(410,p.y))}if(vehicle){vehicle.x=p.x;vehicle.y=p.y;if(vehicle.type!=='bumper car'&&!['Golf course','Golf cart track'].includes(currentBuilding.name)&&p.y>=515&&Math.abs(p.x-430)<45)driveOutside()}}else{const boat=vehicle?.type==='boat';nx=Math.max(boat?3035:30,Math.min(boat?3560:2960,nx));ny=Math.max(40,Math.min(2550,ny));if(vehicle?.type==='train'){p.x=Math.max(180,Math.min(2850,nx));p.y=2480}else if(boat){moveBoat(dx*speed*dt,dy*speed*dt)}else{if((!blocked(nx,p.y,vehicle?25:14)||blocked(p.x,p.y,vehicle?25:14))&&(!['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle?.type)||onBusRoad(nx,p.y)))p.x=nx;if((!blocked(p.x,ny,vehicle?25:14)||blocked(p.x,p.y,vehicle?25:14))&&(!['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle?.type)||onBusRoad(p.x,ny)))p.y=ny}if(vehicle){vehicle.x=p.x;vehicle.y=p.y}}
updateBumperCars(dt);updateGolfCourse(dt);updateGolfTrack();updateDerby(dt);const distance=Math.hypot(p.x-oldX,p.y-oldY);moving=distance>.05;const touchGoal=touchWalkTargets[secondTurn?1:0];if(touchGoal){touchGoal.stuck=distance<.1?touchGoal.stuck+dt:0;if(touchGoal.stuck>.35)touchWalkTargets[secondTurn?1:0]=null}p.phase+=distance*.09;if(vehicle)vehicle.phase+=distance*.1;
if(moving&&!vehicle){stepTimer-=dt;if(stepTimer<=0){sound('step');stepTimer=.33}}else stepTimer=0;
if(scene==='city'&&questIndex===3&&vehicle?.type==='bus'){[0,1,2].forEach(i=>{if(!busStops.has(i)&&vehicle.speed<75&&Math.hypot(p.x-stations[i].x,p.y-stations[i].y)<95){busStops.add(i);sound('bell');notify(stations[i].name+' visited! '+busStops.size+'/3 stops');save()}});if(busStops.size===3)complete('bus')}
if(scene==='city'&&questIndex===4&&vehicle?.type==='boat'){buoys.forEach(b=>{if(!b.collected&&Math.hypot(p.x-b.x,p.y-b.y)<60){b.collected=true;sound('bell');notify('River ring found!');save()}});if(buoys.every(b=>b.collected))complete('river')}audioUpdate()}
function drawView(){const watchingShow=scene==='inside'&&(currentBuilding.name===monsterStadiumName||currentBuilding.name==='Theme park'&&themeParkRide?.lookOut||currentBuilding.name==='Football stadium'&&footballSpectating||currentBuilding.name==='Stunt show'&&(stuntWatching||stuntDriver)),renderZoom=watchingShow?Math.min(viewZoom,1.6):viewZoom;drawBusTracker();c.clearRect(0,0,W,H);c.fillStyle='#f5f0df';c.fillRect(0,0,W,H);c.save();zoom=map?Math.min((W-25)/WORLD.w,(H-180)/WORLD.h):scene==='inside'?Math.min(W/(['Golf course','Horse racing fair','Touch a Truck'].includes(currentBuilding.name)?1060:860),H/700)*(renderZoom/1.6):scene==='subway'?Math.min(W/920,H/620)*(renderZoom/1.6):Math.min(1,W/650+.2)*viewZoom;const cx=scene==='inside'&&renderZoom<=1.6?(['Golf course','Horse racing fair','Touch a Truck'].includes(currentBuilding.name)?530:430):p.x,cy=scene==='inside'&&renderZoom<=1.6?340:p.y;cam.x=cx;cam.y=cy;c.translate(map?(W-WORLD.w*zoom)/2:W/2,map?120:H/2);c.scale(zoom,zoom);if(!map)c.translate(-cam.x,-cam.y);if(scene==='city'){city();if(map){circle(p.x,p.y,28,'#c77755');text('YOU',p.x,p.y+55,25,'#9e513d')}}else if(scene==='inside')interior();else subway();const touchGoal=touchWalkTargets[secondTurn?1:0];if(touchGoal&&!map){circle(touchGoal.x,touchGoal.y,9,'#83b6cf');circle(touchGoal.x,touchGoal.y,3,'#fff8ed')}c.restore();
if(scene==='city'&&!map&&(shopDestination||questIndex<6)){const t=shopDestination?destinationPoint(shopDestination):quests[questIndex].target(),dx=(t.x-p.x)*zoom,dy=(t.y-p.y)*zoom;if(Math.abs(dx)>W*.4||Math.abs(dy)>H*.4){const angle=Math.atan2(dy,dx),radius=Math.min(W,H)*.36,x=W/2+Math.cos(angle)*radius,y=H/2+Math.sin(angle)*radius;c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=shopDestination?'#267cb6':'#b38842';c.beginPath();c.moveTo(shopDestination?22:13,0);c.lineTo(-12,-12);c.lineTo(-12,12);c.closePath();c.fill();c.restore();text(shopDestination||'task',x,y+30,15,shopDestination?'#267cb6':'#996f35')}}if(flash>0&&!reduced.matches){c.fillStyle=`rgba(245,240,223,${flash})`;c.fillRect(0,0,W,H)}}
function draw(){if(!twoPlayers){drawView();return}const fullW=W;W=fullW/2;c.save();c.beginPath();c.rect(0,0,W,H);c.clip();drawView();text('PLAYER 1 · ARROWS · E',W/2,H-6,14);c.restore();c.save();c.translate(W,0);c.beginPath();c.rect(0,0,W,H);c.clip();asPlayerTwo(()=>drawView());text('PLAYER 2 · WASD · F',W/2,H-6,14);c.restore();W=fullW;line([[W/2,0],[W/2,H]],'#53564c',4)}
let uiTimer=0;function frame(t){const elapsed=last?Math.max(0,(t-last)/1000):0,dt=Math.min(elapsed,.04);last=t;update(dt,Math.min(elapsed,1));if(twoPlayers)asPlayerTwo(()=>update(dt));draw();uiTimer-=Math.min(elapsed,1);if(uiTimer<=0){updateUI();uiTimer=.1}requestAnimationFrame(frame)}
function changeZoom(amount){map=false;viewZoom=Math.max(.8,Math.min(3,Math.round((viewZoom+amount)*10)/10));try{localStorage.setItem('around-city-zoom',String(viewZoom))}catch{}updateUI()}
function toggleMap(){if(scene==='city')map=!map;audioStart();sound('talk')}
function horn(){if(vehicle)sound('horn');else{sound('talk');notify('Hello, city! Walk up to a neighbor and press E.')}}
function releaseKeys(){Object.keys(keys).forEach(k=>keys[k]=false);touchWalkTargets[0]=touchWalkTargets[1]=null}
addEventListener('keydown',e=>{if(modalOpen())return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key.length===1?e.key.toLowerCase():e.key]=true;audioStart();if(!e.repeat){if(e.key===' '&&!flipMonsterTruck())flipStuntDriver();if(twoPlayers&&e.key.toLowerCase()==='q')asPlayerTwo(()=>{if(!flipMonsterTruck())flipStuntDriver()});if(e.key.toLowerCase()==='e')interact();if(twoPlayers&&e.key.toLowerCase()==='f')asPlayerTwo(()=>interact());if(twoPlayers&&e.key.toLowerCase()==='g')asPlayerTwo(()=>horn());if(twoPlayers&&e.key.toLowerCase()==='r')asPlayerTwo(()=>{if(scene==='subway')rideTrain();else if(vehicle?.type==='boat')askBoatCaptain();else if(['bus','taxi','trolleybus','double decker bus','limousine'].includes(vehicle?.type))askBusDriver()});if(e.key.toLowerCase()==='m')toggleMap();if(e.key.toLowerCase()==='h')horn();if(e.key==='+'||e.key==='=')changeZoom(.2);if(e.key==='-')changeZoom(-.2)}});addEventListener('keyup',e=>keys[e.key.length===1?e.key.toLowerCase():e.key]=false);addEventListener('blur',releaseKeys);document.addEventListener('visibilitychange',()=>{releaseKeys();audioUpdate()});
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();audioStart();keys[b.dataset.key]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[b.dataset.key]=false))});if(!['Pool','Arcade'].includes(shopDestination)&&shopDestination!=='Motorcycle derby'&&shopDestination!=='Playground'&&shopDestination!=='Find a robber'&&!buildings.some(b=>b.name===shopDestination)&&!docks.some(d=>d.name===shopDestination)&&!stations.some(s=>s.name===shopDestination))shopDestination='';$('#shop-select').value=shopDestination;$('#shop-select').onchange=e=>setSpokenDestination(e.target.value);$('#speak-destination').onclick=tellDriver;for(const [icon,name] of [['🛻',monsterStadiumName],['🥤','Soda bar'],['🛩️','Stunt show'],['⚾','Baseball stadium'],['🏈','Football stadium'],['🏘️','Maple Apartments'],['🏨','Skyline Hotel'],['🏡','Park Apartments'],['🏢','Glass Building'],['📱','Phone shop'],['🎮','Nintendo store'],['🍎','Apple orchard'],['🕵️','Spy lab'],['🏫','School'],['🚚','Touch a Truck'],['✈️','Airport'],['🐎','Horse racing fair'],['⛳','Golf course'],['🚩','Golf cart track'],['🏊','Pool'],['🕹️','Arcade'],['🤸','Trampoline park'],['🎡','Theme park'],['📦','Post office'],['🏠','Delivery house'],['🏁','Motorcycle derby'],['🛝','Playground'],['🦹','Find a robber'],['👮','Police station'],['🚇','Market station'],['⛵','Market dock'],['⚓','South dock'],['🏦','Bank'],['🧸','Toy shop'],['🌷','Flower shop'],['🎨','Art studio'],['🖼️','Museum'],['📚','Library'],['🚗','Car store'],['🥐','Bakery'],['☕','Café'],['🥁','Music shop'],['📖','Bookshop']]){const button=document.createElement('button');button.textContent=icon;button.setAttribute('aria-label',name);button.title=name;if(name==='Police station'){button.style.background='#eea4cc';button.style.borderColor='#ae5386'}button.onclick=()=>setSpokenDestination(name);$('#voice-destinations').appendChild(button)}$('#bus-map-toggle').onclick=()=>{trackerType='bus';$('#bus-tracker').hidden=false};$('#taxi-map-toggle').onclick=()=>{trackerType='taxi';$('#bus-tracker').hidden=false};$('#destination-player').onclick=()=>{destinationPlayer=destinationPlayer===1?2:1;$('#shop-select').value=destinationPlayer===2?(playerTwo.shopDestination||shopDestination):shopDestination;updateUI()};$('#p2-taxi').onclick=()=>asPlayerTwo(()=>callMyTaxi());$('#p2-bus').onclick=()=>asPlayerTwo(()=>callMyBus());$('#p2-derby').onclick=()=>asPlayerTwo(()=>chooseDerby());$('#two-players').onclick=toggleTwoPlayers;$('#derby-solo').onclick=()=>derbyChooserTwo?asPlayerTwo(()=>startDerby(false)):startDerby(false);$('#derby-race').onclick=()=>derbyChooserTwo?asPlayerTwo(()=>startDerby(true)):startDerby(true);$('#derby-back').onclick=()=>$('#derby-choice').close();$('#delivery-job').onclick=guideDelivery;$('#call-taxi').onclick=callMyTaxi;$('#call-bus').onclick=()=>callMyBus();$('#boat-captain').onclick=askBoatCaptain;$('#bus-tour').onclick=startBusTour;$('#bus-driver').onclick=askBusDriver;action.onclick=interact;ride.onclick=rideTrain;$('#map').onclick=toggleMap;$('#zoom-in').onclick=()=>changeZoom(.2);$('#zoom-out').onclick=()=>changeZoom(-.2);$('#horn').onclick=horn;$('#sound').onclick=()=>{muted=!muted;if(!muted)audioStart();$('#sound').textContent=muted?'Sound off':'Sound on';$('#sound').setAttribute('aria-pressed',String(!muted));audioUpdate()};$('#sketch').onclick=()=>{releaseKeys();$('dialog').showModal();audioUpdate()};$('#tasks').onclick=()=>{const panel=$('#quest');panel.hidden=!panel.hidden;$('#tasks').setAttribute('aria-expanded',String(!panel.hidden))};$('#restart').onclick=()=>{questIndex=0;towerSeen=false;busStops.clear();buoys.forEach(b=>b.collected=false);save();notify('A fresh page! Find Pip at Doodle Park.');updateUI()};restoreOwnedCars();updateUI();requestAnimationFrame(frame);
