// Dekoration der Startseite: farblose Symbole, Mini-Verlaufslinien, Grafik zur Platzveränderung
(function(){
  var P={
    haus:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
    prozent:'M19 5L5 19M7.5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM16.5 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    blitz:'M13 3L5 14h6l-1 7 8-11h-6z',
    zapfsaeule:'M5 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16M4 21h11M7 9h5M14 9h2.5A1.5 1.5 0 0 1 18 10.5V16a1.5 1.5 0 0 0 3 0V8l-3-3',
    koffer:'M4 8h16v11H4zM9 8V6h6v2M4 13h16',
    kurs:'M4 19V5M4 19h16M7 15l4-4 3 3 5-6',
    kolben:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
    insolvenz:'M5 21V8l7-4 7 4v13M3 21h18M12 11v5M10 14l2 2 2-2',
    hut:'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
    muenzen:'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5',
    uhr:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    pfeilhoch:'M3 17l6-6 4 4 8-8M15 7h6v6',
    spross:'M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z',
    saeulen:'M5 20v-8M12 20V8M19 20V4',
    stern:'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.5 9.2l5.9-.9z',
    haushalt:'M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18',
    torte:'M12 3v9h9M20.5 15A9 9 0 1 1 9 3.5',
    steuer:'M6 3h9l4 4v14H6zM14 3v5h5M9 17l6-6',
    schloss:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
    schild:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    gitter:'M4 5h16v14H4zM8 5v14M12 5v14M16 5v14',
    warnung:'M12 3l10 18H2zM12 10v5M12 18v.5',
    waage:'M12 4v16M8 20h8M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z',
    auge:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
    boerse:'M3 7h17a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 7l12-3v3M16 14h3',
    leute:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 1 0 0-5M17 14c2.5 0 4.5 2 4.5 5',
    herz:'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    lachen:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14a5 4 0 0 0 8 0M9 9.5v.5M15 9.5v.5',
    kuppel:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-3 2.5-4 5.5-4 9s1 6.5 4 9c3-2.5 4-5.5 4-9s-1-6.5-4-9',
    zuzug:'M9 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 20c0-3.8 2.9-6 6.5-6s6.5 2.2 6.5 6M19 8v6M16 11h6',
    sanduhr:'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9',
    kalender:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    puls:'M3 12h4l2-5 4 10 2-5h6',
    sonne:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
    wolke:'M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1A3.5 3.5 0 0 1 17 18z',
    stecker:'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
    kreuz:'M4 5h16v16H4zM12 9v8M8 13h8',
    buch:'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z',
    fabrik:'M3 21V10l6 4v-4l6 4V6h3v15zM3 21h18',
    flamme:'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4 0-6 1-10z',
    maske:'M4 8c3-2 13-2 16 0v4c0 4-3 7-8 7s-8-3-8-7zM8 11.5a1.5 1.5 0 0 0 3 0M13 11.5a1.5 1.5 0 0 0 3 0',
    umschlag:'M3 6h18v12H3zM3 7l9 7 9-7',
    tasche:'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
    computer:'M3 5h18v11H3zM8 20h8M12 16v4',
    blatt:'M5 19C5 9 10 4 20 4c0 10-5 15-15 15M5 19c3-5 6-8 10-10'
  };
  var T={heizen:"flamme",armutTrotzArbeit:"boerse",offeneStellen:"koffer",langzeitAL:"sanduhr",aerzte:"kreuz",pflegekraefte:"puls",krankenhausbetten:"haus",ueberbelegung:"haus",weiterbildung:"buch",zinsen:"prozent",beschaeftigungsluecke:"waage",energieintensitaet:"blitz",verfahrensdauer:"uhr",exporte:"saeulen",handelsbilanz:"saeulen",schulabbrecher:"buch",sekundarabschluss:"buch",hochschulabschluss:"buch",ungedeckterBedarf:"kreuz",wartezeitVerzicht:"uhr",kinderbetreuung:"leute",verguenstigtesWohnen:"haus",vermeidbareSterblichkeit:"puls",digitalkompetenz:"computer",einkommensverhaeltnis:"torte",recycling:"blatt",feinstaubTode:"blatt",produktivitaet:"fabrik",vermoegenssteuern:"muenzen",nettovermoegen:"muenzen",nettovermoegenMedian:"muenzen",eigentumsquote:"haus",vermoegenAlter:"saeulen",arbeitslosigkeit:"koffer",inflation:"prozent",wachstum:"saeulen",industrie:"fabrik",schulden:"muenzen",defizit:"haushalt",geburtenrate:"herz",staatsquote:"torte",abgabenquote:"steuer",beschaeftigung:"koffer",bevoelkerung:"leute","wachstum-pro-kopf":"pfeilhoch",lebenshaltung:"prozent",immobilien:"haus",einkommen:"muenzen",durchschnittseinkommen:"muenzen",kaufkraft:"muenzen","wachstum-privat":"pfeilhoch",benzin:"zapfsaeule",diesel:"zapfsaeule",heizoel:"flamme",gaspreis:"flamme",sicherheitsgefuehl:"auge",insolvenzenEU:"insolvenz",insolvenzen:"insolvenz",erwerbsdauer:"kalender",pensionsausgaben:"haushalt",ersatzquote:"muenzen",altersarmut:"boerse",teilzeit:"uhr",beschaeftigung5564:"koffer",durchschnittsalter:"sanduhr",lebenserwartung:"puls",gesundeJahre:"puls",abhaengigkeit:"leute",toetung:"schild",raub:"schloss",einbruch:"schloss",kapitalmarkt:"kurs",kapitalNichtBoerse:"kurs",kapitalGesamt:"kurs",armut:"boerse",ausgrenzung:"boerse",wohnkosten:"haus",mieten:"haus",jugendarbeitslosigkeit:"hut",neet:"hut",forschung:"kolben",ausgabenBildung:"buch",ausgabenGesundheit:"kreuz",ausgabenVerteidigung:"schild",ausgabenSoziales:"leute",genderPayGap:"waage",erneuerbare:"sonne",treibhausgase:"wolke",energieabhaengigkeit:"stecker",nettozuwanderung:"zuzug",asyl:"zuzug",asylOffen:"sanduhr",lebenszufriedenheit:"lachen",gefaengnis:"gitter",koerperverletzung:"schild",sexualdelikte:"schild",strompreis:"blitz","strompreis-industrie":"blitz",rating:"stern",religion:"kuppel",pensionsantrittsalter:"kalender",aktionaersquote:"kurs",marsh:"muenzen",terror:"warnung",betrug:"maske",diebstahl:"tasche",computerdelikte:"computer",korruption:"waage",bestechung:"umschlag",geldwaesche:"muenzen",verurteilungen:"waage"};
  var G={"Preise und Kosten":"prozent","Wirtschaft":"kurs","Arbeitsmarkt":"koffer","Einkommen und Vermögen":"muenzen","Staatsfinanzen":"haushalt","Sicherheit und Recht":"schild","Wohnen":"haus","Gesellschaft":"leute","Pensionen und Alter":"sanduhr","Energie und Klima":"blatt","Bildung und Gesundheit":"kreuz","Weitere":"kurs"};
  var svg=function(n,cls){ return '<svg class="'+(cls||'ico')+'" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(P[n]||P.kurs)+'"/></svg>'; };
  window.gruppenHue=function(g){ var h=0; String(g||'').split('').forEach(function(c){ h=(h*31+c.charCodeAt(0))%997; }); var P=[8,28,45,95,150,172,195,215,245,272,305,335]; return P[h%P.length]; };
  function spark(i){
    return ""; // Mini-Verläufe entfernt: sie täuschten durch die Skalierung Veränderungen vor
    var v=(i&&i.verlauf||[]).filter(function(p){ return p && p.at!=null && p.t; });
    if(v.length){ var ly=parseInt(v[v.length-1].t,10)-5, lm=parseInt(v[v.length-1].t.slice(5,7),10)||0; v=v.filter(function(p){ var y=parseInt(p.t,10), m=parseInt(p.t.slice(5,7),10)||0; return y>ly || (y===ly && m>=lm); }); }
    if(v.length<3) return "";
    var mn=Math.min.apply(null,v.map(function(p){return p.at;})), mx=Math.max.apply(null,v.map(function(p){return p.at;})); if(mx-mn<=Math.abs(mx)*0.005 || mx===mn) return ""; var sp=(mx-mn)||1, W=100, H=24, pad=3;
    var pts=v.map(function(p,k){ return [pad+k*(W-2*pad)/(v.length-1), H-pad-(p.at-mn)/sp*(H-2*pad)]; });
    var last=pts[pts.length-1];
    return '<svg class="spark" viewBox="0 0 '+W+' '+H+'" width="100" height="24" role="img" aria-label="Verlauf der letzten Jahre"><polyline points="'+pts.map(function(q){ return q[0].toFixed(1)+','+q[1].toFixed(1); }).join(" ")+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/><circle cx="'+last[0].toFixed(1)+'" cy="'+last[1].toFixed(1)+'" r="2.2" fill="currentColor"/></svg>';
  }
  window.symbolFuer=function(id,gr,groesse){ var h=svg(T[id]||G[gr]||'kurs','ico'); return groesse? h.replace(/width="22" height="22"/,'width="'+groesse+'" height="'+groesse+'"'):h; };
  // Verlauf im Stil der Trendwenden: grau vor dem Amtsantritt, danach farbig (nur mit Wertung), gestrichelte Linie beim Amtsantritt.
  // Damit kleine Schwankungen nicht groß aussehen, umfasst die Höhe mindestens das Sechsfache der Schwelle, ab der eine Änderung zählt.
  function verlaufBild(i){
    var R=(window.DATEN||{}).regierung, a=i.oesterreich; if(!R || !a || a.wert==null || !i.takt || !window.setzeEinheit) return "";
    var v=(i.verlauf||[]).filter(function(p){ return p && p.at!=null && p.t; }), y=+R.start.slice(0,4), m=+R.start.slice(5,7);
    var st=(i.seitStart&&i.seitStart.t) || {monat:R.start.slice(0,7),quartal:y+"-Q"+Math.ceil(m/3),halbjahr:y+"-S"+(m<=6?1:2),jahr:String(y-1)}[i.takt], ab=String(y-5); if(!st) return "";
    v=v.filter(function(p){ return p.t.slice(0,4)>=ab; }); if(v.length<3) return "";
    var s=-1; v.forEach(function(p,k){ if(p.t<=st) s=k; }); if(s<0) return "";
    var n=v.length, w=v.map(function(p){ return p.at; }), mn=Math.min.apply(null,w), mx=Math.max.apply(null,w), sp=Math.max(mx-mn,6*(i.schwelle||0))||1, mi=(mx+mn)/2, W=150, H=34;
    var x=function(k){ return (2+k/(n-1)*(W-4)).toFixed(1); }, yy=function(q){ return (H/2-(q-mi)/sp*(H-8)).toFixed(1); }, pts=function(p,q){ var r=[]; for(var k=p;k<=q;k++) r.push(x(k)+","+yy(w[k])); return r.join(" "); };
    var u=i.seitStart&&i.seitStart.urteil, ton=(i.typ && i.typ!=="neutral" && !i.trendNeutral) ? (u==="besser"?"good":u==="schlechter"?"bad":"neu") : "neu";
    setzeEinheit(i); var en=false; try{ en=localStorage.getItem("lang")==="en"; }catch(e){}
    var svgT='<svg class="spk tv" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="'+(en?"Trend since ":"Verlauf seit ")+v[0].t.slice(0,4)+(en?", dashed line: government took office":", gestrichelte Linie: Amtsantritt")+'">'+(s<n-1?'<line x1="'+x(s)+'" x2="'+x(s)+'" y1="1" y2="'+(H-1)+'" class="spka"/>':'')+(s>0?'<polyline points="'+pts(0,s)+'" class="spkb"/>':'')+(s<n-1?'<polyline points="'+pts(s,n-1)+'" class="spkc '+ton+'"/>':'')+'</svg>';
    return '<div class="spanne tvb">'+svgT+'<div class="spz tvz"><span>'+v[0].t.slice(0,4)+'</span><b>'+window.f(a.wert)+(window.SUF||"")+'</b></div></div>';
  }
  // Positionsstreifen: wo Österreich zwischen dem ersten und letzten Land liegt, dazu Erster, Letzter und EU-Schnitt
  function spanne(i){
    var vl=verlaufBild(i); if(vl) return vl;
    var L=(i.laender||[]).filter(function(c){ return c && c.rank!=null && c.value!=null && c.name; }), a=i.oesterreich;
    if(L.length<8 || !a || a.wert==null || a.rang==null || !i.anzahlLaender || !window.setzeEinheit || !window.f) return "";
    L.sort(function(x,y){ return x.rank-y.rank; });
    var best=L[0], worst=L[L.length-1], n=Math.max(2,i.anzahlLaender), pos=Math.min(1,Math.max(0,(a.rang-1)/(n-1)));
    setzeEinheit(i);
    var fw=function(v){ return window.f(v)+(window.SUF||""); };
    var eu=(typeof i.eu==="number") ? '<div class="spz">Österreich <b>'+fw(a.wert)+'</b> · EU <b>'+fw(i.eu)+'</b></div>' : '<div class="spz">Österreich <b>'+fw(a.wert)+'</b></div>';
    var x=(4+pos*92).toFixed(1);
    return '<div class="spanne">'
      +'<div class="spz"><span>Erster: '+best.name+' <b>'+fw(best.value)+'</b></span></div>'+eu+'</div>';
  }
  window.dekoriere=function(D){
    var byId={}; (D.indikatoren||[]).concat(window.VERSTECKT||[]).forEach(function(i){ byId[i.id]=i; });
    document.querySelectorAll(".gruppe").forEach(function(s){
      var g=s.getAttribute("data-g"), h=s.querySelector(".gh");
      if(h && !h.querySelector(".gi")) h.insertAdjacentHTML("afterbegin",'<span class="gi" style="--gh:'+window.gruppenHue(g)+'">'+svg(G[g]||"kurs")+'</span>');
      s.querySelectorAll("a.card.tile").forEach(function(c){
        if(c.querySelector(".ti")) return;
        var m=/[?&]id=([^&]+)/.exec(c.getAttribute("href")||""), id=m&&decodeURIComponent(m[1]), ind=id&&byId[id];
        c.insertAdjacentHTML("afterbegin",'<span class="ti">'+svg(T[id]||G[g]||"kurs")+'</span>');
        var sp=ind&&spark(ind), more=c.querySelector(".more");
        if(sp && more) more.insertAdjacentHTML("beforebegin",'<div class="sprk">'+sp+'</div>');
        else if(!sp && more && ind && (ind.verlauf||[]).length>=3){ var sn0=spanne(ind); if(sn0) more.insertAdjacentHTML("beforebegin",sn0); } // flache Linie: stattdessen Positionsstreifen
      });
    });
    fuellePlatz(D);
  };
  // Kacheln mit viel freiem Platz bekommen den Positionsstreifen (nur ergänzen, nie entfernen)
  function fuellePlatz(D){
    var byId={}; (D.indikatoren||[]).concat(window.VERSTECKT||[]).forEach(function(i){ byId[i.id]=i; });
    var lauf=function(){ document.querySelectorAll("a.card.tile").forEach(function(c){
      if(c.querySelector(".spanne") || !c.offsetParent) return;
      var m=/[?&]id=([^&]+)/.exec(c.getAttribute("href")||""), ind=m&&byId[decodeURIComponent(m[1])], more=c.querySelector(".more"); if(!ind||!more) return;
      var prev=more.previousElementSibling; if(!prev) return;
      var gap=more.getBoundingClientRect().top-prev.getBoundingClientRect().bottom; if(gap<64) return;
      var sn=spanne(ind); if(sn) more.insertAdjacentHTML("beforebegin",sn);
    }); };
    lauf(); setTimeout(lauf,400); setTimeout(lauf,1500); window.addEventListener("load",lauf); var t=null; window.addEventListener("resize",function(){ clearTimeout(t); t=setTimeout(lauf,250); });
  }
  // Grafik: Veränderung des Platzes seit Amtsantritt
  window.platzGrafik=function(D){
    var rows=[];
    (D.indikatoren||[]).forEach(function(i){
      if(!i.typ || i.typ==="neutral" || !i.oesterreich || !i.anzahlLaender) return;
      var v=(i.rangVergleich||[]).filter(function(q){ return q && q.regierung; })[0]; if(!v) return;
      rows.push({i:i,d:v.rang-i.oesterreich.rang,von:v.rang,nach:i.oesterreich.rang});
    });
    var nrows=[];
    (D.indikatoren||[]).forEach(function(i){
      var st=window.startPlatz&&startPlatz(i); if(!st||!i.oesterreich||i.oesterreich.rang==null) return;
      nrows.push({i:i,d:st.rang-i.oesterreich.rang,von:st.rang,nach:i.oesterreich.rang,neu:true});
    });
    if(!rows.length && !nrows.length) return null;
    var mx=Math.max.apply(null,rows.concat(nrows).map(function(r){ return Math.abs(r.d); }).concat([1]));
    var srt=function(l){ return l.slice().sort(function(a,b){ return (b.d-a.d)||a.i.name.localeCompare(b.i.name,"de"); }); };
    var ver=srt(rows).filter(function(r){ return r.d!==0; }), gl=srt(rows).filter(function(r){ return r.d===0; });
    var nver=srt(nrows).filter(function(r){ return r.d!==0; }), ngl=srt(nrows).filter(function(r){ return r.d===0; });
    var alle=gl.concat(ngl).sort(function(a,b){ return a.i.name.localeCompare(b.i.name,'de'); });
    var lnk=function(l){ return l.map(function(r){ return '<a href="indikator.html?id='+encodeURIComponent(r.i.id)+'">'+r.i.name+'</a>'; }).join(', '); };
    var zeile=function(r){ var w=Math.abs(r.d)/mx*50, pos=r.d>0;
      return '<a class="pg-z" href="indikator.html?id='+encodeURIComponent(r.i.id)+'"><span class="pg-n">'+r.i.name+'</span><span class="pg-b"><span class="pg-m"></span><span class="pg-f '+(r.neu?'neu':pos?'good':'bad')+'" style="'+(pos?'left:50%':'right:50%')+';width:'+w+'%"></span></span><span class="pg-w '+(r.neu?'neu':pos?'good':'bad')+'">'+(pos?'+':'−')+Math.abs(r.d)+'</span><span class="pg-p">Platz '+r.von+' → '+r.nach+'</span></a>'; };
    var box=document.createElement("details"); box.className="pgbox";
    box.innerHTML='<summary><span class="gi">'+svg("saeulen")+'</span><span class="pg-t">Platzveränderung je Kennzahl</span><span class="auf" aria-hidden="true"></span></summary>'
      +'<div class="pg-k"><span>\u2190 schlechter</span><span>besser \u2192</span></div>'
      +ver.map(zeile).join('')
      +(nrows.length?'<h3 class="pg-h">Ohne Wertung'+(window.infoIcon?infoIcon("Bei diesen Kennzahlen wird nicht gewertet, ob ein höherer oder niedrigerer Platz besser ist. Die Balken zeigen nur, ob Österreich im Ranking weiter vorn (rechts, kleinere Platznummer) oder weiter hinten (links) steht als beim Amtsantritt."):'')+'</h3><div class="pg-k"><span>\u2190 weiter hinten</span><span>weiter vorn \u2192</span></div>'+nver.map(zeile).join(''):'')
      +(alle.length?'<p class="note pg-g">Unverändert ('+alle.length+'): '+lnk(alle)+'</p>':'')
      +'<p class="note">Veränderung des Platzes im EU-Vergleich von Amtsantritt bis heute.</p>';
    return box;
  };
})();
// Kacheln nebeneinander: Kopfbereich (Titel, Tabs) gleich hoch, damit „Platz“ in einer Reihe steht
(function(){
  var t=null, busy=false;
  function ausrichten(){
    if(busy) return; busy=true;
    try{
      document.querySelectorAll(".tiles").forEach(function(g){
        var it=Array.prototype.slice.call(g.children).filter(function(c){ return c.offsetParent; }).map(function(c){
          var tl=c.classList.contains("tile") ? c : Array.prototype.slice.call(c.querySelectorAll(".tile")).filter(function(x){ return x.offsetParent; })[0];
          return { c:c, t:tl ? tl.querySelector(":scope > .t") : null }; }).filter(function(x){ return x.t; });
        it.forEach(function(x){ x.t.style.minHeight=""; });
        var reihen={}; it.forEach(function(x){ var k=Math.round(x.c.offsetTop/4); (reihen[k]=reihen[k]||[]).push(x); });
        Object.keys(reihen).forEach(function(k){ var r=reihen[k]; if(r.length<2) return;
          var m=0; r.forEach(function(x){ m=Math.max(m,x.t.offsetHeight); });
          r.forEach(function(x){ x.t.style.minHeight=m+"px"; }); });
      });
    } finally { busy=false; }
  }
  function spaeter(){ if(t) cancelAnimationFrame(t); t=requestAnimationFrame(ausrichten); }
  var app=document.getElementById("app");
  if(app){ new MutationObserver(spaeter).observe(app,{childList:true,subtree:true}); }
  window.addEventListener("resize",spaeter); window.addEventListener("load",spaeter); document.addEventListener("toggle",spaeter,true); document.addEventListener("click",function(){ setTimeout(spaeter,60); },true);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(spaeter);
})();
