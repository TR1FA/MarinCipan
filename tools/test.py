"""Provera u Chrome-u. Pokretanje: py tools/test.py <folder za slike> [adresa]"""
import sys, threading, functools, http.server, json
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent; O = Path(sys.argv[1]); O.mkdir(exist_ok=True); U = sys.argv[2] if len(sys.argv) > 2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
if not U:
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(R))); threading.Thread(target=s.serve_forever, daemon=True).start(); U = f"http://127.0.0.1:{s.server_port}/"
lose = 0
def ok(n, v, x=""):
    global lose; lose += not v; print("OK " if v else "PAD", n, "" if v else x)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); c = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1.5, is_mobile=True, has_touch=True, locale="sr-Latn-RS")
    g = c.new_page(); E = []; g.on("pageerror", lambda e: E.append(str(e))); g.on("console", lambda m: m.type == "error" and E.append(m.text)); g.on("dialog", lambda d: d.accept()); g.set_default_timeout(8000)
    sl = lambda n: g.screenshot(path=O / f"{n}.png")
    g.goto(U); g.wait_for_selector(".kart"); g.wait_for_timeout(700); sl("1_pocetna"); n = g.locator(".kart").count(); ok(f"{n} recepata", n >= 80)
    g.mouse.wheel(0, 900); g.wait_for_timeout(700); sl("2_mreza")
    g.fill("#q", "visnje"); ok("pretraga bez kvačica", 3 <= g.locator(".kart").count() < 30); g.fill("#q", "zzz"); ok("prazna pretraga", g.locator(".prazno").count() == 1); g.click("[data-ocisti]")
    g.click("[data-o=posno]"); m = g.locator(".kart").count(); ok(f"posno {m}", 5 <= m < 20); g.click("[data-o=posno]")
    # svaki recept se otvara, širina staje, slika postoji
    los = g.evaluate("""async()=>{const l=[];for(const r of RECEPTI){await recept(r.id);if(document.documentElement.scrollWidth>innerWidth)l.push(r.id+' širina');const i=document.querySelector('.slika>img');if(i){try{await i.decode()}catch{l.push(r.id+' slika')}}if(document.querySelector('#app').innerText.match(/undefined|NaN/))l.push(r.id+' NaN')}return l}"""); ok("svi recepti", not los, los)
    zb = g.evaluate("RECEPTI.filter(r=>/\\b(mlijek|vrij|tijest|bijel|žlic|kruh|vrhnj|tijel|svjež|dvije)/i.test(JSON.stringify(r))).map(r=>r.id)"); ok("ekavica", not zb, zb)
    g.goto(U + "#/r/saher"); g.wait_for_selector(".list"); g.wait_for_timeout(500); sl("3_recept"); g.evaluate("scrollTo(0,520)"); g.wait_for_timeout(200); sl("4_presek")
    ok("osnovna mera", "150 g" in g.inner_text(".sas")); g.click("[data-d='28']"); t = g.inner_text(".sas"); ok("kalup 28 = 1,48×", "220 g" in t and "9 kom" in t, t[:90]); g.click("[data-d='24']") ; g.evaluate("S.mera={};cuvaj()")
    g.goto(U + "#/r/vasina"); g.wait_for_selector("h1:has-text('Vasina')"); g.click("[data-lista]"); g.goto(U + "#/r/brauni"); g.wait_for_selector("h1:has-text('Brauni')"); g.click("[data-lista]"); g.click("[data-srce]")
    g.click("#tabs [data-t=nabavka]"); g.wait_for_selector(".nab label"); t = g.inner_text(".nab"); ok("sabiranje jaja 5+4+4=13", "13 kom" in t, t); ok("orasi 150+300+100", "550 g" in t, t); ok("bez vode", "\nvoda" not in t)
    r1 = g.inner_text("#broj"); g.locator(".nab label").first.click(); g.wait_for_timeout(100); ok("kvačica smanjuje broj", int(g.inner_text("#broj")) == int(r1) - 1); g.fill(".dodaj input", "svećice"); g.click(".dodaj button"); g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(300); sl("5_nabavka"); ok("tekst za slanje", "svećice" in g.evaluate("tekstListe()"))
    g.reload(); g.wait_for_selector(".nab label"); ok("lista ostaje posle zatvaranja", "svećice" in g.inner_text(".nab"))
    g.goto(U + "#/r/brauni"); g.wait_for_selector("[data-kuvaj]"); g.click("[data-kuvaj]"); 
    for _ in range(4): g.click("[data-kn='1']")
    g.click("[data-taj]"); g.wait_for_timeout(2300); sl("6_kuvanje"); ok("merač radi", g.inner_text(".taj b").startswith("23:5"), g.inner_text(".taj b")); g.click("[data-tajx]"); g.click("[data-kz]"); g.wait_for_timeout(200); ok("kuvanje se zatvara", g.locator(".kuvaj").count() == 0 and "brauni" in g.url)
    g.goto(U + "#/novi"); g.wait_for_selector("#nov"); g.fill("[name=n]", "Bakina <b>pita</b>"); g.fill("[name=s]", "1,5 kg jabuke\n2 kašike cimet\n½ limuna\n3 jaja"); g.fill("[name=c]", "Umesite.\nPecite 40 minuta."); g.set_input_files("[name=f]", str(R / "icons/icon-512.png")); g.click("#nov button"); g.wait_for_selector(".list"); g.wait_for_timeout(500); t = g.inner_text(".list"); ok("svoj recept", "1½ kg" in t and "2 kašike" in t and "3 kom" in t and "Bakina <b>" in t, t[:400]); ok("svoja slika", g.locator("#moje img").count() == 1)
    kop = g.evaluate("""async()=>{const sl=await uBazi('readonly',s=>s.getAll());const j=JSON.stringify({maricipan:1,S,sl});S.moji=[];S.srce=[];await uBazi('readwrite',s=>s.clear());await uvoz(new File([j],'k.json'));return [S.moji.length,S.srce.length,(await uBazi('readonly',s=>s.getAll())).length]}"""); ok("rezervna kopija", kop == [1, 1, 1], kop)
    g.goto(U + "#/sveska"); g.wait_for_selector(".mreza"); g.wait_for_timeout(300); sl("7_sveska"); g.goto(U + "#/r/plazma"); g.wait_for_selector("h1:has-text('Plazma')"); g.wait_for_timeout(300); sl("8_bez_slike")
    g.goto(U + "#/uputstvo"); g.wait_for_selector(".ink"); g.wait_for_timeout(300); sl("9_uputstvo"); t = g.inner_text("#app"); ok("uputstvo", "iPhone" in t and "Android" in t); ok("tab označen", g.locator("[data-t=uputstvo][aria-current]").count() == 1)
    g.locator(".pit summary").first.click(); ok("objašnjenje se otvara", g.locator(".pit p").first.is_visible()); g.evaluate("scrollTo(0,900)"); g.wait_for_timeout(200); sl("10_uputstvo2")
    g.click("[data-sveslike]"); g.wait_for_function("document.querySelector('[data-sveslike]').textContent.startsWith('Sve')", timeout=60000); ok("sve slike preuzete", True)
    g.set_viewport_size({"width": 320, "height": 640}); g.goto(U + "#/"); g.wait_for_selector(".kart"); ok("uzak telefon 320", g.evaluate("document.documentElement.scrollWidth") <= 320)
    g.evaluate("navigator.serviceWorker.ready.then(()=>1)"); g.wait_for_timeout(800); c.set_offline(True); E2 = len(E); g.reload(); g.wait_for_selector(".kart"); ok("radi bez interneta", g.locator(".kart").count() >= 80); del E[E2:]
    ok("bez grešaka", not E, E[:4]); b.close()
print("neuspešnih:", lose); sys.exit(lose > 0)
