import os
import subprocess,time
src=open('../geral.py').read().split("with sync_playwright")[0]; exec(src)
def rt(r): return r.continue_() if "localhost" in r.request.url else route(r)

with sync_playwright() as p:
  br=p.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  def mk(d,w=390,**k):
    c=br.new_context(viewport=dict(width=w,height=844),timezone_id="America/Sao_Paulo",**k);c.route("**/*",rt);g=c.new_page();g.on("pageerror",lambda e:print("ERR",e));g.goto("http://localhost:8765/index.html");g.evaluate("d=>{localStorage.clear();localStorage['minhas-leituras']=d}",json.dumps(d));g.reload();return g
  xp=lambda g:g.evaluate("[document.querySelector('#lv .lvn').textContent,document.querySelector('.stats b')?.textContent,document.querySelector('.stats>div:nth-child(2) b').textContent]")
  S=lambda g,n:g.screenshot(path=""+n+".png")
  d=json.loads(json.dumps(data))
  for i in range(0,40): d["sessions"][f"v{i}"]=dict(book="b3",date=D(i),pages=40,secs=3600,at=1,**{"from":0,"to":40})
  g=mk(d);g.wait_for_timeout(5200)
  while g.evaluate("document.getElementById('d-win').open"): g.click("#w-ok");g.wait_for_timeout(1000)
  S(g,"n0");g.click("nav [data-t=metas]");g.wait_for_timeout(150);S(g,"n1");g.wait_for_timeout(1800)
  g.click("#tema");g.wait_for_timeout(260);S(g,"n2");g.wait_for_timeout(1500);S(g,"n3");print("tema",g.evaluate("[localStorage['minhas-leituras-tema'],document.documentElement.className,document.querySelector('meta[name=theme-color]').content]"))
  g.evaluate("scrollTo(0,700)");g.wait_for_timeout(1500);S(g,"n4")
  for k in ["ach","pri","num"]: g.evaluate("scrollTo(0,0)");g.click(f"[data-seg={k}]");g.wait_for_timeout(1500);S(g,"n-"+k)
  g.click("nav [data-t=estante]");g.wait_for_timeout(1400);S(g,"n5")
  fs=g.locator("[data-f]");print("filtros",fs.count())
  fs.nth(1).click();g.wait_for_timeout(200);S(g,"n6");fs.nth(0).click();g.wait_for_timeout(1200)
  g.locator("#list [data-open]").first.click();g.wait_for_timeout(1300);S(g,"n7")
  print("det",g.evaluate("document.getElementById('d-det').open"));g.mouse.move(195,0)
  h=g.evaluate("(()=>{const r=document.querySelector('#d-det header').getBoundingClientRect();return [r.left+r.width/2,r.top+4]})()")
  g.mouse.move(*h);g.mouse.down();g.mouse.move(h[0],h[1]+40,steps=6);g.wait_for_timeout(250);g.mouse.up();g.wait_for_timeout(900);print("arrasto curto mantém",g.evaluate("[document.getElementById('d-det').open,document.getElementById('d-det').style.transform]"))
  g.mouse.move(*h);g.mouse.down();g.mouse.move(h[0],h[1]+200,steps=8);g.mouse.up();g.wait_for_timeout(180);S(g,"n8");g.wait_for_timeout(1000);print("arrasto longo fecha",g.evaluate("[document.getElementById('d-det').open,document.querySelectorAll('.fly').length,[...document.querySelectorAll('#list .cv img')].filter(e=>e.style.visibility=='hidden').length]"))
  g.locator("#list [data-open]").first.click();g.wait_for_timeout(1000);print("reabre",g.evaluate("[document.getElementById('d-det').open,document.getElementById('d-det').getBoundingClientRect().bottom]"));g.keyboard.press("Escape");g.wait_for_timeout(900)
  g.click("nav [data-t=notas]");g.wait_for_timeout(1000);S(g,"n9")
  for t in ["lendo","estante","metas","lendo","notas","lendo"]: g.click(f"nav [data-t={t}]");g.wait_for_timeout(60)
  g.wait_for_timeout(1200);print("troca rápida",g.evaluate("[document.documentElement.dataset.vt||'limpo',[...document.querySelectorAll('main section,[id^=v-]')].filter(e=>e.offsetHeight).map(e=>e.id)]"));S(g,"n10")
  g.reload();g.wait_for_timeout(1800);print("lembra",g.evaluate("document.documentElement.className"));g.click("nav [data-t=metas]");g.wait_for_timeout(900);g.click("#tema");g.wait_for_timeout(1000);print("volta",g.evaluate("[localStorage['minhas-leituras-tema'],document.documentElement.className]"))
  c=br.new_context(reduced_motion="reduce",viewport=dict(width=360,height=740));c.route("**/*",rt);g=c.new_page();g.on("pageerror",lambda e:print("ERR",e));g.goto("http://localhost:8765/index.html");g.wait_for_timeout(1200);g.click("#lv");g.wait_for_timeout(300);g.click("#tema");g.wait_for_timeout(300);print("sem movimento",g.evaluate("[document.documentElement.className,document.documentElement.scrollWidth]"))

