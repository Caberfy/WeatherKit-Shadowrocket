// WeatherKit for Shadowrocket · native map v6.4.0 · Apache-2.0
// Model precipitation by Open-Meteo. This is a regional forecast, not a radar observation.
const WK6Grid = (() => {
  const arg = typeof $argument === "undefined" ? null : $argument;
  const diagnostics = typeof arg === "string"
    ? /(?:^|&)Notify=[12](?:&|$)/.test(arg)
    : ["1", "2"].includes(String(arg?.Notify));
  const prefix="WK6.model.2.", clock=()=>Math.floor(Date.now()/1000);
  function read(key, fallback) {
    try {return JSON.parse($persistentStore.read(prefix+key)||"null")??fallback} catch {return fallback}
  }
  function write(key,v) {
    try {return $persistentStore.write(JSON.stringify(v),prefix+key)!==false} catch {return false}
  }
  function notice(kind,detail,ttl=1200) {
    if (!diagnostics) return;
    const key="notice."+kind, at=clock(), last=read(key,0);
    if (last && last<=at && at-last<ttl) return;
    write(key,at);
    try {$notification.post("WK3 v6.4.0 · 原生地图",detail,"Open-Meteo 区域预报 · 非实测雷达")}catch{}
  }
  // A and B are observations, not prerequisites. Split the timeline into
  // seven small buckets so simultaneous requests for adjacent minutes do
  // not normally overwrite each other in separate Shadowrocket webviews.
  const recent=600, bins=7;
  function entries(key,now) {
    const list=read("monitor61."+key,[]);
    return Array.isArray(list)?list.filter(e=>e && e.at<=now && now-e.at<recent):[];
  }
  function record(key,ids,now,value) {
    const list=entries(key,now);
    const changed=ids.filter(id=>!list.some(e=>e.id===id&&e.v===value&&e.at===now));
    if(!changed.length)return false;
    const next=changed.map(id=>({id,v:value,at:now}));
    // Keep the last ten minutes, capped even for unusual sub-minute requests.
    for(const e of list)if(!changed.includes(e.id)||e.v!==value)next.push(e);
    return write("monitor61."+key,next.slice(0,key[0]==="t"?96:6));
  }
  function summary(g,now=clock()) {
    const has=k=>entries(k,now).some(e=>e.id===g.id);
    const times=[];
    for(let i=0;i<bins;i++)for(const e of entries("t"+i,now))if(e.id===g.id)times.push(e.v);
    const n=times.length, a=has("A"), b=has("B");
    const flags=["A","B","C","D"].map((x,i)=>x+([a,b,n,n>=3][i]?"✓":"–")).join(" ");
    const hhmm=t=>new Date((t+28800)*1000).toISOString().slice(11,16);
    const start=n?Math.min(...times):0,end=n?Math.max(...times):0;
    const span=n?hhmm(start)+(n>1?"–"+hhmm(end):""):"";
    return {flags,n,span,wide:n>=3&&end-start>=3600,line:flags+" · "+n+" 时刻",a,b,
      detail:n?"已生成图块 "+span:b?"常规预报图已请求":"暂未记录图块"};
  }
  function track(grids,kind,value=1) {
    if (!diagnostics) return;
    try {
      const now=clock(), group=[...new Map(grids.map(g=>[g.id,g])).values()];
      const key=kind==="C"?"t"+(Math.floor(value/60)%bins):kind;
      if(!record(key,group.map(g=>g.id),now,value))return;
      const updates=[];
      for(const g of group){
        const s=summary(g,now);
        // One notification per transition. Repeated x/y tiles for one time
        // cannot advance D. Report a full-hour span separately when seen.
        const stage=kind==="C"?(s.wide?"hour":s.n>=3?"D":"C"):kind;
        const last=entries("sent."+stage,now).find(e=>e.id===g.id);
        if(last && now-last.at<120)continue;
        updates.push({g,s,stage});
      }
      if(!updates.length)return;
      // Coverage metadata can update all six cached regions in one response.
      const countries=[...new Set(updates.map(u=>u.g.id.split(".")[0]))].join("/");
      const title="WK3 v6.4.0 · 地图 · "+countries;
      const multi=updates.length>1, first=updates[0].s;
      const line=multi?kind+"✓ · "+updates.length+" 个区域分别记录":first.line;
      const detail=multi?updates.slice(0,2).map(u=>u.g.id.split(".")[0]+" "+u.s.line).join("\n"):first.detail;
      $notification.post(title,line,multi?detail:detail+" · Open-Meteo 模型");
      for(const item of updates)record("sent."+item.stage,[item.g.id],now,1);
    } catch {}
  }

  function center(p) {
    if(!["CN","SG"].includes(p.country))return;
    const lat=Number(p.latitude),lon=Number(p.longitude);
    if(!Number.isFinite(lat)||!Number.isFinite(lon))return;
    if(p.country==="SG"){
      if(lat<1.1||lat>1.5||lon<103.55||lon>104.1)return;
      return {lat:1.3,lon:103.85,id:"SG"};
    }
    if(lat<18||lat>54||lon<73||lon>135)return;
    const a=Math.round(lat*4), b=Math.round(lon*4);
    return {lat:a/4,lon:b/4,id:"CN."+a+"."+b};
  }
  function query(c) {
    const ys=[],xs=[],dy=.20,dx=dy/Math.cos(c.lat*Math.PI/180);
    for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
      ys.push((c.lat+y*dy).toFixed(3));xs.push((c.lon+x*dx).toFixed(3));
    }
    return {dx,dy,url:"https://api.open-meteo.com/v1/forecast?latitude="+ys.join(",")+"&longitude="+xs.join(",")+
      "&hourly=precipitation&timeformat=unixtime&past_hours=2&forecast_hours=6&timezone=GMT"};
  }
  function convert(c,rows,at=clock()) {
    if(!Array.isArray(rows)||rows.length!==49)throw Error("size");
    const {dx,dy}=query(c);
    const times=rows[0].hourly.time;
    if(times.length<7||!times.every((t,i)=>Number.isInteger(t)&&(!i||t===times[i-1]+3600))||
      times[0]>at-3600||times[times.length-1]<at+8100)throw Error("clock");
    const rates=rows.map(row=>{
      const k=row.hourly;
      if(row.hourly_units?.precipitation!=="mm"||k.time.length!==times.length||
        k.precipitation.length!==times.length||!k.time.every((t,i)=>t===times[i]))throw Error("grid");
      // Each amount covers the hour ending at the matching UTC timestamp.
      return k.precipitation.map(mm=>Number.isFinite(mm)&&mm>=0?mm:null);
    });
    if(rates.some(r=>r.some(v=>v===null)))throw Error("missing");
    return {...c,dx,dy,start:times[0]-3600,end:times[times.length-1],at,rates};
  }
  function active(at=clock()) {
    return read("regions",[]).filter(g=>g&&g.at>at-1500&&g.at<=at+30&&g.start<=at&&g.end>=at+3600&&g.rates?.length===49);
  }
  function fetchGrid(c) {
    return new Promise(resolve=>{
      let settled=false,timer;
      const finish=g=>{if(!settled){settled=true;if(timer&&typeof clearTimeout==="function")clearTimeout(timer);resolve(g)}};
      if(typeof setTimeout==="function")timer=setTimeout(()=>finish(null),5500);
      try {
        $httpClient.get({url:query(c).url,timeout:5,headers:{Accept:"application/json"},"auto-redirect":false},(err,res,raw)=>{
          if(settled)return;
          try {
            if(err||Number(res?.statusCode??res?.status)!==200)return finish(null);
            const body=ArrayBuffer.isView(raw)||raw instanceof ArrayBuffer?new TextDecoder().decode(raw):raw;
            finish(convert(c,typeof body==="string"?JSON.parse(body):body));
          }catch{finish(null)}
        });
      }catch{finish(null)}
    });
  }
  async function prepare(p) {
    try {
      const c=center(p);
      if(!c||typeof $persistentStore==="undefined")return;
      const at=clock(),old=active(at).find(r=>r.id===c.id);
      if(old && at-old.at<900)return old;
      const queue=read("attempts",[]).filter(x=>x.at<=at&&at-x.at<120);
      if(queue.some(x=>x.id===c.id)||queue.length>=4)return old;
      write("attempts",[{id:c.id,at},...queue]);
      const grid=await fetchGrid(c);
      if(!grid){if(!old)notice("miss","区域预报暂缺，保留苹果原图",900);return old}
      const next=[grid,...active().filter(r=>r.id!==c.id)].slice(0,6);
      if(!write("regions",next))return old;
      return grid;
    }catch{}
  }
  async function ready(){
    let fields=active();
    // The city request and the map coverage request can arrive together.
    if(fields.length===0&&typeof setTimeout==="function"){
      for(let i=0;i<14&&!fields.length;i++){
        if(!read("attempts",[]).some(a=>a.at>=clock()-4)&&i>=2)break;
        await new Promise(done=>setTimeout(done,200));
        fields=active();
      }
    }
    return fields;
  }
  return {clock,center,query,convert,active,prepare,ready,notice,read,write,summary,track};
})();
// The native player owns the playback clock. Never relabel the 12-hour timeline.
const WK6Native = (() => {
  const G=WK6Grid, toRad=Math.PI/180;
  function stamp(s) {
    if(typeof s!=="string"||!s)return NaN;
    if(/^\d{10}$/.test(s))return +s;
    if(/^\d{13}$/.test(s))return Math.floor(+s/1000);
    if(/^\d{12}(?:\d\d)?$/.test(s))s=s.slice(0,4)+"-"+s.slice(4,6)+"-"+s.slice(6,8)+"T"+s.slice(8,10)+":"+s.slice(10,12)+":"+(s.slice(12,14)||"00")+"Z";
    if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/i.test(s))return NaN;
    return Math.floor(Date.parse(s)/1000);
  }
  function parse(u) {
    const p=u.searchParams;
    const int=k=>/^\d+$/.test(p.get(k)||"")?Number(p.get(k)):NaN;
    const x=int("x"),y=int("y"),z=int("z"),n=2**z,scale=p.has("scale")?int("scale"):1;
    if(!(z>=5&&z<=17&&x>=0&&x<n&&y>=0&&y<n&&[1,2].includes(scale)))return;
    const time=stamp(p.get("frameTime")||p.get("time")||p.get("timestamp")||p.get("validTime"));
    const lat=v=>Math.atan(Math.sinh(Math.PI*(1-2*v/n)))/toRad;
    return {x,y,z,n,time,width:256*scale,format:p.get("colorFormat"),
      s:lat(y+1),nort:lat(y),w:x/n*360-180,e:(x+1)/n*360-180};
  }
  function overlap(g,t) {
    return t.s<g.lat+3*g.dy&&t.nort>g.lat-3*g.dy&&t.w<g.lon+3*g.dx&&t.e>g.lon-3*g.dx;
  }
  function covers(grids,t) {
    return grids.filter(g=>overlap(g,t) && t.time>=g.start && t.time<=g.end);
  }
  // Approximate rain reflectivity via Z = 200 R^1.6. Values are model estimates.
  function radarCode(rate) {
    if(rate===null)return 255;
    if(!(rate>0))return 0;
    const dbz=10*Math.log10(200)+16*Math.log10(rate);
    return Math.max(0,Math.min(254,Math.round((dbz-5)*254/50)));
  }
  // Monotone cubic Hermite interpolation of the cumulative precipitation.
  // Its derivative is nonnegative, integrates to each hourly total, and
  // cannot create precipitation in a dry hour.
  function rate(r,pos) {
    const i=Math.max(0,Math.min(Math.floor(pos),r.length-1)),f=Math.max(0,Math.min(1,pos-i));
    const m=r[i];
    if(m===0)return 0;
    const a=r[i-1]??m,b=r[i+1]??m;
    const left=2*a*m/(a+m),right=2*m*b/(m+b);
    return Math.max(0,6*f*(1-f)*m+(3*f*f-4*f+1)*left+(3*f*f-2*f)*right);
  }
  function plane(g,t) {
    const pos=(t-g.start)/3600;
    return {...g,pixels:g.rates.map(r=>rate(r,pos))};
  }
  function at(planes,lat,lon,used) {
    let best=20,value=null,chosen;
    for(const g of planes) {
      const u=(lon-g.lon)/g.dx+3,v=(lat-g.lat)/g.dy+3;
      if(u<0||u>6||v<0||v>6)continue;
      const d=(u-3)**2+(v-3)**2;
      if(d>=best)continue;
      const x=Math.min(5,Math.floor(u)),y=Math.min(5,Math.floor(v)),i=y*7+x;
      const a=u-x,b=v-y,p=g.pixels;
      value=(1-b)*((1-a)*p[i]+a*p[i+1])+b*((1-a)*p[i+7]+a*p[i+8]);best=d;chosen=g.id;
    }
    if(used&&chosen)used.add(chosen);
    return value;
  }
  // KTX 1, GL_COMPRESSED_RGBA_ASTC_8x8_KHR. Each 8x8 texel block uses
  // an LDR UNORM16 constant color. No WebView canvas, HTTP auth headers or native codec needed.
  function render(grids,t) {
    const fields=grids.map(g=>plane(g,t.time)), blocks=t.width/8, size=blocks*blocks*16;
    const out=new Uint8Array(68+size), view=new DataView(out.buffer);
    out.set([0xab,0x4b,0x54,0x58,0x20,0x31,0x31,0xbb,0x0d,0x0a,0x1a,0x0a]);
    [0x04030201,0,1,0,0x93b7,0x1908,t.width,t.width,0,0,1,1,0,size].forEach((v,i)=>view.setUint32(12+i*4,v,true));
    const lons=Array.from({length:blocks},(_,i)=>(t.x+(i+.5)/blocks)/t.n*360-180);
    const used=new Set();
    let k=68,valid=0,rainy=0;
    out.fill(255,68);
    for(let j=0;j<blocks;j++){
      const lat=Math.atan(Math.sinh(Math.PI*(1-2*(t.y+(j+.5)/blocks)/t.n)))/toRad;
      for(const lon of lons){
        const v=radarCode(at(fields,lat,lon,used));
        if(v!==255){valid++;if(v)rainy++}
        out[k]=0xfc;out[k+1]=0xfd;
        out.fill(v,k+8,k+14);
        k+=16;
      }
    }
    return {body:out,valid,rainy,used};
  }
  function ring(g) {
    const w=g.lon-g.dx*2.8,e=g.lon+g.dx*2.8,s=g.lat-g.dy*2.8,n=g.lat+g.dy*2.8;
    return [[w,s],[e,s],[e,n],[w,n],[w,s]].map(p=>p.map(x=>+x.toFixed(5)));
  }
  // Accept GeoJSON only in the radar coverage response or in a radar-specific subobject.
  function extend(doc,grids,explicit) {
    const additions=grids.map(g=>ring(g));
    const feature=r=>({type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[r]}});
    let count=0;
    const allowed=/^(?:precipitation[._-]?radar(?:map)?|radar(?:coverage|map)?|oneHourPrecipitation|precipitationNowcast)$/i;
    function addBox(o) {
      if(!Array.isArray(o.bbox)||o.bbox.length!==4)return;
      for(const r of additions){
        o.bbox[0]=Math.min(o.bbox[0],r[0][0]);o.bbox[1]=Math.min(o.bbox[1],r[0][1]);
        o.bbox[2]=Math.max(o.bbox[2],r[2][0]);o.bbox[3]=Math.max(o.bbox[3],r[2][1]);
      }
    }
    function expand(o,on,depth=0) {
      if(!o||depth>9)return;
      if(typeof o==="string"&&on&&o.length<5000000&&/^\s*\{/.test(o)){
        try{const j=JSON.parse(o),before=count;expand(j,true,depth+1);if(count!==before)return JSON.stringify(j)}catch{}
        return;
      }
      if(typeof o!=="object")return;
      if(Array.isArray(o)){
        if(on&&o.length&&o.every(v=>v?.type==="Feature")){o.push(...additions.map(feature));count++;return}
        for(const x of o)expand(x,on,depth+1);
        return;
      }
      const tagged=on||[o.name,o.overlay,o.overlayKind,o.kind,o.id,o.type,o.product,o.identifier].some(v=>typeof v==="string"&&allowed.test(v));
      if(tagged){
        if(o.type==="FeatureCollection"&&Array.isArray(o.features)){
          o.features.push(...additions.map(feature));addBox(o);count++;return;
        }
        if(o.type==="GeometryCollection"&&Array.isArray(o.geometries)){
          o.geometries.push(...additions.map(r=>feature(r).geometry));addBox(o);count++;return;
        }
        if(o.type==="Polygon"&&Array.isArray(o.coordinates)){
          o.type="MultiPolygon";o.coordinates=[o.coordinates,...additions.map(r=>[r])];addBox(o);count++;return;
        }
        if(o.type==="MultiPolygon"&&Array.isArray(o.coordinates)){
          o.coordinates.push(...additions.map(r=>[r]));addBox(o);count++;return;
        }
      }
      const before=count;
      for(const k of Object.keys(o)){
        if(k==="coordinates"||k==="bbox"||/^(?:airQuality|temperature|precipitationForecast|wind|colors|stops)$/i.test(k))continue;
        const result=expand(o[k],tagged||allowed.test(k),depth+1);
        if(typeof result==="string")o[k]=result;
      }
      if(before!==count)addBox(o);
    }
    expand(doc,explicit);
    return count;
  }
  function headers(input) {
    const out={};
    for(const [k,v] of Object.entries(input||{}))if(!/^(?:content-length|content-encoding|transfer-encoding|cache-control|etag|last-modified|expires|content-md5|digest|age)$/i.test(k))out[k]=v;
    out["Cache-Control"]="no-store";return out;
  }
  async function coverage(res,grids,explicit) {
    if(!grids.length){
      G.notice("cold","覆盖请求先到，请先打开城市详情再进地图",1200);return {};
    }
    if(Number(res.status??res.statusCode??200)!==200)return {};
    const raw=res.bodyBytes??res.body;
    let txt;
    try {
      if(typeof raw==="string")txt=raw;
      else {
        let b=ArrayBuffer.isView(raw)?new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength):new Uint8Array(raw);
        if(b[0]===31&&b[1]===139&&typeof DecompressionStream!=="undefined"){
          b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
        }
        txt=new TextDecoder("utf-8",{fatal:true}).decode(b);
      }
      const doc=JSON.parse(txt);
      if(extend(doc,grids,explicit)){
        const output=JSON.stringify(doc);
        const result={headers:headers(res.headers),body:typeof raw==="string"?output:new TextEncoder().encode(output)};
        G.track(grids,"A");
        return result;
      }
      if(explicit)G.notice("area-shape","A0 · 覆盖数据没有可用的 GeoJSON",1200);
    }catch{if(explicit)G.notice("area-encoding","A0 · 覆盖数据编码未匹配",1200)}
    return {};
  }
  async function handle(request,res) {
    const u=new URL(request.url);
    if(u.protocol!=="https:"||!/^weather-map2?\.apple\.com$/.test(u.hostname))return {};
    const match=u.pathname.match(/^\/v[123]\/mapOverlay\/(.+?)\/?$/);
    if(!match)return {};
    const path=match[1],atNow=G.clock();
    const grids=res?await G.ready():G.active(atNow);
    if(res){
      if(path==="coverage/radar")return coverage(res,grids,true);
      if(/^(?:[a-zA-Z0-9-]+\/)?metadata$/.test(path))return coverage(res,grids,false);
      return {};
    }
    if(!grids.length||!/^precipitation(RadarMap|Forecast|ForecastByFrameTime)$/.test(path))return {};
    const t=parse(u);
    if(!t){
      if(path==="precipitationRadarMap")G.notice("tile61","C0 · 收到地图请求，图块参数或缩放未匹配",600);
      return {};
    }
    const touched=grids.filter(g=>overlap(g,t));
    if(!touched.length)return {};
    if(path!=="precipitationRadarMap"){
      G.track(touched,"B");
      return {};
    }
    if(!Number.isFinite(t.time)){
      G.notice("no-stamp","C0 · 已请求雷达，但帧时间未识别",900);return {};
    }
    if(t.format && t.format.toLowerCase()!=="agr"){
      G.notice("unsupported","C0 · 已请求雷达，但图块格式未识别",900);return {};
    }
    if(t.time>atNow+3900||t.time<atNow-1200)return {};
    const near=covers(grids,t);if(!near.length)return {};
    const out=render(near,t);
    if(!out.valid)return {};
    G.track(near.filter(g=>out.used.has(g.id)),"C",t.time);
    return {response:{status:200,headers:{"Content-Type":"image/ktx","Cache-Control":"no-store"},body:out.body}};
  }
  return {stamp,parse,at,rate,plane,radarCode,render,extend,handle};
})();
WK6Native.handle($request,typeof $response==="undefined"?null:$response).then(r=>$done(r),()=>$done({}));
