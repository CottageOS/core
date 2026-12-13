async function signatureTest(api){
  const {verifyGrant,verifyPackage,loadPackages,normalize}=api,alg={name:"ECDSA",namedCurve:"P-256"};
  const pair=await crypto.subtle.generateKey(alg,true,["sign","verify"]),keys={fixture:await crypto.subtle.exportKey("jwk",pair.publicKey)};
  const enc=v=>new TextEncoder().encode(v);
  const url=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
  const wrap=x=>url(enc(JSON.stringify(x)));
  async function sign(kind,fields){
    const s=wrap({alg:"ES256",kid:"fixture",typ:"CottageOS-"+kind})+"."+wrap({kind,v:1,iss:"cottageos",...fields});
    return s+"."+url(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},pair.privateKey,enc(s)));
  }
  let n=0;
  function ok(v){if(!v)throw Error("Signature test "+n);n++}
  async function reject(p){try{await p}catch{ok(true);return}throw Error("Unexpected acceptance "+n)}
  const installation="a".repeat(32),grant=await sign("grant",{installation,perpetual:true,modules:["orchard","garden"]});
  ok((await verifyGrant(grant,keys,installation)).length===2);
  await reject(verifyGrant(grant,keys,"b".repeat(32)));
  await reject(verifyGrant(grant,{},installation));
  await reject(verifyGrant(grant.slice(0,-8)+"AAAAAAAA",keys,installation));
  const manifest=JSON.stringify({id:"orchard",version:"1.0.0",name:"Orchard",sdk:1,access:"paid",minCore:"0.6.0",minHA:"2026.12.0",requires:[],permissions:["read-selected"],widgets:[{title:"Apples",entity:"sensor.crop"}],routines:[]});
  const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc(manifest))),x=>x.toString(16).padStart(2,"0")).join("");
  const signature=await sign("package",{id:"orchard",version:"1.0.0",sha256});
  ok((await verifyPackage(signature,keys,enc(manifest))).name==="Orchard");
  await reject(verifyPackage(signature,keys,enc(manifest+" ")));
  await reject(verifyGrant(signature,keys,installation));
  const c=normalize({readings:["sensor.crop"],installation}),h={config:{version:"2026.12.0"}};
  ok((await loadPackages(c,h,[{signature,grant,manifest}],keys)).out.length===1);
  ok((await loadPackages(c,h,[{signature,grant:"bad",manifest}],keys)).out.length===0);
  ok((await loadPackages(c,h,[{signature,grant,manifest}])).out.length===0);
  return n+" signature checks passed";
}