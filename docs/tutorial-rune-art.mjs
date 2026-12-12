import * as T from 'three';
import {glyphs} from './flower-art.mjs';
// Shared path art: the stone and handheld socket always show the same symbol.
export function runeTexture(glyph){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(12,12);g.scale(3.2,3.2);g.strokeStyle='#ffffff';g.lineWidth=1.7;g.lineCap='round';g.lineJoin='round';for(const m of glyphs[glyph].matchAll(/d="([^"]+)"/g))g.stroke(new Path2D(m[1]));const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;}
