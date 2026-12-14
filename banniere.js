'use strict';
const by=id=>document.getElementById(id);
const N=2160;
const canv=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const preview=by('preview'), base=canv(N), video=document.createElement('video');
video.muted=true;video.playsInline=true;video.preload='auto';
const palettes={brasier:['#090914','#461c28','#ff6827','#ffc079'],orage:['#080b17','#272549','#795ff8','#d4cfff'],aurore:['#061020','#143543','#2ad3a5','#c1ffe6']};
let seed=153,source=null,kind='art',assetUrl='',playing=false,busy=false,raf=0,epoch=0,outputUrls=[];
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function rng(v){return ()=>{v=(Math.imul(v,1664525)+1013904223)|0;return (v>>>0)/4294967296}}
function color(hex,a){return hex+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0')}
function sourceSize(s){return [s.videoWidth||s.naturalWidth||s.width,s.videoHeight||s.naturalHeight||s.height]}
function glow(c,x,y,r,t,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color(t,a));g.addColorStop(1,color(t,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function art(){
  const p=palettes[by('theme').value],r=rng(seed),c=base.getContext('2d',{alpha:false});
  c.setTransform(N/1000,0,0,N/1000,0,0);
  const g=c.createLinearGradient(90,0,740,1000);g.addColorStop(0,p[0]);g.addColorStop(.64,p[1]);g.addColorStop(1,p[0]);c.fillStyle=g;c.fillRect(0,0,1000,1000);
  glow(c,570,490,450,p[2],.54);glow(c,505,585,200,p[3],.38);
  const puffs=p.slice(0,3).map(t=>{const sprite=canv(128);glow(sprite.getContext('2d'),64,64,64,t,1);return sprite});
  c.save();
  for(let i=0;i<760;i++){const x=r()*1120-60,y=r()*1000;const band=Math.abs(y-(680-0.42*x+80*Math.sin(x/155)));const hot=band<110&&r()>.35;const size=15+r()*155;c.save();c.translate(x,y);c.rotate(-.43+(r()-.5)*.8);c.globalAlpha=hot?r()*.13:r()*.25;const sprite=puffs[hot?2:r()<.65?0:1];c.drawImage(sprite,-size*1.7,-size*.58,size*3.4,size*1.16);c.restore()}
  c.restore();
  c.save();c.globalCompositeOperation='screen';
  for(let j=0;j<20;j++){const h=430+j*10;const yy=100+r()*660;const x=150+r()*470;c.beginPath();c.moveTo(x-h/2,yy+230);for(let i=1;i<=38;i++){const q=i/38;const f=Math.sin(q*7+j*.14);c.lineTo(x-h/2+q*h,yy+230-410*q+f*(24+j*2)+r()*21)}c.strokeStyle=color(j%4===0?p[3]:p[2],.09+r()*.21);c.lineWidth=.25+r()*2;c.stroke()}
  c.restore();
  for(let z=0;z<4;z++){c.beginPath();c.moveTo(0,1000);for(let x=0;x<=1000;x+=10)c.lineTo(x,802+z*48+Math.sin(x/112+z)*27+Math.sin(x/39+z*.5)*10+r()*12);c.lineTo(1000,1000);c.fillStyle=color(p[0],.46+z*.16);c.fill()}
  c.save();c.translate(226,865);c.fillStyle='#070810';c.strokeStyle=color(p[3],.45);c.lineWidth=1.5;c.beginPath();c.moveTo(-41,105);c.quadraticCurveTo(-48,33,-27,-3);c.lineTo(-14,-18);c.bezierCurveTo(-35,-60,15,-77,23,-47);c.quadraticCurveTo(32,-33,17,-16);c.quadraticCurveTo(44,0,49,105);c.closePath();c.fill();c.stroke();c.restore();
  c.save();c.globalCompositeOperation='screen';for(let i=0;i<200;i++){const x=r()*1000,y=r()*1000,k=r()*2.2+.22;glow(c,x,y,k*4,p[2],r()*.32);c.fillStyle=color(p[3],r()*.7);c.fillRect(x,y,k,k)}c.restore();
  source=base;kind='art';
}
function duration(){const s=clamp(Number(by('seconds').value)||5,1,12);return kind==='video'&&Number.isFinite(video.duration)?Math.min(s,Math.max(.05,video.duration-startAt())):s}
function startAt(){return Number.isFinite(video.duration)?clamp(Number(by('start').value)||0,0,Math.max(0,video.duration-.05)):0}
const particles=Array.from({length:80},(_,i)=>{const r=rng(i*421+7);return [r(),r(),r(),r()]});
const FX=420, fx=canv(FX), fxctx=fx.getContext('2d'), TAU=Math.PI*2;
const effectSeeds=Array.from({length:94},(_,i)=>{const r=rng(i*607+131);return [r(),r(),r(),r(),r()]});
function cinematic(c,w,t,mode){
  const k=Number(by('intensity').value)/100;if(k<=0)return;
  const g=fxctx;g.clearRect(0,0,FX,FX);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  if(mode==='fire'){
    const f=.58+.24*Math.sin(TAU*(3*t+.14))+.13*Math.sin(TAU*(7*t+.38))+.05*Math.sin(TAU*11*t);
    const floor=g.createLinearGradient(0,FX*.55,0,FX);floor.addColorStop(0,'#ff432000');floor.addColorStop(.71,color('#fa4218',k*(.09+.18*f)));floor.addColorStop(1,color('#ff711c',k*(.25+.26*f)));
    g.fillStyle=floor;g.fillRect(0,0,FX,FX);
    g.save();g.globalCompositeOperation='screen';
    for(let i=0;i<34;i++){
      const [x,o,v,d,b]=effectSeeds[i],p=(o+t*(1+(i%2)))%1;
      const amp=Math.sin(Math.PI*p)**1.6,k1=k*(.4+.6*v),len=FX*(.10+.28*v)*amp,xx=FX*x,yy=FX*(1.025-.09*b);
      if(len<5)continue;
      const lean=FX*(.04+v*.025)*Math.sin(TAU*(p+o)),width=FX*(.015+.05*d);
      const grad=g.createLinearGradient(0,yy-len,0,yy);grad.addColorStop(0,'#ff450000');grad.addColorStop(.27,color('#e83c14',k1*.18));grad.addColorStop(.66,color('#ff661c',k1*.38));grad.addColorStop(1,color('#ffc063',k1*.51));
      g.fillStyle=grad;g.beginPath();g.moveTo(xx-width,yy);
      g.bezierCurveTo(xx-width*.42,yy-len*.38,xx+lean-width*.75,yy-len*.66,xx+lean,yy-len);
      g.bezierCurveTo(xx+lean+width*.2,yy-len*.6,xx+width*.95,yy-len*.35,xx+width,yy);g.closePath();g.fill();
    }
    for(let i=0;i<68;i++){
      const [x,o,v,d,b]=effectSeeds[i+20],p=(o+t*(1+(i%3===0)))%1,life=Math.sin(Math.PI*p)**1.2;
      const xx=FX*(x+Math.sin(TAU*(p*.9+b))*(.02+.045*v)),yy=FX*(1.05-p*(.42+.59*v));const rad=.4+1.6*d;
      g.strokeStyle=color(i%4===0?'#fff5b4':'#ff9b37',life*k*(.42+.5*b));g.lineWidth=rad;g.lineCap='round';g.beginPath();g.moveTo(xx,yy);g.lineTo(xx-(b-.35)*4,yy+rad*(1+v*3));g.stroke();
    }
    g.restore();
  }else{
    const p=(t*2)%1;const a= Math.exp(-((p-.2)**2)/.00011)+.61*Math.exp(-((p-.248)**2)/.00007);
    const mid=FX*(.45+.23*Math.sin(TAU*t));glow(g,mid,FX*.26,FX*.54,'#8775ff',k*(.1+.44*a));
    g.globalCompositeOperation='screen';
    if(a>.045){
      const offset=t<.5?0:11;
      function bolt(x,y,n,drop,seed,weight){const rnd=rng(seed);g.beginPath();g.moveTo(x,y);for(let i=0;i<n;i++){x+=(rnd()-.49)*drop*1.35;y+=drop*(.65+rnd()*.7);g.lineTo(x,y);if(i===4&&weight>1){g.moveTo(x,y);g.lineTo(x+drop*2,y+drop*.9);g.lineTo(x+drop*3,y+drop*2);g.moveTo(x,y)}}g.strokeStyle=color('#8273fd',k*a*.67);g.lineWidth=weight*4;g.stroke();g.strokeStyle=color('#fff2ff',k*a*.93);g.lineWidth=weight;g.stroke()}
      bolt(FX*(.5-offset*.02),-5,16,19,2558+offset,1.55);
    }
    g.globalCompositeOperation='source-over';
    for(let i=0;i<9;i++){const [x,o,v,d,b]=effectSeeds[i],xx=FX*(x+.10*Math.sin(TAU*(t+o))),yy=FX*(.28+v*.59);g.save();g.translate(xx,yy);g.scale(1.7,.32);glow(g,0,0,FX*(.18+d*.27),'#15132b',k*(.16+.2*b));g.restore()}
  }
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';c.drawImage(fx,0,0,w,w);c.restore();
}
function drawOverlay(c,w){
  const label=by('titleText').value.trim();if(!label)return;
  c.save();
  let size=w*Number(by('textSize').value)/100;
  const setFont=()=>{c.font='900 '+size+'px Georgia, serif'};
  setFont();const max=w*.90,initialWidth=c.measureText(label).width;
  if(initialWidth>max){size*=max/initialWidth;setFont()}
  const width=c.measureText(label).width, pad=w*.03;
  const x=clamp(w*Number(by('textX').value)/100,pad+width/2,w-pad-width/2);
  const y=clamp(w*Number(by('textY').value)/100,pad+size*.62,w-pad-size*.62);
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle='#111324';c.lineWidth=Math.max(1,size*.08);c.strokeText(label,x,y);
  c.shadowColor='#080a15';c.shadowBlur=size*.22;c.shadowOffsetY=size*.04;
  c.fillStyle=by('textColor').value;c.fillText(label,x,y);c.restore();
}
function render(out,t=0,still=false){
  if(!source)return;
  const c=out.getContext('2d',{alpha:false}),w=out.width;
  const [sw,sh]=sourceSize(source);
  if(!sw||!sh||kind==='video'&&video.readyState<2)return;
  const mode=still||kind==='video'?'none':by('motion').value;
  const m=0.5-0.5*Math.cos(t*2*Math.PI), zoom=mode==='zoom'?1+0.12*m:mode==='pan'?1.13:mode==='drift'?1.09:(mode==='fire'||mode==='storm')?1+.025*m:1;
  const side=Math.min(sw,sh)/zoom,mx=sw-side,my=sh-side;
  const ox=clamp(mx*(Number(by('offsetX').value)/100)+(mode==='pan'?Math.sin(t*2*Math.PI)*side*.052:mode==='drift'?Math.sin(t*2*Math.PI)*side*.025:0),0,mx);
  const oy=clamp(my*(Number(by('offsetY').value)/100)+(mode==='drift'?Math.cos(t*2*Math.PI)*side*.025:0),0,my);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(source,ox,oy,side,side,0,0,w,w);
  if(mode==='zoom'||mode==='drift'){const p=palettes[by('theme').value];c.save();c.globalCompositeOperation='screen';
    for(const [x,y,a,b] of particles){const xx=((x+Math.sin((t+y)*2*Math.PI)*.032+1)%1)*w,yy=((y-t*(.10+a*.11)+1)%1)*w;const d=(.0008+b*.002)*w;c.fillStyle=color(p[3],.2+.63*b);c.beginPath();c.ellipse(xx,yy,d*.5,d,0,0,Math.PI*2);c.fill()}c.restore();
  }
  if(mode==='fire'||mode==='storm')cinematic(c,w,t,mode);
  drawOverlay(c,w);
}
function stop(){epoch++;playing=false;cancelAnimationFrame(raf);video.pause();by('play').textContent='Lire l’aperçu'}
function clearOutputs(){for(const u of outputUrls)URL.revokeObjectURL(u);outputUrls=[];by('output').replaceChildren()}
function status(t){by('status').textContent=t}
function update(){if(!playing)render(preview)}
function waitMedia(el,name,ms=8000){
  return new Promise((ok,no)=>{const timer=setTimeout(()=>end(Error('Lecture du média trop lente.')),ms);function on(){end()}function err(){end(Error('Format non lisible par ce navigateur.'))}function end(e){clearTimeout(timer);el.removeEventListener(name,on);el.removeEventListener('error',err);e?no(e):ok()}el.addEventListener(name,on,{once:true});el.addEventListener('error',err,{once:true})});
}
async function seek(sec){if(kind!=='video')return;if(Math.abs(video.currentTime-sec)<.02&&video.readyState>=2)return;const w=waitMedia(video,'seeked');video.currentTime=sec;await w}
function lock(on){busy=on;for(const e of document.querySelectorAll('button,input,select'))e.disabled=on;by('start').disabled=on||kind!=='video';by('progress').hidden=!on;by('progress').value=0}
function changeArt(newSeed){if(busy)return;stop();if(assetUrl){URL.revokeObjectURL(assetUrl);assetUrl=''}video.removeAttribute('src');video.load();by('media').value='';if(newSeed)seed=(Date.now()^Math.floor(Math.random()*1e8))|0;art();by('start').disabled=true;update();status('Visuel créé.')}
by('generate').onclick=()=>changeArt(false);by('variant').onclick=()=>changeArt(true);
by('theme').onchange=()=>{if(kind==='art')changeArt(false)};
for(const id of ['offsetX','offsetY','motion','titleText','textX','textY','textSize','textColor','intensity'])by(id).oninput=update;
by('start').onchange=async()=>{stop();try{await seek(startAt());update()}catch(e){status(e.message)}};
by('media').onchange=async()=>{
  const f=by('media').files[0];if(!f||busy)return;stop();const isVideo=f.type.startsWith('video/')||/\.(mp4|mov|webm|m4v)$/i.test(f.name);
  if(assetUrl)URL.revokeObjectURL(assetUrl);assetUrl=URL.createObjectURL(f);lock(true);
  try{if(isVideo){const w=waitMedia(video,'loadeddata');video.src=assetUrl;await w;if(!Number.isFinite(video.duration)||!video.videoWidth)throw Error('Clip non pris en charge.');source=video;kind='video';by('start').value='0';by('start').max=String(Math.max(0,video.duration-.05));status('Clip importé · '+video.duration.toFixed(1)+' s.')}else{const img=new Image(),w=waitMedia(img,'load');img.src=assetUrl;await w;source=img;kind='image';status('Image importée.')}update()}
  catch(e){art();update();status(e.message)}finally{lock(false)}
};
by('play').onclick=async()=>{if(playing){stop();return}const seq=++epoch;
  try{if(kind==='video'){await seek(startAt());if(seq!==epoch)return;await video.play()}if(seq!==epoch)return;playing=true;by('play').textContent='Arrêter';const begin=performance.now(),d=duration();
    function f(now){if(seq!==epoch)return;const elapsed=kind==='video'?video.currentTime-startAt():(now-begin)/1000;render(preview,clamp(elapsed/d,0,1));if(elapsed<d-.02&&!(kind==='video'&&video.ended))raf=requestAnimationFrame(f);else stop()}raf=requestAnimationFrame(f)
  }catch(e){stop();status('Aperçu impossible : '+e.message)}};
function imageCopy(c){return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('PNG non créé.')),'image/png'))}
const names=['00-banniere-entiere','01-haut-gauche','02-haut-droite','03-bas-gauche','04-bas-droite'];
function surfaces(){const s=Number(by('quality').value);return [canv(s*2),...Array.from({length:4},()=>canv(s))]}
function split(a){const s=a[1].width;for(let i=0;i<4;i++){const c=a[i+1].getContext('2d',{alpha:false});c.drawImage(a[0],i%2*s,Math.floor(i/2)*s,s,s,0,0,s,s)}}
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?(i>>>1)^0xedb88320:i>>>1;return i>>>0});
function crc(a){let x=-1;for(const b of a)x=(x>>>8)^crcTable[(x^b)&255];return (x^-1)>>>0}
async function zip(files){
  const blocks=[],catalog=[];let offset=0,len=0;
  for(const [name,blob] of files){const n=new TextEncoder().encode(name),data=new Uint8Array(await blob.arrayBuffer()),check=crc(data),h=new DataView(new ArrayBuffer(30+n.length)),d=new DataView(new ArrayBuffer(46+n.length));
    const a=(i,v)=>h.setUint16(i,v,true),b=(i,v)=>h.setUint32(i,v,true),c=(i,v)=>d.setUint16(i,v,true),e=(i,v)=>d.setUint32(i,v,true);
    b(0,0x04034b50);a(4,20);a(6,0x800);a(12,33);b(14,check);b(18,data.length);b(22,data.length);a(26,n.length);new Uint8Array(h.buffer).set(n,30);
    e(0,0x02014b50);c(4,20);c(6,20);c(8,0x800);c(14,33);e(16,check);e(20,data.length);e(24,data.length);c(28,n.length);e(42,offset);new Uint8Array(d.buffer).set(n,46);
    blocks.push(h.buffer,data);catalog.push(d.buffer);offset+=h.byteLength+data.length;len+=d.byteLength;
  }
  const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,len,true);end.setUint32(16,offset,true);return new Blob([...blocks,...catalog,end.buffer],{type:'application/zip'});
}
function download(name,b,css){const a=document.createElement('a'),u=URL.createObjectURL(b);outputUrls.push(u);a.href=u;a.download=name;a.textContent=css?'Télécharger le ZIP':name;if(css)a.className='action';by('output').append(a)}
async function show(blobs,ext){const files=blobs.map((b,i)=>[names[i]+'.'+ext,b]);const pkg=await zip(files);download('jarvis-banniere-'+ext+'.zip',pkg,true);by('output').append(document.createElement('br'));for(const [n,b] of files)download(n,b,false)}
by('png').onclick=async()=>{if(busy)return;stop();clearOutputs();lock(true);status('Préparation des cinq PNG…');try{if(kind==='video')await seek(startAt());const a=surfaces();render(a[0],0,true);split(a);await show(await Promise.all(a.map(imageCopy)),'png');status('PNG prêts : scène entière et quatre carrés.')}catch(e){status('Export impossible : '+e.message)}finally{lock(false)}};
function recorderFor(canvas,format){
  const stream=canvas.captureStream(30);let recorder;
  try{recorder=new MediaRecorder(stream,{mimeType:format,videoBitsPerSecond:canvas.width>1200?12000000:canvas.width>720?8500000:5000000})}catch(e){for(const t of stream.getTracks())t.stop();throw e}
  let done,fail;const chunks=[];const result=new Promise((ok,no)=>{done=ok;fail=no});result.catch(()=>{});
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType||format});blob.size?done(blob):fail(Error('Vidéo vide.'))};
  recorder.onerror=e=>fail(e.error||Error('Encodage vidéo interrompu.'));
  return {recorder,stream,result};
}
by('vid').onclick=async()=>{
  if(busy)return;stop();clearOutputs();
  if(!window.MediaRecorder||!preview.captureStream){status('Export vidéo indisponible ici. Essaie Safari à jour ou Chrome sur ordinateur.');return}
  const formats=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp8','video/webm'].filter(m=>MediaRecorder.isTypeSupported(m));
  if(!formats.length){status('Ce navigateur ne sait pas encoder en MP4 ni WebM.');return}
  const a=surfaces(),packs=[];let ext='';
  const cleanup=()=>{for(const p of packs){if(p.recorder.state!=='inactive')p.recorder.stop();for(const t of p.stream.getTracks())t.stop()}};
  lock(true);status('Encodage en cours. Laisse la page ouverte…');
  try{if(kind==='video')await seek(startAt());render(a[0],0);split(a);
    let usable=false;for(const mime of formats){try{for(const c of a)packs.push(recorderFor(c,mime));for(const p of packs)p.recorder.start();ext=mime.includes('mp4')?'mp4':'webm';usable=true;break}catch(e){cleanup();packs.length=0}}if(!usable)throw Error('Encodage non disponible pour cette taille.');
    const d=duration(),first=startAt();if(kind==='video')await video.play();
    await new Promise((ok,no)=>{const begin=performance.now();let request,timer;const end=e=>{cancelAnimationFrame(request);clearTimeout(timer);e?no(e):ok()};timer=setTimeout(()=>end(Error('Rendu interrompu : garde l’onglet au premier plan.')),(d+4)*1000);
      function tick(now){try{const elapsed=kind==='video'?video.currentTime-first:(now-begin)/1000,t=clamp(elapsed/d,0,1);render(a[0],t);split(a);preview.getContext('2d').drawImage(a[0],0,0,preview.width,preview.height);by('progress').value=t;if(t>=1||(kind==='video'&&video.ended)){end();return}request=requestAnimationFrame(tick)}catch(e){end(e)}}request=requestAnimationFrame(tick)});
    video.pause();for(const p of packs)if(p.recorder.state!=='inactive')p.recorder.stop();
    const clips=await Promise.race([Promise.all(packs.map(p=>p.result)),new Promise((_,no)=>setTimeout(()=>no(Error('Finalisation vidéo trop longue.')),10000))]);
    await show(clips,ext);status((ext==='mp4'?'MP4':'WebM')+' prêts : scène entière et quatre clips muets.');
  }catch(e){status('Export impossible : '+e.message+' Essaie 540 px ou Chrome sur ordinateur.')}finally{video.pause();cleanup();lock(false)}
};
function makePrompt(mode){
  const idea=by('idea').value.trim();
  if(!idea){status('Écris ta description avant de créer le prompt.');by('idea').focus();return ''}
  if(mode==='image')return 'Crée cette image :\n'+idea+'\n\nFormat final : carré 1:1, haute définition. Une seule composition continue qui sera découpée en quatre carrés ; ne dessine pas de grille, de bordures ni de filigrane. N’ajoute aucun nom, titre ou texte non demandé.';
  return 'Anime mon image de référence sur cinq secondes en carré 1:1. Respecte cette description :\n'+idea+'\nGarde la composition, le cadrage et les éventuels textes stables. Un seul plan, pas de grille, pas de transition.';
}
async function copyPrompt(mode){
  const str=makePrompt(mode);if(!str)return;
  const field=by('prompt');field.hidden=false;field.value=str;
  try{await navigator.clipboard.writeText(str);status('Prompt copié.')}catch{field.focus();field.select();status('Prompt prêt à copier.')}
}
by('imagePrompt').onclick=()=>copyPrompt('image');by('videoPrompt').onclick=()=>copyPrompt('video');
by('generateAI').onclick=()=>{
  const str=makePrompt('image');if(!str)return;
  const field=by('prompt');field.hidden=false;field.value=str;
  if(str.length>1800){const tab=window.open('https://chatgpt.com/','_blank','noopener,noreferrer');copyPrompt('image');status('Prompt long : colle-le dans ChatGPT s’il n’est pas prérempli.');return}
  window.open('https://chatgpt.com/?q='+encodeURIComponent(str),'_blank','noopener,noreferrer');
  status('Si ChatGPT ne préremplit pas la demande, copie le prompt ci-dessous.');
};
art();update();
