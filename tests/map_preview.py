"""Optional offline test for WebView drawing and dashboard. Requires Python Playwright and Chrome."""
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
        window.store={"WK3.rain.v5":JSON.stringify([row])};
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
    assert result["size"]>0 and result["label"]=="AQI 68" and result["cache"]=="no-store"
    result=run("MapPoints.js",prefix+"precipitation"+query+"&time="+str(now+420))
    assert result["size"]>0 and result["label"]=="1.3 mm/h"
    for bad in ["precipitation"+query, "precipitation"+query+"&time="+str(now+7200), "temperature"+query,"airQuality?x=1&z=99&y=1"]:
        assert not run("MapPoints.js",prefix+bad)["size"]
    assert not run("RainPage.js","http://example.org/").get("response")
    website=run("RainPage.js","http://wk3.test/")["response"]
    assert website["status"]==200
    assert not p.evaluate("store['WK3.tile.v5.aq'].includes('104.07')")
    def route(r):
        if r.request.url=='http://wk3.test/':
            r.fulfill(status=website['status'],headers=website['headers'],body=website['body'])
        else:
            errors.append("unexpected request")
            r.abort()
    p.route("**/*",route)
    p.goto("http://wk3.test/#replay")
    assert p.locator('#allow').is_visible()
    assert "10 分钟" in p.locator("#size").inner_text()
    assert "68" in p.locator("#aq").inner_text()
    assert p.locator("#bars i").count()==60
    assert p.evaluate("document.body.scrollWidth")<=393
    assert not errors,errors
    print("PASS: PNG overlay, map time, unrecognized tiles, local page, 60 minutes, no remote fetch before consent")
    browser.close()
