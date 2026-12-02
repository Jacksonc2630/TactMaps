import {MAX_TEXT,doorway,parsePBM,layout,asText} from "./tactile-grid.mjs";
const el=id=>document.getElementById(id);
const src=el("pbm"),can=el("pins"),ctx=can.getContext("2d"),stat=el("pin-status");
let seq=0;
function clear(message){
  el("ascii").textContent="";el("matrix").textContent="";
  can.hidden=true;stat.textContent=message;
}
function render(){
  try{
    const img=parsePBM(src.value),cols=el("cols").valueAsNumber,rows=el("rows").valueAsNumber;
    const grid=layout(img,cols,rows,el("coverage").valueAsNumber);
    el("ascii").textContent=asText(grid);el("matrix").textContent=JSON.stringify(grid);
    const d=14;can.width=cols*d;can.height=rows*d;can.hidden=false;
    ctx.fillStyle="#f1f4f5";ctx.fillRect(0,0,can.width,can.height);
    let raised=0;
    grid.forEach((row,y)=>row.forEach((pin,x)=>{
      raised+=pin;ctx.beginPath();ctx.arc((x+.5)*d,(y+.5)*d,pin?5:2,0,2*Math.PI);
      ctx.fillStyle=pin?"#152a42":"#9ba5ac";ctx.fill();
    }));
    can.setAttribute("aria-label",cols+" columns and "+rows+" rows. See the text grid below.");
    stat.textContent=raised+" of "+(cols*rows)+" pins raised from a "+img.width+" by "+img.height+" image.";
  }catch(error){clear(error.message);}
}
function reset(){
  seq++;el("pbm-file").value="";src.value=doorway;el("cols").value=8;el("rows").value=4;el("coverage").value=50;
  render();
}
el("reset-grid").addEventListener("click",reset);
el("pin-form").addEventListener("submit",e=>{e.preventDefault();render();});
for(const id of ["pbm","cols","rows","coverage"])el(id).addEventListener("input",()=>{
  seq++;clear("Edited. Choose Update grid to see the new pins.");
});
el("pbm-file").addEventListener("change",async event=>{
  const file=event.target.files[0];if(!file)return;
  const id=++seq;
  src.value="";clear("Opening file…");
  try{
    if(file.size>MAX_TEXT)throw Error("Choose a file no larger than 160,000 bytes.");
    const text=await file.text();if(id!==seq)return;
    src.value=text;render();
  }catch(error){if(id===seq)clear(error.message);}
});
reset();
