/* „Meine Sicht“ für die Bundesländer: eigene Wertung für Kennzahlen ohne Wertung.
   Rein lokal im Browser (localStorage "sichtBL"), ändert nichts am Gesamtbild der Standardansicht. */
window.sichtBLInit = function(){
  var B = window.BL, fb = document.getElementById("fbox"), zst = document.getElementById("zstl"); if(!B || !fb || !zst || !B.indikatoren) return;
  var esc = function(x){ return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); };
  var S = {}; try{ S = JSON.parse(localStorage.getItem("sichtBL")||"{}")||{}; }catch(e){}
  var save = function(){ try{ localStorage.setItem("sichtBL", JSON.stringify(S)); }catch(e){} };
  var IND = B.indikatoren.filter(function(i){ return !i.ausgeblendet; });
  var mitRang = function(i){ return (i.laender||[]).filter(function(z){ return z.rang!=null; }); };
  var istGew = function(i){ return i.typ && i.typ!=="neutral" && !i.sichtOrig; };
  var cand = IND.filter(function(i){ return (i.typ==="neutral"||i.sichtOrig) && mitRang(i).length>=8 && i.anzahl; });
  if(!cand.length) return;
  var candG = IND.filter(function(i){ return istGew(i) && mitRang(i).length>=8 && i.anzahl; });
  var AUS = function(){ var o = {}; candG.forEach(function(i){ if(S[i.id]==="x") o[i.id] = true; }); return o; };
  var ZS = B.zusammen || [], gid = function(id){ for(var k=0;k<ZS.length;k++) if(ZS[k].ids.indexOf(id)>=0) return ZS[k].name; return null; };
  // Kennzahlen, deren höherer Wert das Gegenteil der anderen Mitglieder ihrer Gruppe bedeutet (Rückgang statt Ausstoß, Wegzug statt Zuzug, Preis statt Anteil)
  var INVERS = {treibhausgaseRueckgang:1, wegzug:1, oeffiJahreskarte:1};
  var gruppeHatGew = {}; IND.forEach(function(i){ var g = gid(i.id); if(g && istGew(i)) gruppeHatGew[g] = 1; });
  var wahlKey = function(i){ var g = gid(i.id); return (g && !gruppeHatGew[g]) ? "g"+g : "i"+i.id; };
  var mean = function(x){ return x.reduce(function(s,v){ return s+v; },0)/x.length; };
  var r1 = function(v){ return Math.round(Math.round(v*100)/100*10)/10; };
  var f1 = function(v){ return v==null ? "–" : v.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1}); };
  var fz = function(i,v){ if(v==null) return "–"; var d = i.dez!=null ? i.dez : 1; return Number(v).toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d})+(i.suffix||""); };
  var niedrigEins = function(i){ var L = mitRang(i), mn = Math.min.apply(null,L.map(function(z){return z.rang;})), mx = Math.max.apply(null,L.map(function(z){return z.rang;})), a = L.filter(function(z){return z.rang===mn;})[0], b = L.filter(function(z){return z.rang===mx;})[0];
    if(a && b && a.wert!==b.wert) return a.wert<b.wert; return /niedrig|wenig|klein|gering|günstig/.test(i.rangText||""); };
  var meinR = function(i, r, d){ return (niedrigEins(i)===(d==="n")) ? r : i.anzahl+1-r; };
  var masz = function(i){ var e = String(i.einheit||""), k = e.search(/[.!?](\s|$)/); if(k>0 && k<260) e = e.slice(0,k); else if(e.length>200) e = e.slice(0,e.lastIndexOf(" ",197))+" …"; return esc(e); };
  var zst0 = function(vor, ex, aus){ // Standard: Einheiten je Land (zusammengehörige Kennzahlen mit Wertung zählen als eine)
    var out = {}; B.laender.forEach(function(l){ var roh = IND.filter(istGew).filter(function(i){ return !(aus && aus[i.id]); }).map(function(i){ var z = (i.laender||[]).filter(function(x){ return x.code===l.code; })[0], r = z && (vor ? z.rangVor : z.rang); return {i:i,r:r}; }).filter(function(a){ return a.r!=null && (!vor || (i2(a.i) >= 8)); }), u = {};
      roh.forEach(function(a){ var k = gid(a.i.id) || a.i.id; (u[k] = u[k] || []).push(a.r); });
      if(ex && ex[l.code]) Object.keys(ex[l.code]).forEach(function(k){ (u[k] = u[k] || []); ex[l.code][k].forEach(function(r){ u[k].push(r); }); });
      out[l.code] = Object.keys(u).map(function(k){ return mean(u[k]); }); });
    return out; };
  var i2 = function(i){ return (i.laender||[]).filter(function(z){ return z.rangVor!=null; }).length; };
  var platz = function(av){ var o = {}; Object.keys(av).forEach(function(c){ o[c] = 1 + Object.keys(av).filter(function(d){ return av[d]!=null && r1(av[d]) < r1(av[c]); }).length; }); return o; };
  var avg = function(a){ return a.length ? mean(a) : null; };
  function rechne(){
    var std = zst0(false), stdV = zst0(true), mine = {}, mineV = {}, k = 0, keys = {}, nu = {besser:0,schlechter:0,gleich:0}, gew = [], exA = {}, exB = {}, aus = AUS();
    // Gehört eine gewählte Kennzahl zu einer Gruppe, die die Seite schon wertet, wird sie in deren Mittel eingerechnet (die Gruppe zählt weiter als eine)
    var mg = function(i){ var g = gid(i.id); return (g && gruppeHatGew[g]) ? g : null; };
    cand.forEach(function(i){ var d = S[i.id]; if(d!=="h" && d!=="n") return; gew.push(i); k++; var g0 = mg(i); if(!g0) keys[wahlKey(i)] = 1;
      B.laender.forEach(function(l){ var z = (i.laender||[]).filter(function(x){ return x.code===l.code; })[0]; if(!z || z.rang==null) return; var w = wahlKey(i);
        if(g0){ ((exA[l.code] = exA[l.code] || {})[g0] = (exA[l.code][g0] || [])).push(meinR(i,z.rang,d)); if(z.rangVor!=null) ((exB[l.code] = exB[l.code] || {})[g0] = (exB[l.code][g0] || [])).push(meinR(i,z.rangVor,d)); return; }
        ((mine[l.code] = mine[l.code] || {})[w] = (mine[l.code][w] || [])).push(meinR(i,z.rang,d));
        if(z.rangVor!=null) ((mineV[l.code] = mineV[l.code] || {})[w] = (mineV[l.code][w] || [])).push(meinR(i,z.rangVor,d)); }); });
    var out = {}, outV = {}, outS = {}, outSV = {}, stdC = zst0(false, exA, aus), stdVC = zst0(true, exB, aus);
    B.laender.forEach(function(l){ var a = stdC[l.code].slice(), b = stdVC[l.code].slice(); outS[l.code] = avg(std[l.code]); outSV[l.code] = avg(stdV[l.code]);
      Object.keys(mine[l.code]||{}).forEach(function(w){ a.push(mean(mine[l.code][w])); }); Object.keys(mineV[l.code]||{}).forEach(function(w){ b.push(mean(mineV[l.code][w])); });
      out[l.code] = avg(a); outV[l.code] = avg(b); });
    return {ex:Object.keys(aus).length, k:Object.keys(keys).length, nk:k, gew:gew, a:out, b:outV, pa:platz(out), pb:platz(outV), sa:outS, pS:platz(outS), nStd:Math.max.apply(null,B.laender.map(function(l){ return std[l.code].length; }))};
  }
  var btn = function(cls){ var b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-expanded","false"); b.textContent = "Meine Sicht"; return b; };
  var b1 = btn("csvb"); b1.id = "sichtbtn";
  var b2 = btn("sichtnav"); b2.id = "sichtbtn2"; b2.style.display = "none"; var zw = document.createElement("span"); zw.className = "zwrap"; zw.appendChild(b2); if(window.infoIcon){ zw.insertAdjacentHTML("beforeend", infoIcon("Nur mit Landeseinfluss: Zeigt nur Kennzahlen, bei denen das Land direkt oder teilweise Einfluss hat (Land: direkt oder teils).")); } zst.appendChild(zw);
  var box = document.createElement("div"); box.id = "sichtbox"; box.className = "card sichtbox"; box.hidden = true; zst.parentNode.insertBefore(box, zst.nextSibling);
  var knoepfe = function(d, attr){ return '<span class="sichtw" role="group" aria-label="Was ist besser?"><button type="button" '+attr+'="h" class="'+(d==="h"?"on":"")+'" aria-pressed="'+(d==="h")+'">höherer Wert besser</button><button type="button" '+attr+'="n" class="'+(d==="n"?"on":"")+'" aria-pressed="'+(d==="n")+'">niedrigerer Wert besser</button><button type="button" '+attr+'="x" class="'+(d===""?"on":"")+'" aria-pressed="'+(d==="")+'">egal</button></span>'; };
  var norm = function(i){ var d = S[i.id]||""; return (d && INVERS[i.id]) ? (d==="h"?"n":"h") : d; };
  var hinweis = function(i){ var g = gid(i.id); if(!g || !gruppeHatGew[g]) return ""; var G = ZS.filter(function(x){ return x.name===g; })[0], L = [];
    G.ids.forEach(function(id){ var m = IND.filter(function(x){ return x.id===id; })[0]; if(m && istGew(m)) L.push(esc(m.name)+" ("+(m.typ==="hoch"?"höherer":"niedrigerer")+" Wert besser)"); });
    return L.length ? '<span class="note sichthinw"><b>So zählt das:</b> Diese Kennzahl gehört zur Gruppe „'+esc(g)+'“. Die Seite wertet dort schon: '+L.join(", ")+'.</span>' : ""; };
  var NUR = false;
  var DIRTY = false;
  function dirtyBar(){ DIRTY = true; if(document.getElementById("sichtdirty")) return; var d = document.createElement("div"); d.id = "sichtdirty"; d.className = "sichtdirty"; d.innerHTML = '<span><b>Änderungen gespeichert.</b> Die Seite rechnet erst nach dem Übernehmen damit neu.</span><button type="button" class="csvb" id="sichtapply" title="Übernehmen (Seite lädt neu)">Übernehmen</button>'; d.setAttribute("role","status"); document.body.appendChild(d); document.body.classList.add("hatdirty"); document.body.style.setProperty("--dh", d.offsetHeight + "px"); /* fest am unteren Bildschirmrand, solange nicht übernommen */ document.getElementById("sichtapply").onclick = uebernehmen; }
  // Übernehmen: neu laden, „Meine Sicht“ oben zeigen, alle Gruppen im Grundzustand (geschlossen)
  function uebernehmen(){ try{ sessionStorage.removeItem("sichtPause"); sessionStorage.setItem(PK, JSON.stringify({y:window.scrollY, o:[], t:Date.now(), neu:1, zu:box.hidden})); }catch(err){} location.reload(); }
  function setzeKnoepfe(w, v){ w.querySelectorAll("button").forEach(function(b){ var bv = b.dataset.d!=null ? b.dataset.d : b.dataset.gd!=null ? b.dataset.gd : b.dataset.ex!=null ? b.dataset.ex : b.dataset.gex; var an = bv===v; b.classList.toggle("on", an); b.setAttribute("aria-pressed", String(an)); }); }

  function render(){
    var R = rechne(), gr = {}; cand.forEach(function(i){ (gr[i.gruppe||"Weitere"] = gr[i.gruppe||"Weitere"] || []).push(i); });
    var h = '<div class="sichtzuoben"><button type="button" class="csvb" id="sichtzu2">✕ Schließen</button></div><h2>Meine Sicht'+(window.infoIcon?infoIcon("Die Seite wertet manche Kennzahlen bewusst nicht, weil die gewünschte Richtung Ansichtssache ist oder der Wert stark von der Struktur des Landes abhängt. Hier legst du selbst fest, ob ein höherer oder niedrigerer Wert für dich besser ist."):"")+'</h2>'
      + '<p>Bei den Kennzahlen unten wertet die Seite nicht. <b>Sag, was für dich besser ist</b>: Die Seite rechnet dann das Gesamtbild der Bundesländer mit deiner Wertung neu. Die Auswahl hier gilt für die Bundesländer, nicht für die Startseite. Wer will, kann unter „Erweiterte Einstellungen“ auch Kennzahlen ausschließen, die die Seite schon wertet.</p>'
      + (function(){ var tot = cand.length, ge = cand.filter(function(i){ return S[i.id]==="h"||S[i.id]==="n"; }).length, rest = tot-ge; return '<p class="sichtstand"><b>Du hast '+ge+' von '+tot+' Kennzahlen ohne Wertung gewählt.</b> Die übrigen '+rest+' sind für dich „egal“: Sie bleiben ohne Wertung und fließen nicht in die Berechnung ein, solange du sie nicht anklickst.'+(R.ex?' <b>Ausgeschlossen hast du '+R.ex+' bereits gewertete Kennzahl'+(R.ex===1?'':'en')+'.</b>':'')+(rest?' <button type="button" class="csvb" id="sichtnur" aria-pressed="'+NUR+'">'+(NUR?"Alle Kennzahlen wieder anzeigen":"Noch nicht gewählte öffnen und nur diese zeigen ("+rest+")")+'</button>':'')+'</p>'; })();
    if(R.nk || R.ex){
      var rows = B.laender.filter(function(l){ return R.a[l.code]!=null; }).sort(function(x,y){ return R.a[x.code]-R.a[y.code]; });
      h += '<div class="sichtres"><p><b>Gesamtbild mit deiner Sicht</b> ('+(R.nk ? R.nk+' Kennzahl'+(R.nk===1?'':'en')+' gewählt'+(R.k<R.nk?', zusammengehörige zählen als eine':'')+(R.ex?', ':'') : '')+(R.ex ? R.ex+' ausgeschlossen' : '')+'): Es zählen die '+R.nStd+' Kennzahlen mit Wertung'+(R.ex?' (ohne deine '+R.ex+' ausgeschlossenen)':'')+(R.nk?' plus deine Auswahl':'')+'. Der Platz vor fünf Jahren nutzt nur Kennzahlen, für die es Zahlen von damals gibt.</p>'
        + '<table class="sichttab"><caption class="note">Durchschnittsplatz der Bundesländer (niedriger ist besser)</caption><thead><tr><th>Land</th><th>Ø</th><th>Platz mit deiner Sicht</th><th>Standard</th><th>Seit 5 Jahren</th></tr></thead><tbody>'
        + rows.map(function(l){ var p = R.pa[l.code], pv = R.pb[l.code], s = R.pS[l.code], d = (R.b[l.code]!=null) ? pv-p : null; return '<tr'+(window.hl===l.code?' class="at"':'')+'><td>'+esc(l.name)+'</td><td>'+f1(R.a[l.code])+'</td><td><b>'+p+'</b></td><td>'+s+'</td><td>'+(d==null?'–':d===0?'±0':(d>0?'▲ ':'▼ ')+Math.abs(d))+'</td></tr>'; }).join("")
        + '</tbody></table><p class="note">Seit 5 Jahren: ▲/▼ = so viele Plätze besser/schlechter als vor fünf Jahren, bei gleicher Wertung.</p></div>';
    }
    var gi0 = h.length;
    h += '<p class="note">„Höherer Wert besser“ heißt: Ein höherer Wert der Kennzahl (siehe Einheit darunter) ist für dich besser, das Land mit dem höchsten Wert bekommt Platz 1. Bei „niedrigerer Wert besser“ ist es umgekehrt.</p>';
    var zeile = function(i){ var d = S[i.id]||"", L = mitRang(i).slice(), info = "";
      if(d){ var rk = L.map(function(z){ return {z:z, r:meinR(i,z.rang,d)}; }).sort(function(a,b){ return a.r-b.r; }); var best = rk[0], last = rk[rk.length-1], me = window.hl ? rk.filter(function(a){ return a.z.code===window.hl; })[0] : null;
        info = '<span class="note sichtinfo">Nach deiner Wertung: <b>Platz 1 '+esc(best.z.name)+'</b> ('+fz(i,best.z.wert)+'), letzter '+esc(last.z.name)+' ('+fz(i,last.z.wert)+')'+(me?'; <b>'+esc(me.z.name)+' Platz '+me.r+' von '+i.anzahl+'</b>':'')+'.</span>'; }
      var hi = L.slice().sort(function(a,b){ return a.rang-b.rang; });
      return '<div class="sichtz" data-id="'+esc(i.id)+'"'+(d?' data-gew="1"':'')+'><a href="bundesland.html?id='+encodeURIComponent(i.id)+'">'+esc(i.name)+'</a><span class="note sichtmass">'+masz(i)+'</span>'+knoepfe(d,"data-d")+hinweis(i)+info+'</div>'; };
    var gesehen = {};
    (B.gruppen||Object.keys(gr)).slice().sort(function(x,y){ return x.localeCompare(y,"de"); }).forEach(function(g){ if(!gr[g]) return;
      var teile = "", cnt = 0, offen = gr[g].some(function(i){ return S[i.id]; });
      gr[g].forEach(function(i){ var w = wahlKey(i), gi = gid(i.id);
        if(w.charAt(0)==="g"){ if(gesehen[gi]) return; var mem = cand.filter(function(c){ return gid(c.id)===gi; });
          if(mem.length>1){ gesehen[gi] = 1; cnt++; var ds = mem.map(norm), gd = ds.every(function(x){ return x===ds[0]; }) ? ds[0] : null, misch = ds.indexOf("h")>=0 && ds.indexOf("n")>=0, einz = ds.some(function(x){ return x; });
            if(einz) offen = true;
            teile += '<div class="sichtgr"><div class="sichtz sichtall" data-gruppe="'+esc(gi)+'"'+(ds.every(function(x){ return x; })?' data-gew="1"':'')+'><span class="sichtgn"><b>'+esc(gi)+'</b> <span class="note">(ganze Gruppe wählen: '+mem.length+' zusammengehörige Kennzahlen, zählen im Gesamtbild als eine)</span></span>'+knoepfe(gd==null?"?":gd,"data-gd")
              + (mem.some(function(m){ return INVERS[m.id]; })?'<span class="note">Gegenläufige Kennzahlen (zum Beispiel Wegzug gegenüber Zuzug, Preis gegenüber Anteil) berücksichtigt die Gruppenwahl automatisch.</span>':'')
              + (misch?'<span class="note sichtwarn">Achtung: In dieser Gruppe ist „höherer Wert besser“ und „niedrigerer Wert besser“ gemischt gewählt. Die Gruppe zählt als eine und wird im Mittel verrechnet, das kann sich widersprechen.</span>':'')+'</div>'
              + '<details class="sichtein"><summary>Einzelne Kennzahlen anzeigen und ändern: '+mem.map(function(m){ return esc(m.name); }).join(", ")+'</summary>'+mem.map(zeile).join("")+'</details></div>'; return; } }
        cnt++; teile += zeile(i); });
      h += '<details class="sichtg">'+'<summary><b>'+esc(g)+'</b> <span class="note">('+cnt+')</span></summary>'+teile+'</details>'; });
    h = h.slice(0,gi0) + '<details class="sichtg sichtgrk sichtauswahl"><summary><b>Kennzahlen ohne Wertung: selbst werten</b> <span class="note">('+cand.length+')</span></summary>' + h.slice(gi0) + '</details>';
    var GLOB = '<div class="sichtglob"><label><input type="checkbox" id="sichtglob"'+(window.sichtGlobalBLAn&&window.sichtGlobalBLAn()?' checked':'')+'> <b>Meine Sicht auf die ganzen Bundesländer-Seiten anwenden</b></label></div>', ERKL = '<details class="sichterkl"><summary><b>So rechnet die Seite</b></summary><ol><li>Jede Kennzahl bekommt einen Platz unter den Bundesländern (Platz 1 = bester Wert). Das Gesamtbild ist der Durchschnitt dieser Plätze, jede Kennzahl zählt gleich viel.</li><li>Zusammengehörige Kennzahlen zählen <b>zusammen nur als eine</b>, mit dem Mittel ihrer Plätze, damit ein Thema nicht mehrfach zählt. Das gilt auch für deine Auswahl: Eine gewählte Kennzahl, die zu so einer Gruppe gehört, geht in deren Mittel ein und zählt nicht extra. Nur Kennzahlen ohne Gruppe kommen einzeln dazu.</li></ol></details>';
    var hMain = h; h = "";
    (function(){ var exN = R.ex, gw = {}; candG.forEach(function(i){ (gw[i.gruppe||"Weitere"] = gw[i.gruppe||"Weitere"] || []).push(i); });
      var exK = function(x, attr){ return '<span class="sichtw" role="group" aria-label="Soll die Kennzahl zählen?"><button type="button" '+attr+'="s" class="'+(x===false?"on":"")+'" aria-pressed="'+(x===false)+'">wie die Seite</button><button type="button" '+attr+'="x" class="'+(x===true?"on":"")+'" aria-pressed="'+(x===true)+'">zählt nicht</button></span>'; };
      var zG = function(i){ return '<div class="sichtz sichtzg" data-id="'+esc(i.id)+'"><a href="bundesland.html?id='+encodeURIComponent(i.id)+'">'+esc(i.name)+'</a><span class="note sichtmass">'+masz(i)+' · die Seite wertet: '+(i.typ==="hoch"?"höher":"niedriger")+' ist besser</span>'+exK(S[i.id]==="x","data-ex")+'</div>'; };
      var gesG = {}, order = (B.gruppen||Object.keys(gw)).filter(function(g){ return gw[g]; }).sort(function(x,y){ return x.localeCompare(y,"de"); });
      var inner = order.map(function(g){ var teile = "", cnt = 0, offenG = gw[g].some(function(i){ return S[i.id]==="x"; });
        gw[g].forEach(function(i){ var gi = gid(i.id);
          if(gi){ if(gesG[gi]) return; var mem = candG.filter(function(c){ return gid(c.id)===gi; });
            if(mem.length>1){ gesG[gi] = 1; cnt++; var ds = mem.map(function(m){ return S[m.id]==="x"; }), gd = ds.every(function(x){ return x; }) ? true : (ds.some(function(x){ return x; }) ? null : false);
              teile += '<div class="sichtgr"><div class="sichtz sichtall" data-gruppeex="'+esc(gi)+'"><span class="sichtgn"><b>'+esc(gi)+'</b> <span class="note">(ganze Gruppe: '+mem.length+' zusammengehörige Kennzahlen, zählen im Gesamtbild als eine)</span></span>'+exK(gd,"data-gex")+'</div><details class="sichtein"'+(gd===null?' open':'')+'><summary>Einzelne Kennzahlen anzeigen und ändern: '+mem.map(function(m){ return esc(m.name); }).join(", ")+'</summary>'+mem.map(zG).join("")+'</details></div>'; return; } }
          cnt++; teile += zG(i); });
        return '<details class="sichtein">'+'<summary><b>'+esc(g)+'</b> <span class="note">('+cnt+')</span></summary>'+teile+'</details>'; }).join("");
      h += '<details class="sichtg sichtgewbox"><summary><b>Von der Seite bereits gewertete Kennzahlen</b> <span class="note">('+candG.length+(exN?', davon '+exN+' ausgeschlossen':'')+') – einzelne ausschließen</span></summary><p class="note">Hier stehen die Kennzahlen, die die Seite schon wertet. Mit „zählt nicht“ nimmst du eine Kennzahl aus deinem Gesamtbild und aus der Entwicklung seit Antritt heraus. Sie bleibt bewertet und sichtbar, nur dein Ergebnis rechnet ohne sie. Bei zusammengehörigen Kennzahlen ändert sich das Mittel der Gruppe, und schließt du alle einer Gruppe aus, entfällt die Gruppe.</p>'+inner+'</details>'; })();
    var ei = hMain.indexOf('<div class="sichtres">'); if(ei<0) ei = hMain.indexOf('<p class="note">„Höherer Wert besser“'); if(ei<0) ei = hMain.length; hMain = hMain.slice(0,ei) + GLOB + ERKL + hMain.slice(ei);
    h = hMain + '<details class="sichterw"><summary><b>Erweiterte Einstellungen</b> <span class="note">– bereits gewertete Kennzahlen ausschließen</span></summary>'+h+'</details>';
    h += '<div class="sichtbar"><button type="button" class="csvb" id="sichtzu">▲ Meine Sicht zuklappen</button><button type="button" class="csvb" id="sichtgrzu">Alle Gruppen einklappen</button></div>';
    h += '<p id="sichtresetp"><button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button></p>';
    h += '<div class="sichtsicher" id="sichtsicher"><button type="button" class="csvb" id="sichtlink">Meine Sicht als Link sichern</button>'+infoIcon("Der Link enthält deine Auswahl. Wer ihn öffnet und bestätigt, bekommt sie in seinem Browser. Der Link wird nirgends gespeichert, du kannst ihn dir zum Beispiel selbst schicken. Der Browser kann gespeicherte Auswahlen jederzeit löschen, mit dem Link stellst du sie wieder her.")+'</div>';
    box.innerHTML = h;
    if(typeof teaserRender==="function") teaserRender();
    if(DIRTY) dirtyBar();
    box.classList.toggle("sichtnur", NUR);
    // „Nur noch nicht gewählte“: Themen mit offenen Kennzahlen aufklappen. Ganz offene Gruppen bleiben als Gruppe stehen, Einzelwerte öffnen sich nur, wenn in der Gruppe schon ein Teil gewählt ist
    if(NUR){ box.querySelectorAll("details.sichtauswahl").forEach(function(d){ d.open = true; d.querySelectorAll("details.sichtg").forEach(function(t){ t.open = !!t.querySelector(".sichtz:not([data-gew])"); }); });
      box.querySelectorAll(".sichtgr").forEach(function(g){ var e = g.querySelector("details.sichtein"); if(e) e.open = !!e.querySelector(".sichtz[data-gew]") && !!e.querySelector(".sichtz:not([data-gew])"); }); }
  }
  var toggle = function(still){ box.hidden = !box.hidden; window.__sichtBLOffen = !box.hidden; [b1,b2].forEach(function(x){ x.setAttribute("aria-expanded", String(!box.hidden)); x.classList.toggle("on", !box.hidden); }); if(!box.hidden){ render(); if(still!==true) box.scrollIntoView({behavior:"smooth",block:"nearest"}); }  if(typeof teaserRender==="function" && typeof teaser!=="undefined" && teaser) teaserRender(); };
  box.addEventListener("click", function(e){
    var t = e.target.closest("button"); if(!t) return;
    if(t.id==="sichtzu" || t.id==="sichtzu2"){ toggle(); teaser.scrollIntoView({behavior:"smooth",block:"center"}); return; }
    if(t.id==="sichtgrzu"){ box.querySelectorAll("details").forEach(function(d){ if(!d.classList.contains("sichtauswahl")) d.open = false; }); return; }
    if(t.id==="sichtnur"){ NUR = !NUR; render(); var q = document.getElementById("sichtnur"); if(q) q.scrollIntoView({block:"nearest"}); return; }
    if(t.id==="sichtlink"){ var lk = window.sichtLink(true), sp = document.getElementById("sichtsicher");
      if(!lk){ t.textContent = "Noch keine Auswahl getroffen"; return; }
      var zeige = function(){ var old = sp.querySelector("input"); if(old) old.remove(); sp.insertAdjacentHTML("beforeend",'<input type="text" readonly value="'+esc(lk)+'" aria-label="Link">'); var inp = sp.querySelector("input"); inp.focus(); inp.select(); };
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(lk).then(function(){ t.textContent = "Link kopiert ✓"; setTimeout(function(){ t.textContent = "Meine Sicht als Link sichern"; },2500); }, zeige); } else zeige(); return; }
    if(t.id==="sichtreset"){ var rp=document.getElementById("sichtresetp"); if(rp) rp.innerHTML='Wirklich die ganze Auswahl zurücksetzen? <button type="button" class="csvb" id="sichtresetja">Ja, zurücksetzen</button> <button type="button" class="csvb" id="sichtresetnein">Abbrechen</button>'; return; }
    if(t.id==="sichtresetnein"){ var rq=document.getElementById("sichtresetp"); if(rq) rq.innerHTML='<button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button>'; return; }
    if(t.id==="sichtresetja"){ S = {}; save(); DIRTY = true; if(window.sichtGlobalBLAn&&window.sichtGlobalBLAn()){ box.querySelectorAll(".sichtw").forEach(function(w){ setzeKnoepfe(w, w.querySelector("[data-ex],[data-gex]") ? "s" : "x"); }); var rr = document.getElementById("sichtresetp"); if(rr) rr.innerHTML = '<button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button>'; dirtyBar(); return; } render(); return; }
    var z = t.closest(".sichtz"); if(!z) return;
    if(t.dataset.gex!=null){ var vx = t.dataset.gex; candG.forEach(function(c){ if(gid(c.id)===z.dataset.gruppeex){ if(vx==="x") S[c.id] = "x"; else delete S[c.id]; } }); }
    else if(t.dataset.ex!=null){ if(t.dataset.ex==="x") S[z.dataset.id] = "x"; else delete S[z.dataset.id]; }
    else if(t.dataset.gd!=null){ var v = t.dataset.gd; cand.forEach(function(c){ if(gid(c.id)===z.dataset.gruppe){ if(v==="x") delete S[c.id]; else S[c.id] = INVERS[c.id] ? (v==="h"?"n":"h") : v; } }); }
    else if(t.dataset.d!=null){ if(t.dataset.d==="x") delete S[z.dataset.id]; else S[z.dataset.id] = t.dataset.d; }
    else return;
    save(); DIRTY = true; if(window.sichtGlobalBLAn&&window.sichtGlobalBLAn()){ var wv = t.dataset.d!=null ? t.dataset.d : t.dataset.gd!=null ? t.dataset.gd : t.dataset.ex!=null ? t.dataset.ex : t.dataset.gex; var ww = t.closest(".sichtw"); if(ww) setzeKnoepfe(ww, wv); dirtyBar(); return; }
    var key = function(d){ var m = d.querySelector("summary"); return m ? m.textContent.slice(0,50) : ""; }, open = {}; box.querySelectorAll("details").forEach(function(d){ open[key(d)] = d.open; }); render(); box.querySelectorAll("details").forEach(function(d){ var k = key(d); if(k in open) d.open = open[k]; });
  });

  var teaser = document.createElement("div"); teaser.className = "sichtteaser"; box.parentNode.insertBefore(teaser, box);
  function teaserRender(){
    var ge = cand.filter(function(i){ return S[i.id]==="h"||S[i.id]==="n"; }).length, xn = Object.keys(AUS()).length, res = "";
    if(ge||xn) res = ' '+(ge?'Du hast '+ge+' Kennzahl'+(ge===1?'':'en')+' gewählt':'')+(ge&&xn?' und ':'')+(xn?(ge?'':'Du hast ')+xn+' ausgeschlossen':'')+'.';
    teaser.hidden = !box.hidden;
    teaser.innerHTML = '<div class="stx"><b class="sth" role="button" tabindex="0" aria-expanded="'+(TOPEN?'true':'false')+'">Siehst du das anders?</b><span class="stt2"'+(TOPEN?'':' hidden')+'> Die Seite wertet nur dort, wo die Richtung unstrittig ist. Bei den Kennzahlen ohne Wertung entscheidest du selbst, was besser ist. Bereits gewertete Kennzahlen kannst du ausschließen.'+res+'</div><button type="button" class="csvb" id="sichtteaserbtn">'+((ge||xn)?'Meine Sicht ansehen und ändern':'Meine Sicht festlegen')+'</button>';
  }
  var TOPEN = false;
  function teaserTog(h){ TOPEN = h.getAttribute("aria-expanded")!=="true"; h.setAttribute("aria-expanded", String(TOPEN)); var t = teaser.querySelector(".stt2"); if(t) t.hidden = !TOPEN; }
  teaser.addEventListener("click", function(e){ if(e.target.closest("#sichtteaserbtn")){ toggle(); return; } var h = teaser.querySelector(".sth"); if(h && !e.target.closest("button, a, .info")) teaserTog(h); });
  teaser.addEventListener("keydown", function(e){ var h = e.target.closest && e.target.closest(".sth"); if(h && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); teaserTog(h); } });
  b1.addEventListener("click", function(){ toggle(); }); b2.addEventListener("click", function(){ toggle(); });
  teaserRender();
  if(window.__sichtBLOffen){ box.hidden = true; toggle(true); }
  // Neu laden (Schalter, Auswahl bei aktiver Übernahme): Ansicht an derselben Stelle wieder öffnen
  var PK = "sichtPosBL", dkey = function(d){ var m = d.querySelector("summary"); return m ? m.textContent.slice(0,50) : ""; };
  function stashPos(){ try{ var o = []; box.querySelectorAll("details").forEach(function(d){ if(d.open) o.push(dkey(d)); }); sessionStorage.setItem(PK, JSON.stringify({y:window.scrollY, o:o, t:Date.now()})); }catch(err){} }
  box.addEventListener("click", function(e){ if(e.target.closest("a[href]")) stashPos(); });
  box.addEventListener("change", function(e){ if(!e.target || e.target.id!=="sichtglob") return;
    try{ if(e.target.checked) localStorage.setItem("sichtGlobalBL","1"); else localStorage.removeItem("sichtGlobalBL"); }catch(err){}
    try{ sessionStorage.removeItem("sichtPause"); }catch(err){}
    stashPos(); location.reload(); });
  try{ var sp = JSON.parse(sessionStorage.getItem(PK)||"null"), nv = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    sessionStorage.removeItem(PK);
    if(sp && nv && (nv.type==="back_forward"||nv.type==="reload") && Date.now()-sp.t < 6*36e5){
      if(!sp.zu){
      if(box.hidden) toggle(true);
      if(!sp.neu) box.querySelectorAll("details").forEach(function(d){ d.open = sp.o.indexOf(dkey(d))>=0; }); }
      if("scrollRestoration" in history) history.scrollRestoration = "manual";
      [0,150,400,900,1600].forEach(function(ms){ setTimeout(function(){ if(sp.neu && !sp.zu){ var bd = document.getElementById("sichtband"); window.scrollTo(0, Math.max(0, box.getBoundingClientRect().top + window.scrollY - (bd ? bd.offsetHeight : 0) - 8)); } else window.scrollTo(0, sp.y); }, ms); }); }
  }catch(err){}
};
