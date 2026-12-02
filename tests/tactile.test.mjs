import test from "node:test";
import assert from "node:assert/strict";
import {parsePBM,layout,asText,doorway} from "../browser/demos/tactile-grid.mjs";
test("the doorway survives on the bottom row",()=>{
 assert.equal(asText(layout(parsePBM(doorway),8,4,50)),"########\n#......#\n#......#\n###..###");
});
test("ties, final columns and uniform pictures",()=>{
 const p=parsePBM("P1 # gray\n5 1\n1 0 0 0 1");
 assert.deepEqual(layout(p,2,1,50),[[1,0]]);
 assert.deepEqual(layout(p,2,1,33),[[1,1]]);
 for(const bit of [0,1])for(const threshold of [1,50,100]){
   assert.deepEqual(layout(parsePBM("P1 3 2 "+Array(6).fill(bit).join(" ")),2,1,threshold),[[bit,bit]]);
 }
});
test("invalid files, sizes and grids fail",()=>{
 for(const str of ["","P4","P1 1 1","P1 0 3","P1 3x 1","P1 2 1 1 8","P1 1 1 0 1","P1 600 600"," ".repeat(160001)])assert.throws(()=>parsePBM(str));
 for(const args of [[1,1,0],[1,1,101],[17,1,2],[1,9,3],[.5,1,10],[1,1,NaN]])assert.throws(()=>layout(parsePBM(doorway),...args));
});
test("fixed-seed random grids match independent per-pixel assignment",()=>{
 let seed=2630;
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 for(let i=0;i<4000;i++){
   const width=1+next(30),height=1+next(20),cols=1+next(width),rows=1+next(height),pct=1+next(100);
   const pixels=Uint8Array.from({length:width*height},()=>next(2));
   const total=Array.from({length:rows},()=>Array(cols).fill(0)),raised=total.map(r=>r.slice());
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
     const r=Math.ceil((y+1)*rows/height)-1,c=Math.ceil((x+1)*cols/width)-1;
     total[r][c]++;raised[r][c]+=pixels[y*width+x];
   }
   const expected=raised.map((r,y)=>r.map((n,x)=>Number(n*100>=pct*total[y][x])));
   assert.deepEqual(layout({width,height,pixels},cols,rows,pct),expected);
 }
});
