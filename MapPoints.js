// WeatherKit for Shadowrocket · v6.2 preview · Apache-2.0
// Draw local point observations over compatible Apple raster tiles. No network requests.
(function () {
  const pass = () => finish({});
  let closed=false, kind;
  function finish(value) {
    if(closed)return;
    closed=true;
    $done(value);
  }
  function record(state,ok=false) {
    try {
      const key="WK3.tile.v6."+kind;
      const old=JSON.parse($persistentStore.read(key)||"{}"), now=Math.floor(Date.now()/1000);
      if(old.state===state&&now-old.at<30)return;
      $persistentStore.write(JSON.stringify({state,at:now,drawn:ok?now:old.drawn||0}),key);
    }catch{}
  }
  function skip(reason) {record(reason);pass()}
  function utc(v) {
    if (/^\d{10}$/.test(v)) return Number(v);
    if (/^\d{13}$/.test(v)) return Math.floor(Number(v)/1000);
    if (/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/i.test(v)) return Math.floor(Date.parse(v)/1000);
    return NaN;
  }
  function label(r,ts,now) {
    if(kind==="aq") {
      const a=r.aq;
      if(!a || now-a.at>1800 || !Number.isFinite(a.index))return;
      const label=a.scale==="EPA_NowCast"?"US":/^HJ6332012(?:\.\d+)?$/.test(a.scale)?"CN":null;
      if(!label)return;
      return {text:label+" AQI "+a.index,color:["#4ccb7d","#f1dc55","#f49847","#f45e58","#bd64d8","#963c63"][[50,100,150,200,300].filter(t=>a.index>t).length]};
    }
    const f=r.rain;
    if (!f || f.source!=="彩云" || now-f.start>900 || ts<now-120 || ts>now+3600) return;
    const v=f.values[Math.floor((ts-f.start)/60)];
    if(!Number.isFinite(v)||v<0)return;
    return {text:(v>0&&v<.1?"<0.1":String(+v.toFixed(1)))+" mm/h",color:v>0?"#69deff":"#b1c7d9"};
  }
  try {
    const u=new URL($request.url);
    const hit=u.pathname.match(/^\/v[123]\/mapOverlay\/(airQuality|precipitation[\w-]*|rain|radar)\/?$/i);
    if(!/^weather-map2?\.apple\.com$/.test(u.hostname)||!hit)return pass();
    if(u.searchParams.get("colorFormat")==="agr"||hit[1].toLowerCase()!=="airquality")return pass();
    kind=hit[1].toLowerCase()==="airquality"?"aq":"rain";
    const q=u.searchParams, coord=k=>/^\d+$/.test(q.get(k)||"")?Number(q.get(k)):NaN;
    const x=coord("x"),y=coord("y"),z=coord("z"),n=2**z;
    if(!(z>=4&&z<=16&&x>=0&&x<n&&y>=0&&y<n))return skip("已遇到图层，未匹配常用瓦片坐标");
    const stamp=["time","timestamp","validTime","date","t"].map(k=>utc(q.get(k))).find(Number.isFinite);
    if(kind==="rain"&&!Number.isFinite(stamp))return skip("已遇到降水图，未识别帧时间");
    const now=Math.floor(Date.now()/1000);
    const rows=JSON.parse($persistentStore.read("WK3.rain.v62")||"[]");
    const marks=[];
    for(const r of rows){
      const l=label(r,stamp,now);
      if(!l)continue;
      const px=(r.lon+180)/360*n-x;
      const py=(1-Math.asinh(Math.tan(r.lat*Math.PI/180))/Math.PI)/2*n-y;
      if(px>=0&&px<1&&py>=0&&py<1) marks.push({...l,px,py});
    }
    if(!marks.length)return skip("图块已识别，当前图块或时段没有对应读数");
    const raw=$response.bodyBytes??$response.body;
    const b=ArrayBuffer.isView(raw)?new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength):new Uint8Array(raw);
    const headers={...$response.headers};
    if(Number($response.status??$response.statusCode??200)!==200||b.length<26||![2,6].includes(b[25])||b[0]!==137||b[1]!==80||b[2]!==78||b[3]!==71)return skip("有地点，原图并非 PNG");
    const view=new DataView(b.buffer,b.byteOffset,b.length);
    if(![256,512,1024].includes(view.getUint32(16))||view.getUint32(16)!==view.getUint32(20))return skip("图块尺寸未支持");
    if(typeof document==="undefined"||typeof Image==="undefined"||typeof btoa==="undefined")return skip("此脚本引擎缺少画布");
    const image=new Image();
    image.onload=()=>{
      if(closed)return;
      try {
        const w=image.naturalWidth,c=document.createElement("canvas");c.width=c.height=w;
        const ctx=c.getContext("2d");ctx.drawImage(image,0,0);
        ctx.scale(w/256,w/256);ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 12px sans-serif";
        const used=[];
        for(const m of marks){
          const a=m.px*256,d=m.py*256,tx=Math.max(44,Math.min(212,a)),ty=d<32?d+18:d-18;
          if(used.some(p=>Math.abs(tx-p.x)<82&&Math.abs(ty-p.y)<24))continue;
          used.push({x:tx,y:ty});
          const len=ctx.measureText(m.text).width/2+6;
          ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(a,d);ctx.lineTo(tx,ty);ctx.stroke();
          ctx.beginPath();ctx.arc(a,d,4,0,2*Math.PI);ctx.fillStyle=m.color;ctx.fill();ctx.stroke();
          ctx.fillStyle="#07192cf5";ctx.fillRect(tx-len,ty-10,len*2,20);
          ctx.fillStyle="#ffffff";ctx.fillText(m.text,tx,ty+.5);
        }
        const bin=atob(c.toDataURL("image/png").split(",")[1]),body=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)body[i]=bin.charCodeAt(i);
        for(const k of Object.keys(headers))if(/^(content-length|content-encoding|etag|last-modified|content-md5|cache-control|transfer-encoding)$/i.test(k))delete headers[k];
        headers["Cache-Control"]="no-store";
        record("已生成带标记的图块",true);finish({body,headers});
      }catch{skip("合成未成功，沿用原图")}
    };
    image.onerror=()=>skip("无法读取原图");
    let src="";
    for(let i=0;i<b.length;i+=8192)src+=String.fromCharCode(...b.subarray(i,i+8192));
    image.src="data:image/png;base64,"+btoa(src);
    if(typeof setTimeout==="function")setTimeout(()=>{if(!closed)skip("合成超时")},1500);
  }catch{pass()}
})();
