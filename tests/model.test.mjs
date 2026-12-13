import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const source=await readFile(new URL("../cottageos-core.js",import.meta.url),"utf8");
const api=new Function("HTMLElement","customElements","window",source.replace(/export \{[^}]+\};/,"return {normalize,buildModel,safePath,localImage,esc,VERSION};"))(class {},{get:()=>undefined,define:()=>{}},{});
function runTests(api,assert) {
const {normalize,buildModel,safePath,localImage,esc}=api;
const cfg=normalize({name:"  Willow House ",favorites:["light.sample","light.sample","sensor.missing","lock.front","<bad>"],modules:[{name:"Energy",path:"/cottage-energy/home"},{name:"Bad",path:"//evil.test"}]});
assert(cfg.name==="Willow House","trim name");
assert(normalize({}).name==="My Home","default home identity");
assert(cfg.favorites.join(",")==="light.sample,sensor.missing","dedupe and allowlist");
assert(cfg.modules.length===1,"reject external navigation");
assert(!safePath("/local/../secret")&&!safePath("javascript:alert(1)"),"unsafe paths rejected");
assert(!localImage("https://example.test/home.jpg")&&!localImage("/api/image.png")&&localImage("/local/home.jpg")==="/local/home.jpg","local images only");
assert(esc('<img src=x onerror="x">')==="&lt;img src=x onerror=&quot;x&quot;&gt;","escape markup");
const hass={areas:{a:{area_id:"a",name:"Kitchen"},b:{area_id:"b",name:"Lounge"}},devices:{d:{id:"d",area_id:"a"}},entities:{one:{entity_id:"light.sample",device_id:"d"},two:{entity_id:"climate.sample",area_id:"b",device_id:"d"},three:{entity_id:"light.hidden",area_id:"a",hidden_by:"user"},four:{entity_id:"switch.sample",area_id:"a"},five:{entity_id:"light.disabled",area_id:"a",disabled_by:"user"}},states:{"light.sample":{state:"on",attributes:{friendly_name:"Lamp"}},"climate.sample":{state:"unavailable"},"light.hidden":{state:"on"},"switch.sample":{state:"on"},"light.disabled":{state:"on"}}};
const m=buildModel(hass,cfg);
assert(m.rooms.length===2&&m.rooms[0].lightsOn===1,"room discovery and active light count");
assert(m.rooms[0].entries.length===1&&m.rooms[1].entries[0].id==="climate.sample","area override, hidden and disabled exclusion");
assert(m.rooms[1].entries[0].missing&&m.rooms[1].entries[0].value==="Unavailable","unavailable not false zero");
assert(m.favorites[1].missing,"missing favorite retained");
assert(buildModel(hass,normalize({areas:["b"]})).rooms.length===1,"explicit room selection");
assert(buildModel(hass,normalize({auto_rooms:false})).rooms.length===0,"discovery disabled");
assert(buildModel({},cfg).favorites.every(e=>e.missing),"graceful missing HA context");
assert(normalize({theme:"invalid",show_attribution:false}).theme==="system","invalid theme fallback");
assert(!normalize({}).show_attribution,"attribution off by default");
}
runTests(api,(ok,label)=>assert.ok(ok,label));
console.log("Core model tests passed");
