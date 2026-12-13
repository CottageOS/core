import {readFileSync} from "node:fs";
import {strict as assert} from "node:assert";
import {createHash} from "node:crypto";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const meta=JSON.parse(read("hacs.json"));
assert.equal(meta.name,"CottageOS Core");
assert.equal(meta.filename,"cottageos-core.js");
assert.equal(meta.content_in_root,true);
assert.equal(meta.homeassistant,"2026.12.0");
const source=read(meta.filename);
assert.ok(source.includes('const VERSION = "0.6.0-alpha.1"'));
assert.ok(source.includes('ll-strategy-dashboard-cottageos'));
assert.ok(source.includes('customElements.define("cottageos-core",'));
assert.ok(!/(^|\n)\s*import\b|\beval\(|new Function\(|document\.cookie|sendBeacon\(|BEGIN [A-Z ]*PRIVATE KEY|sk_live_|whsec_/.test(source));
assert.ok(!/\b(?:demoHome|signatureTest|exercise)\(/.test(source));
assert.ok(Buffer.byteLength(source)<2300000,"Review Core download budget");
for(const key of ["materials","landscapes","rituals","willow"]){
  const item=JSON.parse(read("src/"+key+".json"));
  for(const image of typeof item==="string"?[item]:Object.values(item)){
    assert.match(image,/^data:image\/(jpeg|png|webp|avif);base64,[a-zA-Z0-9+/]+=*$/);
    assert.ok(source.includes(image));
  }
}
console.log("Local package checks passed",createHash("sha256").update(source).digest("hex"));
