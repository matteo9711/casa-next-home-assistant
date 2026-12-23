const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../dist/casa-next.js'),'utf8');
class El {
 constructor(tag='host'){this.tagName=tag.toUpperCase();this.style={};this.dataset={};this.textContent='';this.innerHTML='';this.hidden=false;this.children=[];this.isConnected=false;this.listeners={};this.classList={toggle(){}};}
 attachShadow(){this.shadowRoot=new El('shadow');this.shadowRoot.nodes={};this.shadowRoot.querySelector=s=>this.shadowRoot.nodes[s]||null;return this.shadowRoot;}
 addEventListener(type,fn){this.listeners[type]=fn;}
 querySelectorAll(){return [];}
 replaceChildren(...c){this.children=c;this.textContent='';}
 dispatchEvent(e){this.lastEvent=e;return true;}
}
global.HTMLElement=El;
global.customElements={map:new Map(),get(n){return this.map.get(n)},define(n,c){this.map.set(n,c)}};
let local={};
global.localStorage={getItem:k=>local[k]||null,setItem:(k,v)=>{local[k]=v;}};
global.window={confirm:()=>true,customCards:[],loadCardHelpers:async()=>({createCardElement:config=>({config})}),location:{assign(){}}};
global.document={createElement:t=>new El(t)};
global.CustomEvent=class{constructor(type,options){this.type=type;Object.assign(this,options);}};
vm.runInThisContext(source,{filename:'casa-next.js'});
const C=customElements.get('casa-next-community');assert.ok(C);assert.equal(window.customCards[0].type,'casa-next-community');assert.equal(customElements.get('casa-next-v2'),undefined);
const states={},entities={},devices={};
function add(id,state,attributes={},area='living',device=id){
  states[id]={entity_id:id,state:String(state),attributes};entities[id]={entity_id:id,device_id:device};devices[device]={id:device,area_id:area,name:attributes.friendly_name||id};
}
add('light.reading_lamp','on',{friendly_name:'Reading lamp'});
add('switch.decor_lamp','off',{friendly_name:'Decor lamp'});
add('switch.heater_plug','on',{friendly_name:'Heater plug'},'utility');
add('switch.mystery','on',{},'utility');
add('cover.window_blind','open',{friendly_name:'Office blind',device_class:'blind',current_position:55,supported_features:15},'office');
add('cover.garage_gate','closed',{device_class:'garage',supported_features:3},'utility');
add('number.radiator_valve_position',24,{min:0,max:100,step:1,unit_of_measurement:'%',friendly_name:'Radiator valve position'},'office');
add('number.unrelated_level',20,{min:0,max:100,unit_of_measurement:'%'},'utility');
add('climate.office','heat',{current_temperature:20,temperature:21},'office');
add('sensor.room_temperature',21.4,{unit_of_measurement:'°C'},'living');
add('sensor.washer_power',240,{unit_of_measurement:'W',friendly_name:'Washing machine power'},'utility','washer_device');
add('sensor.washer_second_power',241,{unit_of_measurement:'W',friendly_name:'Washing machine measured power'},'utility','washer_device');
add('sensor.fridge_power',50,{unit_of_measurement:'W',friendly_name:'Fridge power'},'kitchen');
add('sensor.dryer_power',0,{unit_of_measurement:'W',friendly_name:'Dryer power'},'utility');
add('sensor.washer_daily',1.25,{unit_of_measurement:'kWh'},'utility');
add('sensor.washer_monthly',6.5,{unit_of_measurement:'kWh'},'utility');
add('camera.front_live','idle',{friendly_name:'Front live'},'outside','front_cam');
add('camera.front_snapshot','idle',{friendly_name:'Front snapshot'},'outside','front_cam');
add('camera.front','idle',{friendly_name:'Front'},'outside','front_cam');
add('weather.example','sunny',{temperature:12,temperature_unit:'°C'});
const areas=Object.fromEntries([['living','Living room'],['office','Office'],['utility','Utility'],['kitchen','Kitchen'],['outside','Terrace']].map(([area_id,name])=>[area_id,{area_id,name}]));
let calls=[];
const hass={states,entities,devices,areas,language:'en',user:{name:'Example'},config:{currency:'USD'},connected:true,callService:async(...a)=>{calls.push(a);},callWS:async ({type})=>type==='persistent_notification/get'?[{notification_id:'test',title:'Test',message:'Unchanged message'}]:[]};
const build=config=>{const card=new C();card.attachShadow();for(const key of ['.cn-shell','.cn-content','.cn-header','.cn-sidebar','.cn-footer','.cn-toast','[data-camera="0"]','[data-camera-actions="0"]'])card.shadowRoot.nodes[key]=new El();card.setConfig(config);card.hass=hass;card.render(true);return card;};
const card=build({language:'en',appliances:[{id:'washer',name:'Washing machine',kind:'lavatrice',power:'sensor.washer_power',today:'sensor.washer_daily',month:'sensor.washer_monthly'}],energy_price:.2});
function click(action,id=''){return card.handleClick({target:{closest:()=>({dataset:{action,id},disabled:false})}});}
(async()=>{
 assert.equal(card.roomDefinitions().length,5);
 assert.equal(card.roomFor('light.reading_lamp'),'living');
 assert.equal(card.roomFor('sensor.washer_power'),'utility');
 assert.equal(card.summary().lights.length,1);
 assert.equal(card.summary().covers.length,1);
 assert.equal(card.summary().valves.length,1);
 assert.equal(card.cameras().length,1);assert.equal(card.cameras()[0].id,'camera.front_live');
 assert.equal(card.summary().appliances.length,3);  // explicit washer, read-only fridge/dryer; duplicate washer ignored.
 assert.equal(card.summary().power.value,290);
 assert.equal(card.summary().today.value,1.25);
 assert.equal(card.roomTemp('living').value,21.4);
 assert.equal(card.appliances().find(a=>a.key==='washer').switch,null);
 assert.equal(card.appliances().find(a=>a.key==='washer').mediaKey,'lavatrice');
 assert.match(card.q('.cn-content').innerHTML,/Your home/);
 assert.match(card.q('.cn-sidebar').innerHTML,/Floor plan/);
 assert.match(card.q('.cn-content').innerHTML,/1.25 kWh/);
 assert.match(card.q('.cn-content').innerHTML,/data:image\/gif;base64,/);
 assert.equal(calls.length,0);
 await click('toggle-light','switch.mystery');await click('cover-open','cover.garage_gate');await click('valve-apply','number.unrelated_level');await click('toggle-appliance','switch.heater_plug');assert.equal(calls.length,0);
 await click('toggle-light','light.reading_lamp');assert.deepEqual(calls.at(-1),['light','turn_off',{entity_id:'light.reading_lamp'}]);
 await click('page','plan');assert.match(card.q('.cn-content').innerHTML,/Interactive floor plan/);assert.equal(card.planRects().length,5);
 const before=calls.length;await click('plan-room','utility');assert.match(card.q('.cn-content').innerHTML,/Washing machine/);await click('plan-view','top');await click('plan-zoom','in');assert.equal(calls.length,before);
 await click('page','settings');assert.match(card.q('.cn-content').innerHTML,/Choose your rooms/);
 const change=(dataset,value,checked)=>card.input({type:'change',target:{dataset,value,checked}});
 const noCommands=calls.length;
 // Room visibility, local name, independent temperature source and creation
 change({roomVisible:'living'},'',false);assert.ok(!card.visibleRooms(card.roomData()).some(r=>r.id==='living'));
 change({roomVisible:'living'},'',true);change({roomName:'living'},'Library');
 assert.equal(card.roomName('living'),'Library');assert.equal(areas.living.name,'Living room');
 change({roomTemperature:'office'},'sensor.room_temperature');assert.equal(card.roomTemp('office').value,21.4);
 card.shadowRoot.nodes['[data-new-room]']={value:'Studio'};card.shadowRoot.nodes['[data-new-type]']={value:'living'};
 await click('add-room');const newRoom=card.roomDefinitions().find(r=>r.name==='Studio');assert.ok(newRoom);assert.ok(newRoom.id.startsWith('local_'));
 await click('setup-tab','devices');assert.match(card.q('.cn-content').innerHTML,/Choose your devices/);
 assert.match(card.q('.cn-content').innerHTML,/switch.decor_lamp/);
 assert.ok(card.inventoryRows().some(r=>r.id==='sensor.washer_second_power'&&!r.auto));
 assert.ok(!card.inventoryRows().some(r=>r.id==='cover.garage_gate'||r.id==='number.unrelated_level'||r.id==='camera.front_snapshot'));
 // Include switches only on explicit selection; local area overrides.
 change({deviceSelect:'light:switch.decor_lamp'},'',true);assert.equal(card.summary().lights.length,2);
 change({roomAssignment:'switch.decor_lamp'},newRoom.id);assert.equal(card.roomFor('switch.decor_lamp'),newRoom.id);
 assert.equal(calls.length,noCommands);
 await click('device-mode','manual');assert.equal(card.prefs.deviceMode,'manual');assert.equal(card.summary().lights.length,2);
 add('light.new_unselected','on',{friendly_name:'New light'},'office');assert.ok(!card.lights().some(l=>l.id==='light.new_unselected'));
 change({deviceSelect:'light:light.reading_lamp'},'',false);assert.equal(card.summary().lights.length,1);
 await click('toggle-light','light.reading_lamp');assert.equal(calls.length,noCommands);
 // Persist explicit selections and local rooms after reloading the same profile.
 const copy=build({language:'en',appliances:[{id:'washer',name:'Washing machine',kind:'lavatrice',power:'sensor.washer_power',today:'sensor.washer_daily',month:'sensor.washer_monthly'}],energy_price:.2});
 assert.equal(copy.prefs.deviceMode,'manual');assert.equal(copy.roomFor('switch.decor_lamp'),newRoom.id);assert.equal(copy.summary().lights.length,1);
 copy.disconnectedCallback();
 await click('clear-devices');assert.equal(card.summary().lights.length,0);assert.equal(card.cameras().length,0);assert.equal(card.summary().appliances.length,0);
 change({deviceSelect:'appliance:sensor.washer_second_power'},'',true);assert.equal(card.summary().appliances.length,1);assert.equal(card.summary().power.value,241);assert.equal(card.appliances()[0].switch,null);
 change({deviceSelect:'camera:camera.front'},'',true);assert.equal(card.cameras()[0].id,'camera.front');
 await click('restore-devices');assert.equal(card.prefs.deviceMode,'auto');assert.equal(card.summary().appliances.length,3);assert.equal(card.cameras()[0].id,'camera.front_live');assert.equal(card.summary().lights.length,2);
 change({deviceSelect:'light:switch.decor_lamp'},'',true);assert.equal(card.summary().lights.length,3);
 await click('toggle-light','switch.decor_lamp');assert.equal(calls.at(-1)[2].entity_id,'switch.decor_lamp');
 await click('delete-room',newRoom.id);assert.ok(!card.validRoom(newRoom.id));assert.equal(card.roomFor('switch.decor_lamp'),'living');
 // Unknown power meters and excluded switches never dispatch commands merely by being configured.
 assert.equal(card.appliances().find(a=>a.key==='washer').switch,null);
 await click('page','energy');assert.match(card.q('.cn-content').innerHTML,/\$0.25/);
 await click('page','security');assert.equal(card.cameraCards.length,0);assert.match(card.q('.cn-content').innerHTML,/Watch live/);
 await click('camera-start','camera.front_live');assert.equal(card.cameraCards.length,1);assert.equal(card.cameraCards[0].config.entity,'camera.front_live');assert.equal(card.cameraCards[0].config.camera_image,'camera.front_live');assert.equal(card.cameraCards[0].config.camera_view,'live');
 const player=card.cameraCards[0];card.hass={...hass};card.render();assert.equal(card.cameraCards[0],player);
 await click('camera-stop','camera.front_live');assert.equal(card.cameraCards.length,0);assert.match(card.q('[data-camera="0"]').innerHTML,/Watch live/);
 await click('info','camera.front_live');assert.equal(card.lastEvent.detail.entityId,'camera.front_live');
 // Leaving the page during a pending load must not mount a late camera.
 let finish;const helpers=window.loadCardHelpers;window.loadCardHelpers=()=>new Promise(r=>{finish=r;});
 const pending=click('camera-start','camera.front_live');await click('page','home');finish({createCardElement:config=>({config})});await pending;assert.equal(card.cameraCards.length,0);window.loadCardHelpers=helpers;
 // Optional provider delegates the actual wake button to the installed EZVIZ Cloud card.
 customElements.define('ezviz-cloud-live-card',class extends El{setConfig(config){this.config=config;}});
 const make=document.createElement;document.createElement=t=>t==='ezviz-cloud-live-card'?new (customElements.get(t))(t):make(t);
 const cloud=build({profile:'cloud',language:'it',camera_setup:{'camera.front_live':{mode:'ezviz',serial:'EXAMPLE01'}}});
 cloud.setPage('security');await new Promise(r=>setTimeout(r,5));assert.equal(cloud.cameraCards.length,1);
 assert.equal(cloud.cameraCards[0].config.type,'custom:ezviz-cloud-live-card');assert.equal(cloud.cameraCards[0].config.serial,'EXAMPLE01');assert.equal(cloud.cameraCards[0].config.max_seconds,60);assert.ok(!('code' in cloud.cameraCards[0].config));
 cloud.stopCamera('camera.front_live');assert.equal(cloud.cameraCards.length,0);cloud.disconnectedCallback();document.createElement=make;
 await click('page','home');
 const manual=build({profile:'second',language:'it',extra_lights:['switch.decor_lamp'],rooms:[{id:'custom',name:'Studio'}],room_entities:{custom:['light.reading_lamp','switch.decor_lamp']},auto_appliances:false});
 assert.equal(manual.roomDefinitions().length,1);assert.equal(manual.roomFor('light.reading_lamp'),'custom');assert.equal(manual.summary().appliances.length,0);
 assert.match(manual.q('.cn-content').innerHTML,/La tua casa/);assert.doesNotMatch(manual.q('.cn-content').innerHTML,/Your home/);
 const blank=build({profile:'blank'});blank.hass={...hass,states:{},areas:{},entities:{},devices:{}};blank.render(true);assert.equal(blank.summary().power.value,null);assert.match(blank.q('.cn-content').innerHTML,/No areas detected/);
 // Regression: appliance relays and HA light-domain aliases must never become lighting.
 areas.example_laundry={area_id:'example_laundry',name:'Laundry'};
 add('switch.demo_washer','off',{friendly_name:'Lavatrice'},'example_laundry','demo_washer_device');
 add('light.demo_washer_alias','off',{friendly_name:'Lavatrice'},'example_laundry','demo_washer_device');
 add('switch.demo_dryer','off',{friendly_name:'Asciugatrice'},'example_laundry','demo_dryer_device');
 add('light.demo_dryer_alias','off',{friendly_name:'Asciugatrice'},'example_laundry','demo_dryer_device');
 add('light.demo_ceiling','on',{friendly_name:'Ceiling light'},'example_laundry');
 add('sensor.demo_washer_power',123,{friendly_name:'Washing machine power',unit_of_measurement:'W'},'example_laundry','demo_washer_device');
 add('sensor.demo_washer_backup_power',123,{friendly_name:'Washing machine backup power',unit_of_measurement:'W'},'example_laundry','demo_backup_meter');
 add('sensor.demo_washer_daily',1.14,{friendly_name:'Washing machine daily',unit_of_measurement:'kWh'},'example_laundry');
 add('sensor.demo_washer_monthly',6.3,{friendly_name:'Washing machine monthly',unit_of_measurement:'kWh'},'example_laundry');
 const fixed=build({profile:'regression-appliance',language:'it',extra_lights:['switch.demo_washer','switch.demo_dryer']});
 const forbidden=['switch.demo_washer','switch.demo_dryer','light.demo_washer_alias','light.demo_dryer_alias'];
 fixed.prefs.deviceSelection=Object.fromEntries(forbidden.map(id=>['light:'+id,true]));
 assert.ok(fixed.lights().some(l=>l.id==='light.demo_ceiling'));
 assert.ok(!fixed.lights().some(l=>forbidden.includes(l.id)));
 assert.ok(!fixed.lightCandidates().some(r=>forbidden.includes(r.id)));
 const fixedClick=(action,id='')=>fixed.handleClick({target:{closest:()=>({dataset:{action,id},disabled:false})}});
 const noLightCalls=calls.length;for(const id of forbidden)await fixedClick('toggle-light',id);assert.equal(calls.length,noLightCalls);
 const washer=fixed.appliances().find(a=>a.key==='sensor.demo_washer_power');assert.ok(washer);
 assert.equal(washer.switch,null);assert.equal(washer.suggestedSwitch,'switch.demo_washer');
 assert.ok(!fixed.appliances().some(a=>a.key==='sensor.demo_washer_backup_power'));
 assert.ok(fixed.applianceCandidates().some(a=>a.key==='switch.demo_dryer'&&!a.auto));
 await fixedClick('page','settings');await fixedClick('setup-tab','devices');await fixedClick('edit-appliance',washer.key);
 assert.match(fixed.q('.cn-content').innerHTML,/Consumo giornaliero/);
 const setField=(key,field,value)=>fixed.input({type:'change',target:{dataset:{applianceKey:key,applianceField:field},value}});
 setField(washer.key,'name','Lavatrice');
 setField(washer.key,'today','sensor.demo_washer_daily');setField(washer.key,'month','sensor.demo_washer_monthly');
 setField(washer.key,'switch','switch.demo_washer');
 let configuredWasher=fixed.appliances().find(a=>a.key===washer.key);
 assert.equal(configuredWasher.name,'Lavatrice');assert.equal(configuredWasher.today,1.14);assert.equal(configuredWasher.month,6.3);assert.equal(configuredWasher.switch,'switch.demo_washer');
 assert.equal(calls.length,noLightCalls);
 // Assigning a switch already used by another appliance is rejected.
 setField('switch.demo_dryer','switch','switch.demo_washer');assert.equal(fixed.applianceCandidates().find(a=>a.key==='switch.demo_dryer').switch,null);
 // Explicit plug link does not send a command. Only the appliance control can operate it.
 await fixedClick('toggle-appliance','switch.demo_washer');assert.deepEqual(calls.at(-1),['switch','turn_on',{entity_id:'switch.demo_washer'}]);
 const afterClick=calls.length;
 window.confirm=()=>false;states['switch.demo_washer'].state='on';
 await fixedClick('toggle-appliance','switch.demo_washer');assert.equal(calls.length,afterClick);window.confirm=()=>true;
 const freshFixed=build({profile:'regression-appliance',language:'it',extra_lights:['switch.demo_washer']});
 assert.equal(freshFixed.appliances().find(a=>a.key===washer.key).switch,'switch.demo_washer');
 assert.ok(!freshFixed.lights().some(l=>forbidden.includes(l.id)));
 fixed.disconnectedCallback();freshFixed.disconnectedCallback();
 // Ensure no previous personal data or legacy custom tag is shipped.
 assert.doesNotMatch(source,/192\.168\.|casa_next_v1_prefs|PERSONAL_PLAN|customElements\.define\('casa-next-v2'/i);
 for(const c of [card,manual,blank]){clearTimeout(c.renderTimer);clearTimeout(c.toastTimer);c.disconnectedCallback();}
 console.log('PASS: appliance classification and explicit relay/energy configuration; generic areas; safe controls; manual selections and new device exclusion; local rooms, renaming and temperature mapping; browser persistence; duplicate suppression; read-only power meters; English and Italian; 3D navigation; on-demand cameras and optional EZVIZ Cloud; empty states; privacy.');
})().catch(err=>{console.error(err);process.exit(1);});
