/* Converte o comprovante em pontos pretos e brancos para a impressora térmica (203 dpi, 8 pontos por mm). */
const pontos=mm=>mm===58?384:576;

const NITIDEZ=3; // a imagem impressa tem 3 vezes a definição da impressora (cerca de 600 dpi)
const corteDe=forca=>85-forca*.75;
const cinza=(rgba,i)=>(rgba[i*4]*77+rgba[i*4+1]*150+rgba[i*4+2]*29)>>8;

/* Cor de fundo ao redor de cada ponto (mediana). */
function fundo(rgba,w,h){
  const n=w*h,g=new Uint8Array(n),f=new Uint8Array(n),R=28;
  for(let i=0;i<n;i++)g[i]=cinza(rgba,i);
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
      f[y*w+x]=med;
    }
  }
  return f;
}

/* O que se destaca do fundo vira tinta. Assim, letra branca em faixa colorida sai preta no branco,
   e sombra de foto não vira mancha. O fundo f (fw x fh) pode ser menor que a imagem. */
function pretoBranco(rgba,w,h,f,fw,fh,forca){
  // Na divisa entre duas cores de fundo, os tons entre elas não são tinta.
  const lo=new Uint8Array(fw*fh),hi=new Uint8Array(fw*fh),t=new Uint8Array(w*h),corte=corteDe(forca);
  for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
    let a=255,b=0;
    for(let k=Math.max(0,y-1);k<=Math.min(fh-1,y+1);k++)for(let j=Math.max(0,x-1);j<=Math.min(fw-1,x+1);j++){const v=f[k*fw+j];if(v<a)a=v;if(v>b)b=v}
    lo[y*fw+x]=a;hi[y*fw+x]=b;
  }
  for(let y=0;y<h;y++){
    const l=Math.min(fh-1,Math.floor(y*fh/h))*fw;
    for(let x=0;x<w;x++){
      const k=l+Math.min(fw-1,Math.floor(x*fw/w)),v=cinza(rgba,y*w+x);
      if(v<lo[k]-corte||v>hi[k]+corte)t[y*w+x]=1;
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
if(typeof module!=='undefined')module.exports={pontos,NITIDEZ,fundo,pretoBranco,areaUsada,encurtar};
