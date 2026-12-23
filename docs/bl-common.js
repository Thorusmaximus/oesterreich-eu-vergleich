// gemeinsame Funktionen der Bundesländer-Seiten (benötigt common.js und eine globale Variable hl)
function fw(i, v){ return v==null ? "–" : v.toLocaleString("de-DE",{minimumFractionDigits:i.dez,maximumFractionDigits:i.dez}) + (i.suffix||"").replace(/ /g," "); }
var PAARE_BL = [
  { titel: "Arbeitsmarkt", ids: ["arbeitslosigkeitAms","arbeitslosigkeit","beschaeftigung"], labels: ["Arbeitslos (AMS)","Arbeitslos (Eurostat)","Jobquote"] },
  { titel: "Einkommen", ids: ["bip","bipErwerbstaetige","einkommen"], labels: ["Wirtschaftsleistung","Je Erwerbstätigem","Haushalte"] },
  { titel: "Bevölkerung", ids: ["bevoelkerung1","bevoelkerung","bevoelkerungsdichte","geburtenrate"], labels: ["1 Jahr","5 Jahre","Dichte","Geburten"] },
  { titel: "Alter", ids: ["medianAlter","altersabhaengigkeit"], labels: ["Medianalter","Ältere"], suche: "alter durchschnittsalter bevölkerung alterung ältere senioren pensionisten demografie" },
  { titel: "Zuwanderung", ids: ["nettozuwanderung","zuzug","wegzug"], labels: ["Netto","Zuzug","Wegzug"], suche: "migration einwanderung auswanderung ausländer asyl" },
  { titel: "Unternehmen", ids: ["unternehmenswachstum","unternehmensdichte"], labels: ["Wachstum","Dichte"], suche: "gründung gründungen firmengründung neugründung startup start-up unternehmer firmen betriebe" },
  { titel: "Landesfinanzen", ids: ["schulden","schuldenLand","budgetsaldo"], labels: ["Schulden","Nur Land","Budgetsaldo"], suche: "schulden defizit budget saldo haushalt" },
  { titel: "Kinderbetreuung", ids: ["kinderbetreuung","vif"], labels: ["Unter 3","Vollzeit"], suche: "kindergarten krippe kinder betreuung vif ganztag" },
  { titel: "Insolvenzen", ids: ["insolvenzen","insolvenzenEinwohner"], labels: ["Je Unternehmen","Je Einwohner"] },
  { titel: "Immobilienpreise", ids: ["kaufpreise","kaufpreisWohnungen","kaufpreisHaeuser"], labels: ["Durchschnitt","Wohnungen","Häuser"] },
  { titel: "Schulleistung (4. Schulstufe)", ids: ["schulMathe","schulLesen"], labels: ["Mathematik","Lesen"], suche: "pisa schule schüler volksschule bildung lernstand kompetenz ikm" },
  { titel: "Baubewilligungen", ids: ["baubewilligungen","baubewilligungenNeubau"], labels: ["Alle Wohnungen","Neubau"], suche: "bauen neubau wohnungen wohnbau baugenehmigung bewilligung" },
  { titel: "Mietwohnungen", ids: ["gemeindewohnungen","genossenschaftswohnungen"], labels: ["Gemeinde","Genossenschaft"], suche: "gemeindewohnung genossenschaft gemeinnützig gefördert mietwohnung sozialer wohnbau" },
  { titel: "Öffentlicher Verkehr", ids: ["oeffiJahreskarte","oeffiHaushalte"], labels: ["Jahreskarte","Haushalte"], suche: "öffi öffentlicher verkehr klimaticket jahreskarte bus bahn" },
  { titel: "Strom", ids: ["stromnetz","strompreis"], labels: ["Netzkosten","Landesversorger"], suche: "strom energie netz netzentgelte energiepreis versorger" },
  { titel: "Treibhausgase", ids: ["treibhausgase","treibhausgaseRueckgang"], labels: ["Je Einwohner","Seit 2005"], suche: "klima co2 emissionen klimaschutz umwelt" },
  { titel: "Lebenserwartung", ids: ["lebenserwartung","lebenserwartung65"], labels: ["Bei Geburt","Mit 65"] },
  { titel: "Gesundheit", ids: ["saeuglingssterblichkeit","krankenhausbetten","spitalsaufenthalte"], labels: ["Säuglinge","Betten","Aufenthalte"] },
  { titel: "Vermeidbare Sterblichkeit", ids: ["sterblichkeitBehandelbar","sterblichkeitPraeventabel"], labels: ["Behandelbar","Vorbeugbar"], suche: "sterbefälle todesfälle vermeidbar behandelbar prävention vorzeitig" },
  { titel: "Sicherheit", ids: ["straftaten","raub","aufklaerung","verkehrstote"], labels: ["Straftaten","Raub","Aufklärung","Verkehr"], suche: "raub überfall kriminalität polizei" },
  { titel: "Bildung", ids: ["tertiaer","schulabbruch"], labels: ["Hochschule","Frühe Abgänger"] }
], AUSWAHL = {};
function paarBL(id){ for(var k=0;k<PAARE_BL.length;k++) if(PAARE_BL[k].ids.indexOf(id)>=0) return PAARE_BL[k]; return null; }
function karte(i, kopf, tabs){
  var vals = i.laender.map(function(x){return x.wert}), mn = Math.min.apply(null, vals.concat([0])), mx = Math.max.apply(null, vals.concat([0])), span = (mx-mn)||1;
  var bar = function(v){ var left=(Math.min(v,0)-mn)/span*100, w=Math.max(.8,Math.abs(v)/span*100); return '<span class="trk"><span class="bb" style="left:'+left+'%;width:'+w+'%"></span></span>'; };
  var nw = Math.max.apply(null, i.laender.map(function(x){ return fw(i,x.wert).length; })), st = ' style="--nw:'+Math.max(3.4, Math.round(nw*0.58*10)/10)+'em"';
  var lang = i.einheit.length>80; var t = '<div class="card bk"><h2>'+(kopf||i.name)+infoIcon((lang?i.einheit+'. ':'')+(i.typ==="niedrig"?"Ein niedrigerer Wert gilt als besser. ":i.typ==="hoch"?"Ein höherer Wert gilt als besser. ":"")+(i.ohneTrend ? "Nur ein Jahr, deshalb ohne Trend." : i.trendInfo ? i.trendInfo : "Pfeil: Veränderung von "+(i.vorPeriode||"?")+" bis "+i.periode+(i.typ==="neutral"?"":", grün = besser, rot = schlechter")+". Unter "+blSchwelle(i)+" gilt als unverändert. Ein Tipp auf den Wert zeigt den Vergleichswert."))+'</h2>'+(tabs ? tabs+'<p class="note spk"><b>'+i.name+'</b>. '+(lang?'':i.einheit+'. ') : '<p class="note spk">'+(lang?'':i.einheit+'. '))+'Stand: '+periode(i.periode)+(i.typ==="neutral"?'. Ohne Wertung.':'.')+'</p>';
  var vgl = function(x){ if(x.wertVor==null) return ""; var vp = i.vorPeriode||"früher";
    return "Wert ("+periode(i.periode)+"): "+fw(i,x.wert)+". Vergleichswert ("+vp+"): "+fw(i,x.wertVor)+"."+(x.rangVor!=null ? " Platz "+x.rang+" von "+i.laender.length+(x.rangVor===x.rang ? ", unverändert gegenüber "+vp+"." : ", "+vp+": Platz "+x.rangVor+" ("+(x.rangVor>x.rang?"verbessert um ":"verschlechtert um ")+Math.abs(x.rangVor-x.rang)+").") : ""); };
  var inf = function(tx){ return tx ? ' vgl" tabindex="0" role="button" data-info="'+tx.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;") : ''; };
  t += i.laender.map(function(x){
    var tx = vgl(x);
    var pf = x.richtung ? '<span class="ta '+urteilCls(x.urteil)+inf(tx)+'" title="'+(x.urteil?trendWort(x.urteil):"")+'">'+pfeil(x.richtung)+'</span>' : '<span class="ta"></span>';
    return '<div class="row'+(hl===x.code?" at":"")+'"'+st+'><span>'+x.rang+'. '+x.name+(x.zus?'<small class="note zs">'+x.zus+'</small>':'')+'</span>'+bar(x.wert)+'<span class="n'+inf(tx)+'">'+fw(i,x.wert)+'</span>'+pf+'</div>';
  }).join("");
  if(i.staedte && i.staedte.length){
    t += '<p class="note stadthead">Zum Vergleich, nicht im Ranking (Städte bzw. Stadtregionen):</p>' + i.staedte.map(function(x){
      var pf = x.richtung ? '<span class="ta '+urteilCls(x.urteil)+'" title="'+(x.urteil?trendWort(x.urteil):"")+'">'+pfeil(x.richtung)+'</span>' : '<span class="ta"></span>';
      return '<div class="row stadt"'+st+'><span>'+x.name+'<small class="note zs">'+(x.zus?x.zus+', ':'')+'würde Platz '+x.rangEinordnung+' einnehmen'+(x.periode&&x.periode!==i.periode?' (Stand '+x.periode+')':'')+'</small></span><span></span><span class="n">'+fw(i,x.wert)+'</span>'+pf+'</div>';
    }).join("");
  }
  if(i.oesterreich) t += '<p class="note">Österreich insgesamt: '+fw(i,i.oesterreich.wert)+'</p>';
  return t + '</div>';
}
var FARBEN = ["#2b6cb0","#c05621","#2f855a","#b83280","#6b46c1","#975a16","#0987a0","#c53030","#4a5568"];
function vw(i,v){ if(v==null) return "–"; return i.reihe.einheitText ? Math.round(v).toLocaleString("de-DE") : fw(i,v); }
function verlaufTeile(i){
  var R = i.reihe; if(!R) return null;
  var W=340,H=200,L=44,Rr=8,T=10,Bt=22, all=[]; B.laender.forEach(function(l){ (R.laender[l.code]||[]).forEach(function(v){ if(v!=null) all.push(v); }); });
  var mn=Math.min.apply(null,all), mx=Math.max.apply(null,all), pad=(mx-mn)*0.08||1; mn-=pad; mx+=pad;
  var X=function(k){ return L+(W-L-Rr)*k/(R.jahre.length-1); }, Y=function(v){ return T+(H-T-Bt)*(1-(v-mn)/(mx-mn)); };
  var svg='<svg viewBox="0 0 '+W+' '+H+'" class="vsvg" role="img" aria-label="Verlauf '+i.name+'">';
  [0,.5,1].forEach(function(f){ var v=mn+(mx-mn)*f; svg+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="vg"/><text x="'+(L-4)+'" y="'+(Y(v)+3)+'" text-anchor="end" class="vt">'+vw(i,v)+'</text>'; });
  [0,R.jahre.length-1].forEach(function(k){ svg+='<text x="'+X(k)+'" y="'+(H-6)+'" text-anchor="'+(k?'end':'start')+'" class="vt">'+R.jahre[k]+'</text>'; });
  B.laender.forEach(function(l,n){ var pts=[]; (R.laender[l.code]||[]).forEach(function(v,k){ if(v!=null) pts.push(X(k).toFixed(1)+","+Y(v).toFixed(1)); });
    var an = hl===l.code, dim = hl && !an; svg+='<polyline data-c="'+l.code+'" points="'+pts.join(" ")+'" fill="none" stroke="'+FARBEN[n]+'" stroke-width="'+(an?3.2:1.8)+'" opacity="'+(dim?.25:1)+'"/>'; });
  svg+='</svg>';
  var leg='<div class="vleg">'+B.laender.map(function(l,n){ var arr=R.laender[l.code]||[], last=arr[arr.length-1];
    return '<button type="button" class="vl'+(hl===l.code?" at":"")+'" data-c="'+l.code+'" aria-pressed="'+(hl===l.code)+'"><i style="background:'+FARBEN[n]+'"></i>'+l.kurz+' <b>'+vw(i,last)+'</b></button>'; }).join("")+'</div><p class="note vhint">Auf ein Bundesland tippen, um es hervorzuheben (mehrere möglich).</p>';
  var tab='<div class="vtab"><table><thead><tr><th></th>'+R.jahre.map(function(y){return '<th>'+y+'</th>';}).join("")+'</tr></thead><tbody>'+B.laender.map(function(l){ return '<tr data-c="'+l.code+'"'+(hl===l.code?' class="at"':'')+'><th>'+l.kurz+'</th>'+(R.laender[l.code]||[]).map(function(v){return '<td>'+vw(i,v)+'</td>';}).join("")+'</tr>'; }).join("")+'</tbody></table></div>';
  return { svg: svg, leg: leg, tab: tab };
}
// Länder im Verlauf per Tippen auf die Legende hervorheben (Mehrfachauswahl)
function verlaufStart(root){
  var sel = {}; if(hl) sel[hl] = true;
  var mal = function(){
    var any = Object.keys(sel).length>0;
    [].forEach.call(root.querySelectorAll("polyline[data-c]"), function(e){ var an = !!sel[e.getAttribute("data-c")]; e.setAttribute("stroke-width", an?3.2:1.8); e.setAttribute("opacity", any&&!an?.2:1); });
    [].forEach.call(root.querySelectorAll(".vl"), function(e){ var an = !!sel[e.getAttribute("data-c")]; e.classList.toggle("at", an); e.setAttribute("aria-pressed", an); });
    [].forEach.call(root.querySelectorAll(".vtab tr[data-c]"), function(e){ e.classList.toggle("at", !!sel[e.getAttribute("data-c")]); });
    // hervorgehobene Linien nach vorn
    var sv = root.querySelector(".vsvg"); if(sv) [].forEach.call(sv.querySelectorAll("polyline[data-c]"), function(e){ if(sel[e.getAttribute("data-c")]) sv.appendChild(e); });
  };
  [].forEach.call(root.querySelectorAll(".vl"), function(b){ b.onclick = function(){ var c = b.getAttribute("data-c"); if(sel[c]) delete sel[c]; else sel[c] = true; mal(); }; });
  mal();
}
var PARTEI = {
  "SPÖ": "SPÖ (Sozialdemokratische Partei Österreichs): Sozialdemokratische Partei, seit 1889 (ab 1945 unter diesem Namen). Auf Bundesebene seit März 2025 in der Regierung (mit ÖVP und NEOS).",
  "ÖVP": "ÖVP (Österreichische Volkspartei): christdemokratisch-konservative Partei, gegründet 1945. Auf Bundesebene seit März 2025 in der Regierung (mit SPÖ und NEOS).",
  "FPÖ": "FPÖ (Freiheitliche Partei Österreichs): rechte Partei, gegründet 1956. Auf Bundesebene in der Opposition, bei der Nationalratswahl 2024 stimmenstärkste Partei.",
  "Grüne": "Die Grünen (Die Grüne Alternative): ökologisch und sozial ausgerichtete Partei, seit 1986 im Nationalrat. Auf Bundesebene in der Opposition (zuvor 2020 bis 2025 in der Regierung mit der ÖVP).",
  "NEOS": "NEOS (Das Neue Österreich und Liberales Forum): liberale Partei, gegründet 2012. Auf Bundesebene seit März 2025 in der Regierung (mit ÖVP und SPÖ)."
};
function pille(p){ var t = PARTEI[p]; return '<span class="pt ppi p-'+p.replace(/[^A-Za-z]/g,"")+'"'+(t?' role="button" tabindex="0" aria-label="Kurzbeschreibung '+p+'" data-info="'+t.replace(/"/g,"&quot;")+'"':'')+'>'+p+'</span>'; }

window.ZST_L = { direkt: ["Land: direkt", "Das Land legt diese Größe weitgehend selbst fest."], teils: ["Land: teils", "Das Land setzt einen Teil des Rahmens. Bund, EU, Wirtschaft und Gesellschaft wirken wesentlich mit."], kaum: ["Land: kaum", "Bestimmt überwiegend von Struktur, Bevölkerung, Bundesrecht oder Weltwirtschaft und wirkt oft erst nach Jahren."] };
function zstBadgeL(i){ var z = i && i.zustaendig, t = window.ZST_L[z]; return t ? '<span class="zst-b z-'+z+'" title="'+t[1].replace(/"/g,"&quot;")+'">'+t[0]+'</span>' : ''; }

/* „Meine Sicht“ für die ganzen Bundesländer-Seiten: wie bei Österreich werden gewählte Kennzahlen ohne Wertung beim Laden wie gewertete behandelt
   (Auswahl: localStorage "sichtBL", Schalter: "sichtGlobalBL"). Das Gesamtbild und die Entwicklung seit Antritt werden dabei im Browser neu gerechnet (gleiche Regeln wie im Daten-Update). */
window.sichtGlobalBLAn = function(){ try{ return localStorage.getItem("sichtGlobalBL")==="1"; }catch(e){ return false; } };
window.blNiedrigEins = function(i){ var L = (i.laender||[]).filter(function(z){ return z.rang!=null; }); if(!L.length) return false;
  var mn = Math.min.apply(null,L.map(function(z){return z.rang;})), mx = Math.max.apply(null,L.map(function(z){return z.rang;})), a = L.filter(function(z){return z.rang===mn;})[0], b = L.filter(function(z){return z.rang===mx;})[0];
  if(a && b && a.wert!==b.wert) return a.wert<b.wert; return /niedrig|wenig|klein|gering|günstig/.test(i.rangText||""); };
window.blSichtUmrechnen = function(i, d){
  var hoch = d==="h", flip = window.blNiedrigEins(i) !== (d==="n");
  i.sichtOrig = d; i.typ = hoch ? "hoch" : "niedrig"; i.rangText = "Platz 1 = "+(hoch?"höchster":"niedrigster")+" Wert (nach deiner Sicht)";
  var spiegeln = function(feld){ var alt = (i.laender||[]).map(function(z){ return z[feld]; }), liste = alt.filter(function(r){ return r!=null; });
    (i.laender||[]).forEach(function(z, k){ if(alt[k]!=null) z[feld] = 1 + liste.filter(function(r){ return r > alt[k]; }).length; }); };
  if(flip){ spiegeln("rang"); spiegeln("rangVor"); i.laender.sort(function(a,b){ return (a.rang==null?999:a.rang)-(b.rang==null?999:b.rang) || String(a.name).localeCompare(b.name,"de"); }); }
  (i.laender||[]).forEach(function(z){ if(z.richtung) z.urteil = z.richtung==="stabil" ? "unverändert" : ((z.richtung==="steigend")===hoch ? "besser" : "schlechter"); });
};
// Gleiche Rechnung wie rechneGesamt in bundeslaender.js (Daten-Update), hier im Browser
window.blGesamtNeu = function(B, erg){
  var runden = function(x,dez){ var f = Math.pow(10,dez); return Math.round(x*f)/f; }, r1 = function(v){ return Math.round(v*10)/10; };
  var einheitVon = function(id){ return (B.zusammen||[]).filter(function(g){ return g.ids.indexOf(id)>=0; })[0]; };
  var vor = function(u){ return u==="besser" ? 1 : u==="schlechter" ? -1 : 0; };
  var sum = function(a){ return a.reduce(function(t,x){ return t+x; },0); };
  var bilanz = B.laender.map(function(l){
    var roh = erg.filter(function(i){ return i.typ!=="neutral" && !i.ausgeblendet; }).map(function(i){ return {i:i, x:(i.laender||[]).filter(function(z){ return z.code===l.code; })[0]}; }).filter(function(a){ return a.x && a.x.rang!=null; });
    var mit = [], gesehen = {};
    roh.forEach(function(a){ var g = einheitVon(a.i.id);
      if(!g){ mit.push({id:a.i.id, name:a.i.name, rang:a.x.rang, anzahl:a.i.anzahl, urteil:a.x.urteil}); return; }
      if(gesehen[g.name]) return; gesehen[g.name] = 1;
      var m = roh.filter(function(b){ return g.ids.indexOf(b.i.id)>=0; }), sm = sum(m.map(function(b){ return vor(b.x.urteil); }));
      mit.push({id:m[0].i.id, name:g.name, rang:sum(m.map(function(b){ return b.x.rang; }))/m.length, anzahl:Math.max.apply(null,m.map(function(b){ return b.i.anzahl; })), urteil:sm>0?"besser":sm<0?"schlechter":"unverändert"}); });
    var n = mit.length, summe = sum(mit.map(function(a){ return a.rang; })), z = function(u){ return mit.filter(function(a){ return a.urteil===u; }).length; };
    return {code:l.code, name:l.name, kurz:l.kurz, n:n, durchschnittsrang:n ? runden(summe/n,2) : null, besser:z("besser"), schlechter:z("schlechter"), unveraendert:z("unverändert"),
      erste:mit.filter(function(a){ return a.rang===1; }).length, letzte:mit.filter(function(a){ return a.rang===a.anzahl; }).length,
      besserListe:mit.filter(function(a){ return a.urteil==="besser"; }).map(function(a){ return {id:a.id,name:a.name}; }), schlechterListe:mit.filter(function(a){ return a.urteil==="schlechter"; }).map(function(a){ return {id:a.id,name:a.name}; })};
  }).sort(function(a,b){ return (a.durchschnittsrang==null?99:a.durchschnittsrang)-(b.durchschnittsrang==null?99:b.durchschnittsrang); });
  var vorInd = erg.filter(function(i){ return i.typ!=="neutral" && !i.ausgeblendet && (i.laender||[]).filter(function(z){ return z.rangVor!=null; }).length>=8; });
  var vorRang = {}; B.laender.forEach(function(l){ var r = [], gs = {};
    vorInd.forEach(function(i){ var g = einheitVon(i.id), z0 = i.laender.filter(function(z){ return z.code===l.code; })[0], v = z0 ? z0.rangVor : null; if(v==null) return;
      if(!g){ r.push(v); return; } if(gs[g.name]) return; gs[g.name] = 1;
      var m = vorInd.map(function(k){ if(g.ids.indexOf(k.id)<0) return null; var q = k.laender.filter(function(z){ return z.code===l.code; })[0]; return q ? q.rangVor : null; }).filter(function(q){ return q!=null; }); r.push(sum(m)/m.length); });
    vorRang[l.code] = r.length ? sum(r)/r.length : null; });
  bilanz.forEach(function(b){ b.durchschnittsrangVor = vorRang[b.code]!=null ? runden(vorRang[b.code],2) : null; });
  bilanz.forEach(function(b){ b.platzVor = b.durchschnittsrangVor==null ? null : 1 + bilanz.filter(function(z){ return z.durchschnittsrangVor!=null && r1(z.durchschnittsrangVor) < r1(b.durchschnittsrangVor); }).length; });
  bilanz.forEach(function(b){ b.platz = 1 + bilanz.filter(function(z){ return r1(z.durchschnittsrang) < r1(b.durchschnittsrang); }).length; });
  var seitBerechnen = function(kf, minJahre){ return B.laender.map(function(l){
    var k = kf(l.code), basis = k.basis, bis = null, bes = [], sch = [], gl = [], eintr = [];
    erg.forEach(function(i){
      if(i.typ==="neutral" || i.ausgeblendet || !i.reihe || i.gegenSchnitt || i.reihe.einheitText || ["bip","einkommen","bipErwerbstaetige"].indexOf(i.id)>=0) return;
      var R = i.reihe, ia = R.jahre.indexOf(String(basis)), ib = R.jahre.length-1, a = (R.laender[l.code]||[])[ia], b = (R.laender[l.code]||[])[ib];
      if(ia<0 || a==null || b==null || +R.jahre[ib]-basis < minJahre) return;
      bis = Math.max(bis||0, +R.jahre[ib]);
      var dd = b-a, sw = i.relativ ? Math.abs(a)*0.03 : i.schwelle, up = dd>sw, down = dd<-sw;
      eintr.push({id:i.id, name:i.name, u:(!up && !down) ? "unverändert" : (up===(i.typ==="hoch")) ? "besser" : "schlechter"}); });
    var gs2 = {};
    eintr.forEach(function(e){ var g = einheitVon(e.id), u = e.u, name = e.name;
      if(g){ if(gs2[g.name]) return; gs2[g.name] = 1; var m = eintr.filter(function(q){ return g.ids.indexOf(q.id)>=0; }), sm = sum(m.map(function(q){ return vor(q.u); })); u = sm>0?"besser":sm<0?"schlechter":"unverändert"; name = g.name; }
      (u==="besser" ? bes : u==="schlechter" ? sch : gl).push({id:e.id, name:name}); });
    var n = bes.length+sch.length+gl.length;
    return {code:l.code, name:l.name, koalitionSeit:k.text, basis:basis, bis:bis, n:n, zuKurz:n<1, besser:bes.length, schlechter:sch.length, unveraendert:gl.length, besserListe:bes, schlechterListe:sch}; }); };
  var KS = {}; (B.seitAntritt||[]).forEach(function(e){ KS[e.code] = {basis:e.basis, text:e.koalitionSeit}; });
  return {bilanz:bilanz, seitAntritt:seitBerechnen(function(c){ return KS[c]||{basis:null,text:""}; }, 2), seitBund:seitBerechnen(function(){ return {basis:2024, text:"März 2025"}; }, 1)};
};
(function(){
  var B = window.BL; if(!B || !Array.isArray(B.indikatoren)) return;
  window.SICHT_BL_N = 0; window.SICHT_BL_X = 0; if(!window.sichtGlobalBLAn()) return;
  var pauseBand = function(){ var mk = function(){ if(document.getElementById("sichtband")) return; var b = document.createElement("div"); b.id = "sichtband"; b.className = "pause"; b.setAttribute("role","status");
    b.innerHTML = '<span class="bk"><b>Standardansicht</b><span class="bl">: Du siehst gerade die Standardwertung. Deine „Meine Sicht“ ist gespeichert und nur für diesen Besuch ausgeblendet.</span></span><span class="bb"><button type="button" id="sichtbandan">Meine Sicht wieder anzeigen</button> <button type="button" id="sichtbandzu" aria-expanded="true">Einklappen ▴</button></span>';
    document.body.insertBefore(b, document.body.firstChild);
    var zq = document.getElementById("sichtbandzu"), zu = function(z){ b.classList.toggle("zu", z); zq.textContent = z ? "Mehr anzeigen ▾" : "Einklappen ▴"; zq.setAttribute("aria-expanded", String(!z)); try{ sessionStorage.setItem("sichtbandZu", z ? "1" : ""); }catch(e){} };
    zq.onclick = function(){ zu(!b.classList.contains("zu")); }; try{ if(sessionStorage.getItem("sichtbandZu")==="1") zu(true); }catch(e){}
    document.getElementById("sichtbandan").onclick = function(){ try{ sessionStorage.removeItem("sichtPause"); }catch(e){} location.reload(); }; };
    if(document.body) mk(); else document.addEventListener("DOMContentLoaded", mk); };
  if(window.sichtPausiert && window.sichtPausiert()){ pauseBand(); window.SICHT_PAUSE = 1; return; }
  var S = {}; try{ S = JSON.parse(localStorage.getItem("sichtBL")||"{}")||{}; }catch(e){}
  var mitRang = function(i){ return (i.laender||[]).filter(function(z){ return z.rang!=null; }); };
  B.indikatoren.forEach(function(i){ var d = S[i.id]; if(i.typ==="neutral" && (d==="h"||d==="n") && !i.ausgeblendet && mitRang(i).length>=8 && i.anzahl){ window.blSichtUmrechnen(i,d); window.SICHT_BL_N++; } });
  B.indikatoren.forEach(function(i){ if(S[i.id]==="x" && i.typ && i.typ!=="neutral" && !i.sichtOrig && !i.ausgeblendet && mitRang(i).length>=8 && i.anzahl){ i.sichtAus = true; window.SICHT_BL_X++; } });
  if(!window.SICHT_BL_N && !window.SICHT_BL_X) return;
  try{ var EG = B.indikatoren.filter(function(i){ return !i.sichtAus; }), A = window.blGesamtNeu(B, EG), L = window.blGesamtNeu(B, EG.filter(function(i){ return i.zustaendig!=="kaum"; }));
    B.bilanz = A.bilanz; B.seitAntritt = A.seitAntritt; B.seitBund = A.seitBund; B.bilanzLand = L.bilanz; B.seitAntrittLand = L.seitAntritt; B.seitBundLand = L.seitBund; }catch(err){ if(window.console) console.error("Meine Sicht (Bundesländer):", err); }
  var band = function(){ if(document.getElementById("sichtband")) return; var b = document.createElement("div"); b.id = "sichtband"; b.setAttribute("role","status");
    var tn = []; if(window.SICHT_BL_N) tn.push(window.SICHT_BL_N+' Kennzahl'+(window.SICHT_BL_N===1?'':'en')+' gewertet'); if(window.SICHT_BL_X) tn.push(window.SICHT_BL_X+' ausgeschlossen');
    b.innerHTML = '<span class="bk"><b>Meine Sicht ist aktiv</b> ('+tn.join(', ')+')<span class="bl">: Plätze, Gesamtbild und Entwicklung seit Antritt enthalten deine eigene Wertung und weichen von der Standardwertung ab. Die Städte-Tabelle bleibt Standard.</span></span><span class="bb"><button type="button" id="sichtbandpause">Standardansicht zeigen</button> <button type="button" id="sichtbandaus">Ausschalten</button> <button type="button" id="sichtbandzu" aria-expanded="true">Einklappen ▴</button></span>';
    document.body.insertBefore(b, document.body.firstChild);
    var zu = function(z){ b.classList.toggle("zu", z); var q = document.getElementById("sichtbandzu"); if(q){ q.textContent = z ? "Mehr anzeigen ▾" : "Einklappen ▴"; q.setAttribute("aria-expanded", String(!z)); } try{ sessionStorage.setItem("sichtbandZu", z ? "1" : ""); }catch(e){} };
    var zq = document.getElementById("sichtbandzu"); zq.onclick = function(){ zu(!b.classList.contains("zu")); }; try{ if(sessionStorage.getItem("sichtbandZu")==="1") zu(true); }catch(e){}
    document.getElementById("sichtbandpause").onclick = function(){ try{ sessionStorage.setItem("sichtPause","1"); }catch(e){} location.reload(); };
    document.getElementById("sichtbandaus").onclick = function(){ try{ localStorage.removeItem("sichtGlobalBL"); }catch(e){} location.reload(); }; };
  if(document.body) band(); else document.addEventListener("DOMContentLoaded", band);
})();

// Schwelle für „unverändert“ mit einer einzigen Einheit (nicht „0,1 % Prozentpunkte“ oder „1.600 € Euro“)
window.blSchwelle = function(i){ if(i.relativ) return "3 %"; var v = fw(i,i.schwelle), d = i.diffEinheit||""; if(/Prozentpunkt/.test(d)) return v.replace(/\s*%$/,"")+" "+d; if(/€/.test(v)) return v; return v+(d?" "+d:""); };
// Kurzfassung einer Erklärung fürs Info-Symbol: ganze Sätze bis etwa 230 Zeichen; der volle Text steht auf der Detailseite unter „Mehr zu dieser Kennzahl“
window.blKurz = function(t){ var s = String(t||"").split(/(?<=[^\d\s]{2}|\d{4}|\))\.\s+(?=[A-ZÄÖÜ„])/).map(function(x){ return x.replace(/\.$/,""); }).filter(function(x){ return !/^(Pfeil =|Gewertet wird:|Darunter steh)/.test(x); }), o = ""; for(var k=0;k<s.length;k++){ if(k && (o+s[k]).length>230) break; o += (o?" ":"")+s[k]+"."; } return o; };
