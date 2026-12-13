async function exercise(host,tag="cottageos-core",editorTag="cottageos-core-editor"){
 const lines=[],check=(v,name)=>{if(!v)throw Error(name);lines.push(name)},wait=()=>new Promise(r=>setTimeout(r,20));
 const app=document.createElement(tag),f=demoHome("light"),d=app.shadowRoot;
 app.readLocal=()=>null;app.writeLocal=()=>{};
 // Hold the route inside the fixture without changing the host dashboard URL.
 app.go=id=>{app._page=id;app.dialog()?.close();app.render(true)};
 const tap=sel=>{const b=d.querySelector(sel);if(!b)throw Error("Missing "+sel);b.click()};
 const start=performance.now();
 try{
 host.append(app);app.setConfig({name:"Fictional home"});app.hass={states:{},user:{id:"test"}};
 check(d.querySelector("h1")?.textContent==="Fictional home","Fresh home");
 check(!d.querySelector(".edit"),"Ordinary user");
 check(!d.querySelector(".chat"),"Assistant opt-in");
 app.setConfig(f.config);app.hass=f.hass;await wait();
 check(d.querySelectorAll(".instrument-face").length===4,"Four dials");
 check(d.querySelectorAll(".forecast-strip img").length===4,"Forecast");
 check(d.querySelector(".collection"),"Tomorrow");
 check(d.querySelectorAll(".ritual").length===5,"Five routines");
 tap('[data-action="menu"]');check(app.dialog().open,"Open drawer");
 tap('dialog [data-view="weather"]');check(app._page==="weather","Weather page");await wait();
 tap('[data-action="pressure"]');tap('[data-action="now"]');check(app.reference===1016.7,"Reference hand");await wait();
 app.go("home");tap('[data-action="appearance"]');tap('[data-mode="dark"]');check(d.querySelector(".shell.night"),"Night mode");await wait();
 tap('[data-action="appearance"]');tap('[data-mode="system"]');check(!d.querySelector(".shell.night"),"Sun mode");await wait();
 tap('[data-run="0"]');check(!f.calls.length,"Requires confirmation");
 tap('[data-action="confirm"]');await wait();check(f.calls.length===1&&app.note.includes("unconfirmed"),"Mock scene receipt");
 app.go("assistant");tap('[data-action="consent"]');await wait();check(app.consented,"Agent discovery");
 const input=d.querySelector("textarea");input.value="Sample";input.form.requestSubmit();await wait();
 check(d.textContent.includes("A fictional response."),"Mock conversation");
 tap('[data-action="clear"]');check(!app.history.length,"Clear text");
 f.hass.states["conversation.garden"].attributes.supported_features=1;
 await app.ask("This must never leave");check(f.calls.length===2,"Control blocked");
 app.go("home");app.hass={...f.hass,connected:false};check(d.textContent.includes("disconnected"),"Offline");
 const many={...f.hass,states:{...f.hass.states}};
 for(let i=0;i<800;i++)many.states["sensor.reading_"+i]={state:"2"};
 app.hass=many;
 const first=d.querySelector("h1"),at=performance.now();for(let i=0;i<200;i++)app.hass=many;
 check(first===d.querySelector("h1"),"No unrelated repaint");const ms=Math.round(performance.now()-at);
 app.setConfig({...f.config,name:'<b>Not HTML</b>'+" Long home".repeat(10),tide_entity:""});
 check(!d.querySelector("h1 b"),"Escaping");
 check(d.querySelectorAll(".instrument-face").length===3,"Inland");
 check(app.scrollWidth<=app.clientWidth+1,"Responsive width");
 app.remove();const ed=document.createElement(editorTag);host.append(ed);ed.hass=f.hass;ed.setConfig({...f.config,unknown:"preserved"});let saved;
 ed.addEventListener("config-changed",e=>saved=e.detail.config);
 for(let i=0;i<10;i++){const form=ed.shadowRoot.querySelector("form");if(ed._step!==i)throw Error("Step "+i);let trouble="";const original=form.onsubmit;form.onsubmit=e=>{try{return original(e)}catch(err){trouble=String(err)+" "+String(err.stack).slice(0,470)}};form.requestSubmit();if(trouble)throw Error(trouble);if(ed._step===i&&i<9)throw Error("Step "+i+" failed · "+(form.querySelector("[role=status]")?.textContent||"no message")+" · valid "+form.checkValidity()+" · "+[...form.elements].map(x=>x.name).join("/"))}
 check(saved?.setup_complete,"Ten-step save");
 check(saved?.unknown==="preserved"&&saved?.routines.length===5&&saved?.favorites.length===2,"Retained options");ed.remove();
 return {ok:true,count:lines.length,ms,total:Math.round(performance.now()-start),lines};
 }catch(e){return {ok:false,count:lines.length,error:String(e).slice(0,600),lines}}
 finally{host.replaceChildren()}
}