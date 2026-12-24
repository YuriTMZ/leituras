import os
import subprocess,time
src=open('../geral.py').read().split("with sync_playwright")[0]; exec(src)
def rt(r): return r.continue_() if "localhost" in r.request.url else route(r)

with sync_playwright() as p:
  br=p.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  def mk(d):
    c=br.new_context(viewport=dict(width=390,height=844),timezone_id="America/Sao_Paulo");c.route("**/*",rt);g=c.new_page();g.on("pageerror",lambda e:print("ERR",e));g.goto("http://localhost:8765/index.html");g.evaluate("d=>{localStorage.clear();localStorage['minhas-leituras']=d;localStorage['minhas-leituras-jogo']='{\"seen\":[],\"level\":99}'}",json.dumps(d));g.reload();g.wait_for_timeout(2200);return g
  def shut(g):
    for _ in range(12):
      g.wait_for_timeout(700)
      if g.evaluate("document.getElementById('d-win').open"): g.click("#w-ok")
  d=json.loads(json.dumps(data));d["sessions"]={f"v{i}":dict(book="b3",date=D(i),pages=30,secs=2400,at=1,**{"from":0,"to":30}) for i in range(0,4)}
  g=mk(d);shut(g);shut(g);g.fill("#l-page","170");g.click("#l-ok");g.wait_for_timeout(330);g.screenshot(path="c1.png");g.wait_for_timeout(330);g.screenshot(path="c2.png");shut(g)
  g.click("nav [data-t=metas]");g.wait_for_timeout(1500);g.click("#som");print(g.get_attribute("#som","aria-label"));g.click("#sala");g.wait_for_timeout(700);g.set_viewport_size(dict(width=390,height=1500));g.evaluate("scrollTo(0,0)");g.wait_for_timeout(400);g.screenshot(path="c3.png")
  for i in range(400): d["sessions"][f"w{i}"]=dict(book="b3",date=D(i),pages=70,secs=2400,at=1,**{"from":0,"to":70})
  g=mk(d);shut(g);shut(g);shut(g);
  while g.evaluate("document.getElementById('d-win').open"): g.click("#w-ok");g.wait_for_timeout(800)
  g.click("nav [data-t=metas]");g.wait_for_timeout(1600);g.screenshot(path="c4.png");print("nivel",g.inner_text(".plate .lvn"));br.close()

W=Image.new("RGB",(1600,1500))
for i,n in enumerate(["c1","c2","c3","c4"]): W.paste(Image.open(""+n+".png").convert("RGB"),(400*i,0))
W.save("K2.png")
