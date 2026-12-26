/* Lê e confere um código Pix (BR Code, padrão EMV do Banco Central). Não altera o código. */
function crcPix(s){
  let c=0xFFFF;
  for(const b of new TextEncoder().encode(s)){c^=b<<8;for(let i=0;i<8;i++)c=c&0x8000?(c<<1^0x1021)&0xFFFF:c<<1&0xFFFF}
  return c.toString(16).toUpperCase().padStart(4,'0');
}
function camposPix(s){
  const m={};
  for(let i=0;i<s.length;){
    const h=s.slice(i,i+4);if(!/^\d{4}$/.test(h))return null;
    const n=+h.slice(2);if(i+4+n>s.length)return null;
    m[h.slice(0,2)]=s.slice(i+4,i+4+n);i+=4+n;
  }
  return m;
}
function lerPix(texto){
  const code=String(texto).trim().replace(/[\r\n\t]+/g,'');
  if(!/br\.gov\.bcb\.pix/i.test(code)||!code.startsWith('0002'))return {erro:'Este código não é de Pix.'};
  if(!/6304[0-9A-F]{4}$/i.test(code)||crcPix(code.slice(0,-4))!==code.slice(-4).toUpperCase())
    return {erro:'Este código Pix está incompleto ou foi alterado. Leia o QR Code de novo.'};
  const m=camposPix(code)||{},v=/^\d+(\.\d{1,2})?$/.test(m[54]||'')&&+m[54]>0?+m[54]:0;
  return {code,valor:v?v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):'',nome:(m[59]||'').trim(),cidade:(m[60]||'').trim()};
}
if(typeof module!=='undefined')module.exports={lerPix,crcPix};
