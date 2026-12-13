// SDK v1 is data-only. Signatures authorise metadata, never script execution.
const versionTuple=v=>typeof v==="string"&&/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v)?v.split(".").map(Number):null;
function meets(v,min){
  const a=versionTuple(v),b=versionTuple(min);
  if(!a||!b)return false;
  for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];
  return true;
}
function validateModule(m,env){
  if(!m||m.sdk!==1||typeof m.id!=="string"||!/^([a-z][a-z0-9-]{1,32})$/.test(m.id)||!clean(m.name)||!versionTuple(m.version)
    ||pages.includes(m.id)||!["paid","free"].includes(m.access))return "Invalid manifest";
  if(!meets(env.core,m.minCore)||!meets(env.ha,m.minHA))return "Incompatible version";
  if(!Array.isArray(m.requires)||m.requires.some(x=>typeof x!=="string"||!env.integrations.includes(x)))return "Missing integration";
  if(!Array.isArray(m.permissions)||m.permissions.some(x=>!["read-selected","routine-confirm"].includes(x)))return "Invalid permissions";
  if(!Array.isArray(m.widgets)||m.widgets.length>6||!m.widgets.every(w=>w&&clean(w.title)&&sensor(w.entity)&&m.permissions.includes("read-selected")))return "Invalid widget";
  if(!Array.isArray(m.routines)||m.routines.length>6||m.routines.some(x=>!x||!entity(x.entity,/^(scene|script)\./)||!m.permissions.includes("routine-confirm")))return "Invalid routine";
  if(m.widgets.some(w=>!env.selected.includes(w.entity))||m.routines.some(x=>!env.selected.includes(x.entity)))return "Choose entities first";
  if(m.access==="paid"&&!env.grants.includes(m.id))return "Activation required";
  return "";
}
function registry(env){
  const entries=new Map();
  return {
    add(manifest){
      const error=validateModule(manifest,env);
      if(error||entries.has(manifest.id))return error||"Already installed";
      const m=JSON.parse(JSON.stringify(manifest));
      entries.set(m.id,{id:m.id,name:clean(m.name,50),version:m.version,description:clean(m.description,160),
        widgets:m.widgets.map(w=>({title:clean(w.title,64),entity:w.entity})),routines:preferences(m).routines});
      return "Ready";
    },
    remove:id=>entries.delete(id),
    values:()=>[...entries.values()]
  };
}
const utf8=s=>new TextEncoder().encode(s);
function unpack(s){
  if(typeof s!=="string"||s.length>24576||!/^[a-zA-Z0-9_-]+$/.test(s))throw Error("Invalid encoding");
  const bin=atob(s.replaceAll("-","+").replaceAll("_","/"));
  if(btoa(bin).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"")!==s)throw Error("Non-canonical encoding");
  return Uint8Array.from(bin,c=>c.charCodeAt(0));
}
async function verifyDocument(jws,keys,kind){
  if(typeof jws!=="string"||jws.length>32768)throw Error("Invalid document");
  const parts=jws.split("."),parse=s=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(unpack(s)));
  if(parts.length!==3)throw Error("Invalid envelope");
  const [a,b,c]=parts,head=parse(a);
  if(head?.alg!=="ES256"||head.typ!=="CottageOS-"+kind||typeof head.kid!=="string"||!Object.hasOwn(keys,head.kid)||Object.keys(head).length!==3)throw Error("Unknown signing key");
  const key=await crypto.subtle.importKey("jwk",keys[head.kid],{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  if(!await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,unpack(c),utf8(a+"."+b)))throw Error("Invalid signature");
  const payload=parse(b);
  if(payload?.v!==1||payload.iss!=="cottageos"||payload.kind!==kind)throw Error("Invalid payload");
  return payload;
}
async function verifyGrant(token,keys,installation){
  const p=await verifyDocument(token,keys,"grant");
  if(!/^[a-f0-9]{32}$/.test(installation)||p.installation!==installation||p.perpetual!==true||!Array.isArray(p.modules)||!p.modules.length||p.modules.some(id=>typeof id!=="string"||!/^[a-z][a-z0-9-]{1,32}$/.test(id)))throw Error("Invalid grant");
  return p.modules;
}
async function verifyPackage(token,keys,bytes){
  const p=await verifyDocument(token,keys,"package");
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(p.sha256!==digest||bytes.byteLength>16384)throw Error("Package mismatch");
  const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  if(data.id!==p.id||data.version!==p.version)throw Error("Manifest mismatch");
  return data;
}
// A shipping build must pin independent production public keys. No development trust anchor.
const publisherKeys=Object.freeze({});
async function loadPackages(c,h,packages,keys=publisherKeys){
  const selected=[...c.readings,...c.routines.filter(x=>x.visible).map(x=>x.entity)],out=[],errors=[];
  for(const p of (Array.isArray(packages)?packages:[]).slice(0,12)){
    try{
      const manifest=await verifyPackage(p.signature,keys,utf8(p.manifest));
      const grants=manifest.access==="free"?[]:await verifyGrant(p.grant,keys,c.installation);
      const reg=registry({core:VERSION.split("-")[0],ha:h.config?.version,integrations:h.config?.components||[],grants,selected});
      const status=reg.add(manifest);
      if(status!=="Ready")throw Error(status);
      if(!out.some(m=>m.id===manifest.id))out.push(...reg.values());
    }catch{errors.push("A module is unavailable. Check its signature, compatibility, permissions and licence.")}
  }
  return {out,errors};
}