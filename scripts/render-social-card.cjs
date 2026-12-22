const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../qa/social-card.html')).href);
    await page.screenshot({path:path.resolve(__dirname,'../og.jpg'),type:'jpeg',quality:92});
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
