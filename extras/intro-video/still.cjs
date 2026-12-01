const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+require('path').join(__dirname,'intro.html'));
await p.evaluate(()=>{const {el}=buildIntro();el.classList.add('go');getComputedStyle(el).opacity;const a=document.getAnimations();a.forEach(x=>{x.pause();x.currentTime=3900;});});
await p.screenshot({path:'/tmp/f/still.png',clip:{x:640,y:140,width:640,height:700}});await b.close();})();
