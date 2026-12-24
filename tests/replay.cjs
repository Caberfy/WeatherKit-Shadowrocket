// Offline replay of Shadowrocket's response API. No network or device data.
const vm = require("node:vm");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const code = new vm.Script(fs.readFileSync(__dirname + "/../WK3Local.js","utf8"));
const now = 1782021627000;
class Clock extends Date { static now() { return now; } }
const time = Math.floor(now / 1000);
const blank = Uint8Array.from([8,0,0,0,4,0,4,0,4,0,0,0]);
const flat = "application/vnd.apple.flatbuffer;messageType=WK3.Weather";
const aq = {
  description:{usa:"Moderate",chn:"良"},aqi:{usa:81,chn:66},co:0.5,so2:5,no2:30,o3:25,pm10:68,pm25:44,
  obs_time:time,pm25_iaqi_chn:66,pm10_iaqi_chn:59,so2_iaqi_chn:5,no2_iaqi_chn:10,o3_iaqi_chn:30,co_iaqi_chn:11
};
const both = "airQuality,forecastNextHour";
const standard = "Notify=1&Index=CN&Rain=1&Pin=1";
const route = "https://weatherkit.apple.com/api/v3/weather/zh-Hans-US/30/110";
async function run(opts={}) {
  const {ds=both,country="CN",type=flat,body=blank,arg=standard,series=Array(120).fill(.49)} = opts;
  const city = country ? "country=" + country + "&" : "";
  const api = {
    status:"ok",location:[30,110],server_time:time,
    result:{
      minutely:{status:"ok",description:opts.description || "有降水",probability:opts.prob || [30,30,30,10],precipitation_2h:series},
      realtime:{status:"ok",air_quality:opts.air ?? aq}
    }
  };
  const requests = [], notices = [];
  let output,cache=opts.cache || {},target;
  const ctx = {
    Date:Clock,URL,TextDecoder,TextEncoder,Uint8Array,ArrayBuffer,atob,btoa,console:{log(){}},
    $rocket:{},$argument:arg,$request:{method:"GET",url:opts.url || route+"?"+city+"dataSets="+ds},
    $response:{status:opts.status ?? 200,headers:{"Content-Type":type,"ETag":"old","Content-Length":"12"},body},
    $persistentStore:{read:k=>cache[k],write(v,k){cache[k]=v;return true;}},
    $notification:{post(...message){notices.push(message.slice(0,3).join(" "));target=message[3]?.openUrl;}},
    $httpClient:{get(o,cb) {
      const url = new URL(o.url), method = url.pathname.split("/").pop();
      if(url.origin==="https://api.open-meteo.com" && opts.native) {
        assert.equal(url.searchParams.get("latitude").split(",").length,49);
        assert.deepEqual(Object.keys(o.headers),["Accept"]);
        const time0=Math.floor(time/3600)*3600-7200;
        const data=Array.from({length:49},()=>({hourly_units:{precipitation:"mm"},
          hourly:{time:Array.from({length:8},(_,j)=>time0+j*3600),precipitation:[0,0,.5,1,2,1,.1,0]}}));
        cb(null,{status:opts.native==="down"?503:200},JSON.stringify(data));return;
      }
      requests.push([url.origin,method]);
      const status = opts.fail === method ? 403 : 200;
      cb(null,{status,headers:{}},JSON.stringify(opts.invalid === method ? {status:"failed"} : api));
    }},
    $done(result) { output=result; }
  };
  if (opts.bodyBytes) {ctx.$response.bodyBytes=body;delete ctx.$response.body;}
  if (opts.missing) delete ctx[opts.missing];
  vm.createContext(ctx);
  if (opts.scoped) vm.runInContext("const $httpClient=globalThis.$httpClient;delete globalThis.$httpClient",ctx);
  await code.runInContext(ctx,{timeout:4000});
  assert.ok(output);
  assert.doesNotMatch(notices.join(" "),/https?:|30\/110|30,110|110,30/);
  for (const [origin,method] of requests) {
    assert.equal(origin,"https://api.caiyunapp.com");
    assert.ok(["minutely","realtime"].includes(method));
  }
  const bytes=output.body;
  let json;
  if (bytes) {
    assert.equal(output.headers.ETag,undefined);
    assert.equal(output.headers["Content-Length"],undefined);
    if (type === flat) {
      ctx.bytes=bytes;
      const report=vm.runInContext('ai.decodeWithReport(new l(bytes),["airQuality","forecastNextHour","currentWeather","locationInfo"])',ctx);
      assert.equal(report.failures.length,0);
      json=report.json;
    } else json=JSON.parse(bytes);
  }
  return {
    bytes, json, cache, target, notice:notices.join(" "), calls:requests.map(x=>x[1]).sort(),
    encode(seed){ctx.seed=seed;ctx.blank=blank;return vm.runInContext("ai.encode(new l(blank),seed)",ctx);}
  };
}
async function main() {
  const a=await run();
  const index=x=>x.json.airQuality.index;
  assert.equal(index(a),66);
  assert.equal(a.json.airQuality.scale,"HJ6332012");
  assert.equal(a.json.airQuality.pollutants.length,6);
  assert.equal(a.json.forecastNextHour.minutes.length,85);
  assert.equal(a.json.forecastNextHour.minutes[1].precipitationChance,30);
  assert.match(a.notice,/国标 AQI 66.*未来60分钟降水 60 分钟/);
  for (const [arg,value] of [["",66],["Index=EU",27],["Index=US",81]]) assert.equal(index(await run({arg})),value);
  for (const opts of [{body:blank.buffer},{bodyBytes:true},{scoped:true},{body:Array.from(blank)}]) assert.equal(index(await run(opts)),66);
  for (const missing of ["TextEncoder","TextDecoder","URL","$httpClient"]) assert.deepEqual((await run({missing})).calls,[]);
  const usa={...aq,aqi:{usa:151,chn:96},pm25:58};
  const us=await run({arg:"Index=US",air:usa,prob:[.99,.95,0,0]});
  assert.equal(index(us),151);
  assert.equal(us.json.airQuality.scale,"EPA_NowCast");
  assert.equal(us.json.airQuality.categoryIndex,4);
  assert.equal(us.json.airQuality.metadata.providerName,"彩云天气 · US AQI");
  assert.equal(us.json.airQuality.pollutants.find(p=>p.pollutantType==="PM2_5").amount,58);
  assert.ok(us.json.airQuality.pollutants.every(p=>p.index==null));
  assert.match(us.notice,/美标 AQI 151 · 国标 96 · PM₂.₅ 58 µg\/m³/);
  assert.match(us.notice,/每30分 99% 95% \| 0% 0%/);
  assert.equal(JSON.parse(us.cache["WK3.rain.v62"])[0].aq.scale,"EPA_NowCast");
  assert.deepEqual([0,29,30,59,60,84].map(i=>us.json.forecastNextHour.minutes[i].precipitationChance),[99,99,95,95,0,0]);
  assert.equal(us.json.forecastNextHour.condition[0].forecastToken,"CONSTANT");
  assert.ok(us.json.forecastNextHour.minutes.every(m=>m.perceivedPrecipitationIntensity>0));
  const later=await run({series:[...Array(60).fill(0),...Array(60).fill(.7)],prob:[0,0,.86,.78]});
  assert.match(later.notice,/每30分 0% 0% \| 86% 78%.*未来60分钟降水 0 分钟/);
  assert.equal(later.json.forecastNextHour.condition[0].forecastToken,"START");
  const less=await run({arg:"Index=US",air:{...aq,aqi:{usa:42,chn:96}}});
  assert.equal(index(less),42);
  assert.equal(less.json.airQuality.categoryIndex,1);
  for(const value of [undefined,null,-1,501,7.5]){
    const noUS=await run({arg:"Index=US",air:{...usa,aqi:{usa:value,chn:96}}});
    assert.equal(noUS.json.airQuality,undefined);
    assert.equal(noUS.json.forecastNextHour.minutes.length,85);
    assert.doesNotMatch(noUS.notice,/美标 AQI 96/);
  }
  console.log("PASS: US field and scale, both index directions, no silent substitution, four probability periods and continuous rain");
  const currentWeather={temperature:21.5,asOf:time};
  const seed=a.encode({currentWeather,airQuality:{scale:"HJ6332012.2604",metadata:{temporarilyUnavailable:true}}});
  const uspin=await run({arg:"Index=US",ds:"currentWeather,locationInfo",body:seed});
  assert.equal(uspin.json.airQuality.scale,"EPA_NowCast");
  assert.equal(index(uspin),81);
  const marker=await run({ds:"currentWeather,locationInfo",body:seed});
  assert.equal(index(marker),66);
  assert.equal(marker.json.airQuality.scale,"HJ6332012.2604");
  assert.equal(marker.json.currentWeather.temperature,21.5);
  assert.match(marker.notice,/实况补点/);
  assert.deepEqual(marker.calls,["realtime"]);
  const newPoint=await run({ds:"currentWeather",body:a.encode({currentWeather})});
  assert.equal(index(newPoint),66);
  assert.equal(newPoint.json.currentWeather.temperature,21.5);
  assert.deepEqual((await run({ds:"currentWeather",arg:"Pin=0"})).calls,[]);
  assert.match((await run({ds:"airQuality"})).notice,/单点 AQ/);
  const originalEU=a.encode({airQuality:{scale:"EU.EAQI",index:17}});
  assert.equal((await run({body:originalEU})).json.airQuality.scale,"HJ6332012");
  const noCountry=await run({country:"",body:a.encode({locationInfo:{countryCode:"CN"}})});
  assert.equal(index(noCountry),66);
  for (const opts of [{country:""},{country:"SG",ds:"airQuality"},{country:"US"},{ds:"weatherAlerts"},
                      {status:304},{url:route.replace("/30/","/150/")+"?country=CN&dataSets="+both},
                      {url:route.replace("weatherkit.apple.com","example.org")+"?country=CN&dataSets="+both}]) {
    assert.deepEqual((await run(opts)).calls,[]);
  }
  const sg=await run({country:"SG",ds:"currentWeather,forecastHourly",body:originalEU});
  assert.deepEqual(sg.calls,["minutely"]);
  assert.equal(index(sg),17);
  assert.equal(sg.json.airQuality.scale,"EU.EAQI");
  assert.match(sg.notice,/WK3 v6\.2 · 原生 · SG.*降水 60 分钟/);
  assert.deepEqual((await run({country:"SG",body:a.bytes})).calls,[]);
  const original=await run({body:a.bytes});
  assert.deepEqual(original.calls,["realtime"]);
  assert.match(original.notice,/原预报/);
  const series=Array(120).fill(0);
  series[60]=series[61]=.5;
  assert.match((await run({series})).notice,/未来60分钟降水 0 分钟/);
  series[7]=series[8]=series[59]=.5;
  const mixed=await run({series,description:"有雪",prob:[.3,.3,.3,.1]});
  assert.match(mixed.notice,/降水 3 分钟，约 7 分钟后开始/);
  assert.equal(mixed.json.forecastNextHour.minutes[1].precipitationChance,30);
  assert.match((await run({series:series.slice(0,20)})).notice,/仅覆盖 20\/60 分钟/);
  const missingRain=await run({series:Array(120).fill(null)});
  assert.equal(index(missingRain),66);
  assert.match(missingRain.notice,/无效强度/);
  assert.doesNotMatch(missingRain.notice,/降水 0 分钟/);
  const firstOnly=await run({series:[0.45,...Array(119).fill(0)]});
  assert.match(firstOnly.notice,/降水 1 分钟/);
  assert.equal(firstOnly.json.forecastNextHour.minutes[0].startTime,Math.floor(time/60)*60);
  const point=JSON.parse(firstOnly.cache["WK3.rain.v62"])[0];
  assert.equal(point.rain.values[0],0.45);
  assert.equal(point.aq.index,66);
  assert.equal(point.aq.pm,44);
  assert.equal(firstOnly.target,undefined);
  assert.deepEqual((await run({arg:"Chart=0"})).cache,{});
  const burst=await run({series:Array(120).fill(0)});
  const repeat=await run({series:Array(120).fill(0),cache:burst.cache});
  assert.equal(repeat.notice,"");
  assert.ok(repeat.bytes);
  const newRain=await run({cache:burst.cache});
  assert.match(newRain.notice,/未来60分钟降水 60 分钟/);
  assert.match((await run({cache:burst.cache,arg:"Notify=2"})).notice,/WK3 v6\.2 · 原生/);
  const native=await run({arg:"Native=1",native:true});
  assert.match(native.notice,/A– B– C– D– · 0 时刻.*网格已就绪/);
  // Simulate dismissing map notices. A new city request must still show the
  // summary even during the 90-second city notification cooldown.
  const cache=native.cache;
  const radar=new vm.Script(fs.readFileSync(__dirname+"/../NativeRadar.js","utf8"));
  const mapURL="https://weather-map.apple.com/v1/mapOverlay/";
  async function map(path,body) {
    let result;
    const c=vm.createContext({Date:Clock,URL,TextEncoder,TextDecoder,ArrayBuffer,Uint8Array,DataView,
      $persistentStore:{read:k=>cache[k],write(v,k){cache[k]=v;return true;}},
      $argument:"Notify=1",$request:{url:mapURL+path},$done:v=>{result=v},$notification:{post(){throw Error("no notification")}}
    });
    if(body)c.$response={body};
    await radar.runInContext(c);
    return result;
  }
  await map("coverage/radar",JSON.stringify({type:"FeatureCollection",features:[]}));
  const x=Math.floor(290/360*512),y=Math.floor((1-Math.asinh(Math.tan(Math.PI/6))/Math.PI)*256);
  for(const offset of [0,600,1200]){
    const result=await map("precipitationRadarMap?x="+x+"&y="+y+"&z=9&frameTime="+(time+offset));
    assert.equal(result.response.body.length,16452);
  }
  const recap=await run({arg:"Native=1",native:true,cache});
  assert.match(recap.notice,/CN · 已回读 A✓ B– C✓ D✓ · 3 时刻/);
  assert.equal(index(recap),66);
  assert.equal((await run({arg:"Native=1",native:true,cache})).notice,"");
  assert.equal((await run({arg:"Native=1&Notify=0",native:true,cache})).notice,"");
  console.log("PASS: map status recovered on city refresh despite undelivered notifications");
  assert.equal(JSON.parse(native.cache["WK6.model.2.regions"])[0].rates.length,49);
  const offline=await run({arg:"Native=1",native:"down"});
  assert.equal(index(offline),66);
  assert.equal(offline.json.forecastNextHour.minutes.length,85);
  assert.equal(offline.cache["WK6.model.2.regions"],undefined);
  const quiet=await run({arg:"Notify=0&Rain=0"});
  assert.equal(quiet.notice,"");
  assert.deepEqual(quiet.calls,["realtime"]);
  const json=await run({type:"application/json",body:'{"other":true}'});
  assert.equal(index(json),66);
  assert.equal(json.json.other,true);
  for (const issue of ["fail","invalid"]) {
    assert.equal(index(await run({[issue]:"minutely"})),66);
    assert.equal((await run({[issue]:"realtime"})).json.forecastNextHour.minutes.length,85);
  }
  assert.equal((await run({ds:"airQuality",fail:"realtime"})).bytes,undefined);
  console.log("PASS: WK3 and JSON, CN indices, scale revisions, point requests, SG, native data, minute windows, scope, switches and independent failures");
}
main().catch(e=>{console.error(e.message.slice(0,250),e.stack.split("\n").filter(l=>l.includes("replay.cjs")).slice(-2));process.exitCode=1;});
