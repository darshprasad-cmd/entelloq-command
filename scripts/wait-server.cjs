const url=process.env.ENTELLOQ_QA_URL||'http://127.0.0.1:8766/';
(async()=>{
  const deadline=Date.now()+15000;
  while(Date.now()<deadline){
    try{const response=await fetch(url,{signal:AbortSignal.timeout(1000)});if(response.ok){console.log('Publication server ready');return;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw new Error('Publication server did not become ready: '+url);
})().catch(error=>{console.error(error.message);process.exitCode=1});
