// Native Community dashboards template (Home Assistant 2026.5+).
// Generates configuration only; no calls to create or modify dashboards on import.
class CottageOSDashboardEditor extends CottageOSCoreEditor {
  get configType(){return "custom:cottageos";}
  get isStrategy(){return true;}
}
class CottageOSDashboardStrategy extends HTMLElement {
  static configRequired=true;
  static registryDependencies=[];
  static getCreateSuggestions(){return {title:"CottageOS",icon:"mdi:home-outline"};}
  static getStubConfig(){return {type:"custom:cottageos",...CottageOSCore.getStubConfig()};}
  static getConfigElement(){return document.createElement("cottageos-dashboard-editor");}
  static async generate(config={},hass){
    const settings=normalize({...config,setup_complete:config.setup_complete===true});
    return {title:settings.name,views:[{title:"Home",path:"home",type:"panel",cards:[{...settings,type:"custom:cottageos-core"}]}]};
  }
}
if(!customElements.get("cottageos-dashboard-editor"))customElements.define("cottageos-dashboard-editor",CottageOSDashboardEditor);
if(!customElements.get("ll-strategy-dashboard-cottageos"))customElements.define("ll-strategy-dashboard-cottageos",CottageOSDashboardStrategy);
window.customStrategies=window.customStrategies||[];
if(!window.customStrategies.some(s=>s.type==="cottageos"&&s.strategyType==="dashboard"))window.customStrategies.push({type:"cottageos",strategyType:"dashboard",name:"CottageOS",description:"Make it your home with a guided setup and automatic room discovery.",documentationURL:"https://github.com/CottageOS/core"});
if(!customElements.get("cottageos-core"))customElements.define("cottageos-core",CottageOSCore);
if(!customElements.get("cottageos-core-editor"))customElements.define("cottageos-core-editor",CottageOSCoreEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==="cottageos-core"))window.customCards.push({type:"cottageos-core",name:"CottageOS Core",description:"A personal, local-first home dashboard",preview:true});
export {normalize,buildModel,safePath,localImage,esc,VERSION};