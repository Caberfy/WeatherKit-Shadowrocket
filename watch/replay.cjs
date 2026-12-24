// Offline replay of Shadowrocket's response API. No network or device data.
const vm = require("node:vm");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const code = new vm.Script(fs.readFileSync(__dirname + "/WK3Watch.js","utf8"));
let now = 1782021627000;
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
  const legacy=opts.version===2;
  let output,cache=opts.cache || {},target;
  const ctx = {
    Date:Clock,URL,TextDecoder,TextEncoder,Uint8Array,ArrayBuffer,atob,btoa,console:{log(){}},
    $rocket:{},$argument:arg,$request:{method:"GET",headers:opts.headers??{"User-Agent":opts.ua??"WeatherDaemon/1 Darwin/26"},url:opts.url || (legacy?route.replace('/v3/','/v2/'):route)+"?"+city+"dataSets="+ds},
    $response:{status:opts.status ?? 200,headers:{"Content-Type":type,"ETag":"old","Content-Length":"12"},body},
    $persistentStore:{read:k=>cache[k],write(v,k){cache[k]=v;return true;}},
    $notification:{post(...message){notices.push(message.slice(0,3).join(" "));target=message[3]?.openUrl;}},
    $httpClient:{get(o,cb) {
      if(opts.stall)return;
      if(opts.noGrid && o.url.startsWith("https://api.open-meteo.com"))throw Error("unexpected grid");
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
  if(opts.stall) {
    ctx.setTimeout=(fn,ms)=>{assert.equal(ms,3000);return setTimeout(fn,5)};
    ctx.clearTimeout=clearTimeout;
  }
  if (opts.bodyBytes) {ctx.$response.bodyBytes=body;delete ctx.$response.body;}
  if (opts.missing) delete ctx[opts.missing];
  vm.createContext(ctx);
  if (opts.scoped) vm.runInContext("const $httpClient=globalThis.$httpClient;delete globalThis.$httpClient",ctx);
  await code.runInContext(ctx,{timeout:4000});
  assert.ok(output);
  vm.runInContext("const codecTest="+(legacy?"ti":"ai"),ctx);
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
      const report=vm.runInContext('codecTest.decodeWithReport(new l(bytes),["airQuality","forecastNextHour","currentWeather","locationInfo"])',ctx);
      assert.equal(report.failures.length,0);
      json=report.json;
    } else json=JSON.parse(bytes);
  }
  return {
    bytes, json, cache, target, notice:notices.join(" "), calls:requests.map(x=>x[1]).sort(),
    read(bytes){ctx.input=bytes;return vm.runInContext('codecTest.decodeWithReport(new l(input),["currentWeather","airQuality"]).json',ctx)},
    encode(seed){ctx.seed=seed;ctx.blank=blank;return vm.runInContext("codecTest.encode(new l(blank),seed)",ctx);}
  };
}

const moduleRules=fs.readFileSync(__dirname+"/WeatherKit-Watch.srmodule","utf8").split(/\r?\n/);
function argsFor(script) {
  const args=moduleRules.filter(line=>line.includes("/"+script+",")).map(line=>line.split("argument=")[1]);
  assert.ok(args.length && args.every(a=>a===args[0] && a.startsWith("Notify=0")));
  return args[0];
}
const quiet=argsFor("WK3Watch.js"), options=quiet.replace("Notify=0","Notify=1");
const watch="Weather/1.0 (Watch8,1; watchOS 27.0)";
const phone="Weather/1.0 (iPhone15,2; iOS 27.3)";
const weather={asOf:time,temperature:15.5,temperatureApparent:14.25,cloudCover:64,humidity:71,windSpeed:3.25,windDirection:225,pressure:1013.25};
const config={ua:watch,arg:options,ds:"currentWeather,airQuality",noGrid:true};
async function main() {
  const base=await run({arg:"Index=US",ds:"airQuality"});
  const legacy=await run({version:2,arg:options,ds:"airQuality"});
  const v3=base.encode({currentWeather:weather});
  const v2=legacy.encode({currentWeather:{...weather,precipitationAmountNext1hByType:[],precipitationAmountNext6hByType:[],
    precipitationAmountNext24hByType:[],precipitationAmountPrevious1hByType:[],precipitationAmountPrevious6hByType:[],precipitationAmountPrevious24hByType:[]}});
  for(const [version,src,body] of [[3,base,v3],[2,legacy,v2]]){
    const original=src.read(body).currentWeather;
    assert.equal(original.temperature,15.5);
    const cold=await run({...config,version,body});
    assert.deepEqual(cold.calls,["realtime"]);
    assert.ok(cold.json,cold.notice);
    assert.equal(cold.json.airQuality.index,81);
    assert.equal(cold.json.airQuality.scale,"EPA_NowCast");
    assert.equal(JSON.stringify(cold.json.currentWeather),JSON.stringify(original));
    assert.match(cold.notice,new RegExp("Watch · v"+version+" CN 请求 AQ · 已回读 15.5°C · 美标 AQI 81"));
    const silent=await run({...config,version,body,arg:quiet});
    assert.equal(silent.notice,"");
    assert.deepEqual(silent.bytes,cold.bytes);
    const fail=await run({...config,version,body,arg:quiet,fail:"realtime"});
    assert.equal(fail.notice,"");
    assert.equal(fail.bytes,undefined);
    console.log("PASS: v"+version+" US AQI with untouched currentWeather, silent success and fallback");
    const cache={};
    const main=await run({...config,ua:phone,body:v3,cache,air:{...aq,aqi:{usa:151,chn:96}}});
    assert.match(main.notice,/iPhone · v3 CN 请求 AQ · 已回读 15.5°C · 美标 AQI 151/);
    const follow=await run({...config,body,version,cache,ds:"currentWeather",air:{...aq,aqi:{usa:11,chn:8}}});
    assert.match(follow.notice,/复用近期美标读数/);
    assert.equal(follow.json.airQuality.index,151);
    assert.equal(JSON.stringify(follow.json.currentWeather),JSON.stringify(original));
    assert.deepEqual(follow.calls,[]);
    const distant=await run({...config,version,body,cache,url:route.replace("/30/","/32/").replace("/v3/","/v"+version+"/")+"?country=CN&dataSets=airQuality,currentWeather"});
    assert.deepEqual(distant.calls,["realtime"]);
    assert.equal(distant.json.airQuality.index,81);
    const expired=await run({...config,body,version,cache:(()=>{const c={...cache};const k="WK3.watch.us.1";
      c[k]=JSON.stringify(JSON.parse(c[k]).map(row=>({...row,at:time-301})));return c;})()});
    assert.deepEqual(expired.calls,["realtime"]);
    const sg=await run({...config,version,body,country:"SG",cache});
    assert.equal(sg.bytes,undefined);
    assert.deepEqual(sg.calls,[]);
    const failed=await run({...config,version,body,fail:"realtime"});
    assert.equal(failed.bytes,undefined);
    assert.match(failed.notice,/保留原响应/);
    const timeout=await run({...config,version,body,stall:true});
    assert.equal(timeout.bytes,undefined);
    assert.match(timeout.notice,/超时/);
  }
  const cache={};
  const savedWeather={...weather,metadata:{latitude:30,longitude:110,providerName:"Apple Weather",sourceType:"MODELED",
    expireTime:time+600,readTime:time,reportedTime:time,temporarilyUnavailable:false}};
  const real=base.encode({currentWeather:savedWeather});
  const prepared=await run({...config,ua:phone,body:real,cache});
  assert.equal(prepared.json.currentWeather.temperature,15.5);
  const same=await run({...config,cache});
  assert.match(same.notice,/补回近期苹果实况/);
  assert.equal(same.json.currentWeather.temperature,15.5);
  assert.equal(same.json.currentWeather.temperatureApparent,14.25);
  assert.equal(same.json.currentWeather.humidity,71);
  assert.equal(same.json.currentWeather.asOf,time);
  assert.equal(same.json.airQuality.index,81);
  assert.deepEqual(same.calls,[]);
  const newReading=await run({...config,cache,body:base.encode({currentWeather:{...weather,temperature:0}})});
  assert.equal(newReading.json.currentWeather.temperature,0);
  assert.doesNotMatch(newReading.notice,/补回/);
  const otherCity=await run({...config,cache,url:route.replace('/30/','/33/')+'?country=CN&dataSets=currentWeather'});
  assert.equal(otherCity.json.currentWeather,undefined);
  const otherVersion=await run({...config,cache,version:2});
  assert.equal(otherVersion.json.currentWeather,undefined);
  const onlyAQ=await run({...config,cache,ds:"airQuality"});
  assert.equal(onlyAQ.json.currentWeather,undefined);
  const old=JSON.parse(JSON.stringify(cache));
  const k="WK3.watch.current.1.v3";
  old[k]=JSON.stringify(JSON.parse(old[k]).map(r=>({...r,at:time-300})));
  assert.equal((await run({...config,cache:old})).json.currentWeather,undefined);
  const loc=legacy.encode({locationInfo:{countryCode:"CN"}});
  assert.equal((await run({...config,version:2,country:"",body:loc})).json.airQuality.index,81);
  console.log("PASS: missing Apple observation only, valid 0 degrees, city/version/expiry boundaries, v2 country metadata");
  const hidden=await run({...config,ua:"WeatherDaemon/1 Darwin/26",body:v3});
  assert.match(hidden.notice,/设备未标明/);
  const multi=await run({...config,headers:{"X-Apple-Client-Info":"<Watch9,3>","Authorization":"private-test"},body:v3,ds:"currentWeather,forecastHourly,forecastDaily"});
  assert.match(multi.notice,/Watch · v3/);
  assert.deepEqual(multi.calls,["realtime"]);
  assert.doesNotMatch(JSON.stringify(multi.cache)+multi.notice,/private-test|Watch9,3|weatherkit.apple.com/);
  const j=await run({...config,version:2,type:"application/json",body:JSON.stringify({currentWeather:weather,other:[1,2]})});
  assert.equal(j.json.currentWeather.temperature,15.5);
  assert.equal(j.json.airQuality.index,81);
  assert.deepEqual(j.json.other,[1,2]);
  const rain=await run({...config,ua:phone,noGrid:false,ds:"airQuality,currentWeather,forecastHourly,forecastNextHour",body:v3,native:true});
  assert.equal(rain.json.forecastNextHour.minutes.length,85);
  assert.equal(rain.json.currentWeather.temperature,15.5);
  assert.equal(rain.json.airQuality.index,81);
  assert.ok(rain.cache["WK6.model.2.regions"],rain.notice);
  assert.match(rain.notice,/网格已就绪/);
  assert.equal(base.notice,"");
  for(const arg of [quiet,{Notify:0,Index:"US",Rain:1,Native:1,Watch:1,Pin:1},quiet.replace("Notify=0&","")]) {
    for(const native of [true,"down"]) {
      const result=await run({...config,ua:phone,noGrid:false,ds:"airQuality,currentWeather,forecastHourly,forecastNextHour",body:v3,native,arg});
      assert.equal(result.notice,"");
      assert.deepEqual(result.bytes,rain.bytes);
      assert.equal(!!result.cache["WK6.model.2.regions"],native===true);
    }
  }
  console.log("PASS: quiet iPhone AQ + rain, identical output with grid ready or offline");
  const onlyHours=await run({...config,ua:"WeatherKit_Weather_watchOS_Version/27",ds:"forecastHourly",body:v3});
  assert.match(onlyHours.notice,/Watch · v3 CN 补入 AQ · 已回读/);
  assert.equal(onlyHours.json.airQuality.index,81);
  assert.equal(onlyHours.json.currentWeather.temperature,15.5);
  assert.deepEqual(onlyHours.calls,["realtime"]);
  for(const version of [2,3]){
    const mobile={...config,noGrid:false,ua:"WeatherKit_Weather_iPhone_Version/27",ds:"currentWeather,forecastHourly",country:"SG",
      url:route.replace('/v3/','/v'+version+'/').replace('/30/110','/1.33/103.74')+'?country=SG&dataSets=currentWeather,forecastHourly',
      native:true,version,body:version===3?v3:v2};
    const dry=await run({...mobile,series:Array(120).fill(0),prob:[0,0,0,0]});
    assert.ok(dry.json,dry.notice);
    assert.match(dry.notice,/无可绘雨势 · 网格✓/);
    assert.equal(dry.json.airQuality,undefined);
    assert.ok(dry.cache["WK6.model.2.regions"]);
    const wet=await run({...mobile,series:[...Array(40).fill(0),...Array(80).fill(.6)]});
    assert.equal(wet.json.forecastNextHour.minutes.length,85);
    assert.equal(wet.json.currentWeather.temperature,15.5);
    assert.match(wet.notice,/有雨势 20 分钟 · 网格✓/);
    assert.ok(wet.cache["WK6.model.2.regions"]);
    console.log("PASS v"+version+" Singapore full iPhone, grid in dry and wet conditions");
  }
  const loadAvailability=new vm.Script(fs.readFileSync(__dirname+"/Availability.js","utf8"));
  for(const binary of [false,true]){
    const cache={},info=[];
    function runList(values,state=200,arg=argsFor("Availability.js")) {
      let out;
      const raw=JSON.stringify(values);
      loadAvailability.runInNewContext({$argument:arg,URL,TextDecoder,TextEncoder,ArrayBuffer,Uint8Array,
        $request:{url:"https://weatherkit.apple.com/api/v1/availability/30/110",headers:{"user-agent":"WeatherKit_Weather_watchOS_Version"}},
        $response:{headers:{"Content-Type":"application/json","Content-Length":"9",ETag:"outdated",Vary:"test"},
          status:state,body:binary?new TextEncoder().encode(raw):raw},
        $persistentStore:{read:k=>cache[k],write:(v,k)=>cache[k]=v},$notification:{post:(...m)=>info.push(m.join(" "))},
        $done:r=>out=r});
      return out;
    }
    const out=runList(["currentWeather","extra"]);
    const list=JSON.parse(binary?new TextDecoder().decode(out.body):out.body);
    assert.ok(list.includes("airQuality")&&list.includes("extra")&&list.includes("forecastNextHour"));
    assert.equal(out.headers.ETag,undefined);
    assert.equal(out.headers["Content-Length"],undefined);
    assert.equal(out.headers["Cache-Control"],"no-store");
    assert.equal(out.headers.Vary,"test");
    assert.equal(info.length,0);
    assert.deepEqual(runList(["currentWeather","extra"],200,"Notify=1").body,out.body);
    assert.match(info[0],/Watch · 功能列表 已补入 AQ/);
    assert.equal(runList(list).body,undefined);
    assert.equal(runList(["currentWeather"],304).body,undefined);
    assert.equal(runList({other:true}).body,undefined);
  }
  console.log("PASS: availability arrays, no stale headers, Watch hourly-only AQ, device labels");
  const native=await run({...config,body:v3,ds:"currentWeather",status:304});
  assert.equal(native.bytes,undefined);
  assert.deepEqual(native.calls,[]);
  assert.equal((await run({...config,body:v3,type:"application/octet-stream"})).bytes,undefined);
  console.log("PASS: cross-version cache, expiry, other city, overseas, HTTP errors, timeout, device hints, JSON, iPhone rain & map");
}
main().catch(e=>{console.error(e.message.slice(0,300),e.stack.split("\n").filter(l=>l.includes("replay.cjs")).slice(-4));process.exitCode=1;});