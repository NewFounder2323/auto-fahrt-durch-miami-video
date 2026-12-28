const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const [,,mode,a,b,step,sub]=process.argv;
(async()=>{const s=http.createServer((q,r)=>{const f=path.join(__dirname,q.url=='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('html')?'text/html':'font/woff2'});fs.createReadStream(f).pipe(r)}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();p.on('console',m=>['error','warning'].includes(m.type())&&!/ReadPixels/.test(m.text())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack));
await p.goto('http://localhost:'+s.address().port+'/');await p.waitForFunction('window.ready',null,{timeout:120000});fs.mkdirSync(mode,{recursive:true});
const l=mode=='test'?a.split(',').map(Number):null;const fr=l?l.map(t=>[t,'t'+t]):[];if(!l)for(let i=+a;i<+b;i+=+step)fr.push([i/60,String(i).padStart(4,'0')]);
for(const [t,n] of fr){const o=`${mode}/${n}.jpg`;if(!l&&fs.existsSync(o))continue;const k=Date.now();const d=await p.evaluate(([t,n])=>frame(t,n),[t,+(l?1:sub)]);fs.writeFileSync(o,Buffer.from(d.split(',')[1],'base64'));if(l)console.log(t,Date.now()-k+'ms')}
if(l)console.log(JSON.stringify(await p.evaluate(()=>info())));await br.close();s.close()})().catch(e=>{console.log(e);process.exit(1)});
