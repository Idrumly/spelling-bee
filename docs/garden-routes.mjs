import {gardenPoint,entranceZ} from './garden-layout.mjs';
// Authored routes stay independent of rendering and saved flower progress.
const points=a=>a.map(([x,z])=>gardenPoint({x,z}));
export const gardenRoutes=[
 {name:'Archway approach',width:2.35,points:[{x:0,z:53}, {x:0,z:entranceZ},gardenPoint({x:0,z:23})]},
 {name:'Clover’s path',width:2.15,points:[{x:0,z:32},{x:3.5,z:33.3},{x:6.6,z:35.6},{x:7,z:39.1}]},
 {name:'Moonbloom circuit',width:2.2,main:true,points:points([[0,23],[-5,9],[-12,10],[-23,9],[-26,-2],[-25,-16],[-16,-22],[-3,-27],[8,-25],[20,-22],[26,-13],[23,-5],[20,6],[17,15],[8,19],[0,23]])},
 {name:'Welcome path',width:1.6,points:points([[-5,9],[-3,8],[2,5],[7,0],[7,-8],[6,-18],[8,-25]])},
 {name:'Moonwater walk',width:1.5,points:points([[-23,9],[-20,1],[-16,-5],[-11,-9],[-5,-10],[7,-8]])},
 {name:'Amber way',width:1.4,points:points([[17,15],[15,12]])},
 {name:'Reed hollow',width:1.4,points:points([[-23,9],[-20,7]])},
 {name:'Ember steps',width:1.4,points:points([[23,-5],[20,-5]])},
 {name:'Starwatch rise',width:1.4,points:points([[-25,-16],[-22,-15]])},
 {name:'Lumen’s far glade',width:1.6,points:points([[-16,-22],[-11,-24]])},
 {name:'Sunstone hollow',width:1.4,points:points([[8,-25],[8,-23]])},
 {name:'Ghostwood bend',width:1.4,points:points([[-3,-27],[-3,-25]])},
 {name:'Spiral overlook',width:1.4,points:points([[20,-22],[23,-18]])}
];
export const routeSegments=gardenRoutes.flatMap(route=>route.points.slice(1).map((b,i)=>({a:route.points[i],b,route})));
export function segmentDistance(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);}
export function onGardenPath(x,z,margin=0){return routeSegments.some(s=>segmentDistance(x,z,s.a,s.b)<s.route.width/2+margin);}
export function trailAt(x,z){let best=null,distance=Infinity;for(const s of routeSegments){const d=segmentDistance(x,z,s.a,s.b);if(d<distance){distance=d;best=s.route;}}return distance<3?best.name:'Between the trails';}
export const trailLandmarks=[{x:-23,z:9,label:'Moonwater walk',color:'#8cdad5'},{x:8,z:-25,label:'Starwatch ridge',color:'#c2a2ef'},{x:17,z:15,label:'Amber way',color:'#efd190'},{x:2,z:5,label:'Chiming crossroads',color:'#a9e6b9'}].map(gardenPoint);
