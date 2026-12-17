// Detailansicht: Europakarte und Aufteilung in Kurzübersicht und „Für Profis“
(function(){
  if(!window.ind || !document.getElementById("app")) return;
  var app = document.getElementById("app"), i = window.ind;
  var PROFI = { arbeitslosigkeit:1, alNat:1, alEU:1, alNichtEU:1 }; // Prototyp: erst bei der Arbeitslosenquote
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
      var st = KLEIN[c] && x ? ' stroke="'+col+'" stroke-width="3"' : '';
      paths += '<path class="ek'+(c==="AT"?" at":"")+'" data-c="'+c+'" d="'+K.eu[c]+'" fill="'+col+'"'+st+(x?' tabindex="0" role="button" aria-label="'+esc(x.name+": Platz "+x.rank+", "+fw(x.value))+'"':'')+'/>';
    });
    var h = '<div class="card ekarte"><h2>Europakarte'+(typeof infoIcon==="function"?infoIcon('Jedes EU-Land ist nach seinem Platz bei dieser Kennzahl eingefärbt'+(neutral?' (ohne Wertung: dunkler = höherer Platz in der Reihenfolge, nicht „besser“)':' (grün = vorne, rot = hinten)')+'. Ein Tipp auf ein Land zeigt Platz und Wert. Österreich ist umrandet. Länder außerhalb der EU sind grau.'):'')+'</h2>'
      + '<svg viewBox="0 0 '+K.W+' '+K.H+'" role="group" aria-label="Europakarte mit den EU-Ländern nach Platz" class="eusvg"><g class="ekr">'+rest+'</g><g>'+paths+'</g></svg>'
      + '<div class="ekl"><span>Platz 1</span><i style="background:linear-gradient(90deg,'+farbe(0,neutral)+','+(neutral?'':farbe(.5,neutral)+',')+farbe(1,neutral)+')"></i><span>Platz '+n+'</span></div>'
      + (function(){ var a=L.slice().sort(function(x,y){ return x.rank-y.rank; }), f=a[0], l=a[a.length-1];
          return '<div class="ekfl"><span><i class="mk m1">1</i> '+esc(f.name)+' <b>'+fw(f.value)+'</b></span><span><i class="mk mn">'+n+'</i> '+esc(l.name)+' <b>'+fw(l.value)+'</b></span>'
            + (i.eu!=null ? '<span class="eus">EU-Schnitt <b>'+fw(i.eu)+'</b>'+(i.euMittelwert?' <small>(ungewichtet)</small>':'')+'</span>' : '')+'</div>'; })()
      + '<p class="note ekinfo" aria-live="polite"></p></div>';
    return h;
  }
  function wire(card){
    var info = card.querySelector(".ekinfo"), by = {}; i.laender.forEach(function(x){ by[x.code]=x; });
    function zeige(c){ var x = by[c]; card.querySelectorAll(".ek.sel").forEach(function(e){ e.classList.remove("sel"); }); var el = card.querySelector('.ek[data-c="'+c+'"]'); if(el) el.classList.add("sel"); info.innerHTML = x ? '<b>'+esc(x.name)+'</b>: Platz '+x.rank+' von '+i.laender.length+', Wert '+fw(x.value) : ''; }
    card.querySelectorAll(".ek").forEach(function(e){ var c=e.getAttribute("data-c"); e.addEventListener("click",function(){ zeige(c); }); e.addEventListener("keydown",function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); zeige(c); } }); });
    zeige("AT");
    // Erster und letzter Platz auf der Karte markieren
    var svg = card.querySelector(".eusvg"), srt = i.laender.slice().sort(function(x,y){ return x.rank-y.rank; }), NS="http://www.w3.org/2000/svg";
    [[srt[0],"m1","1"],[srt[srt.length-1],"mn",String(i.laender.length)]].forEach(function(m){
      var el = card.querySelector('.ek[data-c="'+m[0].code+'"]'); if(!el) return; var b = el.getBBox(); if(!b.width) return;
      var g = document.createElementNS(NS,"g"); g.setAttribute("class","ekm "+m[1]); g.setAttribute("pointer-events","none");
      var c = document.createElementNS(NS,"circle"); c.setAttribute("cx",b.x+b.width/2); c.setAttribute("cy",b.y+b.height/2); c.setAttribute("r",m[2].length>1?9:8);
      var t = document.createElementNS(NS,"text"); t.setAttribute("x",b.x+b.width/2); t.setAttribute("y",b.y+b.height/2+3.5); t.setAttribute("text-anchor","middle"); t.textContent = m[2];
      g.appendChild(c); g.appendChild(t); svg.appendChild(g); });
  }
  var busy = false;
  var obs = new MutationObserver(function(){ lauf(); });
  function titel(c){ var h=c.querySelector("h2,summary"); return h ? h.textContent.trim() : ""; }
  function lauf(){
    if(busy) return; busy = true; obs.disconnect();
    try{
      var kids = Array.prototype.slice.call(app.children);
      var main = kids.filter(function(c){ return c.classList && c.classList.contains("card"); })[0];
      if(!main || !main.querySelector("h2")){ return; }
      var alle = kids.filter(function(c){ return /^Alle EU-Länder/.test(titel(c)); })[0];
      var verlauf = kids.filter(function(c){ return /^Verlauf der/.test(titel(c)); })[0];
      // Karte einmalig einfügen
      if(!app.querySelector(".ekarte") && alle){
        var kh = karte();
        if(kh){ var t = document.createElement("div"); t.innerHTML = kh; var kc = t.firstChild; (PROFI[i.id] && verlauf ? verlauf.nextSibling : alle).parentNode.insertBefore(kc, PROFI[i.id] && verlauf ? verlauf.nextSibling : alle); wire(kc); }
      }
      if(!PROFI[i.id]) return;
      var seit = kids.filter(function(c){ return /^Seit Regierungsantritt/.test(titel(c)); })[0];
      var kc2 = app.querySelector(".ekarte");
      var keep = [main, seit, verlauf, kc2].filter(Boolean);
      var box = app.querySelector(".profi");
      if(!box){ box = document.createElement("section"); box.className = "profi"; box.id = "profi"; box.innerHTML = '<h2 class="profih">Für Profis <small>Daten, Methodik und Quellen im Detail</small></h2>'; app.appendChild(box);
      }
      // Hinweise aus der Hauptkarte in den Profi-Bereich
      if(!box.querySelector(".profihinw")){
        var ps = Array.prototype.slice.call(main.querySelectorAll(":scope > p.note, :scope > p.altdaten, :scope > p.umfr, :scope > .umfr"));
        ps = ps.filter(function(p){ return !/^Stand:/.test(p.textContent.trim()) && !/Zuständigkeit/.test(p.textContent); });
        if(ps.length){ var hc = document.createElement("div"); hc.className = "card profihinw"; hc.innerHTML = '<h2>Zu dieser Kennzahl</h2>'; ps.forEach(function(p){ hc.appendChild(p); }); box.appendChild(hc); }
      }
      var idx = kids.indexOf(main);
      kids.forEach(function(c, k){
        if(c===box || keep.indexOf(c)>=0 || k<idx) return;
        box.appendChild(c);
      });
      // Reihenfolge oben: Hauptkarte, Seit Regierungsantritt, Verlauf, Karte
      var cur = box;
      [seit, verlauf, kc2].filter(Boolean).reverse().forEach(function(c){ if(cur.previousElementSibling!==c) app.insertBefore(c, cur); cur = c; });
    } finally { busy = false; obs.takeRecords(); obs.observe(app,{childList:true}); }
  }
  lauf();
  obs.observe(app,{childList:true});
  window.addEventListener("load", lauf);
})();
