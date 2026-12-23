"""Optional offline test for WebView AQI labels. Requires Python Playwright and Chrome."""
import math
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
now = int(time.time())//60*60
point = {"lat": 30.66, "lon": 104.07, "at": now, "country": "CN", "id": "replay",
         "rain":{"start":now, "source":"彩云", "values":[0]*5+[1.28]*10+[0]*60},
         "aq":{"at":now, "index":68,"scale":"HJ6332012","pm":42}}
z = 9
x = math.floor((180+point["lon"])/360*2**z)
y = math.floor((1-math.asinh(math.tan(math.radians(point["lat"])))/math.pi)*2**(z-1))
prefix="https://weather-map.apple.com/v2/mapOverlay/"
query=f"?z={z}&x={x}&y={y}"
with sync_playwright() as driver:
    browser=driver.chromium.launch(channel="chrome",headless=True)
    p=browser.new_page(viewport={"width":393,"height":852},is_mobile=True,has_touch=True)
    errors=[]
    p.on("pageerror",lambda error:errors.append(str(error)))
    p.evaluate("""row=>{
        window.store={"WK3.rain.v62":JSON.stringify([row])};
        window.$persistentStore={read:k=>store[k],write:(v,k)=>store[k]=v};
        const cv=document.createElement("canvas");cv.width=cv.height=256;
        window.$response={status:200,headers:{"ETag":"old"},body:Uint8Array.from(atob(cv.toDataURL().split(',')[1]),c=>c.charCodeAt(0))};
        window.labels=[];
        const original=CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText=function(s,...args){labels.push(s);return original.call(this,s,...args)};
    }""", point)
    def run(file,url):
        script=(ROOT/file).read_text(encoding="utf8")
        return p.evaluate("""([script,url])=>new Promise(resolve=>{
            window.$request={url};window.$done=o=>resolve({size:o.body?.length||0,label:labels.at(-1),response:o.response,cache:o.headers?.["Cache-Control"]});
            (0,eval)(script);
        })""",[script,url])
    result=run("MapPoints.js",prefix+"airQuality"+query)
    assert result["size"]>0 and result["label"]=="CN AQI 68" and result["cache"]=="no-store"
    point["aq"]={"at":now,"index":151,"scale":"EPA_NowCast","pm":58}
    p.evaluate('row=>store["WK3.rain.v62"]=JSON.stringify([row])',point)
    result=run("MapPoints.js",prefix+"airQuality"+query)
    assert result["size"]>0 and result["label"]=="US AQI 151"
    for bad in ["precipitationRadarMap"+query, "precipitation"+query+"&time="+str(now+300), "temperature"+query, "airQuality"+query+"&colorFormat=agr"]:
        assert not run("MapPoints.js",prefix+bad)["size"]
    assert not errors,errors
    print("PASS: CN and US AQI labels in browser canvas, native radar and numeric tiles untouched")
    browser.close()
