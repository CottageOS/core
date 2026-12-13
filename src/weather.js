function homeTime(hass,now=new Date()){
  let tz=hass?.config?.time_zone;
  try{new Intl.DateTimeFormat("en-GB",{timeZone:tz}).format(now);}catch{tz=undefined;}
  const hour=Number(new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:tz}).format(now));
  return {tz,hour,greeting:hour<12?"Good morning":hour<18?"Good afternoon":"Good evening",night:hass?.states?.["sun.sun"]?.state==="below_horizon"||(hass?.states?.["sun.sun"]?.state!=="above_horizon"&&(hour<6||hour>=18)),date:new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",timeZone:tz}).format(now),time:new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:tz}).format(now)};
}
function weatherSummary(hass,entity){
  const s=entity?hass?.states?.[entity]:null;
  if(!s||["unknown","unavailable"].includes(s.state))return null;
  const n=s.attributes?.temperature,unit=clean(s.attributes?.temperature_unit,10);
  const labels={partlycloudy:"Partly cloudy",clear_night:"Clear night","clear-night":"Clear night",sunny:"Sunny",cloudy:"Cloudy",rainy:"Rain",pouring:"Heavy rain",snowy:"Snow",fog:"Fog",windy:"Windy","windy-variant":"Windy",lightning:"Thunderstorms","lightning-rainy":"Thunderstorms",hail:"Hail","snowy-rainy":"Sleet"};
  return {temperature:typeof n==="number"&&Number.isFinite(n)&&unit?String(Math.round(n*10)/10)+unit:"",condition:labels[s.state]||clean(s.state,40).replaceAll("_"," ").replaceAll("-"," ")};
}

const finite=v=>(typeof v==="number"||typeof v==="string"&&v.trim()!=="")&&Number.isFinite(Number(v))?Number(v):null;
const present=s=>!!s&&!["unknown","unavailable",""].includes(s.state);
const freshReading=(s,now,age)=>{const t=Date.parse(s?.last_reported||s?.last_updated);return present(s)&&Number.isFinite(t)&&t<=now+300000&&now-t<=age;};
function tideIds(id){if(!/^sensor\.[a-z0-9_]+_tide$/.test(id||""))return {};const base=id.slice(0,-5);return {high:base+"_next_high_tide",low:base+"_next_low_tide",height:base+"_tide_height"};}
function mappedTides(c){const defaults=tideIds(c.tide_entity);return {high:c.tide_high||defaults.high,low:c.tide_low||defaults.low,height:c.tide_height||defaults.height}}
function coastalModel(h,c,now=Date.now(),history={}){
 const states=h.states??{},w=states[c.weather_entity],a=freshReading(w,now,10800000)?w.attributes??{}:{};
 const factor={hPa:1,mbar:1,mb:1,Pa:.01,kPa:10,inHg:33.86389,mmHg:1.333224}[a.pressure_unit],raw=finite(a.pressure),p=raw!==null&&factor?raw*factor:null;
 const b=finite(a.wind_bearing),speed=finite(a.wind_speed),gust=finite(a.wind_gust_speed),bearing=b!==null&&b>=0&&b<=360?b%360:null;
 const tide=states[c.tide_entity],ids=mappedTides(c),valid=freshReading(tide,now,15*3600000)&&["rising","falling"].includes(tide.state),turns=new Map();
 const add=(time,type,height)=>{const t=Date.parse(time);if(Number.isFinite(t)&&["high","low"].includes(type))turns.set(type+t,{t,type,height:finite(height)});};
 if(valid){for(const v of Array.isArray(tide.attributes?.upcoming)?tide.attributes.upcoming:[])if(v)add(v.time,v.type,v.height_m);
 for(const type of ["high","low"]){const row=states[ids[type]];if(freshReading(row,now,15*3600000))add(row.state,type,row.attributes?.height_m);for(const row of history[ids[type]]||[]){const v=row.s??row.state;if(Date.parse(v)<=now)add(v,type,row.a?.height_m??row.attributes?.height_m);}}}
 const all=[...turns.values()].sort((a,b)=>a.t-b.t),upcoming=all.filter(v=>v.t>now),before=all.filter(v=>v.t<=now).pop(),after=upcoming[0];
 const cycle=before&&after&&before.type!==after.type&&after.t-before.t<12*3600000&&(before.type==='low')===(tide.state==='rising');
 const angle=cycle?Math.round(((before.type==="low"?180:0)+180*(now-before.t)/(after.t-before.t))*10)/10:null;
 const heightRow=states[ids.height],height=freshReading(heightRow,now,3600000)?finite(heightRow.state):null;
 return {p,bearing,speed:speed!==null&&speed>=0?speed:null,gust:gust!==null&&gust>=0?gust:null,windUnit:clean(a.wind_speed_unit,12),stale:present(w)&&!freshReading(w,now,10800000),tideConfigured:!!c.tide_entity,direction:cycle?(before.type==="low"?"Rising":"Falling"):valid?(tide.state==="rising"?"Rising":"Falling"):null,angle,height,heightUnit:clean(heightRow?.attributes?.unit_of_measurement,12),upcoming:upcoming.slice(0,6)};
}
const rose=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
function dial(kind,value,clock){
 const polar=(angle,r)=>[120+Math.sin(angle*Math.PI/180)*r,120-Math.cos(angle*Math.PI/180)*r];
 const point=(angle,r)=>polar(angle,r).map(n=>n.toFixed(2)).join(" ");
 const tick=(angle,major)=>'<path d="M'+point(angle,major?79:85)+'L'+point(angle,92)+'" stroke="#54452F" stroke-width="'+(major?1.9:.8)+'"/>';
 const label=(angle,r,v)=>{const [x,y]=polar(angle,r);return '<text x="'+x.toFixed(2)+'" y="'+(y+4).toFixed(2)+'" text-anchor="middle" font-family="Georgia,serif" font-size="12" fill="#403426">'+esc(v)+'</text>';};
 let markings="",hands="",title="",angle=null;
 const hand=(a,len=72,width=3,color="#483D2E")=>Number.isFinite(a)?'<g class="hand" transform="rotate('+a.toFixed(3)+' 120 120)"><path d="M120 '+(120-len)+'L'+(120+width)+' 122L123 138H117L'+(120-width)+' 122Z" fill="'+color+'" stroke="#2C241A" stroke-width=".8"/></g>':"";
 if(kind==="pressure"){title="BAROMETER";for(let i=0;i<=24;i++)markings+=tick(-135+i*11.25,i%4===0);for(let i=0;i<=6;i++)markings+=label(-135+i*45,68,950+i*20);if(value.p!==null&&value.p>=950&&value.p<=1070)angle=-135+(value.p-950)*270/120;hands=(value.reference>=950&&value.reference<=1070?hand(-135+(value.reference-950)*2.25,80,2,'#c8953e'):'')+hand(angle);markings+='<text x="120" y="173" text-anchor="middle" font-size="11" fill="#625442">hPa</text>';}
 if(kind==="tide"){title="";for(let i=0;i<48;i++)markings+=tick(i*7.5,i%4===0);markings+=label(0,69,"HIGH")+label(90,55,"FALLING")+label(180,69,"LOW")+label(270,55,"RISING");markings+='<g stroke="#917244" fill="none" stroke-width="1.4"><path d="M103 88q4 5 8 0t8 0 8 0 8 0M103 94q4 5 8 0t8 0 8 0 8 0"/><path d="M98 149L119 131V149ZM122 131L139 149H122ZM94 153h49l-7 6h-32z"/></g>';hands=hand(value.angle);}
 if(kind==="wind"){title="";for(let i=0;i<48;i++)markings+=tick(i*7.5,i%4===0);for(let i=0;i<8;i++)markings+=label(i*45,69,rose[i*2]);hands=hand(value.bearing,73,4,"#8A4E35");markings+='<path d="M120 74L129 111L166 120L129 129L120 166L111 129L74 120L111 111Z" fill="#A99976" opacity=".38"/>';}
 if(kind==="clock"){title="";for(let i=0;i<60;i++)markings+=tick(i*6,i%5===0);for(let i=1;i<=12;i++)markings+=label(i*30,69,i);const [hh,mm]=clock.time.split(":").map(Number);markings+='<path d="M106 145h28M114 149h12" stroke="#917244"/>';hands=hand((hh%12)*30+mm*.5,42,4)+hand(mm*6,73,2.5);}
 return '<svg class="instrument-face" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="rim-'+kind+'" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#715027"/><stop offset=".18" stop-color="#F4DB9B"/><stop offset=".36" stop-color="#A57536"/><stop offset=".5" stop-color="#F1D08A"/><stop offset=".77" stop-color="#80602E"/><stop offset="1" stop-color="#D3AE66"/></linearGradient><radialGradient id="face-'+kind+'"><stop stop-color="#FCF2D6"/><stop offset=".75" stop-color="#E9D9B5"/><stop offset="1" stop-color="#BD9F6C"/></radialGradient></defs><circle cx="120" cy="122" r="115" fill="#30261D"/><circle cx="120" cy="120" r="113" fill="url(#rim-'+kind+')" stroke="#80602E" stroke-width="2"/><circle cx="120" cy="120" r="105" fill="none" stroke="#F5D99C" stroke-width="2"/><circle cx="120" cy="120" r="99" fill="url(#face-'+kind+')" stroke="#5A411F" stroke-width="3"/><circle cx="120" cy="120" r="94" fill="none" stroke="#9D8051" stroke-width=".8"/>'+markings+'<text x="120" y="84" text-anchor="middle" font-family="Georgia,serif" font-size="9" letter-spacing=".8" fill="#493925">'+title+'</text>'+hands+'<circle cx="120" cy="120" r="6" fill="url(#rim-'+kind+')" stroke="#6C5029"/></svg>';
}
function coastalHTML(m,clock,h,c){
 const tz=h.config?.time_zone;const turnTime=t=>{try{return new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",weekday:"short",timeZone:tz}).format(t);}catch{return new Date(t).toLocaleString();}};
 const readings=(kind,heading,value,detail)=>!c.dials.includes(kind)?"":'<article class="instrument">'+(kind==="clock"?dial(kind,m,clock):'<button type="button" class="glass" aria-label="'+heading+' details" data-action="'+kind+'">'+dial(kind,m,clock)+'</button>')+'<div class="instrument-reading"><h3>'+heading+'</h3><strong>'+esc(value)+'</strong><small>'+esc(detail)+'</small></div></article>';
 const turn=type=>m.upcoming.find(v=>v.type===type);
 const high=turn("high"),low=turn("low");
 const p=m.p===null?(m.stale?"Reading stale":"Unavailable"):m.p.toFixed(1)+" hPa";
 const wind=m.bearing===null?"Unavailable":rose[Math.round(m.bearing/22.5)%16]+" · "+Math.round(m.bearing)+"°";
 const tide=m.direction?m.direction+(m.height===null?"":" · "+m.height.toFixed(2)+(m.heightUnit?" "+m.heightUnit:"")):"Unavailable";
 const tideMarkup=m.tideConfigured?readings("tide","Tide clock",tide,"High "+(high?turnTime(high.t):"—")+" · Low "+(low?turnTime(low.t):"—")+(m.angle===null&&m.direction?" · waiting for previous turn":"")):"";
 const table=c.dials.includes("tide")&&m.tideConfigured?'<details class="tide-table"><summary>Upcoming tide predictions</summary>'+(m.upcoming.length?m.upcoming.map(t=>'<div><span>'+esc(turnTime(t.t))+'</span><strong>'+esc(t.type==="high"?"High tide":"Low tide")+'</strong><span>'+esc(t.height===null?"—":t.height.toFixed(2)+" m")+'</span></div>').join(""):'<p>No upcoming tide predictions available.</p>')+'<small>Predictions are unsuitable for marine navigation.</small></details>':"";
 return '<section class="coastal panel"><div class="panel-heading"><h2>'+(m.tideConfigured&&c.dials.includes("tide")?"Coastal instruments":"Weather instruments")+'</h2><span class="eyebrow">Local time &amp; conditions</span></div><div class="instrument-board">'+readings("pressure","Barometer",p,m.p!==null&&(m.p<950||m.p>1070)?"Beyond dial range":m.reference&&m.p!==null?"Since setting "+(m.p-m.reference).toFixed(1)+" hPa":"Tap the glass")+tideMarkup+readings("wind","Wind compass",wind,m.speed===null?"Speed unavailable":m.speed.toFixed(1)+(m.windUnit?" "+m.windUnit:"")+(m.gust===null?"":" · gust "+m.gust.toFixed(1)))+readings("clock","Local time",clock.time,clock.date)+'</div>'+table+'</section>';
}
function forecastHTML(rows,unit,tz){
 if(!Array.isArray(rows)||!rows.length)return '<div class="forecast-empty">Daily forecast unavailable or not yet loaded.</div>';
 return '<div class="forecast-strip">'+rows.filter(r=>r&&Number.isFinite(Date.parse(r.datetime))).slice(0,4).map(r=>{let day;try{day=new Intl.DateTimeFormat("en-GB",{weekday:"short",timeZone:tz}).format(new Date(r.datetime));}catch{day=new Date(r.datetime).toLocaleDateString("en-GB",{weekday:"short"});}const high=finite(r.temperature),low=finite(r.templow),rain=finite(r.precipitation_probability);return '<div><strong>'+esc(day)+'</strong>'+forecastIcon(r.condition)+'<span>'+esc((high===null?"—":Math.round(high)+unit)+(low===null?"":" / "+Math.round(low)+unit))+'</span><small>'+esc(rain===null?clean(r.condition,30).replaceAll("-"," "):Math.round(rain)+"% rain")+'</small></div>';}).join("")+'</div>';
}
function forecastIcon(condition){
  const name=({"windy-variant":"windy",rainy:"rainy-pouring",pouring:"rainy-pouring",hail:"snowy-rainy-hail","snowy-rainy":"snowy-rainy-hail"})[condition]||condition;
  const key="icon-"+name;
  return Object.hasOwn(ART,key)?'<img width="46" height="46" src="'+ART[key]+'" alt="'+esc(clean(condition,35).replaceAll("-"," "))+'">':'<small>'+esc(clean(condition,35)||"—")+'</small>';
}
function weatherHTML(weather,clock,h,c,forecast,stale=false){
  const row=h.states?.[c.weather_entity],a=row?.attributes||{},unit=clean(a.temperature_unit,10),sun=h.states?.["sun.sun"]?.attributes;
  let scene=row?.state==="windy-variant"?"windy":row?.state;
  if(clock.night)scene=["sunny","clear-night"].includes(scene)?"clear-night":["rainy","pouring","lightning-rainy"].includes(scene)?"rainy-night":"cloudy-night";
  const art=weather&&typeof scene==="string"&&Object.hasOwn(ART,scene)&&!illustrations.includes(scene)&&!scene.startsWith("icon-")?ART[scene]:"";
  const metric=(name,v,u="")=>finite(v)===null?"":"<span>"+name+" <b>"+esc(v)+esc(u)+"</b></span>";
  const solar=(name,t)=>Number.isFinite(Date.parse(t))?"<span>"+name+" <b>"+new Intl.DateTimeFormat(c.locale||"en-GB",{hour:"2-digit",minute:"2-digit",timeZone:clock.tz}).format(new Date(t))+"</b></span>":"";
  const conditions=weather&&!stale?metric("Humidity",a.humidity,"%")+metric("Wind",a.wind_speed," "+clean(a.wind_speed_unit,10))+metric("Bearing",a.wind_bearing,"°"):"";
  const warn=weather&&!stale?clean(a.warning,160)||clean(a.alert,160):"";
  return '<section class="weather-scene" '+(art?'style="--landscape:url('+art+')"':'')+'><div class="weather-head"><div><h2>Today’s weather</h2><strong>'+esc(stale?"Stale data":weather?.temperature||"—")+'</strong><p>'+esc(stale?"Waiting for an update":weather?.condition||(c.weather_entity?"Weather unavailable":"Select a weather provider in setup"))+'</p></div><div class="metrics">'+conditions+solar("Sunrise",sun?.next_rising)+solar("Sunset",sun?.next_setting)+'</div></div>'+(warn?'<p role="status">'+esc(warn)+'</p>':'')+(c.weather_entity?forecastHTML(forecast,unit,clock.tz):'<a href="/config/integrations">Weather integrations ↗</a>')+'</section>';
}
function chart(rows,kind){
  const data=rows.flatMap(r=>{
    const a=r?.a||r?.attributes||{},t=r?.lu??r?.last_updated;
    const x=typeof t==="number"?t*1000:Date.parse(t);
    const v=kind==="wind"?finite(a.wind_speed):finite(a.pressure);
    const factor=kind==="wind"?1:({hPa:1,mbar:1,mb:1,Pa:.01,kPa:10,inHg:33.86389,mmHg:1.333224})[a.pressure_unit];
    return Number.isFinite(x)&&v!==null&&factor?[{x,y:v*factor,unit:kind==="wind"?clean(a.wind_speed_unit,10):"hPa"}]:[];
  }).slice(-720);
  const pts=data.filter(p=>p.unit===data.at(-1).unit);
  if(pts.length<2)return '<p>Waiting for at least two readings from Home Assistant history.</p>';
  const low=Math.min(...pts.map(p=>p.y)),high=Math.max(...pts.map(p=>p.y)),span=pts.at(-1).x-pts[0].x;
  const points=pts.map(p=>[4+312*(p.x-pts[0].x)/(span||1),high===low?50:92-84*(p.y-low)/(high-low)].join(",")).join(" ");
  return '<svg class="history" viewBox="0 0 320 100" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+points+'"/></svg><p>Last 24 hours · '+low.toFixed(1)+' to '+high.toFixed(1)+' '+esc(pts[0].unit)+' · change '+(pts.at(-1).y-pts[0].y).toFixed(1)+'</p>';
}
