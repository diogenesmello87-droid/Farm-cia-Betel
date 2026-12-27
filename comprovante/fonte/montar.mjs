// Junta tudo em um arquivo só. Uso: npm i --no-save pdfjs-dist@4.10.38 && node comprovante/fonte/montar.mjs
import {readFileSync as ler,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const aqui=new URL('.',import.meta.url),raiz=new URL('../../',aqui),pdf=createRequire(process.cwd()+'/').resolve('pdfjs-dist/package.json').replace('package.json','legacy/build/');
const dado=(f,t)=>`data:${t};base64,`+ler(new URL(f,raiz)).toString('base64');
const js=f=>ler(f,'utf8').replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--').replace(/\/\/# sourceMappingURL.*/g,'');
const partes={icone:dado('icone.png','image/png'),logo:dado('logo.png','image/png'),letra:dado('fonte.woff2','font/woff2'),
  'imagem.js':js(new URL('imagem.js',aqui)),'pdf.worker':js(pdf+'pdf.worker.min.mjs'),pdf:js(pdf+'pdf.min.mjs')};
writeFileSync(new URL('../Imprimir-comprovante.html',aqui),ler(new URL('app.html',aqui),'utf8').replace(/\{\{([\w.]+)\}\}/g,(_,k)=>{if(!(k in partes))throw Error('Falta '+k);return partes[k]}));
