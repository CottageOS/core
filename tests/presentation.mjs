import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const read=path=>readFileSync(new URL(path,import.meta.url),"utf8");
const code=read("../cottageos-core.js").replace(/export \{[^}]+\};/,"")+read("fictional.js");
const ui=new Function("window","HTMLElement","customElements",code+";return {viewData,normalize,BRAND,ratio,demoHome,CottageOSCore,pages}")({},class{},{get:()=>true});
const expected="button button button main section img button h1 button button aside section h2 button section h2 button button img button img button img button img button img section h2 section h2 button button button section h2 section h2 button button button footer nav button button button button button dialog";
for(const mode of ["light","dark"]){
  const {config,hass}=ui.demoHome(mode);
  const c=ui.normalize(config);
  const shell=ui.viewData({},hass,c);
  const names=Array.from(shell.matchAll(/<(section|button|img|nav|dialog|h1|h2|aside|footer|main)\b/g),m=>m[1]);
  assert.equal(names.join(" "),expected);
  assert.equal(shell.includes('class="shell night'),mode==="dark");
  assert.equal(shell.includes("Willow House"),true);
  assert.equal(shell.includes("Recycling"),true);
  assert.equal(shell.includes("Unavailable"),false);
  const b=ui.BRAND[mode];
  for(const x of ["text","text-muted","focus","success","warning","danger","info","brand-primary"]){
    for(const k of ["bg","surface","surface-muted"])assert.ok(ui.ratio(b[x],b[k])>=4.5,mode+" "+x+" "+k);
  }
  assert.ok(ui.ratio(b["brand-primary"],b["on-primary"])>=4.5);
  const hostile='"><img src=x onerror=alert(1)>';
  const input=ui.normalize({...config,name:hostile,greeting:hostile,assistant_name:hostile,welcome:hostile,avatar:"//example.invalid/bad.png",image:"/local/../x.png",routines:[{entity:"scene.routine_0",name:hostile,description:hostile}]});
  for(const entity of Object.values(hass.states))entity.attributes.friendly_name=hostile;
  for(const page of ui.pages){
    const app={_page:page,_hass:hass,_cfg:input,history:[["You",hostile]],consented:true,chatView:ui.CottageOSCore.prototype.chatView};
    const result=ui.viewData(app,hass,input);
    assert.ok(!result.includes("<img src=x"));
    assert.ok(!result.includes("//example.invalid/"));
    assert.ok(!result.includes("/local/../"));
  }
}
console.log("Shell structure, palette pairs and hostile labels passed");
