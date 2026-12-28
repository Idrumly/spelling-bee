import {heightAt,bearing} from './garden-exploration.mjs';
// Adult plants are normalized to 3.3 units and grown at 1.7x in the garden.
// Aim into the blossom rather than halfway up the stem.
export const flowerFaceHeight=4.7;
export function faceFlowerPose(player,flower){
 const distance=Math.max(1,Math.hypot(flower.x-player.x,flower.z-player.z));
 const rise=heightAt(flower.x,flower.z)+(flower.faceHeight||flowerFaceHeight)-heightAt(player.x,player.z)-2.25;
 // The exploration camera uses sin(pitch) for its vertical look offset.
 return {...player,yaw:bearing(player,flower),pitch:Math.asin(Math.max(-Math.sin(.65),Math.min(Math.sin(.65),rise/distance)))};
}
export function dialoguePlaybackRate(speaker,selected=1.25){
 return speaker==='elder'?1.15:Number(selected);
}
