import {createTutorialWeed} from './tutorial-weeds.mjs';
import {weedRunSeconds} from './weeding-script.mjs';
import * as T from 'three';
import {heightAt,habitats} from './garden-exploration.mjs';
export function openingProps(getState,onUse,onTarget,onNear){
 const {x:lx,z:lz}=habitats[0];const root=new T.Group(),items=[],runners=[],loads=[];let player,elapsed=0,can,water,elder;const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.8});const green=mat('#779f59'),purple=mat('#c17fc4'),brown=mat('#7b6245'),metal=mat('#78a99b');
 function mesh(g,m,p,s,parent=root){const o=new T.Mesh(g,m);o.position.set(...p);if(s)o.scale.set(...s);parent.add(o);return o;}
 const ball=new T.SphereGeometry(1,12,8);
 for(let i=0;i<3;i++){const weed=createTutorialWeed(i),group=weed.root;group.position.set(lx-2+i*1.8,heightAt(lx-2+i*1.8,lz+3),lz+3);group.visible=!getState().weeds.includes(i);root.add(group);loads.push(weed.ready);items.push({id:i,group,label:'Pull '+weed.spec.name});}
 can=new T.Group();can.position.set(lx+3,heightAt(lx+3,lz+3)+.3,lz+3);root.add(can);mesh(new T.CylinderGeometry(.32,.4,.6,16),metal,[0,.3,0],null,can);const spout=mesh(new T.CylinderGeometry(.07,.11,.9,8),metal,[-.55,.4,0],null,can);spout.rotation.z=1;const handle=mesh(new T.TorusGeometry(.35,.055,6,16),metal,[.35,.45,0],null,can);items.push({id:'water',group:can,label:'Water Lumen Frond'});
 water=new T.Group();root.add(water);const wm=new T.MeshBasicMaterial({color:'#b5f4ff',transparent:true,opacity:.65});for(let i=0;i<18;i++)mesh(ball,wm,[0,0,0],[.035,.09,.035],water);water.visible=false;
 const ring=mesh(new T.CircleGeometry(1.1,24),new T.MeshBasicMaterial({color:'#324643',transparent:true,opacity:.55,depthWrite:false}),[lx,heightAt(lx,lz)+.04,lz]);ring.rotation.x=-Math.PI/2;ring.visible=false;
 const eligible=item=>getState().stage==='weeds'&&typeof item.id==='number'&&!getState().weeds.includes(item.id)||getState().stage==='water'&&item.id==='water';
 function target(ray){return items.filter(eligible).filter(i=>player&&Math.hypot(player.x-i.group.position.x,player.z-i.group.position.z)<4.7).map(i=>({i,hit:ray.intersectObject(i.group,true)[0]})).filter(x=>x.hit).sort((a,b)=>a.hit.distance-b.hit.distance)[0]?.i;}
 return {ready:Promise.all(loads),mount(scene){scene.add(root);},use(ray){const t=target(ray);if(!t)return false;if(typeof t.id==='number')runners.push({group:t.group,start:t.group.position.clone(),t:0});onUse(t.id);return true;},update({dt,time,player:p,camera}){player=p;elapsed+=dt;const state=getState();if(state.stage==='find'&&Math.hypot(p.x-lx,p.z-lz)<6)onNear();for(const i of items){if(typeof i.id==='number')i.group.visible=!state.weeds.includes(i.id)||runners.some(r=>r.group===i.group);}
 for(const r of [...runners]){r.t+=dt;r.group.position.set(r.start.x-r.t*2,r.start.y+Math.abs(Math.sin(r.t*15))*.22,r.start.z-r.t*.8);r.group.rotation.z=Math.sin(r.t*12)*.18;if(r.t>=weedRunSeconds){r.group.visible=false;runners.splice(runners.indexOf(r),1);}}
 const pouring=state.stage==='watering';water.visible=pouring;ring.visible=['watering','patience','affection','flower','surprise','done'].includes(state.stage);if(pouring){can.position.set(lx+1.3,heightAt(lx,lz)+1.2,lz+.5);can.rotation.z=.5;water.children.forEach((o,i)=>{const t=(time*.7+i/18)%1;o.position.set(lx+.6-t*.5,heightAt(lx,lz)+1.25*(1-t),lz+.3);});}else if(state.stage!=='water'){can.position.set(lx+3,heightAt(lx+3,lz+3)+.3,lz+3);can.rotation.z=0;}
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(0,0),camera);onTarget(target(ray));}};
}
