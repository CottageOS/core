// Only offer a native edit dialog for an unambiguous, directly stored Core card.
function coreEditPath(view,config){
  const index=view?.index;
  const cards=view?.lovelace?.config?.views?.[index]?.cards;
  if(!Number.isInteger(index)||index<0||!Array.isArray(cards))return null;
  const matches=cards.map((card,i)=>({card,i})).filter(({card})=>card?.type==="custom:cottageos-core"&&JSON.stringify(normalize(card))===JSON.stringify(config));
  return matches.length===1?["views",index,"cards",matches[0].i]:null;
}
const action=(key,label,cls="")=>'<button type="button" data-action="'+esc(key)+'" class="'+cls+'">'+label+'</button>';
const go=(page,label,active)=>'<button data-view="'+esc(page)+'" type="button" '+(active===page?'aria-current="page"':'')+'>'+navIcon(page)+esc(label||labels[page])+'</button>';
const section=(title,body,extra="")=>'<section class="panel"><div class="row"><h2>'+esc(title)+'</h2>'+extra+'</div>'+body+'</section>';
const artImage=(name)=>'<img alt="" width="58" height="58" src="'+ART[name]+'">';
function fictionalHouse(night){return '<img class="pair" alt="" data-scene="'+(night?"night":"day")+'" src="'+WILLOW+'">'}
function painting(c,night){
  const photo=night?(c.night_image||c.image):c.image;
  return '<div class="paint">'+(photo?'<img alt="" style="object-position:'+c.position+'% '+c.vertical+'%;transform-origin:'+c.position+'% '+c.vertical+'%;transform:scale('+c.zoom/100+')" src="'+esc(photo)+'">':fictionalHouse(night))+'</div>';
}
function binBadge(items,c){
  if(!items.length||c.hidden.includes("bins"))return "";
  const first=items[0],same=items.filter(b=>b.next===first.next);
  const tint=["#346342","#305877","#724939","#434b4c","#9b6211","#9b3a31","#70527e"][binColours.indexOf(first.colour)];
  const date=new Intl.DateTimeFormat(c.locale||"en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(Date.parse(first.next));
  return '<aside class="collection"><span class="bin" style="color:'+tint+'">'+navIcon("bin")+'</span><div><small>Next collection · '+esc(date)+'</small><strong>'+esc(same.map(x=>x.name).join(" & "))+'</strong><small>'+esc(same.map(x=>x.colour).join(" / "))+(first.tonight?" · Put out tonight":"")+'</small></div></aside>';
}
function agentStatus(h,c){
  if(!c.agent)return "Choose an agent";
  const state=h.states?.[c.agent];
  if(!present(state)||h.connected===false)return "Agent unavailable";
  if(state.attributes?.supported_features!==0||c.agent==="conversation.home_assistant")return "Requires a conversation-only agent";
  if(!h.user?.is_admin)return "Private to administrators";
  return "Available";
}
function assistantPanel(c,h){
  const status=agentStatus(h,c),ready=status==="Available",name=c.agent?c.assistant_name:"Connect your assistant";
  const seal=c.avatar?'<img alt="" src="'+esc(c.avatar)+'">':'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 32h6m5-6v12m6-20v28m6-36v44m7-37v30m7-26v22m7-16v10m4-5h6" stroke-width="2.6" stroke-linecap="round"/><path d="M45 5v10m-5-5h10M14 44v8m-4-4h8"/></svg>';
  return '<section class="assist panel"><div class="seal">'+seal+'</div><div class="copy"><span>Your household assistant</span><h2>'+esc(name)+'</h2><p>'+esc(ready?c.welcome||"What would you like to ask?":c.agent?status:"Choose a conversation agent in Home Assistant.")+'</p></div><div class="wave" aria-hidden="true">'+Array.from({length:35},(_,i)=>'<i style="height:'+Math.round(4+Math.abs(Math.cos(i*.51)*Math.sin(i*.27))*22)+'px"></i>').join("")+'</div>'+(ready?go("assistant","Open conversation"):h.user?.is_admin?action("edit","Set up assistant","primary"):go("assistant","How it works"))+'</section>';
}
function routinesHTML(c,h,pending,active,edit){
  const items=c.routines.map((r,i)=>({...r,i})).filter(r=>r.visible);
  return section("Quick routines",items.length?'<div class="rituals">'+items.map(r=>{
    const s=h.states?.[r.entity],running=r.entity.startsWith("script.")&&s?.state==="on",enabled=present(s)&&!running&&!pending&&h.connected!==false;
    return '<button type="button" class="ritual" data-run="'+r.i+'" '+(enabled?"":"disabled")+'>'+artImage(r.art)+'<strong>'+esc(r.name||s?.attributes?.friendly_name||r.entity)+'</strong><small>'+esc(running?"Running":!present(s)?"Unavailable":pending===r.entity?"Requesting…":r.description||(r.entity.startsWith("script.")?"Run script":"Apply scene"))+'</small></button>';
  }).join("")+'</div>':'<div class="line"><div class="sample" aria-hidden="true">'+["bed","cosy","book","guest"].map(artImage).join("")+'</div><p>'+(edit?"Choose scenes and scripts to run here.":"No routines selected.")+'</p>'+edit+'</div>',items.length&&!active?go("routines","All routines"):"");
}
function overview(c,h){
  const people=c.people.map(id=>{
    const s=h.states?.[id],name=clean(s?.attributes?.friendly_name,42)||"Member";
    return '<div class="reading"><span class="initial">'+esc(name[0].toUpperCase())+'</span><div>'+esc(name)+'<small>'+(!present(s)?"Unavailable":s.state==="home"?"Home":"Away")+'</small></div></div>';
  });
  return section("At home",'<div class="grid">'+people.join("")+c.readings.map(id=>reading(id,h)).join("")+'</div>');
}
function reading(id,h,title){
  const s=h.states?.[id],a=s?.attributes;
  return '<div class="reading">'+icon("sensor")+'<span>'+esc(title||a?.friendly_name||"Sensor")+'<small>'+esc(present(s)?clean(s.state,40)+" "+clean(a?.unit_of_measurement,12):"Unavailable")+'</small></span></div>';
}
function modulePanel(m,h,c){
  return section(m.name,'<p>'+esc(m.description)+'</p><div class="grid">'+m.widgets.map(w=>reading(w.entity,h,w.title)).join("")+'</div>'+m.routines.map(r=>{
    const index=c.routines.findIndex(x=>x.visible&&x.entity===r.entity);
    return index<0?"":'<button class="ritual" data-run="'+index+'">'+artImage(r.art)+esc(c.routines[index].name||r.entity)+'</button>';
  }).join(""));
}
function discover(mods,errors){
  return section("Discover CottageOS",'<div class="stack"><p>Core is free. Explore what is planned for your home.</p>'+mods.map(m=>go("module-"+m.id,m.name+" · Installed")).join("")+errors.map(e=>'<p>'+esc(e)+'</p>').join("")+'<div class="catalog">'+PLANNED.map(name=>'<article class="module">'+moduleIcon(name)+'<h3>'+name+'</h3><p>'+moduleCopy(name)+'</p><small>Coming soon · requirements to be confirmed</small></article>').join("")+'</div><a href="https://cottageos.com/" target="_blank" rel="noreferrer">CottageOS.com ↗</a></div>');
}
function themeState(c,h,pref,now=new Date()){
  const clock=homeTime(h,now);
  const expired=pref?.until&&(pref.sun!==clock.night||now.getTime()>=pref.until);
  const mode=expired?"system":choose(pref?.mode,["light","dark","system"],c.theme);
  const dark=mode==="system"?clock.night:mode==="dark";
  return {clock:{...clock,night:dark,date:new Intl.DateTimeFormat(c.locale||(h.locale?.language==="en"?"en-GB":h.locale?.language)||"en-GB",{weekday:"long",day:"numeric",month:"long",timeZone:clock.tz}).format(now)},mode,dark,expired};
}
function navigation(c,mods,page,admin){
  const items=keys=>c.nav_order.filter(k=>keys.includes(k)).map(k=>go(k,null,page)).join("");
  return '<div class="row"><h2>Explore your home</h2>'+action("close",navIcon("close")+"<span>Close</span>")+'</div><nav aria-label="Main"><span class="eyebrow">Everyday living</span>'+items(["home","rooms","favourites","routines","weather","assistant"])+(c.modules.length||mods.length?'<span class="eyebrow">Your spaces</span>':"")+mods.map(m=>go("module-"+m.id,m.name,page)).join("")+c.modules.map(m=>'<a class="link" href="'+esc(m.path)+'">'+moduleIcon(m.name)+esc(m.name)+'</a>').join("")+'<span class="eyebrow">CottageOS</span>'+items(["discover","settings"])+(admin?'<a class="link" href="/config/dashboard">Home Assistant settings ↗</a>':"")+'</nav>';
}
function viewData(app,h,c){
  const {clock,dark,mode,expired}=themeState(c,h,app.pref,app.previewTime?.()||new Date());
  if(expired)app.savePref({mode:"system"});
  const page=app._page||"home",admin=!!h.user?.is_admin;
  const today=calendarDay(new Date(),clock.tz),next=collections(c,h,today,clock.tz);
  const weather=weatherSummary(h,c.weather_entity),model=buildModel(page==="rooms"?h:{states:h.states},c);
  const coast=coastalModel(h,c,Date.now(),app._tideHistory||{});
  coast.reference=app.reference;
  const mods=app.mods||[],current=mods.find(m=>page==="module-"+m.id);
  const title=current?.name||labels[page]||"Home";
  const edit=admin?action("edit","Choose routines","primary"):"";
  const empty=admin?action("edit","Choose favourites"):"No favourites selected.";
  const favourites=section("Favourites",model.favorites.length?'<div class="grid">'+model.favorites.slice(0,page==="home"?6:24).map(tile).join("")+'</div>':empty,page==="home"&&model.favorites.length?go("favourites","View all"):"");
  const weatherBlock=()=>weatherHTML(weather,clock,h,c,app._forecast,coast.stale);
  const instruments=()=>c.instruments&&c.dials.some(k=>k!=="tide"||c.tide_entity)?coastalHTML(coast,clock,h,c):"";
  const blocks={
    assistant:()=>assistantPanel(c,h),
    routines:()=>routinesHTML(c,h,app.pending,page==="routines",edit),
    household:()=>c.people.length||c.readings.length?overview(c,h):"",
    favourites:()=>model.favorites.length?favourites:"",
    weather:weatherBlock,instruments,bins:()=>""
  };
  let body="";
  if(page==="home"){
    const views=c.widget_order.filter(k=>!c.hidden.includes(k)).map(k=>{
      try{const html=blocks[k]();return html&&c.compact.includes(k)?'<div class="compact">'+html+'</div>':html}
      catch{return section(labels[k]||"Widget","Information unavailable.")}
    }).join("");
    body='<section class="hero">'+painting(c,dark)+(admin?'<button type="button" data-action="edit" class="square edit" aria-label="Personalise your home image" title="Personalise your home image">'+navIcon("image")+'</button>':"")+
      (weather&&!coast.stale?'<div class="tag">'+icon("weather")+esc(weather.temperature+" · "+weather.condition)+'</div>':"")+
      '<div class="intro"><div class="eyebrow">'+esc(clock.greeting)+'</div><h1>'+esc(c.name)+'</h1>'+(c.greeting?'<p>'+esc(c.greeting)+'</p>':"")+'<div class="navrow">'+go("rooms","Explore home")+go("favourites")+'</div></div>'+binBadge(next,c)+'</section>'+
      (c.reminder&&!c.hidden.includes("bins")&&next[0]?.tonight?'<div class="notice" role="status">Put out tonight · '+esc(next.filter(b=>b.tonight).map(b=>b.name).join(", "))+'</div>':"")+
      '<div class="board">'+views+mods.map(m=>modulePanel(m,h,c)).join("")+'</div>';
  }else if(page==="favourites")body=favourites;
  else if(page==="weather")body='<div class="stack">'+weatherBlock()+instruments()+'</div>';
  else if(page==="routines")body=blocks.routines();
  else if(page==="discover")body=discover(mods,app.errors||[]);
  else if(page==="rooms")body=section("Your rooms",model.rooms.length?'<div class="catalog" '+(c.room_columns?'style="grid-template-columns:repeat(auto-fit,minmax(min(100%,max(225px,'+(100/c.room_columns-2)+'%)),1fr))"':"")+'>'+model.rooms.map(room=>'<section class="module">'+icon(room.icon)+'<h3>'+esc(room.name)+'</h3>'+(room.entries.map(tile).join("")||"<small>No matching devices</small>")+'</section>').join("")+'</div>':"No rooms selected.");
  else if(page==="assistant")body=app.chatView();
  else if(current)body=modulePanel(current,h,c);
  else body=section("Settings",'<div class="stack"><h3>'+esc(c.name)+'</h3><p>Appearance applies here for your Home Assistant user on this device.</p><div class="tools">'+action("appearance","Appearance")+(admin?action("edit","Personalise home","primary"):"")+(typeof app.requestFullscreen==="function"?action("full","Toggle full screen"):"")+'</div><small>'+esc(clock.tz||"Device time")+' · '+esc(c.locale||h.locale?.language||"en-GB")+'</small>'+(c.bins.length?'<h3>Collections</h3>'+(next.map(b=>'<p>'+esc(b.name+" · "+b.next)+'</p>').join("")||"No upcoming dates"):"")+(admin?'<a href="/config/dashboard">Home Assistant settings ↗</a>':"")+'</div>');
  const mark=c.show_attribution?'<span class="mark">'+LOGOS[dark?"dark":"light"]+'</span><span class="symbol">'+LOGOS[dark?"compactDark":"compact"]+'</span>':"";
  const nav='<button class="square" data-action="menu" aria-label="Open CottageOS navigation">'+navIcon("menu")+'</button>';
  const appearance='<button data-action="appearance" aria-label="Appearance, '+({system:"Automatic",light:"Day",dark:"Night"})[mode]+'">'+navIcon(dark?"night":"day")+'<span class="mode-label">'+({system:"Auto",light:"Day",dark:"Night"})[mode]+'</span></button>';
  return '<div class="shell '+(dark?"night ":"")+c.material+'" style="'+cssTokens(dark?"dark":"light",c.accent)+'"><div class="wrap"><header class="head"><div class="tools">'+nav+mark+'</div><div class="heading" role="heading" aria-level="2" tabindex="-1">'+esc(title)+'</div><div class="tools"><div class="date"><b>'+esc(clock.time)+'</b><small>'+esc(clock.date)+'</small></div>'+appearance+'<button class="square" data-view="settings" aria-label="Settings">'+navIcon("settings")+'</button></div></header>'+
   (h.connected===false?'<div class="notice" role="alert">Home Assistant disconnected. Readings may be out of date.</div>':"")+
   (!c.setup_complete&&admin?'<div class="notice">'+action("edit","Finish setup")+'</div>':"")+
   '<div class="notice" role="status" aria-live="polite">'+esc(app.note)+'</div><main tabindex="-1">'+body+'</main><footer class="foot"><span>'+esc(c.name)+'</span>'+(c.show_attribution?'<span>Powered by CottageOS · '+VERSION+'</span>':"")+'</footer><nav aria-label="Shortcuts" class="mobile-nav">'+["home","routines","weather","assistant"].map(k=>go(k,k==="routines"?"Routines":labels[k],page)).join("")+action("menu",navIcon("menu")+"More")+'</nav><dialog aria-label="CottageOS"></dialog></div></div>';
}
