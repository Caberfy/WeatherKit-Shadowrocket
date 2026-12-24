// Offline mock of Shadowrocket's request / response APIs. Run with node tests/native.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../NativeRadar.js','utf8');
const stamp=Date.UTC(2026,11,22,4,0,0)/1000;
let epoch=stamp;
class Clock extends Date {static now(){return epoch*1000}}
const host='https://weather-map2.apple.com/v1/mapOverlay/';
const mapRules=fs.readFileSync(__dirname+'/../watch/WeatherKit-Watch.srmodule','utf8')
 .split(/\r?\n/).filter(line=>line.includes('/NativeRadar.js,'));
assert.equal(mapRules.length,2);
assert.ok(mapRules.every(line=>line.endsWith('argument=Notify=0')));
let store={},notice=[],call=0,argument=mapRules[0].split('argument=')[1];
const request={url:host+'metadata'};
function context(url,res){
 const ctx={$argument:argument,$request:{url},URL,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,DataView,Date:Clock,
   $persistentStore:{read:k=>store[k],write(v,k){store[k]=v;return true}},
   $notification:{post:(...s)=>notice.push(s.join(' '))},
   $httpClient:{get(o,cb){call++;assert.equal(new URL(o.url).origin,"https://api.open-meteo.com");assert.equal(o.headers.Authorization,undefined);
      cb(null,{status:200},JSON.stringify(fixture()))}},
   $done(v){ctx.result=v}
 };
 if(res)ctx.$response=res;
 return vm.createContext(ctx);
}
const compiled=new vm.Script(source);
const ctx=context('https://example.org',undefined);
compiled.runInContext(ctx);
const api=vm.runInContext('WK6Native',ctx), G=vm.runInContext('WK6Grid',ctx);
async function run(path,res){
 const x=context(host+path,res);
 await compiled.runInContext(x,{timeout:3000});return x.result;
}
function fixture(){
 return Array.from({length:49},(_,i)=>({hourly_units:{precipitation:"mm"},
   hourly:{time:Array.from({length:13},(_,j)=>stamp-7200+3600*j),
   precipitation:Array.from({length:13},(_,j)=>j<3?0:(1+i%7)*(j-2)*.12)}}));
}
const region={country:"SG",latitude:1.29,longitude:103.85};
const tile=(lat,lon,z)=>({x:Math.floor((lon+180)/360*2**z),y:Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*2**(z-1)),z});
const radar=(p,t,scale=1)=>"precipitationRadarMap?x="+p.x+"&y="+p.y+"&z="+p.z+"&scale="+scale+"&colorFormat=agr&frameTime="+encodeURIComponent(new Date(t*1000).toISOString().slice(0,16)+"Z");
async function main(){
 assert.equal(await G.prepare({...region,country:"US"}),undefined);
 const grid=await G.prepare(region);
 assert.ok(grid);
 assert.equal(grid.rates.length,49);
 assert.ok(await G.prepare(region));assert.equal(call,1);
 for(const rates of [[0,2,0,3,3],[.1,.3,5,2,1,0],[10,0,0,0,7]]){
   for(let k=0;k<rates.length;k++){
     const v=x=>api.rate(rates,k+x);
     const area=(v(0)+4*v(.5)+v(1))/6;
     assert.ok(Math.abs(area-rates[k])<1e-9);
     for(let j=0;j<20;j++)assert.ok(v(j/20)>=0 && (rates[k]!==0||v(j/20)===0));
   }
 }
 const invalid=fixture();invalid[17].hourly.precipitation[6]=null;
 assert.throws(()=>G.convert(G.center(region),invalid));
 const geo={type:'FeatureCollection',features:[{type:"Feature",properties:{name:'native'},geometry:{type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,0]]]}}]};
 const meta={precipitationRadar:{frameInterval:600,coverage:geo},precipitationForecast:{frameInterval:3600,coverage:geo},airQuality:geo};
 const reference=[];
 const firstPoint=tile(1.29,103.85,9);
 for(const flag of [argument,undefined,{Notify:0}]) {
   argument=flag;
   const area=await run("coverage/radar",{body:JSON.stringify(geo)});
   assert.equal(JSON.parse(area.body).features.length,2);
   for(let i=0;i<7;i++){
     const out=await run(radar(firstPoint,stamp+i*600));
     assert.equal(out.response.body.length,16452);
     if(!reference[i])reference[i]=out.response.body;
     assert.deepEqual(out.response.body,reference[i]);
   }
   await run("coverage/radar",{body:"unknown"});
   await run("precipitationRadarMap?bad=1");
   assert.equal(notice.length,0);
   assert.ok(Object.keys(store).every(k=>!k.includes("monitor61")&&!k.includes("notice.")));
 }
 console.log("PASS: 7 silent frames plus coverage and fallback, no progress cache");
 argument="Notify=1";
 const r=await run('zh-Hans-CN/metadata',{body:JSON.stringify(meta),headers:{ETag:'a',Vary:'test'}});
 assert.equal(r.headers.ETag,undefined);assert.equal(r.headers.Vary,"test");
 const m=JSON.parse(r.body);
 assert.equal(m.precipitationRadar.coverage.features.length,2);
 assert.deepEqual(m.precipitationRadar.coverage.features[0],geo.features[0]);
 assert.deepEqual(m.precipitationForecast,meta.precipitationForecast);
 assert.deepEqual(m.airQuality,meta.airQuality);
 const area=await run('coverage/radar',{bodyBytes:new TextEncoder().encode(JSON.stringify(geo))});
 const after=JSON.parse(new TextDecoder().decode(area.body));
 assert.equal(after.features.length,2);
 assert.equal(after.features[1].geometry.coordinates[0].length,5);
 const point=tile(1.29,103.85,9);
 let prev;
 for(let i=0;i<7;i++){
   const a=await run(radar(point,stamp+i*600));
   const b=a.response.body;
   assert.equal(b.length,16452);assert.equal(b[0],0xab);assert.equal(b[68],252);
   assert.deepEqual(b,reference[i]);
   if(i===0)prev=b;
   if(i===6)assert.notDeepEqual(b,prev);
 }
 assert.ok(notice.some(t=>t.includes("SG A✓ B– C✓ D– · 1 时刻")));
 assert.ok(notice.some(t=>t.includes("SG A✓ B– C✓ D✓ · 3 时刻")));
 assert.match(notice.at(-1),/SG A✓ B– C✓ D✓ · 7 时刻 已生成图块 12:00–13:00/);
 assert.equal(notice.length,4); // A, C, D, full hour. B is optional.
 const ordinary=(p)=>radar(p,stamp).replace('RadarMap','ForecastByFrameTime');
 assert.equal(Object.keys(await run(ordinary(point))).length,0);
 assert.match(notice.at(-1),/SG A✓ B✓ C✓ D✓ · 7 时刻/);
 const cn=await G.prepare({country:"CN",latitude:30,longitude:110});
 const pt=tile(30,110,9);
 assert.equal(G.summary(cn).line,"A– B– C– D– · 0 时刻");
 await run(ordinary(pt));
 assert.match(notice.at(-1),/CN A– B✓ C– D– · 0 时刻/);
 await run(radar(pt,stamp));
 assert.match(notice.at(-1),/CN A– B✓ C✓ D– · 1 时刻/);
 const once=notice.length;
 await run(radar(pt,stamp,2));
 await run(radar(tile(30,110,10),stamp));
 assert.equal(G.summary(cn).n,1);
 assert.equal(notice.length,once);
 await run(radar(pt,stamp+600));
 assert.equal(G.summary(cn).n,2);
 assert.equal(G.summary(grid).n,7);
 assert.equal(notice.length,once);
 await run(radar(pt,stamp+1200));
 assert.match(notice.at(-1),/CN A– B✓ C✓ D✓ · 3 时刻/);
 await run('coverage/radar',{body:JSON.stringify(geo)});
 assert.equal(G.summary(cn).flags,"A✓ B✓ C✓ D✓");
 assert.equal(G.summary(grid).n,7);
 // Do not infer a frame for a grid that never contributed a pixel.
 const t=api.parse(new URL(host+radar(point,stamp)));
 const rendered=api.render([grid,{...grid,id:"duplicate"}],t);
 assert.deepEqual([...rendered.used],["SG"]);
 assert.equal((await run(radar(point,stamp,2))).response.body.length,65604);
 for(const key of [radar(tile(35,139,9),stamp),radar(point,stamp+7200),radar(point,stamp).replace('frameTime','badTime'),
    radar(point,stamp).replace("agr","unexpected"),'precipitationForecast?x=1&y=1&z=9&startTime=0','airQuality','temperature'])
    assert.equal(Object.keys(await run(key)).length,0,key);
 const other=await run("coverage/radar",{body:"unknown"});
 assert.equal(Object.keys(other).length,0);
 epoch+=300;
 await run(radar(point,stamp+600));
 assert.equal(G.summary(grid).n,7);
 epoch+=300;
 assert.equal(G.summary(grid).line,"A– B– C✓ D– · 1 时刻");
 assert.equal(G.summary(cn).n,0);
 await run(radar(point,stamp+1200));
 assert.equal(G.summary(grid).n,2);
 await run(radar(point,stamp+1800));
 assert.match(notice.at(-1),/SG A– B– C✓ D✓ · 3 时刻/);
 assert.doesNotMatch(notice.join(" "),/CN\.120\.440|110,30|30,110/);
 console.log("PASS: optional and late B, scoped CN and SG, repeated times, rolling 10-minute expiry, 1/3/7 distinct times");
 epoch+=1800;
 assert.equal(Object.keys(await run(radar(point,epoch))).length,0);
 assert.ok(!notice.join(' ').match(/https?:|103\.85|1\.29/));
 console.log("PASS: scoped coverage edits, grid cache, seven native frameTime requests, KTX 256/512, expiry, 12-hour and other-layer passthrough");
}
main().catch(e=>{console.error(e.message.slice(0,170),e.stack.split('\n').filter(l=>l.includes('native.cjs')).slice(-2));process.exitCode=1});
