# Abre o app num Chrome sem janela, usa como uma pessoa usaria e confere o resultado.
# Uso: npm test            ou só um: python3 tests/rodar.py planner
# Precisa de: pip install playwright pillow && playwright install chromium (ou CHROME=/caminho/do/chrome)
import os, subprocess, sys, time, pathlib, shutil
aqui = pathlib.Path(__file__).parent; app = aqui.parent
# trechos que precisam aparecer na saída de cada teste
DEVE = {
 "geral": ["undo 120 120", "enter 130", "fin ['lido', 5]", "360 360"],
 "cronometro": ["fechado e reaberto 25:0", "pausa parada True", "desfeito 120 True", "lembrete some True", "restaura secs True"],
 "jogo": ["desfazer devolve pontos True", "repete? False", "vazio abre janela? False", "main 360 ach 360 pri 360 num 360"],
 "moedas": ["Som ligado", "nivel 39"],
 "tema_e_gestos": ["tema ['escuro'", "arrasto curto mantém [True", "arrasto longo fecha [False, 0, 0]", "lembra noite", "volta ['capa'", "sem movimento ['noite', 360]"],
 "planner": ["14 dias, todos: 21 páginas", "Plano de hoje cumprido", "cópia restaura ['book', 'book', 'task']", "tarefa desfaz 2 3", "plano desfaz 2 3", "excluir livro 2 3", "clique depois Hoje", "dialog 360 [360, 360]"],
}
nomes = sys.argv[1:] or list(DEVE); chrome = os.environ.get("CHROME") or shutil.which("google-chrome") or shutil.which("chromium") or ""
if not chrome and sys.platform == "darwin" and os.path.exists("/Applications/Google Chrome.app"): chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
(aqui / "saida").mkdir(exist_ok=True); ruim = 0
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765", "-d", str(app)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    for n in nomes:
        r = subprocess.run([sys.executable, "../" + n + ".py"], cwd=aqui / "saida", env={**os.environ, "APP":str(app), "CHROME":chrome, "PYTHONUTF8":"1"}, capture_output=True, text=True, encoding="utf-8")
        falta = [x for x in DEVE[n] if x not in r.stdout]; erros = [l for l in r.stdout.splitlines() if l.startswith("ERR")]
        ok = not falta and not erros and r.returncode == 0; ruim += not ok; print(("ok    " if ok else "FALHOU ") + n, flush=True)
        if not ok: print("  não apareceu:", falta, "\n ", "\n  ".join(erros), "\n" + r.stdout[-1500:], r.stderr[-1500:])
finally: srv.terminate()
sys.exit(1 if ruim else 0)
