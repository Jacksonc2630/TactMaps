export const MAX_TEXT = 160_000;
export const doorway = `P1
# Room with a doorway in the bottom wall
16 8
1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1
1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1
1 1 0 0 0 0 0 0 0 0 0 0 0 0 1 1
1 1 0 0 0 0 0 0 0 0 0 0 0 0 1 1
1 1 0 0 0 0 0 0 0 0 0 0 0 0 1 1
1 1 0 0 0 0 0 0 0 0 0 0 0 0 1 1
1 1 1 1 1 1 0 0 0 0 1 1 1 1 1 1
1 1 1 1 1 1 0 0 0 0 1 1 1 1 1 1`;

// Read ASCII P1 pixels as separated bits, as in the original Python fixture.
export function parsePBM(source){
  if(typeof source!=="string"||source.length>MAX_TEXT)throw Error("Use at most 160,000 characters.");
  const tokens=source.replace(/#[^\r\n]*/g," ").trim().split(/\s+/);
  if(tokens[0]!=="P1")throw Error("Start your plain PBM image with P1.");
  const size=tokens.slice(1,3);
  if(size.length!==2||!size.every(x=>/^[1-9]\d*$/.test(x)))throw Error("Enter positive integer image dimensions.");
  const [width,height]=size.map(Number);
  if(width*height>65_536)throw Error("Use at most 65,536 source pixels.");
  if(tokens.length!==3+width*height)throw Error("Supply exactly one separated 0 or 1 per image pixel.");
  const pixels=new Uint8Array(width*height);
  for(let i=0;i<pixels.length;i++){
    const bit=tokens[i+3];
    if(bit!=="0"&&bit!=="1")throw Error("Every pixel must be 0 or 1.");
    pixels[i]=Number(bit);
  }
  return {width,height,pixels};
}
export function layout({width,height,pixels},cols,rows,coverage){
  if(![cols,rows,coverage].every(Number.isInteger))throw Error("Use whole numbers for rows, columns, and coverage.");
  if(cols<1||cols>Math.min(width,64)||rows<1||rows>Math.min(height,64))throw Error("Each grid dimension must be 1–64 and fit inside the source image.");
  if(coverage<1||coverage>100)throw Error("Coverage must be from 1 through 100 percent.");
  return Array.from({length:rows},(_,r)=>{
    const top=Math.floor(r*height/rows),bottom=Math.floor((r+1)*height/rows);
    return Array.from({length:cols},(_,c)=>{
      const left=Math.floor(c*width/cols),right=Math.floor((c+1)*width/cols);
      let count=0;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)count+=pixels[y*width+x];
      return Number(count*100 >= coverage*(right-left)*(bottom-top));
    });
  });
}
export const asText=grid=>grid.map(row=>row.map(bit=>bit?"#":".").join("")).join("\n");
