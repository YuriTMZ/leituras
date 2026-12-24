import os
import json,io,random,datetime
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
D=lambda n:(datetime.date.today()-datetime.timedelta(days=n)).isoformat()
def img(k):
  random.seed(k);w,h=330,random.choice([500,480,510,440]);C=lambda:tuple(random.randint(20,235) for _ in range(3));i=Image.new("RGB",(w,h),C());d=ImageDraw.Draw(i)
  for _ in range(4):x,y=random.randint(0,w),random.randint(150,h);r=random.randint(40,150);d.ellipse([x-r,y-r,x+r,y+r],fill=C())
  d.rectangle([20,30,w-20,120],fill=C());b=io.BytesIO();i.save(b,"JPEG");return b.getvalue()
B={}
for i,(t,a,p,g,s,r) in enumerate([("O poder do hábito","Charles Duhigg",408,120,"lendo",0),("Fisiologia do exercício: energia, nutrição e desempenho","W. McArdle",1099,310,"lendo",0),("Dom Casmurro","Machado de Assis",208,150,"lendo",0),("Torto arado","Itamar Vieira Junior",264,264,"lido",5),("Capitães da areia","Jorge Amado",280,280,"lido",4),("Vidas secas","Graciliano Ramos",176,176,"lido",0),("A hora da estrela","Clarice Lispector",88,0,"quero",0),("Apostila de Bioquímica","",140,0,"quero",0),("Sapiens","Yuval Harari",464,90,"parei",0),("1984","George Orwell",416,0,"quero",0)]):
  B[f"b{i}"]=dict(title=t,author=a,pages=p,page=g,status=s,subject=["Negócios","Faculdade","Romance"][i%3],due=D(-20) if i==1 else "",rating=r,color=0,hex="",cover="" if "Apostila" in t else f"https://covers.openlibrary.org/b/id/{i+3}-L.jpg",createdAt=D(40),startedAt=D(30-i),finishedAt=D(i*4) if s=="lido" else "",touched=100-i)
SS={};pg=40
for k,n in enumerate([22,18,0,31,9]):
  if n: SS[f"s{k}"]=dict(book="b0",date=D(6-k),pages=n,at=k+1,**{"from":pg,"to":pg+n}); pg+=n
data=dict(books=B,sessions=SS,notes=dict(n0=dict(book="b0",page=41,text="O hábito nunca some de verdade; ele fica guardado.",at=1),n1=dict(book="b1",page=0,text="Rever a parte de limiar de lactato antes da prova.",at=2)),goals={})
def route(r):
  u=r.request.url
  if u.startswith("http://localhost"): return r.continue_()
  if "covers" in u: return r.fulfill(body=img(int(u.split("/")[-1].split("-")[0])),content_type="image/jpeg",headers={"access-control-allow-origin":"*"})
  if "itunes" in u: return r.fulfill(body=json.dumps(dict(results=[dict(trackName=t,artistName="Autor",releaseDate="2012",genres=["Livros"],artworkUrl100="https://covers.x/"+str(i)+"-/100x100bb.jpg".replace("/100x100bb","")) for i,t in enumerate(["O poder","O poder do hábito"])])),content_type="application/json",headers={"access-control-allow-origin":"*"})
  r.abort()
def sheet(names,out,w=390,h=844):
  W=Image.new("RGB",((w+10)*len(names),h));[W.paste(Image.open(""+n+".png").convert("RGB").crop((0,0,w,h)),((w+10)*i,0)) for i,n in enumerate(names)];W.save(""+out)
with sync_playwright() as p:
  br=p.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  def pg_(d,scheme="light",w=390,h=844):
    c=br.new_context(viewport=dict(width=w,height=h),color_scheme=scheme);c.route("**/*",route);g=c.new_page();g.on("pageerror",lambda e:print("ERR",e));g.add_init_script("if(!localStorage['minhas-leituras']){localStorage['minhas-leituras-jogo']='{\"seen\":'+JSON.stringify(['p1','p100','p500','l1','l5','s3','s7','d50','h1','n1','prazo','temas','m1','tijolo','manha'])+',\"level\":30}';localStorage['minhas-leituras']=%s}"%json.dumps(json.dumps(d)));g.goto("http://localhost:8765/index.html");g.on("console",lambda m:m.type=="error" and "ERR_FAILED" not in m.text and print("CON",m.text[:160]));g.wait_for_timeout(1500);g.evaluate("localStorage['minhas-leituras-jogo']||0");return g
  g=pg_(data);S=lambda n:g.screenshot(path=""+n+".png");J=lambda s:g.evaluate("(()=>{const D=JSON.parse(localStorage['minhas-leituras']);return "+s+"})()")
  S("1");bx=g.locator(".book").bounding_box();g.mouse.move(bx["x"]+180,bx["y"]+200);g.mouse.down();g.mouse.move(bx["x"]+110,bx["y"]+205,steps=5);g.wait_for_timeout(900);S("p1");g.mouse.move(bx["x"]+20,bx["y"]+205,steps=5);g.mouse.up();g.wait_for_timeout(1300);S("p2");g.click(".book");g.wait_for_timeout(900);g.evaluate("(()=>{const r=document.getElementById('l-range');r.value=147;r.dispatchEvent(new Event('input',{bubbles:true}))})()");bb=g.locator("#l-range").bounding_box();g.click("[data-step='1']");g.wait_for_timeout(500);S("g1");g.mouse.move(bb["x"]+42+147/408*(bb["width"]-84),bb["y"]+40);g.mouse.down();g.mouse.move(bb["x"]+230,bb["y"]+40,steps=6);g.wait_for_timeout(700);S("g2");g.mouse.up();print("drag",g.input_value("#l-page"));g.fill("#l-page","148");g.wait_for_timeout(600);print(g.input_value("#l-page"),g.inner_text("#l-d"));S("2")
  g.click("#l-ok");g.wait_for_timeout(420);S("3");print("page",J("D.books.b0.page"),len(J("Object.keys(D.sessions)")));g.click("#toast button");print("undo",J("D.books.b0.page"),g.input_value("#l-page"))
  g.fill("#l-page","130");g.press("#l-page","Enter");print("enter",J("D.books.b0.page"))
  g.click("[data-spine=b2]");g.wait_for_timeout(1500);S("s");print("sel",g.inner_text("#now h2"),g.input_value("#l-page"))
  g.click("nav [data-t=estante]");g.wait_for_timeout(4200);g.wait_for_timeout(4500);S("4");g.click("[data-open=b3]");g.wait_for_timeout(100);S("5");g.click("#det [data-a=close]")
  g.click("nav [data-t=notas]");S("6");g.click("nav [data-t=metas]");S("7")
  g.click("nav [data-t=lendo]");g.fill("#l-page","208");print(g.inner_text("#l-ok"));g.click("#l-ok");g.wait_for_timeout(2600);S("8");g.click("#f-rate [data-rate='5']");g.click("#fin [data-a=close]");print("fin",J("[D.books.b2.status,D.books.b2.rating]"))
  g.click("#v-lendo [data-a=new]");g.fill("#s-q","o poder");g.click("[data-a=search]");g.wait_for_timeout(500);S("9");g.click("[data-pick='0']");g.wait_for_timeout(400);S("10")
  g.set_viewport_size(dict(width=360,height=740));print("360",g.evaluate("document.documentElement.scrollWidth"))
  g=pg_(data,"dark");S("11");g=pg_({});S("12");g=pg_(data,"light",1200,800);S("d1");g.click("nav [data-t=estante]");g.wait_for_timeout(200);S("d2");br.close()
sheet(["1","g2","p2","3"],"A.png");sheet(["4","5","6","7","8"],"B.png");sheet(["9","10","11","12"],"C.png");sheet(["d1","d2"],"D.png",1200,800)
