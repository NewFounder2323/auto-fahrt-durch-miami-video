// node run.js setup | heute | still <stadt> | voll <stadt>
const {execFileSync,spawn}=require('child_process'),fs=require('fs'),path=require('path');process.chdir(__dirname);
// Länge: Wunsch des Nutzers seit 28.12.2026: immer genau 1:01 Minuten (61 s, 3660 Bilder).
const SEK=+(process.env.SEK||61);process.env.SEK=String(SEK);
const START='2026-12-27',N=SEK*60,[,,cmd,city]=process.argv;const sh=(c,a,o={})=>execFileSync(c,a,{stdio:'inherit',...o});
const cities=async()=>{const s=fs.readFileSync('cities.js','utf8');return (await import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'))).CITIES};
const run=(...a)=>new Promise(r=>spawn('node',['render.js',...a],{stdio:'inherit'}).on('exit',r));
(async()=>{
if(cmd!=='heute')console.log(`Videolänge: ${SEK} Sekunden, ${N} Bilder`);
if(cmd==='setup')return sh('npm',['install','--no-audit','--no-fund']);
const C=await cities();
if(cmd==='heute'){// Produziert wird am Vorabend: Starts um 18:10, 19:10 und 20:10 Uhr (deutsche Zeit) machen die drei Städte für den nächsten Tag. Am 28.12.2026 waren das London, Berlin, Rio. Zum Testen: ZEIT="2026-12-29 18"
 const [d,h]=(process.env.ZEIT||new Date().toLocaleString('sv-SE',{timeZone:'Europe/Berlin'})).split(/[ :]/),t=Math.round((Date.parse(d)-Date.parse(START))/864e5),platz=+h<19?0:+h<20?1:2,i=2+t*3+platz,l=C.filter(c=>!c.done),w=l[i+1];
 return console.log(l[i]?`${l[i].key} (${l[i].name}), Stadt ${i+1} von ${l.length}. Danach: ${w?w.name:'noch offen'}`:`LISTE ZU ENDE: gebraucht wird Stadt Nr. ${i+1}, es gibt nur ${l.length}. Neue Stadt anhängen.`)}
if(!C.some(c=>c.key===city))throw new Error('Unbekannte Stadt '+city);
if(cmd==='still'){if(await run(city,'still','4,30,50'))throw new Error('Standbilder fehlgeschlagen');const q=t=>`out/${city}/still/t${t}.jpg`;sh('ffmpeg',['-v','error','-y','-i',q(4),'-i',q(30),'-i',q(50),'-filter_complex','hstack=3,scale=1500:-1',`out/${city}/uebersicht.jpg`]);return console.log(`Übersicht: ${path.resolve('out',city,'uebersicht.jpg')}`)}
if(cmd==='voll'){const n=4,k=N/n;let ok=false;for(let v=0;v<3&&!ok;v++)ok=(await Promise.all(Array.from({length:n},(_,i)=>run(city,'teil',String(i*k),String((i+1)*k))))).every(x=>x===0);
 const have=fs.readdirSync(`out/${city}/bilder`).filter(f=>f.endsWith('.jpg')).length;if(!ok||have!==N)throw new Error(`Rendern unvollständig: ${have} von ${N} Bildern`);
 const f=path.resolve('..',`night-rides-${city}.mp4`);sh('ffmpeg',['-v','error','-y','-framerate','60','-i',`out/${city}/bilder/%04d.jpg`,'-c:v','libx264','-preset','medium','-crf','18','-maxrate','20M','-bufsize','32M','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-t',String(SEK),'-movflags','+faststart',f]);
 const y=execFileSync('ffmpeg',['-v','error','-i',f,'-vf','scale=180:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-','-f','null','-'],{maxBuffer:1e8}).toString().match(/YAVG=[\d.]+/g).map(q=>+q.slice(5));let c=0,m=0,w=0;for(let i=31;i<N-46;i++){const d=Math.abs(y[i]-y[i-1]);if(d>2)c++;if(d>m){m=d;w=i}}
 const p=execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height,duration,nb_frames','-of','compact',f]).toString().trim();
 sh('ffmpeg',['-v','error','-y','-i',f,'-vf','fps=1/5,scale=280:-1,tile=7x2','-frames:v','1',`out/${city}/kontrolle.jpg`]);
 console.log(`FERTIG ${f}\n${p}\nHelligkeitssprünge über 2: ${c} (größter ${m.toFixed(2)} bei Bild ${w})\nKontrollbild: ${path.resolve('out',city,'kontrolle.jpg')}`)}
})().catch(e=>{console.error('ABBRUCH',e.message);process.exit(1)});
