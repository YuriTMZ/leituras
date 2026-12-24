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
  g=mk(data);g.wait_for_timeout(5200);print("inicio",g.inner_text("#w-s"),"|",g.inner_text("#w-p"));S(g,"j1");g.click("#w-go");g.wait_for_timeout(1500);S(g,"j2");print(xp(g))
  g.click("[data-seg=ach]");g.wait_for_timeout(1000);S(g,"j3");g.click("[data-seal=p500]");g.wait_for_timeout(700);S(g,"j4");g.click("#w-ok");g.wait_for_timeout(500);g.click("[data-seg=pri]");g.wait_for_timeout(900);S(g,"j5")
  g.click("[data-prize='luz:aurora']");print("travado:",g.inner_text("#toast"))
  g.click("nav [data-t=lendo]");g.wait_for_timeout(500);b4=xp(g);g.fill("#l-page","150");g.click("#l-ok");g.wait_for_timeout(300);print(g.inner_text("#toast").replace("\n"," | "));g.click("#toast button");g.wait_for_timeout(200);print("desfazer devolve pontos",b4==xp(g))
  g.wait_for_timeout(2500)
  while g.evaluate("document.getElementById('d-win').open"): g.click("#w-ok");g.wait_for_timeout(1000)
  g.fill("#l-page","190");g.click("#l-ok");g.wait_for_timeout(4200);seen=[]
  while g.evaluate("document.getElementById('d-win').open"): seen.append(g.inner_text("#w-t")+": "+g.inner_text("#w-s")); (len(seen)==1 and S(g,"j6"));g.click("#w-ok");g.wait_for_timeout(2300)
  print("comemorou",seen);g.reload();g.wait_for_timeout(4500);print("repete?",g.evaluate("document.getElementById('d-win').open"))
  # leitor veterano com folga
  d=json.loads(json.dumps(data));d["sessions"]={}
  for i in range(0,60):
    if i in(12,30): continue
    d["sessions"][f"v{i}"]=dict(book="b3",date=D(i),pages=40,secs=3600,at=1,**{"from":0,"to":40})
  g=mk(d);g.wait_for_timeout(5200);g.click("#w-go");g.wait_for_timeout(1500);print("veterano",xp(g),g.inner_text(".hint"));S(g,"j7")
  g.click("[data-seg=pri]");g.wait_for_timeout(300);
  for k in ["fita:ceu","lente:prisma","luz:vela"]: g.click(f"[data-prize='{k}']");g.wait_for_timeout(150)
  g.wait_for_timeout(900);g.click("nav [data-t=lendo]");g.wait_for_timeout(1200);S(g,"j8");g.reload();g.wait_for_timeout(1800);print("prêmio salvo",g.evaluate("JSON.parse(localStorage['minhas-leituras']).goals.main"))
  g.click("nav [data-t=metas]");g.click("[data-seg=num]");g.fill("#gd","25");g.click("#goals button");g.wait_for_timeout(200);print("metas não apagam prêmio",g.evaluate("JSON.parse(localStorage['minhas-leituras']).goals.main"))
  g=mk({});g.wait_for_timeout(3500);print("vazio abre janela?",g.evaluate("document.getElementById('d-win').open"));g.click("#lv");g.wait_for_timeout(1000);S(g,"j9")
  g=mk(data,360);g.wait_for_timeout(5000);g.click("#w-go");
  for s in ["main","ach","pri","num"]: g.click(f"[data-seg={s}]");g.wait_for_timeout(500);print(s,g.evaluate("document.documentElement.scrollWidth"),end=" ")
  br.close()

for o,ns in (("J1",["j1","j2","j3","j4","j5"]),("J2",["j6","j7","j8","j9"])):
  W=Image.new("RGB",(400*len(ns),844));[W.paste(Image.open(""+n+".png").convert("RGB"),(400*i,0)) for i,n in enumerate(ns)];W.save(o+".png")
