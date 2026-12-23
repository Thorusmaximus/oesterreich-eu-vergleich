// Gemeinsame Hilfsfunktionen für Überblick und Detailseiten
var D = window.DATEN;
var FDEZ = 1, SUF = " %", DIFF = "%"; // Dezimalstellen, Einheitszeichen und Differenz-Einheit des aktuellen Kennzahl
var FJM = false; // Anzeige als "66 J. 4 M." (Pensionsantrittsalter)
function setzeEinheit(i){ FJM = i.id==="pensionsantrittsalter"; FDEZ = i.dez != null ? i.dez : 1; SUF = FJM ? "" : (i.suffix != null ? i.suffix : " %"); DIFF = i.diffEinheit || "%"; }
function jm(x){ var m = Math.round(x*12), j = Math.floor(m/12); m = m - j*12; return j+" J."+(m ? " "+m+" M." : ""); }
function f(x){ if(x!=null && !FJM && Math.abs(x) < 0.5*Math.pow(10,-FDEZ)) x = 0; return x==null ? "–" : FJM ? jm(x) : x.toLocaleString("de-DE",{minimumFractionDigits:FDEZ,maximumFractionDigits:FDEZ}); }
// Vorzeichen-Zahl. Rundet eine echte Veränderung auf 0, werden mehr Nachkommastellen gezeigt (statt "+0" bei "besser").
function sgn(x){
  if(x!=null && !FJM && x!==0 && Math.abs(x) < 0.5*Math.pow(10,-FDEZ)){
    for(var d=FDEZ+1; d<=FDEZ+3; d++){ if(Math.abs(x) >= 0.5*Math.pow(10,-d)) return (x>0?"+":"") + x.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d}); }
    return x>0 ? "weniger als +"+(0.001).toLocaleString("de-DE") : "weniger als −"+(0.001).toLocaleString("de-DE");
  }
  return (x>0?"+":"") + f(x);
}
// Periode als Text: "2026-08" -> "August 2026", "2026-Q3" -> "3. Quartal 2026", "2025" -> "2025"
function periode(t){
  if(/^\d{4}$/.test(t)) return t;
  var hh = /^(\d{4})-S([12])$/.exec(t);
  if(hh) return hh[2]+". Halbjahr "+hh[1];
  var q = /^(\d{4})-Q([1-4])$/.exec(t);
  if(q) return q[2]+". Quartal "+q[1];
  return new Date(t+"-01T12:00:00").toLocaleDateString("de-DE",{month:"long",year:"numeric"});
}
// Liegt der Datenstand vor, im oder nach dem Amtsantritt? "vor" | "teil" | "nach" | null
function amtsLage(i){
  if(i.art==="rating" || !i.periode || !D.regierung) return null;
  var rs=D.regierung.start.split("-"), s0=+rs[0]*12 + +rs[1], p=String(i.periode), m, y, a, b;
  if((m=/^(\d{4})-(\d{2})$/.exec(p))){ a=b=+m[1]*12 + +m[2]; }
  else if((m=/^(\d{4})-Q(\d)$/.exec(p))){ y=+m[1]*12; a=y+(+m[2]-1)*3+1; b=y+ +m[2]*3; }
  else if((m=/^(\d{4})-S(\d)$/.exec(p))){ y=+m[1]*12; a=y+(+m[2]-1)*6+1; b=y+ +m[2]*6; }
  else if((m=/^(\d{4})$/.exec(p))){ a=+m[1]*12+1; b=+m[1]*12+12; }
  else return null;
  return b<s0 ? "vor" : a>s0 ? "nach" : "teil";
}
function amtsPille(i){
  var l=amtsLage(i);
  return l==="vor" ? '<span class="lage vor">vor Amtsantritt</span>' : '';
}
function amtsHinweis(i){
  var l=amtsLage(i), d=datum(D.regierung.start);
  return l==="vor" ? 'Der jüngste Datenstand ('+periode(i.periode)+') liegt vor dem Amtsantritt am '+d+'. Die Zahlen zeigen die Lage davor, nicht die Entwicklung seit dem Amtsantritt.'
       : l==="teil" ? 'Der Datenstand ('+periode(i.periode)+') umfasst den Amtsantritt am '+d+'. Der Wert enthält also auch Zeit davor.' : '';
}
function datum(t){ return new Date(t+"T12:00:00").toLocaleDateString("de-DE"); }
function pfeil(r){ return r==="steigend" ? "↑" : r==="sinkend" ? "↓" : "→"; }
// Trendpfeil nach Urteil: besser = nach oben (grün), unverändert = seitwärts, schlechter = nach unten (rot)
function trendPfeil(u){ return u==="besser" ? "↑" : u==="schlechter" ? "↓" : u==="unverändert" ? "→" : ""; }
// Pfeilsymbol: "urteil" = nach oben heißt besser; "wert" = Pfeil folgt dem Zahlenwert (z. B. Arbeitslosenquote sinkt = Pfeil nach unten, grün)
function pfeilFuer(i, u, r){ return i.pfeilModus==="wert" ? (r ? pfeil(r) : "") : trendPfeil(u); }
function pfeilHinweis(i){ return i.trendNeutral ? "" : i.pfeilModus==="wert" ? "Grün = besser, rot = schlechter." : "↑ besser, → unverändert, ↓ schlechter."; }
var PREIS_IDS={benzin:1,diesel:1,heizoel:1,gaspreis:1,strompreis:1,"strompreis-industrie":1,lebenshaltung:1}; // Preise: günstiger/teurer statt besser/schlechter
function trendWort(u,i){ if(i && PREIS_IDS[i.id] && (u==="besser"||u==="schlechter")) return u==="besser" ? "günstiger" : "teurer"; return u==="besser" ? "besser" : u==="schlechter" ? "schlechter" : u==="höher" ? "höher" : u==="niedriger" ? "niedriger" : "unverändert"; }
function trendVergleich(i){ return i.art==="rating" ? "seit Amtsantritt" : i.takt==="quartal" ? (i.rueckblick===4 ? "zum gleichen Quartal des Vorjahres" : "zum Vorquartal") : i.takt==="jahr" ? "zum Vorjahr" : i.takt==="halbjahr" ? "zum gleichen Halbjahr des Vorjahres" : "zu vor 3 Monaten"; }
function urteilCls(u){ return u==="besser" ? "good" : u==="schlechter" ? "bad" : ""; }
function banner(){
  return D.beispiel ? '<div class="banner">Beispieldaten. Das sind keine echten Zahlen. Mit „node update.js" lädst du die aktuellen Eurostat-Daten.</div>' : "";
}
function fussnote(kurz){
  if(kurz) return '<p class="note"><span id="qz"></span>Daten zuletzt abgerufen am '+datum(D.aktualisiert)+' · <a href="methodik.html">Methodik</a> · <a href="daten.html">Daten und Download</a> · <a href="impressum.html">Impressum</a></p>';
  var q = D.quellen || "Eurostat, Europäische Kommission, Statistik Austria, Bundeskriminalamt, KSV1870, Europol und weitere";
  return '<p class="note">Quellen: '+q+' (je Kennzahl in der <a href="methodik.html">Methodik</a>). Daten zuletzt abgerufen am '+datum(D.aktualisiert)+' · <a href="methodik.html">Methodik</a>'+' · <a href="daten.html">Daten und Download</a> · <a href="impressum.html">Impressum</a></p>';
}

// Rangvergleich: kleinerer Platz = besser (Pfeil nach oben)
function rangTrend(jetzt, frueher){
  if(frueher==null) return null;
  var d = frueher - jetzt;
  return d>0 ? {u:"besser", pfeil:"↑", text:d+(d===1?" Platz":" Plätze")+" besser"}
       : d<0 ? {u:"schlechter", pfeil:"↓", text:(-d)+(-d===1?" Platz":" Plätze")+" schlechter"}
       : {u:"unverändert", pfeil:"→", text:"unverändert"};
}
function rangChart(rv){
  var pts = rv.filter(function(x){return x.rang!=null;});
  if(pts.length<2) return "";
  var W=640,H=150,pl=34,pr=10,pt=10,pb=22, mx=Math.max.apply(null,pts.map(function(x){return x.rang;}));
  var nn=Math.max.apply(null,pts.map(function(x){return x.n||0;})), lo=1, hi=Math.max(mx,nn,3); // Skala immer von Platz 1 bis zur Länderzahl
  var X=function(k){return pl+(W-pl-pr)*k/(rv.length-1);}, Y=function(r){return pt+(H-pt-pb)*(r-lo)/(hi-lo);};
  var path="", dots="", info=[];
  rv.forEach(function(x,k){ if(x.rang==null) return; path+=(path?"L":"M")+X(k).toFixed(1)+" "+Y(x.rang).toFixed(1);
    dots+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(x.rang).toFixed(1)+'" r="'+(k===rv.length-1?4.5:2.5)+'" fill="var(--at)"/>';
    info.push([+X(k).toFixed(1), +Y(x.rang).toFixed(1), periode(x.t)+": Platz "+x.rang+" von "+x.n]); });
  var ticks="", tv=[lo], stp=Math.max(1,Math.ceil((hi-lo)/4));
  for(var r=lo+stp;r<hi;r+=stp){ if(hi-r>=stp*0.6) tv.push(r); }
  tv.push(hi);
  tv.forEach(function(r){ ticks+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(r)+'" y2="'+Y(r)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(r)+4)+'" text-anchor="end" font-size="11" fill="var(--mut)">'+r+'</text>'; });
  return '<div class="hvwrap" style="position:relative"><svg class="hv" data-w="'+W+'" data-info="'+JSON.stringify(info).replace(/"/g,"&quot;")+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Platz von Österreich im Zeitverlauf" style="touch-action:pan-y">'+ticks
    +'<path d="'+path+'" fill="none" stroke="var(--at)" stroke-width="2"/>'+dots
    +'<line class="hl" x1="0" x2="0" y1="'+pt+'" y2="'+(H-pb)+'" stroke="var(--mut)" stroke-dasharray="3 3" style="display:none"/><circle class="hc" r="6" fill="none" stroke="var(--at)" stroke-width="2" style="display:none"/>'
    +'<text x="'+pl+'" y="'+(H-4)+'" font-size="11" fill="var(--mut)">'+periode(rv[0].t)+'</text><text x="'+(W-pr)+'" y="'+(H-4)+'" text-anchor="end" font-size="11" fill="var(--mut)">'+periode(rv[rv.length-1].t)+'</text></svg>'
    +'<div class="hvtip" style="display:none;position:absolute;top:0;pointer-events:none;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px;padding:3px 8px;font-size:13px;white-space:nowrap"></div></div>';
}
// Hover/Touch über dem Platz-Diagramm: zeigt Zeitpunkt und Platz des nächsten Punkts
(function(){
  function move(e){
    var svg = e.target.closest ? e.target.closest("svg.hv") : null;
    if(!svg) return;
    var info = JSON.parse(svg.getAttribute("data-info")), W = +svg.getAttribute("data-w"), r = svg.getBoundingClientRect();
    var cx = (e.clientX - r.left) / r.width * W, best = 0;
    info.forEach(function(p,k){ if(Math.abs(p[0]-cx) < Math.abs(info[best][0]-cx)) best = k; });
    var p = info[best], hl = svg.querySelector(".hl"), hc = svg.querySelector(".hc"), tip = svg.parentNode.querySelector(".hvtip");
    hl.setAttribute("x1",p[0]); hl.setAttribute("x2",p[0]); hl.style.display="";
    hc.setAttribute("cx",p[0]); hc.setAttribute("cy",p[1]); hc.style.display="";
    tip.textContent = p[2]; tip.style.display="";
    var px = p[0]/W*r.width, tw = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(r.width - tw, px - tw/2)) + "px";
  }
  function weg(e){ var svg = e.target.closest ? e.target.closest("svg.hv") : null; if(!svg) return;
    svg.querySelector(".hl").style.display="none"; svg.querySelector(".hc").style.display="none"; svg.parentNode.querySelector(".hvtip").style.display="none"; }
  document.addEventListener("pointermove", move); document.addEventListener("pointerdown", move);
  document.addEventListener("pointerleave", weg, true); document.addEventListener("pointerup", function(e){ if(e.pointerType==="touch") setTimeout(function(){weg(e);},1500); });
})();

// Liniendiagramm mit mehreren Reihen (Jahreswerte), Hover über die Punkte zeigt Jahr und Wert
function linienChart(reihen, jahre, farben){
  var W=640,H=190,pl=40,pr=12,pt=12,pb=24, all=[];
  reihen.forEach(function(r){ jahre.forEach(function(j){ if(r.werte[j]!=null) all.push(r.werte[j]); }); });
  if(all.length<2) return "";
  var lo=Math.floor(Math.min.apply(null,all)*10)/10, hi=Math.ceil(Math.max.apply(null,all)*10)/10; if(hi===lo) hi=lo+0.1;
  var X=function(k){return pl+(W-pl-pr)*k/(jahre.length-1);}, Y=function(v){return pt+(H-pt-pb)*(1-(v-lo)/(hi-lo));};
  var out='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Verlauf nach Gruppe">', st=(hi-lo)>1?0.5:0.1;
  for(var v=lo; v<=hi+1e-9; v+=st){ out+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="var(--line)"/><text x="'+(pl-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end" font-size="11" fill="var(--mut)">'+v.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+'</text>'; }
  jahre.forEach(function(j,k){ if(k%2===0||jahre.length<8) out+='<text x="'+X(k).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle" font-size="11" fill="var(--mut)">'+j+'</text>'; });
  reihen.forEach(function(r,ri){
    var path="", dots="", col=farben[ri];
    jahre.forEach(function(j,k){ var w=r.werte[j]; if(w==null) return; path+=(path?"L":"M")+X(k).toFixed(1)+" "+Y(w).toFixed(1);
      dots+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(w).toFixed(1)+'" r="3.5" fill="'+col+'"><title>'+r.name+', '+j+': '+w.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+'</title></circle>'; });
    out+='<path d="'+path+'" fill="none" stroke="'+col+'" stroke-width="2"/>'+dots;
  });
  return out+'</svg>';
}

function zahl(x){ return x==null ? "–" : x.toLocaleString("de-DE"); }
function prozent(x){ return x==null ? "–" : (x>0?"+":"") + x.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1}) + " %"; }

// ===== Info-Symbol mit Erklärung (Hover am PC, Tippen am Handy) =====
function infoIcon(text){
  if(!text) return "";
  return '<span class="info" role="button" tabindex="0" aria-label="Erklärung anzeigen" data-info="'+String(text).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")+'">i</span>';
}
// Zeichen „=“ vor dem Platz, wenn ihn mehrere Länder teilen (liste: alle Länder, feld: Name des Platz-Feldes)
window.gleichZeichen=function(liste,feld,platz){ return platz!=null && liste.filter(function(x){ return x[feld]===platz; }).length>1 ? '<i class="tie" role="img" title="Geteilter Platz (Gleichstand)" aria-label="Geteilter Platz (Gleichstand)">=</i>' : ''; };
function rangInfo(i){ var t=i.rangText||""; return /\(|Gleichstand/.test(t) ? infoIcon(t) : ""; }
function teilPille(i){
  var EU27=["Belgien","Bulgarien","Dänemark","Deutschland","Estland","Finnland","Frankreich","Griechenland","Irland","Italien","Kroatien","Lettland","Litauen","Luxemburg","Malta","Niederlande","Österreich","Polen","Portugal","Rumänien","Schweden","Slowakei","Slowenien","Spanien","Tschechien","Ungarn","Zypern"];
  var da={}; (i.laender||[]).forEach(function(c){ if(c && c.name) da[c.name]=1; });
  var fehlt=EU27.filter(function(n){ return !da[n]; });
  var t="Nur "+i.anzahlLaender+" von 27 EU-Ländern liefern Daten für diese Kennzahl."+(fehlt.length && fehlt.length<=14 ? " Es fehlen: "+fehlt.join(", ")+"." : "");
  return '<span class="info pille" role="button" tabindex="0" aria-label="Erklärung anzeigen" data-info="'+t+'">von '+i.anzahlLaender+'</span>';
}
(function(){
  var pop=null, cur=null, pinned=false, HOVER=window.matchMedia && window.matchMedia("(hover:hover)").matches;
  function zeige(el){
    if(!pop){ pop=document.createElement("div"); pop.className="infopop"; pop.setAttribute("role","tooltip"); document.body.appendChild(pop); }
    cur=el; pop.textContent=el.getAttribute("data-info"); pop.style.display="block";
    var r=el.getBoundingClientRect(), w=Math.min(300,window.innerWidth-24); pop.style.width=w+"px";
    var left=Math.max(12,Math.min(window.innerWidth-w-12,r.left+r.width/2-w/2)), top=r.bottom+window.scrollY+8;
    pop.style.left=(left+window.scrollX)+"px"; pop.style.top=top+"px";
    if(r.bottom+pop.offsetHeight+16>window.innerHeight && r.top>pop.offsetHeight+16) pop.style.top=(r.top+window.scrollY-pop.offsetHeight-8)+"px";
  }
  function verberge(){ if(pop) pop.style.display="none"; cur=null; pinned=false; }
  document.addEventListener("mouseover",function(e){ if(!HOVER) return; var t=e.target.closest&&e.target.closest(".info,.vgl,.ppi"); if(t&&!pinned) zeige(t); });
  document.addEventListener("mouseout",function(e){ if(!HOVER||pinned) return; var t=e.target.closest&&e.target.closest(".info,.vgl,.ppi"); if(t) verberge(); });
  document.addEventListener("click",function(e){
    var t=e.target.closest&&e.target.closest(".info,.vgl,.ppi");
    if(t){ e.preventDefault(); e.stopPropagation(); if(cur===t&&pinned){ verberge(); } else { zeige(t); pinned=true; } return; }
    if(pop&&!(e.target.closest&&e.target.closest(".infopop"))) verberge();
  },true);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") verberge(); if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("info")){ e.preventDefault(); e.target.click(); } });
  window.addEventListener("scroll",function(){ if(!pinned) verberge(); },{passive:true});
})();

(function(){
  function init(){
    var b=document.createElement("button");
    b.id="nachoben"; b.type="button"; b.setAttribute("aria-label","Zurück nach oben"); b.title="Nach oben"; b.textContent="↑";
    b.onclick=function(){ window.scrollTo({top:0,behavior:"smooth"}); };
    document.body.appendChild(b);
    function pruefe(){ b.classList.toggle("an", (window.pageYOffset||document.documentElement.scrollTop)>600); }
    window.addEventListener("scroll",pruefe,{passive:true}); pruefe();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();

// Zusammengeführte Kacheln: mehrere Kennzahlen in einer Kachel, mit Umschalter (erster = Standardansicht)
var PAARE = [
  { ids: ["ungedeckterBedarf","wartezeitVerzicht"], titel: "Verzicht auf Arztbesuch", labels: ["Gesamt","Wartezeit"], suche: "verzicht arztbesuch arzt wartezeit warteliste gesundheit untersuchung" },
  { ids: ["einkommen","durchschnittseinkommen","kaufkraft"], titel: "Einkommen", labels: ["Median","Durchschnitt","Kaufkraft"], suche: "median durchschnitt einkommen kaufkraft pps" },
  { ids: ["schulden","defizit"], titel: "Staatshaushalt", labels: ["Schulden","Defizit"], suche: "staatshaushalt staatsschulden schuldenstand schulden defizit budgetsaldo budget haushalt" },
  { ids: ["wachstum","industrie"], titel: "Wirtschaftswachstum", labels: ["Gesamt","Industrie"], suche: "wirtschaftswachstum industriewachstum bip industrie" },
  { ids: ["wachstum-pro-kopf","wachstum-privat"], titel: "Wachstum", labels: ["Pro Kopf","Ohne Staat"], suche: "wachstum pro kopf ohne staat privat bip" },
  { ids: ["insolvenzen","insolvenzenEU"], titel: "Insolvenzen", labels: ["Anzahl","EU-Index"], suche: "insolvenzen pleiten firmen" },
  { ids: ["bahn","oepnv"], titel: "Öffentlicher Verkehr", labels: ["Bahnfahrten","Anteil Bahn und Bus"], suche: "öffentlicher verkehr bahn bus zug öpnv nahverkehr bahnfahrten fahrgäste" },
  { ids: ["arbeitslosigkeit","alNat","alEU","alNichtEU"], titel: "Arbeitslosenquote", labels: ["Gesamt","Inländer","EU-Ausländer","Nicht-EU"], suche: "arbeitsmarkt arbeitslosenquote arbeitslosigkeit staatsbürgerschaft staatsangehörigkeit ausländer inländer migranten migration eu nicht-eu drittstaaten" },
  { ids: ["inflation","kerninflation","inflationLebensmittel","inflationWohnen","inflationVerkehr"], titel: "Inflation", labels: ["Gesamt","Kern","Essen","Wohnen","Verkehr"], suche: "kerninflation preise lebenshaltung inflation teuerung preise lebensmittel nahrungsmittel wohnen energie verkehr restaurants hotels" },
  { ids: ["preisLebensmittel","preisWohnen","preisVerkehr","preisRestaurants"], titel: "Preisniveau", labels: ["Essen","Wohnen","Verkehr","Gastro"], suche: "preisniveau preise teuer günstig lebensmittel nahrungsmittel wohnen verkehr restaurants hotels kaufkraft eu durchschnitt" },
  { ids: ["benzin","diesel"], titel: "Spritpreise", labels: ["Benzin","Diesel"], suche: "spritpreis benzinpreis dieselpreis treibstoff tanken" },
  { ids: ["strompreis","strompreis-industrie","gaspreis","heizoel"], titel: "Energiekosten", labels: ["Haushalt","Industrie","Gas","Heizöl"], suche: "energiekosten strompreis strom gas gaspreis heizöl heizoel heizen heizkosten energie haushalte industrie" },
  { ids: ["armut","ausgrenzung","armutTrotzArbeit","heizen"], titel: "Armut", labels: ["Armutsrisiko","Ausgrenzung","Trotz Arbeit","Heizen"], suche: "working poor heizen heizung energiearmut kalt warm armut armutsgefährdung armutsrisiko soziale ausgrenzung arope" },
  { ids: ["nettovermoegen","nettovermoegenMedian"], titel: "Nettovermögen", labels: ["Durchschnitt","Median"], suche: "vermögen nettovermögen haushaltsvermögen reichtum median durchschnitt alter altersgruppen" },
  { ids: ["immobilien","mieten","wohnkosten","eigentumsquote"], titel: "Wohnungsmarkt", labels: ["Kaufpreise","Mieten","Belastung","Eigentum"], suche: "wohnen immobilien immobilienpreise kaufpreise mieten miete wohnkosten wohnkostenbelastung eigentum eigentumsquote wohneigentum" },
  { ids: ["jugendarbeitslosigkeit","neet"], titel: "Junge Menschen", labels: ["Arbeitslos","Ohne Job/Schule"], suche: "jugend junge menschen jugendarbeitslosigkeit neet ausbildung" },
  { ids: ["ausgabenBildung","ausgabenGesundheit","ausgabenVerteidigung","ausgabenSoziales"], titel: "Staatsausgaben", labels: ["Bildung","Gesundheit","Verteidigung","Soziales"], suche: "staatsausgaben ausgaben bildung gesundheit verteidigung militär soziales sozialausgaben cofog" },
  { ids: ["nettozuwanderung","asyl","asylOffen","asylRueckstau"], titel: "Zuwanderung", labels: ["Netto","Anträge","Laufende Verfahren","Rückstau"], suche: "zuwanderung migration nettozuwanderung asyl asylanträge flüchtlinge" },

  { ids: ["raub","einbruch","diebstahl"], titel: "Eigentumsdelikte", labels: ["Raub","Einbruch","Diebstahl"], suche: "diebstahl taschendiebstahl autodiebstahl raub raubdelikte wohnungseinbrüche einbruch eigentum kriminalität" },
  { ids: ["betrug","computerdelikte"], titel: "Betrug und Cyber", labels: ["Betrug","Computer"], suche: "betrug betrugsdelikte computer cyber hacking computerkriminalität internet kriminalität" },
  { ids: ["korruption","bestechung","geldwaesche"], titel: "Korruption und Geldwäsche", labels: ["Korruption","Bestechung","Geldwäsche"], suche: "korruption bestechung bestechlichkeit geldwäsche wirtschaftskriminalität kriminalität" },
  { ids: ["gefaengnis","verurteilungen"], titel: "Strafjustiz", labels: ["Haftplätze","Urteile"], suche: "gefängnis haft auslastung verurteilungen verurteilte urteile justiz strafe kriminalität" },
  { ids: ["koerperverletzung","sexualdelikte","toetung"], titel: "Gewaltdelikte", labels: ["Schwere Körperverletzung","Sexual","Tötung"], suche: "tötungsdelikte mord schwere körperverletzung sexualdelikte gewalt kriminalität" },
  { ids: ["durchschnittsalter","abhaengigkeit"], titel: "Alter der Bevölkerung", labels: ["Alter","Abhängigkeit"], suche: "alter bevölkerung altersabhängigkeitsquote abhängigkeit durchschnittsalter" },
  { ids: ["lebenserwartung","gesundeJahre"], titel: "Lebenserwartung", labels: ["Gesamt","Gesund"], suche: "lebenserwartung gesunde lebensjahre gesundheit" },
  { ids: ["unternehmen","gruendungen"], titel: "Unternehmen", labels: ["Bestand","Gründungen"], suche: "unternehmen firmen gründungen firmengründungen neugründungen gründerszene startups start-ups jungunternehmer selbständige unternehmertum gründungsrate" },
  { ids: ["kapitalmarkt","kapitalNichtBoerse","kapitalGesamt","aktionaersquote"], titel: "Kapitalmarkt", labels: ["An der Börse","Nicht an der Börse","Gesamt","Aktionäre"], suche: "kapitalmarkt unternehmenswert unternehmen firmen börsennotiert nicht börsennotiert private börse börsenwert aktien aktionärsquote aktionäre kapital pro kopf einwohner" },
  { ids: ["pensionsausgaben","ersatzquote"], titel: "Pensionen", labels: ["Ausgaben","Höhe"], suche: "pensionen pensionsausgaben pensionshöhe ersatzquote rente" }
];
function paarFuer(id){ for(var k=0;k<PAARE.length;k++) if(PAARE[k].ids.indexOf(id)>=0) return PAARE[k]; return null; }

// Kennzahlen ohne Wertung: Platz bei Amtsantritt als reine Information (ohne Pfeil und Farbe)
function startPlatz(i){ var s=i.seitStart; return (i.typ==="neutral" && !(i.rangVergleich||[]).length && s && s.rang!=null && s.n) ? s : null; }

// Automatische Aktualisierung: Die Version der geladenen Skripte (?v=...) wird mit der Seite auf dem Server verglichen.
// Geprüft wird beim Zurückkehren zur Seite (Handy-Browser stoppen Zeitgeber im Hintergrund) und alle 15 Minuten.
// Ist die Seite veraltet, lädt sie neu: sofort, wenn sie länger als 5 Minuten im Hintergrund war, sonst nachts (3 bis 5 Uhr) oder nach 20 Stunden.
(function(){
  var geladen = Date.now(), weg = 0, fertig = false;
  function versionen(root){ var o = []; root.querySelectorAll("script[src]").forEach(function(sc){ var m = /([\w.\-]+\.js)\?v=([\w]+)/.exec(sc.getAttribute("src")||""); if(m) o.push(m[1]+"="+m[2]); }); return o.sort().join("|"); }
  var meine = versionen(document);
  function datenVeraltet(){
    return fetch("daten.json?chk=" + Date.now(), {cache:"no-store"}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
      return !!(j && window.DATEN && j.aktualisiert && j.aktualisiert !== window.DATEN.aktualisiert);
    }).catch(function(){ return false; });
  }
  function veraltet(){
    return Promise.all([seiteVeraltet(), datenVeraltet()]).then(function(r){ return r[0] || r[1]; });
  }
  function seiteVeraltet(){
    return fetch(location.pathname + (location.search ? location.search + "&" : "?") + "chk=" + Date.now(), {cache:"no-store"}).then(function(r){ return r.ok ? r.text() : ""; }).then(function(t){
      if(!t) return false; var d = new DOMParser().parseFromString(t, "text/html"); var neu = versionen(d); return !!neu && neu !== meine;
    }).catch(function(){ return false; });
  }
  function pruefe(sofort){
    if(fertig) return;
    veraltet().then(function(v){
      if(!v) return;
      var h = new Date().getHours(), nacht = h>=3 && h<5, lang = Date.now()-geladen > 20*3600*1000;
      if(sofort || nacht || lang){ fertig = true; location.reload(); }
    });
  }
  try {
    document.addEventListener("visibilitychange", function(){ if(document.hidden){ weg = Date.now(); } else if(weg && Date.now()-weg > 5*60*1000){ pruefe(true); } });
    window.addEventListener("pageshow", function(e){ if(e.persisted) pruefe(true); });
    setInterval(function(){ if(!document.hidden) pruefe(false); }, 15*60*1000);
  } catch(e){}
})();


// Auswahl-Chips mit drei Optionen: steht die längste Beschriftung an erster Stelle, bekommt sie die ganze erste Zeile, die anderen zwei teilen sich die zweite
(function(){
  var t=null;
  function mark(){ t=null; document.querySelectorAll(".umsch").forEach(function(u){
    var b=u.children, v=""; if(b.length===3){ var l=[].map.call(b,function(x){ return x.textContent.trim().length; }); if(l[0]>l[1] && l[0]>l[2]) v="1"; }
    if((u.getAttribute("data-l")||"")!==v){ if(v) u.setAttribute("data-l",v); else u.removeAttribute("data-l"); } }); }
  function plan(){ if(!t) t=requestAnimationFrame(mark); }
  function start(){ mark(); try{ new MutationObserver(plan).observe(document.body,{childList:true,subtree:true,characterData:true}); }catch(e){} }
  if(document.body) start(); else document.addEventListener("DOMContentLoaded",start);
})();

// Zuständigkeit des Bundes je Kennzahl (Feld "zustaendig" aus update.js, Regel siehe Methodik)
window.ZST_TEXT={direkt:["Bund: direkt","Der Bund legt diese Größe selbst fest (Budget, Steuern, Pensionssystem, Bundesjustiz)."],teils:["Bund: teils","Der Bund setzt den Rahmen. Länder, EU, Wirtschaft und Gesellschaft wirken wesentlich mit."],kaum:["Bund: kaum","Bestimmt überwiegend von Weltwirtschaft, Demografie, Verhalten oder wirkt erst nach Jahren."]};
window.zstBadge=function(i){ var z=i&&i.zustaendig, t=window.ZST_TEXT[z]; return t ? '<span class="zst-b z-'+z+'" title="'+t[1]+'">'+t[0]+'</span>' : ''; };

// Zusammengelegte Kennzahlen im Ranking (zählen als eine Kennzahl, Mittel der Plätze). Einzige Definition: Startseite und Methodikseite lesen sie von hier.
// wahl: In „Meine Sicht“ sind die ungewerteten Mitglieder zusätzlich als Ganzes wählbar (nur wenn für alle dieselbe Richtung sinnvoll ist).
// teil: Besteht eine angezeigte Gruppe nur aus diesen Teilwerten, heißt sie wie „wahl“, damit nicht zweimal derselbe Name in einer Liste steht.
// Themenbereich einer Gruppe: der ihrer Hauptkennzahl (erste vorhandene in ids), überall gleich verwendet
window.gruppenBereich = function(g, mem){ for(var k=0;k<g.ids.length;k++) for(var j=0;j<mem.length;j++) if(mem[j].id===g.ids[k]) return mem[j].gruppe; return mem[0].gruppe; };
window.gruppenName = function(g, mem){ return g.teil && mem.every(function(x){ return g.teil.indexOf(x.id)>=0; }) ? g.wahl : g.name; };
// alle:true = auch ausgeblendete Mitglieder (Daten vor 2025) bleiben in der Gruppe.
window.RANKGRUPPEN = [
      {id:"bonitaet",name:"Kreditwürdigkeit des Staates",ids:["zinsen","rating"]},
      {id:"verkehr",name:"Öffentlicher Verkehr",ids:["bahn","oepnv"]},
      {id:"kapital",name:"Kapitalmarkt und Unternehmenswert",ids:["kapitalmarkt","kapitalNichtBoerse","kapitalGesamt"]},
      {id:"energie",name:"Energiepreise",ids:["benzin","diesel","heizoel","gaspreis","strompreis","strompreis-industrie"]},
      {id:"einkommen",name:"Einkommen",ids:["einkommen","durchschnittseinkommen","kaufkraft"]},
      {id:"armut",name:"Armut",ids:["armut","ausgrenzung","altersarmut","armutTrotzArbeit","heizen"]},
      {id:"vermoegen",name:"Nettovermögen",ids:["nettovermoegen","nettovermoegenMedian"]},
      {id:"inflation",name:"Inflation",ids:["inflation","kerninflation","inflationLebensmittel","inflationWohnen","inflationVerkehr"],wahl:"Inflation: Teilwerte",teil:["kerninflation","inflationLebensmittel","inflationWohnen","inflationVerkehr"]},
      {id:"bip",name:"Wirtschaftswachstum (BIP)",ids:["wachstum","wachstum-pro-kopf"]},
      {id:"eigentum",name:"Eigentumsdelikte",ids:["raub","einbruch"]},
      {id:"wirtschaftskrim",name:"Wirtschaftskriminalität",ids:["korruption","bestechung","geldwaesche"]},
      {id:"arbeitsmarkt",name:"Arbeitsmarkt",ids:["arbeitslosigkeit","alNat","alEU","alNichtEU","beschaeftigung","beschaeftigung5564","jugendarbeitslosigkeit","neet","langzeitAL","offeneStellen"],wahl:"Arbeitslosenquote nach Staatsbürgerschaft",teil:["alNat","alEU","alNichtEU"]},
      {id:"gesundheit",name:"Lebenserwartung und Gesundheit",ids:["lebenserwartung","gesundeJahre","vermeidbareSterblichkeit"]},
      {id:"wohnen",name:"Wohnen",ids:["mieten","wohnkosten","ueberbelegung","eigentumsquote","verguenstigtesWohnen"]},
      {id:"frauenmaenner",name:"Unterschiede Frauen und Männer",ids:["beschaeftigungsluecke","genderPayGap"],alle:true},
      {id:"gesundheitssystem",name:"Gesundheitssystem",ids:["ausgabenGesundheit","gesundheitsausgaben","krankenhausbetten","aerzte","pflegekraefte"],alle:true},
      {id:"pension",name:"Pensionssystem",ids:["pensionsausgaben","marsh","erwerbsdauer","ersatzquote","pensionsantrittsalter"]},
      {id:"asyl",name:"Asyl",ids:["asyl","asylOffen","asylRueckstau"]},
      {id:"bevoelkerung",name:"Bevölkerungsentwicklung",ids:["bevoelkerung","nettozuwanderung","geburtenrate"]},
      {id:"staatsgroesse",name:"Staatsquote und Abgaben",ids:["staatsquote","abgabenquote","abgabenArbeit","vermoegenssteuern"]},
      {id:"pisa",name:"PISA-Leistungen",ids:["pisaLesen","pisaMathe","pisaNaturwissenschaft"]},
      {id:"regierungsfuehrung",name:"Rechtsstaat und Verwaltung",ids:["rechtsstaat","regierungswirksamkeit","mitsprache","korruptionswahrnehmung","zivilgesellschaft"]},
      {id:"gewalt",name:"Gewaltdelikte",ids:["koerperverletzung","sexualdelikte","toetung"]},
      {id:"sektoren",name:"Wachstum von Industrie und Privatwirtschaft",ids:["industrie","wachstum-privat"]},
      {id:"arztverzicht",name:"Verzicht auf Arztbesuch",ids:["ungedeckterBedarf","wartezeitVerzicht"]},
      {id:"bildung",name:"Bildungsniveau",ids:["schulabbrecher","sekundarabschluss","hochschulabschluss"]},
      {id:"preisniveau",name:"Preisniveau nach Warengruppen",ids:["preisLebensmittel","preisWohnen","preisVerkehr","preisRestaurants"]},
      {id:"wohnbau",name:"Wohnbau",ids:["neubau","wohnbauinvestitionen"]},
      {id:"altersstruktur",name:"Altersstruktur",ids:["durchschnittsalter","abhaengigkeit"]},
      {id:"unternehmertum",name:"Unternehmertum",ids:["unternehmen","gruendungen"]},
      {id:"aussenwirtschaft",name:"Außenwirtschaft",ids:["exporte","leistungsbilanz"]},
      {id:"klima",name:"Klima und Erneuerbare",ids:["treibhausgase","erneuerbare"]}
    ];

/* Quellenqualität und CSV-Export (gemeinsam für alle Seiten) */
window.QUALITAET = {
  amtlich: ["Amtlich, EU-weit einheitlich", "Amtliche Statistik, von Eurostat nach einheitlicher Definition gesammelt. Die Werte der Länder sind direkt vergleichbar."],
  berechnet: ["Amtlich, von dieser Seite berechnet", "Amtliche Eurostat-Daten, von dieser Seite weiterverrechnet (zum Beispiel Verhältnis zweier Zahlen oder Zusammenfassung mehrerer Tabellen). Die Rechenschritte stehen unter „Berechnung“."],
  befragung: ["Befragung", "Ergebnis einer Befragung. Stichprobenfehler und unterschiedliche Befragungsarten können die Werte verschieben."],
  statamt: ["Amtlich, nur Österreich", "Amtliche Statistik oder Behördenangabe, nicht EU-weit einheitlich definiert."],
  hand: ["Von Hand erfasst", "Aus einer öffentlichen Quelle von Hand eingetragen und nicht automatisch aktualisiert. Vor Weiterverwendung die Originalquelle prüfen."],
  rating: ["Presseberichte, von Hand erfasst", "Aus Medienberichten über Ratingagenturen von Hand erfasst, ändert sich nur gelegentlich."]
};
window.qualitaetKey = function(i, bl){
  if(bl){ var d=String(i.dataset||""), q=String(i.quelle||""); if(d==="Handdaten" || i.ohneTrend && !/^Statistik Austria/.test(d)) return "hand"; if(/^Statistik Austria/.test(d)||/^Statistik Austria/.test(q)) return "statamt"; return "amtlich"; }
  if(i.art==="rating") return "rating";
  if(i.umfrage) return "befragung";
  var ds=(i.datensaetze&&i.datensaetze.length)||i.datensatz;
  if(!ds) return i.ohneTrend ? "hand" : (i.anzahlLaender>1 ? "amtlich" : "statamt");
  return i.berechnung ? "berechnet" : "amtlich";
};
window.qualitaet = function(i, bl){ return window.QUALITAET[window.qualitaetKey(i,bl)]; };
window.csvDownload = function(rows, name){
  var q=function(v){ v=v==null?"":String(v); return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; };
  var csv="﻿"+rows.map(function(r){ return r.map(q).join(";"); }).join("\r\n");
  var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
};
window.csvZahl = function(v){ return v==null||v==="" ? "" : String(v).replace(".",","); };
window.csvAlleAT = function(){
  var D=window.DATEN, base=location.href.replace(/[^\/]*([?#].*)?$/,""), W={hoch:"höher ist besser",niedrig:"niedriger ist besser",neutral:"ohne Wertung"};
  var rows=[["Gruppe","Kennzahl","ID","Einheit","Datenstand","Wert Österreich","EU-Durchschnitt","Platz","Länder verglichen","Wertung","Trend (Urteil)","Platz bei Amtsantritt","Quelle","Tabellencode","Abrufdatum","Quellenqualität","Link"]];
  D.indikatoren.forEach(function(i){ var o=i.oesterreich||{}, ss=i.seitStart||{};
    var wt=(i.typ==="neutral"||i.trendNeutral)?"ohne Wertung":((i.sichtOrig?"Meine Sicht: ":"")+(W[i.typ]||"ohne Wertung"));
    var qu=i.quelleName||(i.datensatz?"Eurostat, Datensatz "+i.datensatz:(i.quelle||D.quelle));
    rows.push([i.gruppe||"",i.name,i.id,i.einheit||i.suffix||"",i.periode||"",csvZahl(o.wert),csvZahl(i.eu),o.rang==null?"":o.rang,i.anzahlLaender||"",wt,o.urteil||"",ss.rang==null?"":ss.rang,qu,(i.datensatz||""),D.aktualisiert,window.qualitaet(i)[0],base+"indikator.html?id="+encodeURIComponent(i.id)]); });
  csvDownload(rows,"oesterreich-eu-vergleich-"+D.aktualisiert+".csv");
};
window.csvAlleBL = function(){
  var B=window.BL, W={hoch:"höher ist besser",niedrig:"niedriger ist besser",neutral:"ohne Wertung"}, ZL={direkt:"direkt",teils:"teils",kaum:"kaum"};
  var rows=[["Bundesland","Code","Gruppe","Kennzahl","ID","Einheit","Datenstand","Wert","Platz","Vergleichsstand","Wert damals","Platz damals","Wertung","Einfluss des Landes","Quelle","Abrufdatum","Quellenqualität"]];
  B.indikatoren.forEach(function(i){ var wt=W[i.typ]||"ohne Wertung", qu=i.quelle||B.quelle;
    (i.laender||[]).forEach(function(l){ rows.push([l.name,l.code,i.gruppe||"",i.name,i.id,i.einheit||i.suffix||"",i.periode||"",csvZahl(l.wert),l.rang==null?"":l.rang,i.vorPeriode||"",csvZahl(l.wertVor),l.rangVor==null?"":l.rangVor,wt,ZL[i.zustaendig]||"",qu,B.aktualisiert||"",window.qualitaet(i,true)[0]]); }); });
  csvDownload(rows,"bundeslaender-"+B.aktualisiert+".csv");
};

/* „Meine Sicht“ für die ganze Seite (Österreich): Kennzahlen ohne Wertung, bei denen man eine Richtung gewählt hat, werden beim Laden der Seite wie Kennzahlen mit Wertung behandelt.
   Nur wenn der Schalter an ist (localStorage "sichtGlobal"). Die Rohdaten bleiben unverändert, es wird nur die Wertung (Richtung, Platz, Urteil) im Browser umgerechnet. */
window.sichtPausiert = function(){ try{ return sessionStorage.getItem("sichtPause")==="1"; }catch(e){ return false; } };
window.sichtGlobalAn = function(){ try{ return localStorage.getItem("sichtGlobal")==="1"; }catch(e){ return false; } };
// Eigene Gewichtung der Themenbereiche („Meine Sicht“, Erweiterte Einstellungen): steht mit in "sicht" unter "gew.<bereich>", Werte "0", "0.5", "2" (normal = kein Eintrag). Wirkt nur auf Durchschnittsplätze.
window.sichtGewKey = function(g){ return "gew."+String(g||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z]+/g,"-"); };
window.sichtGewAus = function(S, g){ var v = S[window.sichtGewKey(g)]; return v==="0" ? 0 : v==="0.5" ? 0.5 : v==="2" ? 2 : 1; };
// Wer wertet diese Kennzahl? "seite", "eigen" (gilt gerade), "gewaehlt" (gewählt, wirkt hier aber nicht), "aus" (selbst ausgeschlossen), "ausgewaehlt" (Ausschluss gewählt, wirkt hier aber nicht) oder "ohne". bl = Bundesländer (eigene Auswahl)
window.sichtLesen = function(bl){ try{ return JSON.parse(localStorage.getItem(bl ? "sichtBL" : "sicht")||"{}") || {}; }catch(e){ return {}; } };
window.wertAn = function(bl){ return !!(bl ? window.sichtGlobalBLAn && window.sichtGlobalBLAn() : window.sichtGlobalAn()); };
window.wertStand = function(i, bl){
  var c = window.sichtLesen(bl)[i.id], d = i.sichtOrig || c, an = window.wertAn(bl) && !window.sichtPausiert();
  if(i.sichtAus) return {art:"aus", d:i.typ==="hoch"?"h":"n"};
  if((i.typ==="neutral" || i.sichtOrig) && (d==="h" || d==="n")) return {art:an ? "eigen" : "gewaehlt", d:d};
  if((i.typ==="hoch" || i.typ==="niedrig") && !i.trendNeutral && !i.zaehltNicht) return {art:c==="x" ? "ausgewaehlt" : "seite", d:i.typ==="hoch"?"h":"n"};
  return {art:"ohne"};
};
// Kann man diese Kennzahl in „Meine Sicht“ selbst werten ("wert"), ausschließen ("aus") oder keins von beidem ("")? Gleiche Regeln wie in sicht.js und sicht-bl.js
window.wertKann = function(i, bl){
  if(i.ausgeblendet) return ""; var neutral = i.typ==="neutral" || i.sichtOrig;
  if(bl) return (i.laender||[]).filter(function(z){ return z.rang!=null; }).length>=8 && i.anzahl ? (neutral ? "wert" : "aus") : "";
  if(!i.oesterreich) return "";
  if(neutral && i.seitStart && i.seitStart.richtung && !(i.laender && i.laender.length)) return "wert";
  if(!i.oesterreich.rang || !i.anzahlLaender || (i.zaehltNicht && !i.sichtAus)) return "";
  return neutral ? (i.beste && i.schlechteste && !i.ohneTrend ? "wert" : "") : (!i.trendNeutral && (i.laender||[]).length ? "aus" : "");
};
window.wertPille = function(i, bl){ var w = window.wertStand(i, bl), r = i.art==="rating" ? "höhere Bonität ist besser" : w.d==="h" ? "höher ist besser" : "niedriger ist besser", kann = window.wertKann(i, bl);
  var c = window.sichtLesen(bl)[i.id] || "", kn = function(v, t){ var on = (v==="" ? c!=="h" && c!=="n" && c!=="x" : c===v); return '<button type="button" data-ws="'+v+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+t+'</button>'; };
  return '<div class="wpz" data-id="'+i.id+'"'+(bl?' data-bl="1"':'')+'>'+(w.art==="seite" || w.art==="ausgewaehlt" ? '<span class="wp">Von der Seite gewertet: '+r+'</span>'
    : w.art==="eigen" ? '<span class="wp eig">✦ Von dir gewertet: '+r+'</span>'
    : w.art==="aus" ? '<span class="wp eig">✦ Von dir ausgeschlossen</span>'
    : '<span class="wp">Ohne Wertung</span>')
    + (w.art==="gewaehlt" ? '<span class="wp eig">✦ Von dir gewählt: '+r+'</span>' : w.art==="ausgewaehlt" ? '<span class="wp eig">✦ Von dir ausgeschlossen</span>' : '')
    + (kann ? '<button type="button" class="wpa" data-wa aria-expanded="false">✦ Selbst entscheiden</button><div class="wps sichtw" role="group" aria-label="Eigene Wertung" hidden><b class="wpf">Wie soll diese Kennzahl für dich zählen?</b>'
      + (kann==="wert" ? kn("","nicht werten")+kn("h","höher besser")+kn("n","niedriger besser") : kn("","werten")+kn("x","nicht werten"))+'</div>'
      + (w.art==="gewaehlt" || w.art==="ausgewaehlt" ? '<p class="note wpn">Gespeichert in „Meine Sicht“, wirkt aber noch nicht auf die Seite. <button type="button" class="wpa" data-wg>Jetzt anwenden</button></p>' : '') : '')+'</div>'; };
document.addEventListener("click", function(e){ var t = e.target && e.target.closest ? e.target.closest("[data-wa],[data-ws],[data-wg]") : null, z = t && t.closest(".wpz"); if(!z) return;
  var bl = !!z.dataset.bl, id = z.dataset.id, q = window.DATEN && !bl ? window.DATEN : window.BL, i = (q && q.indikatoren || []).filter(function(x){ return x.id===id; })[0]; if(!i) return;
  if(t.hasAttribute("data-wa")){ var g = z.querySelector(".wps"); g.hidden = !g.hidden; t.setAttribute("aria-expanded", String(!g.hidden)); return; }
  var neu = function(){ try{ sessionStorage.setItem("wpScroll", id+"|"+window.scrollY); }catch(err){} location.reload(); };
  if(t.hasAttribute("data-wg")){ try{ localStorage.setItem(bl ? "sichtGlobalBL" : "sichtGlobal", "1"); sessionStorage.removeItem("sichtPause"); }catch(err){} neu(); return; }
  var S = window.sichtLesen(bl), v = t.dataset.ws; if((S[id]||"")===v) return; if(v==="") delete S[id]; else S[id] = v;
  try{ localStorage.setItem(bl ? "sichtBL" : "sicht", JSON.stringify(S)); }catch(err){ return; }
  if(window.wertAn(bl) && !window.sichtPausiert()){ neu(); return; } // Werte und Plätze werden beim Laden umgerechnet
  z.outerHTML = window.wertPille(i, bl); var n = document.querySelector('.wpz[data-id="'+id+'"]'), b = n && n.querySelector("[data-wa]"); if(b){ b.setAttribute("aria-expanded","true"); n.querySelector(".wps").hidden = false; var f = n.querySelector('[data-ws="'+v+'"]'); if(f) f.focus({preventScroll:true}); } });
window.addEventListener("load", function(){ var r = null; try{ r = sessionStorage.getItem("wpScroll"); sessionStorage.removeItem("wpScroll"); }catch(e){} if(!r) return; r = r.split("|"); var z = document.querySelector('.wpz[data-id="'+r[0]+'"]'); if(!z) return; window.scrollTo(0, +r[1]||0); var b = z.querySelector("[data-wa]"), g = z.querySelector(".wps"); if(b && g){ g.hidden = false; b.setAttribute("aria-expanded","true"); } });
window.wertStern = function(i, bl){ var w = window.wertStand(i, bl); return w.art==="eigen" ? '<span class="wp eig">✦ von dir gewertet</span>' : w.art==="aus" ? '<span class="wp eig">✦ ausgeschlossen</span>' : ""; };
window.sichtStufe = function(){ return 1; }; // gewählte Stufe (0, 0.5, 1, 2)
window.sichtGew = function(){ return 1; }; // auf der Seite geltendes Gewicht, nur bei „auf die ganze Seite anwenden“ anders als 1
window.sichtUmrechnen = function(i, d){
  var n = i.anzahlLaender, hoch = d==="h", lowFirst = i.beste.value < i.schlechteste.value, flip = lowFirst !== (d==="n");
  var U = function(u){ return u==="höher" ? (hoch?"besser":"schlechter") : u==="niedriger" ? (hoch?"schlechter":"besser") : u; };
  var fl = function(o, kr, km, nn){ if(!o) return; if(o[kr]!=null) o[kr] = nn+1-o[kr]; if(o[km]!=null) o[km] = nn+1-o[km]; };
  i.sichtOrig = d; i.typ = hoch ? "hoch" : "niedrig"; i.trendNeutral = false;
  i.rangText = "Platz 1 = "+(hoch?"höchster":"niedrigster")+" Wert (nach deiner Sicht)";
  var o = i.oesterreich, s = i.seitStart;
  if(o) o.urteil = U(o.urteil);
  if(s){ s.urteilRoh = s.urteil; s.urteil = U(s.urteil); if(s.euVeraenderung!=null && s.veraenderung!=null){ var rel = (hoch?1:-1)*(s.veraenderung - s.euVeraenderung), sw = i.schwelle||0; s.euUrteil = rel > sw ? "besser" : rel < -sw ? "schlechter" : "unverändert"; } }
  [i.beste, i.schlechteste].concat(i.laender||[]).forEach(function(c){ if(c && c.urteil) c.urteil = U(c.urteil); });
  if(!flip) return;
  fl(o, "rang", "rangMid", n); if(o && o.rangVorher!=null) o.rangVorher = n+1-o.rangVorher;
  if(s) fl(s, "rang", "rangMid", s.n||n);
  var ns = (s && s.n) || n;
  [i.beste, i.schlechteste].concat(i.laender||[]).forEach(function(c){ if(!c) return; fl(c, "rank", "rankMid", n); fl(c, "rankStart", "rankStartMid", ns); });
  (i.rangVerlauf||[]).forEach(function(p){ if(p && p.rang!=null) p.rang = (p.n||n)+1-p.rang; });
  (i.rangVergleich||[]).forEach(function(p){ if(p){ var q = p.n||n; fl(p, "rang", "rangMid", q); } });
  var b = i.beste; i.beste = i.schlechteste; i.schlechteste = b;
  (i.laender||[]).sort(function(a,c){ return (a.rank==null?999:a.rank)-(c.rank==null?999:c.rank) || String(a.name).localeCompare(c.name,"de"); });
};
(function(){
  var D = window.DATEN; if(!D || !Array.isArray(D.indikatoren) || !D.indikatoren.length || !D.indikatoren[0].oesterreich) return;
  var S = {}; try{ S = JSON.parse(localStorage.getItem("sicht")||"{}")||{}; }catch(e){}
  window.SICHT_N = 0; window.SICHT_X = 0; window.SICHT_G = 0;
  // Kennzahlen, die die Seite wertet und die man in „Meine Sicht“ ausschließen kann („zählt nicht“)
  window.sichtGewOK = function(i){ return (i.typ==="hoch"||i.typ==="niedrig") && !i.trendNeutral && !i.zaehltNicht && !i.sichtOrig && !i.ausgeblendet && i.oesterreich && i.oesterreich.rang && i.anzahlLaender; };
  var pauseBand = function(){ var mk = function(){ if(document.getElementById("sichtband")) return; var b = document.createElement("div"); b.id = "sichtband"; b.className = "pause"; b.setAttribute("role","status");
    b.innerHTML = '<span class="bk"><b>Standardansicht</b><span class="bl">: Du siehst gerade die Standardwertung. Deine „Meine Sicht“ ist gespeichert und nur für diesen Besuch ausgeblendet.</span></span><span class="bb"><button type="button" id="sichtbandan">Meine Sicht wieder anzeigen</button> <button type="button" id="sichtbandzu" aria-expanded="true">Einklappen ▴</button></span>';
    document.body.insertBefore(b, document.body.firstChild);
    var zq = document.getElementById("sichtbandzu"), zu = function(z){ b.classList.toggle("zu", z); zq.textContent = z ? "Mehr anzeigen ▾" : "Einklappen ▴"; zq.setAttribute("aria-expanded", String(!z)); try{ sessionStorage.setItem("sichtbandZu", z ? "1" : ""); }catch(e){} };
    zq.onclick = function(){ zu(!b.classList.contains("zu")); }; try{ if(sessionStorage.getItem("sichtbandZu")==="1") zu(true); }catch(e){}
    document.getElementById("sichtbandan").onclick = function(){ try{ sessionStorage.removeItem("sichtPause"); }catch(e){} location.reload(); }; };
    if(document.body) mk(); else document.addEventListener("DOMContentLoaded", mk); };
  if(!window.sichtGlobalAn()) return;
  if(window.sichtPausiert()){ pauseBand(); window.SICHT_PAUSE = 1; return; }
  D.indikatoren.forEach(function(i){ var d = S[i.id];
    if(i.typ==="neutral" && (d==="h"||d==="n") && !i.ausgeblendet && !i.zaehltNicht && i.oesterreich && i.oesterreich.rang && i.anzahlLaender && i.beste && i.schlechteste && !i.ohneTrend){ window.sichtUmrechnen(i, d); window.SICHT_N++; } });
  D.indikatoren.forEach(function(i){ if(S[i.id]==="x" && window.sichtGewOK(i)){ i.zaehltNicht = true; i.sichtAus = true; window.SICHT_X++; } });
  var bs = {}; D.indikatoren.forEach(function(i){ if(i.gruppe) bs[i.gruppe] = 1; }); window.SICHT_G = Object.keys(bs).filter(function(g){ return window.sichtGewAus(S, g)!==1; }).length;
  window.SICHT_GL = S["gew.gleich"]==="1"; // „Alle Bereiche starten gleich“: jede Stufe wird durch die Zahl der gezählten Gruppen des Bereichs geteilt (index.html, sobald sie bekannt ist)
  if(window.SICHT_G || window.SICHT_GL) window.sichtStufe = window.sichtGew = function(g){ return window.sichtGewAus(S, g); };
  if(!window.SICHT_N && !window.SICHT_X && !window.SICHT_G && !window.SICHT_GL) return;
  var band = function(){ if(document.getElementById("sichtband")) return; var b = document.createElement("div"); b.id = "sichtband"; b.setAttribute("role","status");
    var tn = []; if(window.SICHT_N) tn.push(window.SICHT_N+' Kennzahl'+(window.SICHT_N===1?'':'en')+' gewertet'); if(window.SICHT_X) tn.push(window.SICHT_X+' ausgeschlossen'); if(window.SICHT_G) tn.push(window.SICHT_G+(window.SICHT_G===1?' Bereich':' Bereiche')+' anders gewichtet'); if(window.SICHT_GL) tn.push('alle Bereiche starten gleich');
    b.innerHTML = '<span class="bk"><b>Meine Sicht ist aktiv</b> ('+tn.join(', ')+')<span class="bl">: Plätze, Stärken, Durchschnittsranking und Zähler enthalten deine eigene Wertung und weichen von der Standardwertung ab.</span></span><span class="bb"><button type="button" id="sichtbandpause">Standardansicht zeigen</button> <button type="button" id="sichtbandaus">Ausschalten</button> <button type="button" id="sichtbandzu" aria-expanded="true">Einklappen ▴</button></span>';
    document.body.insertBefore(b, document.body.firstChild);
    var zu = function(z){ b.classList.toggle("zu", z); var q = document.getElementById("sichtbandzu"); if(q){ q.textContent = z ? "Mehr anzeigen ▾" : "Einklappen ▴"; q.setAttribute("aria-expanded", String(!z)); } try{ sessionStorage.setItem("sichtbandZu", z ? "1" : ""); }catch(e){} };
    var zq = document.getElementById("sichtbandzu"); zq.onclick = function(){ zu(!b.classList.contains("zu")); }; try{ if(sessionStorage.getItem("sichtbandZu")==="1") zu(true); }catch(e){}
    document.getElementById("sichtbandpause").onclick = function(){ try{ sessionStorage.setItem("sichtPause","1"); }catch(e){} location.reload(); };
    document.getElementById("sichtbandaus").onclick = function(){ try{ localStorage.removeItem("sichtGlobal"); }catch(e){} location.reload(); }; };
  if(document.body) band(); else document.addEventListener("DOMContentLoaded", band);
})();

/* „Meine Sicht“ per Link sichern und wiederherstellen: Die Auswahl steckt im Teil nach # des Links (wird nie an einen Server gesendet).
   Beim Öffnen eines Links mit #s=… (Bundesländer #sb=…) erscheint ein Hinweis, die Auswahl wird erst nach Bestätigung übernommen. */
// Kurzer Link: Jede Kennzahl hat einen festen Platz in SICHT_NR und braucht nur 2 Bit (0 = nichts, 1 = h, 2 = n, 3 = x).
// WICHTIG: Reihenfolge nie ändern und nichts löschen, neue ids nur hinten anhängen, sonst zeigen alte Links Falsches. Fehlende ids funktionieren trotzdem, der Link wird nur länger.
window.SICHT_NR = {
  at: "arbeitslosigkeit inflation wachstum industrie schulden defizit geburtenrate staatsquote abgabenquote beschaeftigung bevoelkerung wachstum-pro-kopf lebenshaltung preisLebensmittel preisWohnen preisVerkehr preisRestaurants kerninflation inflationLebensmittel inflationWohnen inflationVerkehr immobilien einkommen durchschnittseinkommen lohnanpassungen kaufkraft wachstum-privat benzin diesel heizoel gaspreis sicherheitsgefuehl insolvenzenEU erwerbsdauer pensionsausgaben ersatzquote altersarmut teilzeit beschaeftigung5564 durchschnittsalter lebenserwartung gesundeJahre abhaengigkeit toetung raub einbruch unternehmen gruendungen alNat alEU alNichtEU investitionen breitband bahn oepnv autobahn kapitalmarkt kapitalNichtBoerse kapitalGesamt armut armutTrotzArbeit heizen offeneStellen ausgrenzung wohnkosten eigentumsquote vermoegenssteuern mieten jugendarbeitslosigkeit schulabbrecher sekundarabschluss hochschulabschluss ungedeckterBedarf wartezeitVerzicht langzeitAL aerzte pflegekraefte verkehrstote leistungsbilanz unternehmensinvestitionen egovernment gesundheitsausgaben pisaLesen pisaMathe pisaNaturwissenschaft korruptionswahrnehmung neubau wohnbauinvestitionen krankenhausbetten ueberbelegung weiterbildung zinsen beschaeftigungsluecke energieintensitaet kinderbetreuung verguenstigtesWohnen vermeidbareSterblichkeit digitalkompetenz einkommensverhaeltnis recycling feinstaubTode produktivitaet exporte neet forschung ausgabenBildung ausgabenGesundheit ausgabenVerteidigung ausgabenSoziales genderPayGap erneuerbare treibhausgase energieabhaengigkeit nettozuwanderung asyl asylOffen asylRueckstau lebenszufriedenheit gefaengnis koerperverletzung sexualdelikte betrug korruption bestechung geldwaesche diebstahl computerdelikte strompreis strompreis-industrie rating religion vermoegenAlter pensionsantrittsalter aktionaersquote nettovermoegen nettovermoegenMedian verfahrensdauer marsh zivilgesellschaft abgabenArbeit rechtsstaat regierungswirksamkeit mitsprache terror insolvenzen warenkorb parteifoerderung verurteilungen".split(" "),
  bl: "bip arbeitslosigkeit beschaeftigung frauenbeschaeftigung lebenslangesLernen beschaeftigung5564 einkommen armut lebenserwartung lebenserwartung65 bevoelkerung bevoelkerung1 medianAlter altersabhaengigkeit neet bevoelkerungsdichte geburtenrate tertiaer schulabbruch forschung verkehrstote nettozuwanderung saeuglingssterblichkeit krankenhausbetten kaufpreise kaufpreisWohnungen kaufpreisHaeuser insolvenzen insolvenzenEinwohner unternehmensdichte straftaten aufklaerung arbeitslosigkeitAms zuzug wegzug unternehmenswachstum spitalsaufenthalte naechtigungen teilzeit beschaeftigungsluecke investitionsquote bipErwerbstaetige kinderbetreuung vif bodenverbrauch budgetsaldo schulden schuldenLand parteienfoerderung sozialhilfe raub stromnetz strompreis baubewilligungen baubewilligungenNeubau gemeindewohnungen genossenschaftswohnungen oeffiJahreskarte oeffiHaushalte sterblichkeitBehandelbar sterblichkeitPraeventabel treibhausgase treibhausgaseRueckgang erneuerbare schulMathe schulLesen".split(" "),
  ber: "preise-und-kosten wohnen wirtschaft arbeitsmarkt einkommen-und-vermoegen staatsfinanzen sicherheit-und-recht gesellschaft pensionen-und-alter energie-und-klima infrastruktur bildung-und-gesundheit".split(" ")
};
window.sichtKurz = function(S, g, bl){
  var Z = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", N = window.SICHT_NR, L = bl ? N.bl : N.at, f = [g?1:0, S["gew.gleich"]==="1"?1:0, 0], rest = "";
  N.ber.forEach(function(b){ f.push(Math.max(0, ["","0","0.5","2"].indexOf(S["gew."+b]||""))); });
  L.forEach(function(id){ f.push(Math.max(0, ["","h","n","x"].indexOf(S[id]||""))); });
  Object.keys(S).forEach(function(k){ if(!/^gew\./.test(k) && (L.indexOf(k)<0 || S[k]==="s")) rest += "."+S[k]+k; });
  while(f.length%3) f.push(0);
  var o = ""; for(var i=0;i<f.length;i+=3) o += Z.charAt(f[i]*16+f[i+1]*4+f[i+2]);
  return o.replace(/A+$/, "")+rest;
};
window.sichtLang = function(t, bl){
  var Z = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", N = window.SICHT_NR, L = bl ? N.bl : N.at, T = t.split("."), f = [], S = {};
  T[0].split("").forEach(function(c){ var v = Z.indexOf(c); f.push(v>>4, (v>>2)&3, v&3); });
  if(f[1]===1) S["gew.gleich"] = "1";
  N.ber.forEach(function(b, i){ var v = f[3+i]; if(v) S["gew."+b] = ["","0","0.5","2"][v]; });
  L.forEach(function(id, i){ var v = f[3+N.ber.length+i]; if(v) S[id] = ["","h","n","x"][v]; });
  T.slice(1).forEach(function(r){ if(r.length>1) S[r.slice(1)] = r.charAt(0); });
  return {s:S, g:f[0]===1 ? 1 : 0};
};
window.sichtLink = function(bl){ try{
  var key = bl ? "sichtBL" : "sicht", gk = bl ? "sichtGlobalBL" : "sichtGlobal";
  var S = JSON.parse(localStorage.getItem(key)||"{}")||{}, g = localStorage.getItem(gk)==="1" ? 1 : 0;
  if(!Object.keys(S).length) return "";
  return location.href.split(/[?#]/)[0].replace(/[^\/]*$/, bl ? "bundeslaender.html" : "")+"#"+(bl?"sb":"s")+"="+window.sichtKurz(S, g, bl); }catch(e){ return ""; } };
(function(){
  var m = /^#(sicht|sichtbl|s|sb)=([A-Za-z0-9_.-]+)$/.exec(location.hash); if(!m) return; // „sicht“ und „sichtbl“: frühere, lange Form
  var kurz = m[1].length<3, BL = m[1]==="sichtbl" || m[1]==="sb", KEY = BL ? "sichtBL" : "sicht", GKEY = BL ? "sichtGlobalBL" : "sichtGlobal";
  var o; try{ if(kurz) o = window.sichtLang(m[2], BL); else { var b = m[2].replace(/-/g,"+").replace(/_/g,"/"); while(b.length%4) b += "="; o = JSON.parse(atob(b)); } }catch(e){ return; }
  if(!o || typeof o.s!=="object" || !o.s) return;
  var S = {}, n = 0; Object.keys(o.s).forEach(function(k){ var v = o.s[k]; if(/^[\w.\-]{1,80}$/.test(k) && (/^gew\./.test(k) ? (!BL && (k==="gew.gleich" ? v==="1" : (v==="0"||v==="0.5"||v==="2"))) : (v==="x"||v==="h"||v==="n"||v==="s"))){ S[k] = v; n++; } });
  if(!n) return;
  var en = false; try{ en = localStorage.getItem("lang")==="en"; }catch(e){}
  var start = function(){
    var d = document.createElement("div"); d.className = "sichtimport"; d.setAttribute("role","dialog");
    d.innerHTML = '<b>'+(en?'Restore “My view”'+(BL?' (federal states)':'')+'?':'„Meine Sicht“'+(BL?' (Bundesländer)':'')+' wiederherstellen?')+'</b> '+(en?'This link contains a saved selection with '+n+' entries. It replaces your current selection in this browser.':'Dieser Link enthält eine gesicherte Auswahl mit '+n+' Einträgen. Sie ersetzt deine aktuelle Auswahl in diesem Browser.')
      +' <button type="button" class="csvb" id="sichtimja">'+(en?'Restore':'Übernehmen')+'</button> <button type="button" class="csvb" id="sichtimnein">'+(en?'Discard':'Verwerfen')+'</button>';
    document.body.appendChild(d);
    var weg = function(){ try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){} };
    document.getElementById("sichtimnein").onclick = function(){ weg(); d.remove(); };
    document.getElementById("sichtimja").onclick = function(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); if(o.g) localStorage.setItem(GKEY,"1"); else localStorage.removeItem(GKEY); }catch(e){} weg(); location.reload(); };
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* Richtung seit Amtsantritt für Kennzahlen, deren Wert selbst schon die Veränderung seit dem Amtsantritt ist (z. B. Immobilienpreise: Preisänderung seit dem Quartal des Amtsantritts, Basis 0 %).
   Sie haben keinen eigenen Startwert (seitStart), aber sehr wohl einen Vergleich. Ergebnis: "höher", "niedriger", "unverändert" oder null. */
window.startRichtung = function(i){
  var s = i.seitStart, u = s && (s.urteilRoh || s.urteil), r = s && s.richtung;
  if(u!=="höher" && u!=="niedriger" && u!=="unverändert") u = r==="steigend" ? "höher" : r==="sinkend" ? "niedriger" : r==="stabil" ? "unverändert" : null;
  if(!u && !s && i.seitRegierung && i.oesterreich && i.oesterreich.wert!=null){ var w = i.oesterreich.wert, sw = i.schwelle||0; u = w > sw ? "höher" : w < -sw ? "niedriger" : "unverändert"; }
  return u;
};

/* Suchmaschinen- und Teilen-Angaben für Seiten, deren Inhalt erst im Browser entsteht (Kennzahl-, Bundesland- und Landesseiten).
   Setzt Canonical-Link, Beschreibung, Open-Graph-Angaben und optional strukturierte Daten (Dataset). Die Seite bleibt bis zum Start auf „noindex“. */
window.SEITE_URL = "https://thorusmaximus.github.io/oesterreich-eu-vergleich/";
window.seoSetzen = function(o){
  try{
    var kopf = document.head, url = window.SEITE_URL + o.pfad;
    var meta = function(attr, name, wert){ var e = kopf.querySelector("meta["+attr+"=\""+name+"\"]"); if(!e){ e = document.createElement("meta"); e.setAttribute(attr, name); kopf.appendChild(e); } e.setAttribute("content", wert); };
    var cl = kopf.querySelector("link[rel=canonical]"); if(!cl){ cl = document.createElement("link"); cl.rel = "canonical"; kopf.appendChild(cl); } cl.href = url;
    if(o.beschreibung){ meta("name","description",o.beschreibung); meta("property","og:description",o.beschreibung); }
    if(o.titel){ meta("property","og:title",o.titel); }
    meta("property","og:url",url);
    if(o.daten){ var s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(o.daten); kopf.appendChild(s); }
  }catch(e){}
};
