/* „Meine Sicht“: eigene Wertung für Kennzahlen, die die Seite bewusst nicht wertet.
   Rein lokal im Browser (localStorage "sicht"), ändert nichts an der Standardansicht. */
window.sichtInit = function(){
  var D = window.DATEN, fb = document.getElementById("fbox"), leiste = document.querySelector(".leiste"); if(!D || !fb || !leiste) return;
  var esc = function(x){ return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); };
  var S = {}; try{ S = JSON.parse(localStorage.getItem("sicht")||"{}")||{}; }catch(e){}
  var save = function(){ try{ localStorage.setItem("sicht", JSON.stringify(S)); }catch(e){} };
  var cand = D.indikatoren.filter(function(i){ return i.typ==="neutral" && !i.ausgeblendet && !i.zaehltNicht && i.oesterreich && i.oesterreich.rang && i.anzahlLaender && i.beste && i.schlechteste && !i.ohneTrend; });
  if(!cand.length) return;
  var zst = document.getElementById("zst");
  var mk = function(cls){ var b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-expanded","false"); b.textContent = "Meine Sicht"; return b; };
  var btn = mk("csvb"); btn.id = "sichtbtn"; fb.appendChild(document.createTextNode(" ")); fb.appendChild(btn);
  var btn2 = null; if(zst){ btn2 = mk("sichtnav"); btn2.id = "sichtbtn2"; var ic = zst.querySelector(".info"); if(ic) zst.insertBefore(btn2, ic); else zst.appendChild(btn2); }
  var box = document.createElement("div"); box.id = "sichtbox"; box.className = "card sichtbox"; box.hidden = true; var anker = zst || leiste; anker.parentNode.insertBefore(box, anker.nextSibling);
  // Platz aus Sicht der Wahl: Platz 1 = bester Wert nach eigener Richtung
  var meinPlatz = function(i, r, d){ var niedrigEins = i.beste.value < i.schlechteste.value; var wantLow = d==="n"; return (niedrigEins===wantLow) ? r : i.anzahlLaender + 1 - r; };
  var normMean = function(a){ return a.length ? a.reduce(function(s,x){ return s+x; },0)/a.length*27 : null; };
  var f1 = function(v){ return v==null ? "–" : v.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2}); };
  function rechne(){
    var res = [], nu = {besser:0,schlechter:0,gleich:0}, a = [], b = [];
    D.indikatoren.forEach(function(i){ if(i.typ && i.typ!=="neutral" && !i.trendNeutral && !i.zaehltNicht && !i.ausgeblendet && i.oesterreich && i.oesterreich.rang && i.anzahlLaender){ a.push(i.oesterreich.rang/i.anzahlLaender); if(i.seitStart && i.seitStart.rang) b.push(i.seitStart.rang/i.anzahlLaender); } });
    var a0 = a.slice(), b0 = b.slice();
    cand.forEach(function(i){ var d = S[i.id]; if(d!=="h" && d!=="n") return; var o = i.oesterreich, s = i.seitStart;
      var jetzt = meinPlatz(i,o.rang,d), vor = s && s.rang ? meinPlatz(i,s.rang,d) : null, u = s && s.urteil;
      var tr = (u==="höher") ? (d==="h"?"besser":"schlechter") : (u==="niedriger") ? (d==="h"?"schlechter":"besser") : (u==="unverändert" ? "gleich" : null);
      if(tr) nu[tr]++;
      a.push(jetzt/i.anzahlLaender); if(vor!=null) b.push(vor/i.anzahlLaender);
      res.push({i:i, d:d, jetzt:jetzt, vor:vor, tr:tr}); });
    return {res:res, nu:nu, ja:normMean(a), jb:normMean(b), a0:normMean(a0), b0:normMean(b0)};
  }
  function render(){
    var R = rechne(), gr = {}; cand.forEach(function(i){ (gr[i.gruppe||"Weitere"] = gr[i.gruppe||"Weitere"] || []).push(i); });
    var h = '<h2>Meine Sicht'+(window.infoIcon?infoIcon("Die Seite wertet manche Kennzahlen bewusst nicht, weil die gewünschte Richtung Ansichtssache ist. Hier legst du selbst fest, ob ein höherer oder niedrigerer Wert für dich besser ist. Die Auswahl gilt nur für diese Ansicht, bleibt in deinem Browser gespeichert und verändert die Standardansicht nicht."):"")+'</h2>'
      + '<p class="note">Für Kennzahlen ohne Wertung kannst du festlegen, was für dich besser ist. Daraus rechnet die Seite Platz und Entwicklung seit dem Amtsantritt neu. Die Standardansicht der Seite bleibt unverändert, die Auswahl bleibt nur in deinem Browser.</p>';
    var n = R.res.length;
    if(n){
      h += '<div class="sichtres"><p><b>Nach deiner Sicht ('+n+' Kennzahlen gewählt):</b> seit dem Amtsantritt <b class="good">'+R.nu.besser+' besser</b>, <b class="bad">'+R.nu.schlechter+' schlechter</b>, '+R.nu.gleich+' unverändert.</p>'
        + '<p class="note">Durchschnittsplatz über alle Kennzahlen mit Wertung und deine gewählten, umgerechnet auf 27 Länder: <b>heute '+f1(R.ja)+'</b>, bei Amtsantritt '+f1(R.jb)+'. Nur mit den gewerteten Kennzahlen: heute '+f1(R.a0)+', bei Amtsantritt '+f1(R.b0)+'. Platz 1 ist der beste.</p></div>';
    }
    Object.keys(gr).forEach(function(g){
      h += '<details class="sichtg"'+(gr[g].some(function(i){ return S[i.id]; })?' open':'')+'><summary><b>'+esc(g)+'</b> <span class="note">('+gr[g].length+')</span></summary>';
      gr[g].forEach(function(i){ var d = S[i.id]||"", r = R.res.filter(function(x){ return x.i===i; })[0];
        var info = r ? '<span class="note sichtinfo">Platz '+r.jetzt+' von '+i.anzahlLaender+(r.vor!=null?' (bei Amtsantritt '+r.vor+')':'')+(r.tr?', '+(r.tr==="besser"?'<b class="good">besser</b>':r.tr==="schlechter"?'<b class="bad">schlechter</b>':'unverändert'):'')+'</span>' : '';
        h += '<div class="sichtz" data-id="'+esc(i.id)+'"><a href="indikator.html?id='+encodeURIComponent(i.id)+'">'+esc(i.name)+'</a>'
          + '<span class="sichtw" role="group" aria-label="Was ist besser?"><button type="button" data-d="h" class="'+(d==="h"?"on":"")+'" aria-pressed="'+(d==="h")+'">höher ist besser</button><button type="button" data-d="n" class="'+(d==="n"?"on":"")+'" aria-pressed="'+(d==="n")+'">niedriger ist besser</button><button type="button" data-d="" class="'+(d===""?"on":"")+'" aria-pressed="'+(d==="")+'">egal</button></span>'+info+'</div>'; });
      h += '</details>'; });
    h += '<p><button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button></p>';
    box.innerHTML = h;
  }
  box.addEventListener("click", function(e){
    var t = e.target.closest("button"); if(!t) return;
    if(t.id==="sichtreset"){ S = {}; save(); render(); return; }
    var z = t.closest(".sichtz"); if(!z || t.dataset.d==null) return;
    if(t.dataset.d) S[z.dataset.id] = t.dataset.d; else delete S[z.dataset.id];
    save(); var open = Array.prototype.map.call(box.querySelectorAll("details"), function(d){ return d.open; }); render(); box.querySelectorAll("details").forEach(function(d,k){ if(open[k]) d.open = true; });
  });
  var toggle = function(){ box.hidden = !box.hidden; [btn,btn2].forEach(function(x){ if(x){ x.setAttribute("aria-expanded", String(!box.hidden)); x.classList.toggle("on", !box.hidden); } }); if(!box.hidden){ render(); box.scrollIntoView({behavior:"smooth",block:"nearest"}); } };
  btn.addEventListener("click", toggle); if(btn2) btn2.addEventListener("click", toggle);
  if(Object.keys(S).length){ render(); }
};
