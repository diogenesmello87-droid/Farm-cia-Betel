/* Converte o comprovante em pontos pretos e brancos para a impressora térmica (203 dpi, 8 pontos por mm). */
const pontos=mm=>mm===58?384:576;

/* Cada ponto é comparado com a cor de fundo ao redor (mediana). O que se destaca vira tinta.
   Assim, letra branca em faixa colorida sai preta no branco, e sombra de foto não vira mancha. */
function pretoBranco(rgba,w,h,forca){
  const n=w*h,g=new Uint8Array(n),t=new Uint8Array(n),corte=85-forca*.75,R=28;
  for(let i=0;i<n;i++)g[i]=(rgba[i*4]*77+rgba[i*4+1]*150+rgba[i*4+2]*29)>>8;
  const hist=new Int32Array(256);
  for(let y=0;y<h;y++){
    const y0=Math.max(0,y-R),y1=Math.min(h-1,y+R);
    hist.fill(0);let total=0,med=0,abaixo=0; // abaixo = pontos mais escuros que med
    const coluna=(x,s)=>{for(let k=y0;k<=y1;k+=2){const v=g[k*w+x];hist[v]+=s;total+=s;if(v<med)abaixo+=s}};
    for(let x=0;x<Math.min(R,w);x++)coluna(x,1);
    for(let x=0;x<w;x++){
      if(x+R<w)coluna(x+R,1);
      if(x-R-1>=0)coluna(x-R-1,-1);
      const meio=total>>1;
      while(abaixo>meio)abaixo-=hist[--med];
      while(abaixo+hist[med]<=meio)abaixo+=hist[med++];
      if(Math.abs(g[y*w+x]-med)>corte)t[y*w+x]=1;
    }
  }
  return t;
}

/* Menor retângulo com tinta, sem contar pontinhos soltos. Devolve null se estiver em branco. */
function areaUsada(t,w,h){
  const lin=new Int32Array(h),col=new Int32Array(w);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(t[y*w+x]){lin[y]++;col[x]++}
  const a=lin.findIndex(v=>v>2),b=lin.findLastIndex(v=>v>2),c=col.findIndex(v=>v>2),d=col.findLastIndex(v=>v>2);
  return a<0||c<0?null:{x:c,y:a,w:d-c+1,h:b-a+1};
}
/* Encurta os espaços vazios entre as linhas. Só remove linhas sem nenhuma tinta. */
function encurtar(t,w,h,maximo){
  const ficam=[];
  for(let y=0,v=0;y<h;y++){
    v=t.subarray(y*w,y*w+w).includes(1)?0:v+1;
    if(v<=maximo)ficam.push(y);
  }
  const r=new Uint8Array(w*ficam.length);
  ficam.forEach((y,i)=>r.set(t.subarray(y*w,y*w+w),i*w));
  return{t:r,h:ficam.length};
}
if(typeof module!=='undefined')module.exports={pontos,pretoBranco,areaUsada,encurtar};
