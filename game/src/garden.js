import {CROPS,WEATHER,DAY_SECONDS} from './config.js';
import {seeded} from './random.js';
export function createGarden(seed=1){const rng=seeded(seed);return{seed,rng,day:1,coins:30,earned:0,weather:'sunny',demand:0,plots:Array.from({length:12},(_,i)=>({id:i,crop:-1,progress:0,stage:0,moisture:45+(i%4)*8,fertility:75,weed:false})),seeds:[5,3,2,1,1],basket:[0,0,0,0,0],tally:[0,0,0,0,0],harvestedCoins:0,history:[]}}
export function buySeed(g,i){const c=CROPS[i];if(!c||g.coins<c.seed)return false;g.coins-=c.seed;g.seeds[i]++;return true}
export function plant(g,id,i){const p=g.plots[id],c=CROPS[i];if(!p||!c||p.crop!==-1||p.weed||p.fertility<10||g.seeds[i]<1)return false;g.seeds[i]--;p.crop=i;p.progress=0;p.stage=0;return true}
export function water(g,id){const p=g.plots[id];if(!p||p.crop<0)return false;p.moisture=Math.min(100,p.moisture+42);return true}
export function pullWeed(g,id){const p=g.plots[id];if(!p?.weed)return false;p.weed=false;return true}
export function harvest(g,id){const p=g.plots[id];if(!p||p.crop<0||p.stage<3)return false;const i=p.crop,value=CROPS[i].sell*(i===g.demand?2:1);g.basket[i]++;g.tally[i]++;g.coins+=value;g.earned+=value;g.harvestedCoins+=value;p.crop=-1;p.progress=0;p.stage=0;p.fertility=Math.max(0,p.fertility-15);return value}
function advance(g,fraction=1){for(const p of g.plots){if(p.crop>=0){const c=CROPS[p.crop];if(p.moisture>=30){const bee=g.plots.some(q=>q.crop===2&&Math.abs(q.id%4-p.id%4)+Math.abs(Math.floor(q.id/4)-Math.floor(p.id/4))===1);p.progress+=fraction/c.days*(bee?1.25:1);p.stage=Math.min(3,Math.floor(p.progress*4));}p.moisture=Math.max(0,p.moisture-(c.key==='pumpkin'?12:7)*fraction)}}}
export function tickGarden(g,dt){advance(g,dt/DAY_SECONDS)}
export function endDay(g){advance(g);const weather=WEATHER[Math.floor(g.rng()*WEATHER.length)];g.weather=weather;for(const p of g.plots){p.moisture=Math.max(0,Math.min(100,p.moisture+(weather==='rainy'?40:weather==='cloudy'?-10:-20)));if(p.crop<0){p.fertility=Math.min(100,p.fertility+10);if(!p.weed&&g.rng()<.18)p.weed=true;}}g.history.push({day:g.day,weather,earned:g.harvestedCoins});g.harvestedCoins=0;g.day++;g.demand=Math.floor(g.rng()*CROPS.length);return{weather,day:g.day-1}}
export function scoreGrade(g){return g.earned>=300?'S':g.earned>=210?'A':g.earned>=130?'B':'C'}
