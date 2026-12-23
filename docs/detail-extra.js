// Detailansicht: Europakarte und Aufteilung in Kurzübersicht und „Für Profis“
(function(){
  if(!window.ind || !document.getElementById("app")) return;
  var app = document.getElementById("app"), i = window.ind;
  var istProfi = !i.art; // alle Standard-Kennzahlen; Sonderseiten (Rating, nur Österreich, Verläufe …) bleiben wie sie sind
  var KLEIN = { MT:1, LU:1, CY:1 };
  function lerp(a,b,t){ return Math.round(a+(b-a)*t); }
  function mix(c1,c2,t){ return "rgb("+lerp(c1[0],c2[0],t)+","+lerp(c1[1],c2[1],t)+","+lerp(c1[2],c2[2],t)+")"; }
  function farbe(t, neutral){
    if(neutral) return mix([200,218,255],[36,71,214],t);
    var g=[47,163,122], m=[232,210,106], s=[217,83,79];
    return t<.5 ? mix(g,m,t*2) : mix(m,s,(t-.5)*2);
  }
  function fw(v){ var d = i.dez!=null ? i.dez : 1; return v.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d})+(i.suffix||"").replace(/ /g,"\u00a0"); }
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
  function karte(){
    var K = window.EUKARTE, L = i.laender;
    if(!K || i.art || !L || L.length<15) return null;
    var neutral = i.typ==="neutral", n = L.length, by = {};
    L.forEach(function(x){ by[x.code]=x; });
    var paths = "", rest = K.rest.map(function(d){ return '<path d="'+d+'"/>'; }).join("");
    Object.keys(K.eu).forEach(function(c){
      var x = by[c], col = x ? farbe(n>1 ? (x.rank-1)/(n-1) : 0, neutral) : "var(--line)";
      var st = KLEIN[c] && c!=="MT" && x ? ' stroke="'+col+'" stroke-width="3"' : '';
      var d0 = c==="MT" ? "M226.2,366a4,4 0 1,0 8,0a4,4 0 1,0 -8,0Z" : K.eu[c]; // Malta wäre im Maßstab der Karte unsichtbar, deshalb ein Punkt
      paths += '<path class="ek" data-c="'+c+'" d="'+d0+'" fill="'+col+'"'+st+(x?' tabindex="0" role="button" aria-label="'+esc(x.name+": Platz "+x.rank+", "+fw(x.value))+'"':'')+'/>';
    });
    var h = '<div class="card ekarte"><h2>Europakarte'+(typeof infoIcon==="function"?infoIcon('Jedes EU-Land ist nach seinem Platz bei dieser Kennzahl eingefärbt'+(neutral?' (ohne Wertung: dunkler = höherer Platz in der Reihenfolge, nicht „besser“)':' (grün = vorne, rot = hinten)')+'. Ein Tipp auf ein Land zeigt Platz und Wert. Länder außerhalb der EU sind grau.'):'')+'</h2>'
      + '<svg viewBox="0 0 '+K.W+' '+K.H+'" role="group" aria-label="Europakarte mit den EU-Ländern nach Platz" class="eusvg"><g class="ekr">'+rest+'</g><g>'+paths+'</g></svg>'
      + '<div class="ekl"><span>Platz 1</span><i style="background:linear-gradient(90deg,'+farbe(0,neutral)+','+(neutral?'':farbe(.5,neutral)+',')+farbe(1,neutral)+')"></i><span>Platz '+n+'</span></div>'
      + (function(){ var a=L.slice().sort(function(x,y){ return x.rank-y.rank; }), f=a[0], l=a[a.length-1];
          return '<div class="ekfl"><span>Platz 1: '+esc(f.name)+' <b>'+fw(f.value)+'</b></span><span>Letzter: '+esc(l.name)+' <b>'+fw(l.value)+'</b></span>'
            + (i.eu!=null ? '<span class="eus">EU-Schnitt <b>'+fw(i.eu)+'</b>'+(i.euMittelwert?' <small>(ungewichtet)</small>':'')+'</span>' : '')+'</div>'; })()
      + '<p class="note ekinfo" aria-live="polite"></p></div>';
    return h;
  }
  function wire(card){
    var info = card.querySelector(".ekinfo"), by = {}; i.laender.forEach(function(x){ by[x.code]=x; });
    function zeige(c, start){ var x = by[c]; card.querySelectorAll(".ek.sel").forEach(function(e){ e.classList.remove("sel"); }); var el = card.querySelector('.ek[data-c="'+c+'"]'); if(el && !start) el.classList.add("sel"); info.innerHTML = x ? '<b>'+esc(x.name)+'</b>: Platz '+x.rank+' von '+i.laender.length+', Wert '+fw(x.value) : ''; }
    card.querySelectorAll(".ek").forEach(function(e){ var c=e.getAttribute("data-c"); e.addEventListener("click",function(){ zeige(c); }); e.addEventListener("keydown",function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); zeige(c); } }); });
    zeige("AT", true); // Text zu Österreich, ohne Umrandung
    // Erster und letzter Platz: dezent umrandet
    var srt = i.laender.slice().sort(function(x,y){ return x.rank-y.rank; });
    [srt[0], srt[srt.length-1]].forEach(function(m){ var el = card.querySelector('.ek[data-c="'+m.code+'"]'); if(el){ el.classList.add("ekr1"); el.parentNode.appendChild(el); } });
  }
  var busy = false;
  var obs = new MutationObserver(function(){ lauf(); });
  // Karten über data-k finden (gesetzt in indikator.html), nicht über den Titel: der ist auf Englisch schon übersetzt
  function art(c){ return c.getAttribute ? c.getAttribute("data-k") : null; }
  function lauf(){
    if(busy) return; busy = true; obs.disconnect();
    try{
      var kids = Array.prototype.slice.call(app.children);
      var main = kids.filter(function(c){ return c.classList && c.classList.contains("card"); })[0];
      if(!main || !main.querySelector("h2")){ return; }
      var alle = kids.filter(function(c){ return art(c)==="alle"; })[0];
      var verlauf = kids.filter(function(c){ return art(c)==="verlauf"; })[0];
      // Karte einmalig einfügen
      if(!app.querySelector(".ekarte") && alle){
        var kh = karte();
        if(kh){ var t = document.createElement("div"); t.innerHTML = kh; var kc = t.firstChild; (istProfi && verlauf ? verlauf.nextSibling : alle).parentNode.insertBefore(kc, istProfi && verlauf ? verlauf.nextSibling : alle); wire(kc); }
      }
      if(!istProfi) return;
      var seit = kids.filter(function(c){ return art(c)==="seit"; })[0];
      var kc2 = app.querySelector(".ekarte");
      var extra = kids.filter(function(c){ return art(c)==="extra"; });
      var hcn = app.querySelector(".profihinw"); var keep = [main, seit, verlauf, kc2, hcn].concat(extra).filter(Boolean);
      var box = app.querySelector(".profi");
      if(!box){ box = document.createElement("section"); box.className = "profi"; box.id = "profi"; box.innerHTML = '<h2 class="profih">Für Profis <small>Daten, Methodik und Quellen im Detail</small></h2>'; app.appendChild(box);
      }
      // Hinweise aus der Hauptkarte in den Profi-Bereich
      if(!app.querySelector(".profihinw")){
        var ps = Array.prototype.slice.call(main.querySelectorAll(":scope > p.note, :scope > p.altdaten, :scope > p.umfr, :scope > .umfr"));
        ps = ps.filter(function(p){ return !/^(Stand|As of):/.test(p.textContent.trim()) && !/Zuständigkeit|Federal responsibility/.test(p.textContent); });
        if(ps.length){ var hc = document.createElement("div"); hc.className = "card profihinw"; hc.innerHTML = '<h2>Zu dieser Kennzahl</h2>';
          // Kurz und für alle oben: die ersten Hinweise bis ca. 300 Zeichen; längere technische Hinweise bleiben im Profi-Bereich
          var len = 0, rest = []; ps.forEach(function(p, k){ var l = p.textContent.trim().length; if(k===0 || len + l <= 300){ hc.appendChild(p); len += l; } else rest.push(p); });
          app.insertBefore(hc, box);
          if(rest.length){ var hr = document.createElement("div"); hr.className = "card profihinw2"; hr.innerHTML = '<h2>Weitere Hinweise zur Kennzahl</h2>'; rest.forEach(function(p){ hr.appendChild(p); }); box.appendChild(hr); } }
      }
      var idx = kids.indexOf(main);
      kids.forEach(function(c, k){
        if(c===box || keep.indexOf(c)>=0 || k<idx) return;
        box.appendChild(c);
      });
      // Reihenfolge oben: Hauptkarte, Seit Amtsantritt, Verlauf, Karte
      var cur = box;
      [app.querySelector(".profihinw"), seit, verlauf, kc2].filter(Boolean).reverse().forEach(function(c){ if(cur.previousElementSibling!==c) app.insertBefore(c, cur); cur = c; });
    } finally { busy = false; obs.takeRecords(); obs.observe(app,{childList:true}); }
  }
  lauf();
  obs.observe(app,{childList:true});
  window.addEventListener("load", lauf);
})();
