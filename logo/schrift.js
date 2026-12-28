process.chdir(__dirname);
const {chromium}=require('playwright'),fs=require('fs');
const font=fs.readFileSync('../projekt/node_modules/@fontsource/pacifico/files/pacifico-latin-400-normal.woff2').toString('base64');
const t=a=>`<text x="1000" y="440" ${a}>Night Rides</text>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="800"><defs><style>@font-face{font-family:P;src:url(data:font/woff2;base64,${font})}</style><filter id="g" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="28"/></filter></defs><g font-family="P" font-size="300" text-anchor="middle" stroke-linejoin="round" transform="rotate(-4 1000 400)">${t('fill="#ff2f92" stroke="#ff2f92" stroke-width="56" filter="url(#g)"')}${t('fill="#ff2f92" stroke="#ff2f92" stroke-width="42"')}${t('fill="#fff"')}</g></svg>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2000,height:800}});await p.setContent(`<body style="margin:0;background:transparent">${svg}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'night-rides-schrift.png',omitBackground:true});
const u='data:image/png;base64,'+fs.readFileSync('night-rides-schrift.png').toString('base64');
await p.setContent(`<body style="margin:0">${['#111','#fff'].map(c=>`<img src="${u}" style="width:1000px;background:${c}">`).join('')}`);await p.screenshot({path:'check.png',clip:{x:0,y:0,width:2000,height:400}});await b.close()})();
