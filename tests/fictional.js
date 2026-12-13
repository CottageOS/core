function demoHome(mode="light"){
  const now=Date.now(),stamp=(offset=0)=>new Date(now+offset*3600000).toISOString();
  const state=(state,attributes={})=>({state,attributes,last_updated:stamp()});
  const states={
    "sun.sun":state(mode==="dark"?"below_horizon":"above_horizon",{next_rising:stamp(8),next_setting:stamp(20)}),
    "weather.meadow":state(mode==="dark"?"clear-night":"partlycloudy",{temperature:mode==="dark"?12:18,temperature_unit:"°C",pressure:1016.7,pressure_unit:"hPa",wind_speed:9,wind_speed_unit:"mph",wind_gust_speed:13,wind_bearing:237,humidity:65}),
    "sensor.harbour_tide":state("rising",{upcoming:[{time:stamp(-2),type:"low",height_m:1.3},{time:stamp(4),type:"high",height_m:4.6},{time:stamp(10),type:"low",height_m:1.2}]}),
    "sensor.harbour_tide_height":state("2.1",{unit_of_measurement:"m"}),
    "conversation.garden":state("ready",{friendly_name:"Garden demo",supported_features:0}),
    "light.reading":state("on",{friendly_name:"Reading lamp"}),
    "light.garden":state("off",{friendly_name:"Garden lanterns"}),
    "sensor.hall":state("20.1",{friendly_name:"Hall",unit_of_measurement:"°C"}),
    "person.alex":state("home",{friendly_name:"Alex"}),"person.sam":state("not_home",{friendly_name:"Sam"})
  };
  const routines=[["cosy","Cosy evening","Set the lights"],["book","Reading time","Settle in"],["guest","Welcome home","Light the hallway"],["dry","Laundry","Start drying"],["bed","Good night","Settle the house"]].map(([art,name,description],i)=>{
     const entity="scene.routine_"+i;states[entity]=state("2026-01-04T18:00:00Z",{friendly_name:name});return {entity,name,description,art};
  });
  const config={name:"Willow House",greeting:"A little time to unwind.",theme:mode,setup_complete:true,weather_entity:"weather.meadow",tide_entity:"sensor.harbour_tide",assistant_name:"Willow",agent:"conversation.garden",welcome:"What would you like to know?",people:["person.alex","person.sam"],readings:["sensor.hall"],bins:[{name:"Recycling",colour:"Blue",date:shiftDay(calendarDay(now,"Europe/London"),1),interval:14}],favorites:["light.reading","light.garden"],routines,compact:["favourites","household"]};
  const calls=[];
  const hass={states,config:{time_zone:"Europe/London",version:"2026.12.0",components:["weather"]},user:{id:"fictional",is_admin:true},connected:true,
    areas:{garden:{area_id:"garden",name:"Garden"}},entities:{"light.garden":{entity_id:"light.garden",area_id:"garden"}},
    connection:{subscribeMessage(cb){cb({forecast:["partlycloudy","sunny","rainy","windy"].map((condition,i)=>({condition,datetime:stamp(i*24),temperature:[18,21,16,15][i],templow:[10,12,8,9][i],precipitation_probability:[15,0,65,10][i]}))});return Promise.resolve(()=>{})}},
    async callService(...args){calls.push(args)},
    async callWS(data){if(data.type==="conversation/agent/list")return {agents:[{id:"conversation.garden"}]};
      if(data.type==="conversation/process"){calls.push(data);return {response:{speech:{plain:{speech:"A fictional response."}}}}}
      return {"weather.meadow":Array.from({length:24},(_,i)=>({lu:Date.parse(stamp(i-23))/1000,a:{pressure:1016+i/20+Math.sin(i/4),pressure_unit:"hPa",wind_speed:10+Math.sin(i),wind_speed_unit:"mph"}}))}}
  };
  return {config,hass,calls};
}