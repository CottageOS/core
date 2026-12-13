// Run with Node 22+ and Chrome. Serves the built file and an isolated fictional home on loopback.
import {createServer} from "node:http";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {readFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
const source=["../cottageos-core.js","fictional.js","exercise.js","signatures.js"].map(f=>readFileSync(new URL(f,import.meta.url),"utf8")).join("\n\n");
const suite=source+`
try {
  const root=document.querySelector("main");
  const result=await exercise(root);
  if(!result.ok)throw Error(result.error);
  const proof=await signatureTest({verifyGrant,verifyPackage,loadPackages,normalize});
  for(const mode of ["light","dark"]){
    const app=document.createElement("cottageos-core"), f=demoHome(mode);
    app.readLocal=()=>null;app.writeLocal=()=>{};
    root.append(app);app.setConfig(f.config);app.hass=f.hass;
    await new Promise(done=>setTimeout(done,100));
    const d=app.shadowRoot;
    if(document.documentElement.scrollWidth>window.innerWidth+1)throw Error("Viewport overflow");
    if(!d.querySelector(".hero h1")||!d.querySelector(".mobile-nav"))throw Error("Shell missing");
    if([...d.querySelectorAll("button")].some(b=>!b.textContent.trim()&&!b.getAttribute("aria-label")&&!b.title))throw Error("Unlabelled button");
    app.remove();
  }
  await fetch("./result",{method:"POST",body:"PASS "+result.count+" interactions, "+proof+", two palettes"});
}catch(error){await fetch("./result",{method:"POST",body:"FAIL "+String(error).slice(0,250)})}
`;
async function verify(width,height){
  const profile=mkdtempSync(join(tmpdir(),"cottageos-preview-"));
  const path="/"+randomUUID()+"/";
  let finish,child,timer;
  const status=new Promise(done=>finish=done);
  const server=createServer((req,res)=>{
    res.setHeader("Cache-Control","no-store");
    if(req.url===path){
      res.setHeader("Content-Type","text/html; charset=utf-8");
      return res.end('<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><main></main><script type="module" src="./fixture.js"></script>');
    }
    if(req.url===path+"fixture.js"){
      res.setHeader("Content-Type","text/javascript; charset=utf-8");
      return res.end(suite);
    }
    if(req.url===path+"result"&&req.method==="POST"){
      let s="";req.setEncoding("utf8");req.on("data",b=>{if(s.length<300)s+=b});
      req.on("end",()=>{res.end("received");finish(s.slice(0,300))});return;
    }
    res.writeHead(404).end();
  });
  try{
    server.listen(0,"127.0.0.1");await once(server,"listening");
    timer=setTimeout(()=>finish("Timed out waiting for browser"),35000);
    child=spawn(process.env.CHROME_BIN||"google-chrome",["--headless","--no-first-run","--disable-background-networking","--disable-gpu","--user-data-dir="+profile,"--window-size="+width+","+height,"http://127.0.0.1:"+server.address().port+path],{stdio:"ignore"});
    child.on("error",e=>finish(String(e)));
    child.on("exit",code=>finish("Chrome exited "+code));
    const message=await status;
    if(!message.startsWith("PASS "))throw Error(width+" × "+height+" "+message);
    console.log(width,height,message);
  }finally{
    clearTimeout(timer);
    if(child?.pid&&child.exitCode===null&&child.signalCode===null){
      const closed=once(child,"close");child.kill();await closed;
    }
    server.closeAllConnections();server.close();
    rmSync(profile,{recursive:true,force:true,maxRetries:4});
  }
}
for(const [width,height] of [[320,740],[390,844],[820,1180],[1024,768],[1440,1140]])await verify(width,height);
