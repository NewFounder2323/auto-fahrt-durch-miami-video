process.chdir(__dirname);
const {chromium}=require('playwright'),fs=require('fs');
const f=n=>'data:font/woff2;base64,'+fs.readFileSync('../projekt/node_modules/@fontsource/'+n).toString('base64');
const palm=(x,y,s,fl)=>{let L='';[[-150,40],[-135,-25],[-85,-80],[-15,-100],[60,-85],[120,-35],[140,35]].forEach(([a,b])=>{const mx=a*.55,my=b*.55-48;L+=`<path d="M0 0Q${mx} ${my} ${a} ${b}Q${mx*1.02} ${my+34} 0 12Z"/>`});return `<g transform="translate(${x} ${y}) scale(${fl*s} ${s})" fill="#0a0420">${L}<path d="M-9 0Q14 190 -34 420L4 420Q36 190 11 0Z"/></g>`};
const svg=(txt)=>{const dy=txt?0:95,cs=txt?1:1.16;return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><defs>
<style>@font-face{font-family:P;src:url(${f('pacifico/files/pacifico-latin-400-normal.woff2')})}</style>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0630"/><stop offset=".45" stop-color="#4a1272"/><stop offset=".62" stop-color="#c02a86"/></linearGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe45c"/><stop offset=".5" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff2f92"/></linearGradient>
<linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1260"/><stop offset="1" stop-color="#080318"/></linearGradient>
<linearGradient id="car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a5e"/><stop offset=".45" stop-color="#d30f2c"/><stop offset="1" stop-color="#6d0420"/></linearGradient>
<filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><filter id="g2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34"/></filter>
<mask id="m"><rect width="1080" height="1080" fill="#fff"/>${[0,1,2,3,4].map(i=>`<rect x="0" y="${430+i*44+dy}" width="1080" height="${7+i*4}" fill="#000"/>`).join('')}</mask></defs>
<rect width="1080" height="1080" fill="url(#bg)"/>
${[[300,170],[420,95],[690,110],[800,210],[560,60],[230,290],[860,320]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".85"/>`).join('')}
<circle cx="540" cy="${400+dy}" r="262" fill="#ff5a6e" opacity=".6" filter="url(#g2)"/><g mask="url(#m)"><circle cx="540" cy="${400+dy}" r="250" fill="url(#sun)"/></g>
<g fill="#1a0838">${[[120,150,70],[190,95,64],[255,190,58],[770,175,60],[832,110,66],[900,160,80]].map(([x,h,w])=>`<rect x="${x}" y="${620+dy-h}" width="${w}" height="${h+10}"/>`).join('')}</g>
<rect y="${620+dy}" width="1080" height="500" fill="#12062c"/><path d="M500 ${620+dy}L580 ${620+dy}L1150 1080L-70 1080Z" fill="url(#road)"/>
<path d="M500 ${620+dy}L-70 1080M580 ${620+dy}L1150 1080" stroke="#20e6ff" stroke-width="16" filter="url(#g)"/><path d="M500 ${620+dy}L-70 1080M580 ${620+dy}L1150 1080" stroke="#8ff5ff" stroke-width="6"/>
${palm(205,330+dy,.95,1)}${palm(875,330+dy,.95,-1)}
<g transform="translate(540 ${640+dy}) scale(${cs}) translate(-540 -640)">
<ellipse cx="540" cy="745" rx="235" ry="20" fill="#000" opacity=".7"/>
<rect x="335" y="670" width="62" height="78" rx="14" fill="#050308"/><rect x="683" y="670" width="62" height="78" rx="14" fill="#050308"/>
<path d="M405 560L432 480Q436 468 450 468L630 468Q644 468 648 480L675 560Z" fill="#1a0a3a" stroke="#0a0314" stroke-width="12"/>
<circle cx="488" cy="524" r="25" fill="#0a0314"/><circle cx="592" cy="524" r="25" fill="#0a0314"/><rect x="458" y="540" width="60" height="30" rx="12" fill="#f3dfc8"/><rect x="562" y="540" width="60" height="30" rx="12" fill="#f3dfc8"/>
<path d="M330 610Q334 566 392 558L688 558Q746 566 750 610L754 690Q754 716 726 718L354 718Q326 716 326 690Z" fill="url(#car)"/><path d="M372 572Q540 560 708 572" stroke="#ffb0b8" stroke-width="6" fill="none" opacity=".8"/>
<rect x="346" y="608" width="388" height="50" rx="16" fill="#0a0410"/>
<g fill="#ff2038" filter="url(#g)"><rect x="352" y="606" width="124" height="54"/><rect x="604" y="606" width="124" height="54"/></g>
<g fill="#ff5a5a">${[360,400,440,608,648,688].map(x=>`<rect x="${x}" y="618" width="32" height="30" rx="6"/>`).join('')}</g><rect x="484" y="630" width="112" height="6" fill="#ff5a5a"/>
<rect x="484" y="670" width="112" height="36" rx="6" fill="#f6f2ff"/><text x="540" y="698" font-family="Arial" font-weight="900" font-size="28" text-anchor="middle" fill="#2a0a50">NR</text></g>
${txt?`<g font-family="P" text-anchor="middle" font-size="150" transform="rotate(-4 540 880)"><text x="540" y="893" fill="#ff2f92" stroke="#ff2f92" stroke-width="30" stroke-linejoin="round" filter="url(#g)">Night Rides</text><text x="540" y="893" fill="none" stroke="#ff2f92" stroke-width="22" stroke-linejoin="round">Night Rides</text><text x="540" y="893" fill="#fff">Night Rides</text></g>`:''}
</svg>`};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1080}});
for(const [n,t] of [['night-rides-logo',1],['night-rides-icon',0]]){await p.setContent(`<body style="margin:0">${svg(t)}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:`${n}.png`})}
const u=n=>'data:image/png;base64,'+fs.readFileSync(`${n}.png`).toString('base64');
await p.setContent(`<body style="margin:0;background:#fff">${['night-rides-logo','night-rides-icon'].map(n=>[420,110].map(s=>`<img src="${u(n)}" style="width:${s}px;border-radius:50%;margin:20px">`).join('')).join('<br>')}`);await p.screenshot({path:'check.png'});await b.close()})();
