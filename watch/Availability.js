// WeatherKit Watch v6.4.0 · based on the iRingo v2 availability list (Apache-2.0).
// Never change an unknown schema or content type. Keep existing entries and ordering.
(() => {
  const arg = typeof $argument === "undefined" ? null : $argument;
  const diagnostics = typeof arg === "string"
    ? /(?:^|&)Notify=[12](?:&|$)/.test(arg)
    : ["1", "2"].includes(String(arg?.Notify));
  function device(h={}) {
    const hints = Object.entries(h).filter(([k])=>/^(user-agent|x-apple-client-info|x-apple-device-model)$/i.test(k))
      .map(([,v])=>String(v)).join(" ").replace(/_/g," ");
    if (/\b(?:watchOS|apple[ _-]?watch(?:\d+,\d+)?|Watch\d+,\d+|Watch OS)\b/i.test(hints)) return "Watch";
    if (/\biPhone(?:\d+,\d+)?\b/i.test(hints)) return "iPhone";
    return "设备未标明";
  }
  function result() {
    const url=new URL($request.url);
    if(url.origin!=="https://weatherkit.apple.com" || !url.pathname.startsWith("/api/v1/availability/"))return {};
    if(Number($response.status??$response.statusCode??200)!==200)return {};
    const headers={...$response.headers};
    const ct=Object.entries(headers).find(([k])=>k.toLowerCase()==="content-type")?.[1]?.split(";")[0]?.trim()?.toLowerCase();
    if(ct && !["application/json","text/json"].includes(ct))return {};
    const raw=$response.bodyBytes??$response.body;
    const body=typeof raw==="string"?raw:new TextDecoder("utf-8",{fatal:true}).decode(ArrayBuffer.isView(raw)?raw:new Uint8Array(raw));
    const input=JSON.parse(body);
    if(!Array.isArray(input)||!input.every(k=>typeof k==="string"))return {};
    const expected=["airQuality","currentWeather","forecastDaily","forecastHourly","forecastPeriodic","historicalComparisons",
      "weatherChanges","forecastNextHour","weatherAlerts","weatherAlertNotifications","news"];
    const missing=expected.filter(k=>!input.includes(k));
    const who=diagnostics && device($request.headers);
    if(who && who!=="iPhone")try {
      const key="WK3.640.availability."+who+(input.includes("airQuality")?".yes":".added");
      const now=Date.now(),last=Number($persistentStore.read(key)||0);
      if(!last||last>now||now-last>180000){
        $notification.post("WK3 6.4.0 · "+who+" · 功能列表",input.includes("airQuality")?"原列表含 AQ":"已补入 AQ 选项","仍需等待天气数据请求");
        $persistentStore.write(String(now),key);
      }
    }catch{}
    if(!missing.length)return {};
    for(const k of Object.keys(headers))if(/^(content-length|content-encoding|transfer-encoding|etag|last-modified|cache-control|expires|age|content-md5|digest)$/i.test(k))delete headers[k];
    headers["Cache-Control"]="no-store";
    const out=JSON.stringify([...input,...missing]);
    return {headers,body:typeof raw==="string"?out:new TextEncoder().encode(out)};
  }
  let output={};
  try {output=result()}catch{}
  $done(output);
})();
