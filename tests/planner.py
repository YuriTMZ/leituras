import os
import subprocess,time
src=open('../geral.py').read().split("with sync_playwright")[0]; exec(src)
def rt(r): return r.continue_() if "localhost" in r.request.url else route(r)

with sync_playwright() as p:
  br=p.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  def mk(d,w=390,**k):
    c=br.new_context(viewport=dict(width=w,height=844),timezone_id="America/Sao_Paulo",**k);c.route("**/*",rt);g=c.new_page();g.on("pageerror",lambda e:print("ERR",e));g.goto("http://localhost:8765/index.html");g.evaluate("d=>{localStorage.clear();localStorage['minhas-leituras-jogo']=JSON.stringify({seen:[],level:99});localStorage['minhas-leituras']=d}",json.dumps(d));g.reload();return g
  xp=lambda g:g.evaluate("[document.querySelector('#lv .lvn').textContent,document.querySelector('.stats b')?.textContent,document.querySelector('.stats>div:nth-child(2) b').textContent]")
  S=lambda g,n:g.screenshot(path=""+n+".png")
  P=lambda g:g.evaluate("Object.values(JSON.parse(localStorage['minhas-leituras']).plans||{})")
  F=lambda n:(datetime.date.today()+datetime.timedelta(days=n)).isoformat()
  def shut(g):
    while g.evaluate("document.getElementById('d-win').open"): g.click("#w-ok");g.wait_for_timeout(900)
  g=mk(data);g.wait_for_timeout(5200);shut(g)
  g.click("nav [data-t=plano]");g.wait_for_timeout(1300);S(g,"q1")
  g.click("#v-plano .top [data-a=plan]");g.wait_for_timeout(700);print("livro padrão",g.input_value("#p-book"),"| prévia",g.inner_text("#p-pre").replace("\n"," "))
  g.fill("#p-until",F(13))
  for i in (6,0): g.click(f"[data-wd='{i}']")
  g.wait_for_timeout(200);print("14 dias, todos:",g.inner_text("#p-pre").replace("\n"," "));S(g,"q2")
  g.click("#f-plan .p");g.wait_for_timeout(1500);S(g,"q3");print("plano",P(g));print("hoje",g.inner_text("#pd").replace("\n"," | "),"/",g.inner_text("#pd-s"))
  tot=g.evaluate("[...document.querySelectorAll('#week em')].map(e=>e.textContent)");print("semana",tot)
  # segundo plano, páginas por dia
  g.click("#v-plano .top [data-a=plan]");g.wait_for_timeout(500);print("sugere outro",g.input_value("#p-book"));g.select_option("#p-book","b2");g.click("[data-pm=pages]");g.fill("#p-per","15");g.wait_for_timeout(100);print("15 por dia:",g.inner_text("#p-pre").replace("\n"," "));S(g,"q4");g.click("#f-plan .p");g.wait_for_timeout(800)
  g.fill("#k-t","Fazer resumo do capítulo 3");g.press("#k-t","Enter");g.wait_for_timeout(600);g.click(".ck[data-tk]");g.wait_for_timeout(700);S(g,"q5")
  # registrar
  g.click("[data-read=b0]");g.wait_for_timeout(1000);print("dica",g.inner_text("#pl-hint"));S(g,"q6")
  g.fill("#l-page","130");g.click("#l-ok");g.wait_for_timeout(500);print(g.inner_text("#toast span"));g.click("nav [data-t=plano]");g.wait_for_timeout(1000);print("parcial",g.inner_text("#pd-s"),g.inner_text("#pd").split("\n")[:2]);S(g,"q7")
  g.click("nav [data-t=lendo]");g.wait_for_timeout(500);g.fill("#l-page","200");g.click("#l-ok");g.wait_for_timeout(500);print(g.inner_text("#toast span"),"|",g.inner_text("#pl-hint"));shut(g)
  g.wait_for_timeout(1500);shut(g);g.click("nav [data-t=plano]");g.wait_for_timeout(900)
  g.click("#week [aria-pressed=true]");g.evaluate("document.querySelector('[data-wk=\"1\"]').click()");g.wait_for_timeout(700);print("semana que vem",g.inner_text("#wk-t"),g.inner_text("#pd").split("\n"),g.is_visible("#wk-now"));S(g,"q8");g.click("#wk-now");g.wait_for_timeout(600);print("voltou",g.inner_text("#pd-h"))
  # reabrir
  g.reload();g.wait_for_timeout(3000);shut(g);print("guardou",len(P(g)));g.click("nav [data-t=plano]");g.wait_for_timeout(800)
  raw=g.evaluate("localStorage['minhas-leituras']")
  open("bk.json","w").write(raw);g.evaluate("localStorage.removeItem('minhas-leituras')");g.set_input_files("#imp","bk.json");g.wait_for_timeout(600);print("cópia restaura",sorted(p["kind"] for p in P(g)),g.inner_text("#toast span"))
  g.click("[data-rm]");g.wait_for_timeout(200);a=len(P(g));g.click("#toast button");print("tarefa desfaz",a,len(P(g)))
  g.click("[data-plan=b0]");g.wait_for_timeout(500);print("editar",g.inner_text("#p-t"),g.input_value("#p-until"));g.click("#p-del");g.wait_for_timeout(500);a=len(P(g));g.click("#toast button");print("plano desfaz",a,len(P(g)))
  # excluir livro leva o plano
  g.evaluate("document.querySelector('nav [data-t=estante]').click()");g.wait_for_timeout(700);g.click("#list [data-open=b2]");g.wait_for_timeout(900);S(g,"q9");g.click("[data-edit=b2]");g.wait_for_timeout(500);g.click("#b-del");g.click("#b-del");g.wait_for_timeout(500);a=len(P(g));g.click("#toast button");g.wait_for_timeout(200);print("excluir livro",a,len(P(g)))
  # passado: dia perdido, tarefa atrasada, prazo vencido
  d=json.loads(json.dumps(data));d["plans"]={"a":dict(kind="book",book="b0",days=[0,1,2,3,4,5,6],mode="pages",until="",per=20,start=D(9),at=1),"b":dict(kind="book",book="b1",days=[1,2,3],mode="date",until=D(1),per=0,start=D(9),at=2),"c":dict(kind="task",date=D(2),text="Devolver livro na biblioteca",done=False,at=3)}
  g=mk(d);g.wait_for_timeout(2600);shut(g);g.click("nav [data-t=plano]");g.wait_for_timeout(1200);S(g,"q10");print("vencido",[x.replace("\n"," / ") for x in g.locator(".pn").all_inner_texts()]);print("atrasada",g.inner_text("#pd").split("\n"))
  g.evaluate("document.querySelector('[data-wk=\"-1\"]').click()");g.wait_for_timeout(700);seen=[]
  for i in range(7): g.locator("#week button").nth(i).click();g.wait_for_timeout(350);seen.append(g.inner_text("#pd-s"))
  print("semana passada",seen);S(g,"q11")
  bx=g.locator("#week").bounding_box();w=g.inner_text("#wk-t");g.mouse.move(bx["x"]+300,bx["y"]+60);g.mouse.down();g.mouse.move(bx["x"]+120,bx["y"]+62,steps=4);g.mouse.up();g.wait_for_timeout(700);print("deslizar",w,"->",g.inner_text("#wk-t"));g.click("#wk-now");g.wait_for_timeout(500);print("clique depois",g.inner_text("#pd-h"))
  g.set_viewport_size(dict(width=360,height=740));g.wait_for_timeout(300);print("360",g.evaluate("[document.documentElement.scrollWidth,...[...document.querySelectorAll('nav button')].map(b=>b.scrollWidth>b.clientWidth)]"))
  g.click("[data-plan=b1]");g.wait_for_timeout(700);print("dialog 360",g.evaluate("[document.getElementById('d-plan').scrollWidth,document.getElementById('d-plan').clientWidth]"));S(g,"q12");g.keyboard.press("Escape")
  g.click("nav [data-t=metas]");g.wait_for_timeout(700);g.click("#tema");g.wait_for_timeout(900);g.click("nav [data-t=plano]");g.wait_for_timeout(1200);S(g,"q13")
  g=mk({});g.wait_for_timeout(2500);g.click("nav [data-t=plano]");g.wait_for_timeout(900);S(g,"q14")

