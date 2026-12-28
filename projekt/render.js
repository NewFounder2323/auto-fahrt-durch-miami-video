// node render.js <stadt> still 4,30        -> Standbilder in out/<stadt>/still
// node render.js <stadt> teil <von> <bis>  -> Einzelbilder in out/<stadt>/bilder (überspringt vorhandene)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const [,,city,mode,a,b]=process.argv;const still=mode==='still',dir=path.join(__dirname,'out',city,still?'still':'bilder');
(async()=>{const s=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=path.join(__dirname,u==='/'?'szene.html':u);if(!f.startsWith(__dirname)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'font/woff2'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();let bad=0;
p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text())){bad=1;console.log('FEHLER',m.text().slice(0,600))}});p.on('pageerror',e=>{bad=1;console.log('FEHLER',e.message)});
await p.goto('http://127.0.0.1:'+s.address().port+'/?city='+city+'&sek='+(process.env.SEK||62));await p.waitForFunction('window.ready',null,{timeout:180000});fs.mkdirSync(dir,{recursive:true});
const L=still?a.split(',').map(t=>[+t,'t'+t]):Array.from({length:b-a},(_,i)=>[(+a+i)/60,String(+a+i).padStart(4,'0')]);
for(const [t,n] of L){const o=path.join(dir,n+'.jpg');if(!still&&fs.existsSync(o))continue;const d=await p.evaluate(t=>frame(t,1),t);fs.writeFileSync(o+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.tmp',o)}
await br.close();s.close();process.exit(bad)})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
