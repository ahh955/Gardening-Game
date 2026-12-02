import {createGarden,plant,water,pullWeed,endDay,harvest,buySeed,tickGarden} from './garden.js';
import {CROPS} from './config.js';
function plantWithSeed(g,id,crop){if(g.plots[id].weed)pullWeed(g,id);if(g.seeds[crop]<1&&!buySeed(g,crop))return false;return plant(g,id,crop)}
function tend(g){for(const p of g.plots)if(p.crop>=0)water(g,p.id)}
function gatherReady(g,limit=Infinity){let gathered=0;for(const p of g.plots)if(p.crop>=0&&p.stage===3&&gathered<limit){harvest(g,p.id);gathered++}return gathered}
function passDay(g,dayFraction=45){tend(g);tickGarden(g,dayFraction);gatherReady(g);endDay(g);gatherReady(g)}
function harvestPhoto(g){for(let i=0;i<12;i++)plantWithSeed(g,i,i%5);for(let d=0;d<3;d++)passDay(g);for(let i=0;i<12;i++)if(g.plots[i].crop<0)plantWithSeed(g,i,i%5);for(let d=0;d<2;d++){tend(g);tickGarden(g,45);endDay(g)}}
function endPhoto(g){let nextCrop=0;for(let d=0;d<10;d++){gatherReady(g);for(const p of g.plots){if(p.crop<0){if(p.weed)pullWeed(g,p.id);let chosen=nextCrop%5;for(let tries=0;tries<5;tries++){if(g.seeds[chosen]>0||g.coins>=CROPS[chosen].seed)break;chosen=(chosen+1)%5}if(plantWithSeed(g,p.id,chosen))nextCrop=chosen+1}}passDay(g)}gatherReady(g)}
export function stageShot(name,seed){const g=createGarden(seed);const ui={seed:0,tool:'water',dayProgress:.38,pointer:{x:710,y:580},watering:true};
 if(name==='cover'){const crops=[0,2,3,4,1,0,2,3,4,1,0,2],start=[3,2,1,0,3,2,1,0,3,2,1,0];for(let day=0;day<4;day++){for(let i=0;i<12;i++)if(start[i]===day)plantWithSeed(g,i,crops[i]);tend(g);tickGarden(g,21.6);endDay(g)}gatherReady(g,2);plantWithSeed(g,0,0);water(g,0);g.day=5;g.demand=2;ui.pointer={x:770,y:482}}
 if(name==='plant'){for(let i=0;i<8;i++)plantWithSeed(g,i,i%5);tend(g);tickGarden(g,8.1);g.day=2;g.demand=0;g.weather='rainy';ui.seed=2;ui.pointer={x:480,y:400}}
 if(name==='harvest'){harvestPhoto(g);ui.pointer={x:500,y:460};ui.dayProgress=.82}
 if(name==='end'){endPhoto(g);g.day=11;ui.pointer=null}
 return{garden:g,ui}}
