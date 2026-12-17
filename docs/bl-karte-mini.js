// Kleine Bundesländer-Karte für die Detailseiten (Kennzahl und Bundesland). Benötigt bl-karte.js, common.js und bl-common.js.
(function(){
  function hsl(f, neutral){ // f: 0 = Spitze, 1 = Schlusslicht (wie auf der Übersichtskarte)
    if(neutral) return "hsl("+Math.round(214+6*f)+","+Math.round(14+56*f)+"%,"+Math.round(92-58*f)+"%)";
    return "hsl("+Math.round(140*(1-f))+",58%,"+Math.round(f<0.5 ? 24+44*f : 46-12*(f-0.5))+"%)";
  }
  var LABEL={AT33:[100,179],AT12:[432,108]}, GRAU="#9aa3b5";
  function svg(farben, hl){
    var K=window.BLKARTE, B=window.BL;
    var s='<svg class="kmsvg blmk-svg" viewBox="'+K.viewBox+'" role="group" aria-label="Karte der Bundesländer">';
    var reihe=B.laender.slice().sort(function(x,y){ return (x.code===hl)-(y.code===hl); }); // ausgewähltes Land zuletzt: Rand liegt oben
    reihe.forEach(function(l){ var f=farben[l.code]||{c:GRAU,t:"keine Daten"};
      s+='<path d="'+K.pfade[l.code]+'" data-c="'+l.code+'" class="kmp'+(hl===l.code?' sel':'')+'" fill="'+f.c+'" tabindex="0" role="button" aria-label="'+l.name+': '+f.t+'"></path>'; });
    B.laender.forEach(function(l){ var m=LABEL[l.code]||K.mitte[l.code], f=farben[l.code]||{}, hell=f.l!=null && f.l<0.55;
      s+='<text x="'+m[0]+'" y="'+(m[1]+4)+'" class="kmt" text-anchor="middle"'+(hell?' style="fill:#1a202c;stroke:rgba(255,255,255,.85)"':'')+'>'+l.kurz+'</text>'; });
    s+='</svg>';
    // der ausgewählte Rahmen soll oben liegen: Pfad des hervorgehobenen Landes nochmals anhängen ist nicht nötig, .sel hat dickeren Rand
    return s;
  }
  function karte(titel, info, farben, hl, legende, kopfzeile, fussZeile){
    var B=window.BL, anfang = hl && farben[hl] ? farben[hl].text : "Tippe auf ein Bundesland.";
    return '<div class="card blmk" id="blmk"><h2>'+titel+(info?infoIcon(info):'')+'</h2>'
      + svg(farben, hl) + legende
      + '<p class="note blmk-sel" id="blmk-sel" aria-live="polite">'+anfang+'</p>'
      + (fussZeile ? '<p class="note">'+fussZeile+'</p>' : '')+'</div>';
  }
  function verdrahten(farben){
    var k=document.getElementById("blmk"); if(!k) return;
    var sel=function(code){ var f=farben[code]; if(!f) return;
      var t1=k.querySelector("text");
      [].forEach.call(k.querySelectorAll(".kmp"),function(p){ var on=p.getAttribute("data-c")===code; p.classList.toggle("sel",on); if(on && t1) t1.parentNode.insertBefore(p,t1); });
      document.getElementById("blmk-sel").innerHTML=f.text; };
    k.addEventListener("click",function(e){ var p=e.target.closest&&e.target.closest(".kmp"); if(p) sel(p.getAttribute("data-c")); });
    k.addEventListener("keydown",function(e){ if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("kmp")){ e.preventDefault(); sel(e.target.getAttribute("data-c")); } });
  }
  function leg(links, rechts, neutral){
    return '<div class="kmleg"><span>'+links+'</span><i class="kmverl" style="background:linear-gradient(90deg,'+hsl(0,neutral)+','+hsl(0.5,neutral)+','+hsl(1,neutral)+')"></i><span>'+rechts+'</span></div>';
  }
  // Karte zu einer Kennzahl: Farbe nach Platz (ohne Wertung: nach Höhe des Werts, Blau)
  window.blKarteKennzahl=function(i, hl){
    if(!window.BLKARTE || !i || !i.laender) return null;
    var neutral=i.typ==="neutral", farben={}, vs=i.laender.map(function(z){ return z.wert; });
    i.laender.forEach(function(x){ var f;
      if(neutral){ var kl=vs.filter(function(v){ return v<x.wert; }).length, gl=vs.filter(function(v){ return v<=x.wert; }).length; f=vs.length>1 ? ((kl+gl-1)/2)/(vs.length-1) : 0; }
      else f=i.anzahl>1 ? (x.rang-1)/(i.anzahl-1) : 0;
      var t="Platz "+x.rang+" von "+i.anzahl+": "+fw(i,x.wert);
      farben[x.code]={c:hsl(f,neutral), l:f, t:t, text:'<b>'+x.name+'</b>: '+t}; });
    var a=i.laender[0], z=i.laender[i.laender.length-1];
    var fuss='Platz 1: <b>'+a.name+'</b> '+fw(i,a.wert)+' · Letzter: <b>'+z.name+'</b> '+fw(i,z.wert);
    var info="Jedes Bundesland ist nach seinem Platz bei dieser Kennzahl eingefärbt"+(neutral?" (ohne Wertung: dunkler = höherer Wert, nicht „besser“)":" (grün = vorne, rot = hinten)")+". Ein Tipp auf ein Land zeigt Platz und Wert. Das hervorgehobene Land hat einen dunklen Rand. Die Karte zeigt keine zusätzlichen Daten.";
    var h=karte("Karte",info,farben,hl,neutral?leg("niedrigster Wert","höchster Wert",true):leg("Platz 1","letzter Platz",false),null,fuss);
    window._blkF=farben; return h;
  };
  // Karte zum Gesamtbild eines Landes: Farbe nach Gesamtbild-Platz, das Land selbst hervorgehoben
  window.blKarteGesamt=function(code){
    if(!window.BLKARTE || !window.BL || !BL.bilanz) return null;
    var farben={}; BL.bilanz.forEach(function(b){ var f=(b.platz-1)/Math.max(1,BL.bilanz.length-1), n=BL.laender.filter(function(l){ return l.code===b.code; })[0];
      var t="Gesamtbild Platz "+b.platz+" von "+BL.bilanz.length;
      farben[b.code]={c:hsl(f,false), l:f, t:t, text:'<b>'+(n?n.name:b.code)+'</b>: '+t+' (Ø Platz '+b.durchschnittsrang.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+')'}; });
    var info="Alle Bundesländer sind nach ihrem Gesamtbild eingefärbt, das ist der durchschnittliche Platz über alle Kennzahlen mit Wertung (grün = vorne, rot = hinten). Das gewählte Land hat einen dunklen Rand. Ein Tipp auf ein anderes Land zeigt dessen Platz.";
    window._blkF=farben;
    return karte("Lage im Vergleich",info,farben,code,leg("Platz 1","letzter Platz",false),null,null);
  };
  window.blKarteStart=function(){ verdrahten(window._blkF||{}); };
})();
