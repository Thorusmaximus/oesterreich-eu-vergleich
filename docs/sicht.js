/* „Meine Sicht“: eigene Wertung für Kennzahlen, die die Seite bewusst nicht wertet.
   Rein lokal im Browser (localStorage "sicht"), ändert nichts an der Standardansicht. */
window.sichtInit = function(){
  var D = window.DATEN, fb = document.getElementById("fbox"), leiste = document.querySelector(".leiste"); if(!D || !fb || !leiste) return;
  var esc = function(x){ return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); };
  var S = {}; try{ S = JSON.parse(localStorage.getItem("sicht")||"{}")||{}; }catch(e){}
  var save = function(){ try{ localStorage.setItem("sicht", JSON.stringify(S)); }catch(e){} };
  var cand = D.indikatoren.filter(function(i){ return (i.typ==="neutral"||i.sichtOrig) && !i.ausgeblendet && !i.zaehltNicht && i.oesterreich && i.oesterreich.rang && i.anzahlLaender && i.beste && i.schlechteste && !i.ohneTrend; });
  if(!cand.length) return;
  var zst = document.getElementById("zst");
  var mk = function(cls){ var b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-expanded","false"); b.textContent = "Meine Sicht"; return b; };
  var btn = mk("csvb"); btn.id = "sichtbtn";
  var btn2 = null; if(false && zst){ btn2 = mk("sichtnav"); btn2.id = "sichtbtn2"; var ic = zst.querySelector(".info"); if(ic) zst.insertBefore(btn2, ic); else zst.appendChild(btn2); }
  var box = document.createElement("div"); box.id = "sichtbox"; box.className = "card sichtbox"; box.hidden = true; var anker = document.getElementById("zahlen") || zst || leiste; anker.parentNode.insertBefore(box, anker.nextSibling);
  // Platz aus Sicht der Wahl: Platz 1 = bester Wert nach eigener Richtung
  var meinPlatz = function(i, r, d){ var niedrigEins = i.beste.value < i.schlechteste.value; var wantLow = d==="n"; return (niedrigEins===wantLow) ? r : i.anzahlLaender + 1 - r; };
  var normMean = function(a){ return a.length ? a.reduce(function(s,x){ return s+x; },0)/a.length*27 : null; };
  var f1 = function(v){ return v==null ? "–" : v.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2}); };
  var fz = function(i,v){ if(v==null) return "–"; var d = i.dez!=null ? i.dez : 1; return Number(v).toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d})+(i.suffix||""); };
  var masz = function(i){ var e = String(i.einheit||""), k = e.search(/[.!?](\s|$)/); if(k>0 && k<260) e = e.slice(0,k); else if(e.length>200) e = e.slice(0,e.lastIndexOf(" ",197))+" …"; return 'Österreich '+fz(i,i.oesterreich.wert)+(i.eu!=null?' · EU '+fz(i,i.eu):'')+(e?' ('+esc(e)+')':''); };
  // Zusammengehörige Kennzahlen (z. B. Staatsquote, Abgabenquote, Abgaben auf Arbeit) zählen wie in der Standardansicht als eine, mit dem Mittel ihrer Plätze.
  var GRP = window.RANKGRUPPEN || [], gid = function(id){ for(var k=0;k<GRP.length;k++) if(GRP[k].ids.indexOf(id)>=0) return GRP[k].id; return null; };
  var istGew = function(i){ return i.typ && i.typ!=="neutral" && !i.trendNeutral && (!i.zaehltNicht || i.sichtAus) && !i.sichtOrig; };
  // Von der Seite gewertete Kennzahlen, die man mit „zählt nicht“ aus der eigenen Rechnung nehmen kann
  var candG = D.indikatoren.filter(function(i){ return istGew(i) && !i.ausgeblendet && i.oesterreich && i.oesterreich.rang && i.anzahlLaender && (i.laender||[]).length && !(window.verdraengt && window.verdraengt(i.id)); });
  // Kennzahlen nur für Österreich mit Wert seit Amtsantritt (kein EU-Platz): eigene Wertung wirkt nur auf Entwicklung, Zähler und Detailseite
  var atC = D.indikatoren.filter(function(i){ return i.seitStart && i.seitStart.richtung && !i.ausgeblendet && i.oesterreich && !(i.laender&&i.laender.length); });
  var atTr = function(i,d){ var r = i.seitStart.richtung; return r==="stabil" ? "gleich" : ((r==="steigend")===(d==="h") ? "besser" : "schlechter"); };
  var AUS = function(){ var o = {}; candG.forEach(function(i){ if(S[i.id]==="x") o[i.id] = true; }); return o; };
  // Eigene Gewichtung der Themenbereiche
  var BER = (function(){ var o = {}; D.indikatoren.forEach(function(i){ if(i.gruppe && !i.ausgeblendet) o[i.gruppe] = 1; }); return Object.keys(o).sort(function(a,b){ return a.localeCompare(b,"de"); }); })();
  var gewB = function(g){ return window.sichtGewAus(S, g); }, gleich = function(){ return S["gew.gleich"]==="1"; }, gewN = function(){ return BER.filter(function(g){ return gewB(g)!==1; }).length; };
  var berVon = function(l){ var g = gid(l[0].id), G = g && GRP.filter(function(x){ return x.id===g; })[0]; return G ? window.gruppenBereich(G, l) : l[0].gruppe; };
  var gruppeHatGew = {}; D.indikatoren.forEach(function(i){ var g = gid(i.id); if(g && istGew(i) && !i.ausgeblendet) gruppeHatGew[g] = 1; });
  // Gewählte Kennzahlen einer rein ungewerteten Gruppe werden zusammengefasst; liegt die Gruppe schon mit gewerteten Mitgliedern im Standard-Ranking, zählt jede gewählte einzeln.
  var wahlKey = function(i){ var g = gid(i.id); return (g && !gruppeHatGew[g]) ? "g"+g : "i"+i.id; };
  // Gehört eine gewählte Kennzahl zu einer Gruppe, die die Seite schon wertet, wird sie in diese Gruppe eingerechnet (die Gruppe zählt weiter als eine Kennzahl).
  var mergeG = function(i){ var g = gid(i.id); return (g && gruppeHatGew[g]) ? g : null; };
  var mean = function(x){ return x.reduce(function(s,v){ return s+v; },0)/x.length; };
  // Österreichs Platz als Anteil (0 bis 1), bei Gleichstand der mittlere Platz wie im Durchschnittsranking
  var rAT = function(o, n, i, d){ if(!o || !o.rang || !n) return null; var r = o.rangMid!=null ? o.rangMid : o.rang; if(d && (i.beste.value < i.schlechteste.value)!==(d==="n")) r = n + 1 - r; return r/n; };
  function rechne(){
    var res = [], nu = {besser:0,schlechter:0,gleich:0}, std = {}, stdAll = {}, mine = {}, ext = {}, M = {}, aus = AUS();
    D.indikatoren.forEach(function(i){ if(istGew(i) && !i.ausgeblendet && i.oesterreich && i.oesterreich.rang && i.anzahlLaender){ var k = gid(i.id) || i.id, ea = stdAll[k] || (stdAll[k] = {a:[],b:[],p:[]}), ph = rAT(i.oesterreich, i.anzahlLaender, i), pv = i.seitStart ? rAT(i.seitStart, i.seitStart.n||i.anzahlLaender, i) : null; (M[k] = M[k] || []).push(i); ea.a.push(ph); if(pv!=null){ ea.b.push(pv); ea.p.push(ph); } if(aus[i.id]) return; var e = std[k] || (std[k] = {a:[],b:[],p:[]}); e.a.push(ph); if(pv!=null){ e.b.push(pv); e.p.push(ph); } } });
    cand.forEach(function(i){ var d = S[i.id]; if(d!=="h" && d!=="n") return; var o = i.oesterreich, s = i.seitStart;
      var jetzt = meinPlatz(i,o.rang,d), vor = s && s.rang ? meinPlatz(i,s.rang,d) : null, u = (s && (s.urteilRoh || s.urteil)) || (!s && window.startRichtung ? window.startRichtung(i) : null);
      var tr = (u==="höher") ? (d==="h"?"besser":"schlechter") : (u==="niedriger") ? (d==="h"?"schlechter":"besser") : (u==="unverändert" ? "gleich" : null);
      if(tr) nu[tr]++;
      var mg = mergeG(i), tgt = mg ? ext : mine, k = mg || wahlKey(i), e = tgt[k] || (tgt[k] = {a:[],b:[],p:[]}), ph = rAT(o, i.anzahlLaender, i, d), pv = s ? rAT(s, s.n||i.anzahlLaender, i, d) : null; if(!mg) (M[k] = M[k] || []).push(i); e.a.push(ph); if(pv!=null){ e.b.push(pv); e.p.push(ph); }
      res.push({i:i, d:d, jetzt:jetzt, vor:vor, tr:tr}); });
    var at = []; atC.forEach(function(i){ var d = S[i.id]; if(d!=="h" && d!=="n") return; var tr = atTr(i,d); nu[tr]++; at.push({i:i, d:d, tr:tr}); });
    var agg = function(o, f){ return Object.keys(o).filter(function(k){ return o[k][f].length; }).map(function(k){ return mean(o[k][f]); }); };
    var a0 = agg(stdAll,"p"), b0 = agg(stdAll,"b"), std2 = {};
    Object.keys(std).forEach(function(k){ std2[k] = {a:std[k].a.concat(ext[k]?ext[k].a:[]), b:std[k].b.concat(ext[k]?ext[k].b:[]), p:std[k].p.concat(ext[k]?ext[k].p:[])}; });
    Object.keys(ext).forEach(function(k){ if(!std2[k]) std2[k] = {a:ext[k].a.slice(), b:ext[k].b.slice(), p:ext[k].p.slice()}; });
    var NR = {}; [std2, mine].forEach(function(o){ Object.keys(o).forEach(function(k){ if(o[k].a.length){ var b = berVon(M[k]); NR[b] = (NR[b]||0) + 1; } }); });
    var wm = function(f){ var s = 0, g = 0; [std2, mine].forEach(function(o){ Object.keys(o).forEach(function(k){ if(!o[k][f].length) return; var b = berVon(M[k]), w = gewB(b)/(gleich() ? NR[b]||1 : 1); s += w*mean(o[k][f]); g += w; }); }); return g ? s/g*27 : null; };
    return {res:res, at:at, ex:Object.keys(aus).length, gw:gewN()||gleich(), nu:nu, ja:wm("p"), jb:wm("b"), a0:normMean(a0), b0:normMean(b0)};
  }
  var avgCache = {}; function avgBauenC(aus, gew){ var key = Object.keys(aus).sort().join(",")+"|"+(gew ? BER.map(gew).join(",") : ""); return avgCache[key] || (avgCache[key] = window.avgBauen(aus, !!(window.SICHT_N||window.SICHT_X), gew || null)); }
  // Durchschnittsranking aller EU-Länder mit den gewählten Kennzahlen (Grundlage: dasselbe Ranking wie oben, ergänzt um die eigene Wahl)
  function rangEU(){
    var effG = gewB;
    if(gleich() && window.avgBauen){ var A1 = avgBauenC(AUS()), nz = {}, neuG = {}; Object.keys(A1.NB).forEach(function(b){ nz[b] = A1.NB[b]; }); // Gruppen je Bereich zählen, auch die selbst gewählten
      cand.forEach(function(i){ var d = S[i.id]; if((d!=="h"&&d!=="n") || !(i.laender||[]).length) return; var mg = mergeG(i); if(mg && A1.GM[mg]) return; var k = mg ? "g"+mg : wahlKey(i); (neuG[k] = neuG[k] || []).push(i); });
      Object.keys(neuG).forEach(function(k){ var b = berVon(neuG[k]); nz[b] = (nz[b]||0) + 1; }); effG = function(b){ return gewB(b)/(nz[b]||1); }; }
    var A = window.avgBauen ? avgBauenC(AUS(), effG) : window.AVGBASIS; if(!A) return null; var A0 = window.avgBauen ? avgBauenC({}) : A; var T = {}, N = A.N, r1 = function(v){ return Math.round(v*10)/10; };
    Object.keys(A.S).forEach(function(k){ T[k] = {name:A.S[k].name, sum:A.S[k].sum, n:A.S[k].n, w:A.S[k].w}; }); var NB = {}; Object.keys(A.NB||{}).forEach(function(b){ NB[b] = A.NB[b]; }); var KB = {}; Object.keys(A.KB||{}).forEach(function(b){ KB[b] = A.KB[b]; });
    var k = 0, G = {}, GC = {};
    cand.forEach(function(i){ var d = S[i.id]; if(d!=="h"&&d!=="n") return; if(!(i.laender||[]).length) return; k++; var mg = mergeG(i); if(mg && A.GM && A.GM[mg]) (GC[mg] = GC[mg] || []).push({i:i,d:d}); else { var gk = mg ? "g"+mg : wahlKey(i); (G[gk] = G[gk] || []).push({i:i,d:d}); } });
    Object.keys(GC).forEach(function(g){ var per = {}; var b0 = berVon(D.indikatoren.filter(function(x){ return gid(x.id)===g && !x.ausgeblendet; })); KB[b0] = (KB[b0]||0) + GC[g].length;
      GC[g].forEach(function(m){ var i = m.i; i.laender.forEach(function(c){ if(c.rank==null) return; var r = (c.rankMid!=null?c.rankMid:c.rank), niedrigEins = i.beste.value < i.schlechteste.value; if(niedrigEins !== (m.d==="n")) r = i.anzahlLaender + 1 - r; (per[c.code] = per[c.code] || {name:c.name, v:[]}).v.push(r/i.anzahlLaender); }); });
      Object.keys(per).forEach(function(code){ var old = A.GM[g][code]; var v = per[code].v; if(!old){ var t0 = T[code] || (T[code] = {name:per[code].name,sum:0,n:0,w:0}); t0.sum += A.GW[g]*mean(v); t0.n++; t0.w += A.GW[g]; return; } if(!T[code]) return; T[code].sum += A.GW[g]*((old.sum + v.reduce(function(a,b){ return a+b; },0))/(old.n + v.length) - old.sum/old.n); }); });
    Object.keys(G).forEach(function(key){ var bg = berVon(G[key].map(function(m){ return m.i; })), w = effG(bg); NB[bg] = (NB[bg]||0) + 1; KB[bg] = (KB[bg]||0) + G[key].length; if(!w) return; N++; var per = {};
      G[key].forEach(function(m){ var i = m.i; i.laender.forEach(function(c){ if(c.rank==null) return; var r = (c.rankMid!=null?c.rankMid:c.rank), niedrigEins = i.beste.value < i.schlechteste.value; if(niedrigEins !== (m.d==="n")) r = i.anzahlLaender + 1 - r; (per[c.code] = per[c.code] || {name:c.name, v:[]}).v.push(r/i.anzahlLaender); }); });
      Object.keys(per).forEach(function(code){ var s = T[code] || (T[code] = {name:per[code].name,sum:0,n:0,w:0}); s.sum += w*mean(per[code].v); s.n++; s.w += w; }); });
    var mk = function(St, NN){ var L = Object.keys(St).map(function(c){ return {code:c,name:St[c].name,avg:St[c].sum/St[c].w*27,n:St[c].n}; }).filter(function(x){ return x.n >= Math.min(NN, Math.max(10, NN*0.6)); }).sort(function(a,b){ return a.avg-b.avg; });
      L.forEach(function(x){ x.pl = L.filter(function(y){ return r1(y.avg) < r1(x.avg); }).length + 1; }); return L; };
    return {mit: mk(T,N), std: A0.L, k:k, N:N, baseN:A.N, ex:Object.keys(AUS()).length, NB:NB, KB:KB};
  }
  // Rankings der Themenbereiche (Wirtschaft, Arbeitsmarkt …): Länder nach dem Mittel der Plätze der Kennzahlen des Bereichs (Kennzahlen mit Wertung plus deine Wahl; zusammengehörige zählen als eine)
  function bereichRang(bg, mitWahl){
    var per = {}, n = 0, k = 0, ex = 0, U = {}, r1 = function(v){ return Math.round(v*10)/10; }, E = {};
    D.indikatoren.forEach(function(m){ if(m.gruppe!==bg || m.ausgeblendet || !(m.laender||[]).length || !m.anzahlLaender || !m.beste || !m.schlechteste) return;
      var flip = null;
      if(istGew(m)){ if(mitWahl && S[m.id]==="x"){ ex++; return; } flip = false; }
      else if(mitWahl && (S[m.id]==="h"||S[m.id]==="n") && cand.indexOf(m)>=0){ flip = (m.beste.value < m.schlechteste.value) !== (S[m.id]==="n"); k++; }
      else return;
      var key = gid(m.id) || m.id, e = E[key] || (E[key] = {}), gG = gid(m.id) ? GRP.filter(function(x){ return x.id===key; })[0] : null, u = U[key] || (U[key] = {name:gG?gG.name:m.name, grp:!!gG, mem:[]});
      u.mem.push({id:m.id, name:m.name, wahl:flip!==null && !istGew(m) ? (S[m.id]==="h"?"höher":"niedriger") : null});
      m.laender.forEach(function(c){ if(c.rank==null) return; var r = (c.rankMid!=null?c.rankMid:c.rank); if(flip) r = m.anzahlLaender + 1 - r; ((e[c.code] = e[c.code] || {name:c.name, v:[]}).v).push(r/m.anzahlLaender); }); });
    var keys = Object.keys(E); n = keys.length; if(!n) return null;
    keys.forEach(function(key){ Object.keys(E[key]).forEach(function(code){ var x = E[key][code]; (per[code] = per[code] || {name:x.name, v:[]}).v.push(mean(x.v)); }); });
    var L = Object.keys(per).filter(function(c){ return per[c].v.length >= Math.ceil(n*0.6); }).map(function(c){ return {code:c, name:per[c].name, avg:mean(per[c].v)*27}; }).sort(function(a,b){ return a.avg-b.avg; });
    L.forEach(function(x){ x.pl = L.filter(function(y){ return r1(y.avg) < r1(x.avg); }).length + 1; });
    return {name:bg, L:L, n:n, k:k, ex:ex, U:Object.keys(U).map(function(x){ return U[x]; }).sort(function(a,b){ return a.name.localeCompare(b.name,"de"); })};
  }
  function gruppenBlock(){
    var gs = {}; D.indikatoren.forEach(function(i){ if(i.gruppe && !i.ausgeblendet) gs[i.gruppe] = 1; }); // alle Themenbereiche, unabhängig von der Auswahl
    var ks = Object.keys(gs).sort(function(a,b){ return a.localeCompare(b,"de"); }); if(!ks.length) return "";
    var f1 = function(v){ return v.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1}); }, out = [];
    ks.forEach(function(g){ var a = bereichRang(g,true), b = bereichRang(g,false); if(!a || a.L.length<10) return;
      var at = a.L.filter(function(x){ return x.code==="AT"; })[0]; if(!at) return; var at0 = b ? b.L.filter(function(x){ return x.code==="AT"; })[0] : null;
      out.push('<details class="sichtg sichtgrk"><summary><span class="sgt"><b>'+esc(a.name)+'</b><br>Österreich Platz '+at.pl+' von '+a.L.length+(at0?' <small>(Standard: Platz '+at0.pl+')</small>':'')+'</span></summary><p class="note">Mittel der Plätze von '+a.n+' Kennzahl'+(a.n===1?'':'en')+(a.ex?', ohne deine '+a.ex+' ausgeschlossenen':'')+'.</p><ul class="sichtkl">'+a.U.map(function(u){ var w = function(m){ return '<a href="indikator.html?id='+encodeURIComponent(m.id)+'">'+esc(m.name)+'</a>'+(m.wahl?' <small class="note">(von dir gewählt, '+m.wahl+'er Wert besser)</small>':''); }; return '<li>'+(u.grp && u.mem.length>1 ? '<b>'+esc(u.name)+'</b> <small class="note">(zählt als eine)</small>: '+u.mem.map(w).join(", ") : w(u.mem[0]))+'</li>'; }).join("")+'</ul><ol class="sichtrang">'+a.L.map(function(x){ var s0 = b ? b.L.filter(function(y){ return y.code===x.code; })[0] : null; return '<li'+(x.code==="AT"?' class="at"':'')+'><span class="p">'+gleichZeichen(a.L,"pl",x.pl)+x.pl+'</span> <span class="n">'+esc(x.name)+'</span> <b>Ø '+f1(x.avg)+'</b>'+(s0?'<small class="note"> Standard: Platz '+s0.pl+'</small>':'')+'</li>'; }).join("")+'</ol></details>'); });
    return out.length ? '<details class="sichtg sichteu"><summary>Rankings der Themenbereiche mit deiner Sicht anzeigen ('+out.length+')</summary><p class="note">Länder nach dem Mittel der Plätze im jeweiligen Themenbereich. Alle Themenbereiche, mit deiner Auswahl gerechnet.</p>'+out.join("")+'</details>' : "";
  }
  // Anteil jedes Bereichs am eigenen Ranking (Zahl der zählenden Kennzahlen mal Gewicht)
  function anteile(){ var E = rangEU(), NB = (E && E.NB) || {}, KB = (E && E.KB) || {}, s = 0, o = {}, anz = function(n){ return gleich() ? (n?1:0) : (n||0); }; BER.forEach(function(g){ s += anz(NB[g])*gewB(g); }); BER.forEach(function(g){ o[g] = {n:NB[g]||0, k:KB[g]||0, p:s ? Math.round(anz(NB[g])*gewB(g)/s*100) : 0}; }); o._s = s; return o; }
  var antTxt = function(a){ return a.n+(a.n===1?' Gruppe':' Gruppen')+' im Ranking'+(a.k>a.n?' (aus '+a.k+' Kennzahlen)':'')+' · Anteil '+a.p+' %'; };
  // Welche Gruppen und Kennzahlen je Bereich im eigenen Ranking zählen (gleiche Zuordnung wie bei der Gewichtung)
  function inhalt(){ var U = {}, o = {};
    D.indikatoren.forEach(function(m){ if(m.ausgeblendet || !(m.laender||[]).length || !m.anzahlLaender) return; var w = S[m.id], eig = (w==="h"||w==="n") && cand.indexOf(m)>=0;
      if(!eig && (!istGew(m) || w==="x" || (window.verdraengt && window.verdraengt(m.id)))) return; var k = gid(m.id)||m.id; (U[k] = U[k] || []).push({m:m, eig:eig}); });
    // Gewertete Kennzahlen mit älteren Daten sind auf der Startseite ausgeblendet, zählen im Ranking aber mit, wenn es in ihrer Gruppe nichts Neueres gibt
    var V = {}; (window.VERSTECKT||[]).forEach(function(m){ var k = gid(m.id)||m.id; if(U[k] || !istGew(m) || !(m.laender||[]).length || !m.anzahlLaender) return; (V[k] = V[k] || []).push({m:m, alt:String(m.periode||"").slice(0,4)}); }); Object.keys(V).forEach(function(k){ U[k] = V[k]; });
    Object.keys(U).forEach(function(k){ var l = U[k], ms = l.map(function(x){ return x.m; }), G = GRP.filter(function(x){ return x.id===k; })[0], b = berVon(ms); (o[b] = o[b] || []).push({n:l.length>1 && G ? window.gruppenName(G, ms) : ms[0].name, l:l}); });
    Object.keys(o).forEach(function(b){ o[b].sort(function(x,y){ return x.n.localeCompare(y.n,"de"); }); }); return o; }
  var inhHtml = function(L){ var a = function(x){ return '<a href="indikator.html?id='+encodeURIComponent(x.m.id)+'">'+esc(x.m.name)+'</a>'+(x.eig?' <small class="note">(von dir gewählt)</small>':'')+(x.alt?' <small class="note">(Daten '+x.alt+', auf der Startseite ausgeblendet)</small>':''); };
    return '<ul class="gwu">'+(L||[]).map(function(g){ return '<li>'+(g.l.length>1 ? '<b>'+esc(g.n)+'</b> <small class="note">(zählt als eine)</small><ul>'+g.l.map(function(x){ return '<li>'+a(x)+'</li>'; }).join('')+'</ul>' : a(g.l[0]))+'</li>'; }).join('')+'</ul>'; };
  function antZeigen(){ var IN = inhalt(); box.querySelectorAll(".sichtz[data-bg]").forEach(function(z){ var u = z.querySelector(".gwu"); if(u) u.outerHTML = inhHtml(IN[z.dataset.bg]); }); var A = anteile(); box.querySelectorAll(".sichtz[data-bg]").forEach(function(z){ var m = z.querySelector(".sichtmass"); if(m) m.textContent = antTxt(A[z.dataset.bg]); }); var q = box.querySelector("details.sichtgwb > summary .note"); if(q) q.textContent = gwbTxt(); }
  var gwbTxt = function(){ var n = gewN(); return n ? '('+n+' von '+BER.length+' geändert)' : gleich() ? '(alle gleich)' : '(alle normal)'; };
  var bw = function(b){ var d = b.dataset; return d.d!=null ? d.d : d.gd!=null ? d.gd : d.w!=null ? d.w : d.ex!=null ? d.ex : d.gex; };
  var NUR = false;
  var DIRTY = false;
  function dirtyBar(){ DIRTY = true; if(document.getElementById("sichtdirty")) return; var d = document.createElement("div"); d.id = "sichtdirty"; d.className = "sichtdirty"; d.innerHTML = '<span><b>Änderungen gespeichert.</b> Die Seite rechnet erst nach dem Übernehmen damit neu.</span><button type="button" class="csvb" id="sichtapply" title="Übernehmen (Seite lädt neu)">Übernehmen</button>'; d.setAttribute("role","status"); document.body.appendChild(d); document.body.classList.add("hatdirty"); document.body.style.setProperty("--dh", d.offsetHeight + "px"); /* fest am unteren Bildschirmrand, solange nicht übernommen */ document.getElementById("sichtapply").onclick = uebernehmen; }
  // Übernehmen: neu laden, „Meine Sicht“ oben zeigen, alle Gruppen im Grundzustand (geschlossen)
  function uebernehmen(){ try{ sessionStorage.removeItem("sichtPause"); sessionStorage.setItem(PK, JSON.stringify({y:window.scrollY, o:[], t:Date.now(), neu:1, zu:box.hidden})); }catch(err){} location.reload(); }
  // Knöpfe der ganzen Gruppe und ihrer einzelnen Kennzahlen zeigen immer denselben Stand
  function gleicheAb(){ box.querySelectorAll(".sichtgr").forEach(function(gr){ var vs = [].map.call(gr.querySelectorAll(".sichtz[data-id]"), function(z){ var v = S[z.dataset.id]||"x", w = z.querySelector(".sichtw"); if(w) setzeKnoepfe(w, v); return v; }), k = gr.querySelector(".sichtall .sichtw"); if(k && vs.length) setzeKnoepfe(k, vs.every(function(v){ return v===vs[0]; }) ? vs[0] : "?"); }); }
  function setzeKnoepfe(w, v){ w.querySelectorAll("button").forEach(function(b){ var bv = bw(b); var an = bv===v; b.classList.toggle("on", an); b.setAttribute("aria-pressed", String(an)); }); }

  function render(){
    var R = rechne(), gr = {}; cand.forEach(function(i){ (gr[i.gruppe||"Weitere"] = gr[i.gruppe||"Weitere"] || []).push(i); });
    var h = '<div class="sichtzuoben"><button type="button" class="csvb" id="sichtzu2">✕ Schließen</button></div><h2>Meine Sicht'+(window.infoIcon?infoIcon("Die Seite wertet manche Kennzahlen bewusst nicht, weil die gewünschte Richtung Ansichtssache ist. Hier legst du selbst fest, ob ein höherer oder niedrigerer Wert für dich besser ist."):"")+'</h2>'
      + '<p>Bei den Kennzahlen unten wertet die Seite nicht, weil die Meinungen auseinandergehen. <b>Sag, was für dich besser ist</b>: Die Seite berechnet dann das Durchschnittsranking aller EU-Länder und Österreichs Entwicklung seit dem Amtsantritt nach deiner Wertung neu. Wer will, kann unter „Erweiterte Einstellungen“ auch Bereiche anders gewichten und Kennzahlen ausschließen, die die Seite schon wertet.</p>'
      + (function(){ var tot = cand.length, ge = cand.filter(function(i){ return S[i.id]==="h"||S[i.id]==="n"; }).length, rest = tot-ge; return '<p class="sichtstand"><b>Du hast '+ge+' von '+tot+' Kennzahlen ohne Wertung gewählt.</b> Die übrigen '+rest+' sind für dich „egal“: Sie bleiben ohne Wertung und fließen nicht in die Berechnung ein, solange du sie nicht anklickst.'+(R.ex?' <b>Ausgeschlossen hast du '+R.ex+' bereits gewertete Kennzahl'+(R.ex===1?'':'en')+'.</b>':'')+(rest?' <button type="button" class="csvb" id="sichtnur" aria-pressed="'+NUR+'">'+(NUR?"Alle Kennzahlen wieder anzeigen":"Noch nicht gewählte öffnen und nur diese zeigen ("+rest+")")+'</button>':'')+'</p>'; })();
    var f1 = function(v){ return v==null ? "–" : v.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1}); };
    var eu = ""; try{ var E = (R.res.length || R.ex || R.gw) ? rangEU() : null; if(E){ var at = E.mit.filter(function(x){ return x.code==="AT"; })[0], at0 = E.std.filter(function(x){ return x.code==="AT"; })[0];
      if(at && at0 && window.sichtGlobalAn && window.sichtGlobalAn() && !window.SICHT_PAUSE && !DIRTY) eu = '<p class="sichtkz"><b>Durchschnittsranking:</b> Mit deiner Sicht liegt Österreich auf <b>Platz '+at.pl+' von '+E.mit.length+'</b>, in der Standardansicht auf Platz '+at0.pl+'. <a href="#durchschnittsranking" class="avglink">Zum Ranking</a></p>'; // auf die ganze Seite angewendet: Listen stehen schon im Ranking der Seite
      else if(at && at0) eu = '<details class="sichtg sichtgrk sichtrk" open><summary><b>Durchschnittsranking der EU-Länder mit deiner Sicht:</b> Österreich liegt auf <b>Platz '+at.pl+' von '+E.mit.length+'</b> (Ø '+f1(at.avg)+'), im Standard-Ranking auf Platz '+at0.pl+' von '+E.std.length+'. Es zählen alle Kennzahlen mit Wertung'+(E.ex?', außer deinen '+E.ex+' ausgeschlossenen':'')+(E.k?', plus deine '+E.k+' gewählten':'')+(E.k&&E.N-E.baseN<E.k?' (zusammengehörige Kennzahlen zählen wie im Standard-Ranking als eine)':'')+(R.gw?', gewichtet nach deinen Einstellungen':'')+'.</summary>'
        + '<details class="sichtg sichteu"><summary>Alle '+E.mit.length+' Länder mit deiner Sicht anzeigen</summary><ol class="sichtrang">'+E.mit.map(function(x){ var s0 = E.std.filter(function(y){ return y.code===x.code; })[0]; return '<li'+(x.code==="AT"?' class="at"':'')+'><span class="p">'+gleichZeichen(E.mit,"pl",x.pl)+x.pl+'</span> <span class="n">'+esc(x.name)+'</span> <b>Ø '+f1(x.avg)+'</b>'+(s0?'<small class="note"> Standard: Platz '+s0.pl+'</small>':'')+'</li>'; }).join("")+'</ol></details>'; } }catch(err){ eu = ""; }
    var n = R.res.length + R.at.length, dif = function(a,b){ if(a==null||b==null) return "–"; var d=a-b; return (d>0?"+":d<0?"−":"±")+Math.abs(d).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2}); };
    if(n || R.ex || R.gw){
      h += '<div class="sichtres">'+(n ? '<p><b>Seit dem Amtsantritt hat sich der Wert nach deiner Wertung</b> ('+n+' Kennzahl'+(n===1?'':'en')+' gewählt) bei <b class="good">'+R.nu.besser+' zu deinen Gunsten</b>, bei <b class="bad">'+R.nu.schlechter+' zu deinen Ungunsten</b> und bei '+R.nu.gleich+' kaum verändert. Die Plätze stehen jeweils darunter.</p>' : '<p><b>So sieht Österreichs Durchschnittsplatz mit deinen Einstellungen aus:</b></p>')
        + '<table class="sichttab"><caption class="note">Österreichs Durchschnittsplatz in der EU (umgerechnet auf 27 Länder, niedriger ist besser). Nur Kennzahlen, die es beim Amtsantritt schon gab.</caption><thead><tr><th></th><th>bei Amtsantritt</th><th>heute</th><th>Änderung</th></tr></thead><tbody>'
        + '<tr><td>Nur Kennzahlen mit Wertung</td><td>'+f1(R.b0)+'</td><td>'+f1(R.a0)+'</td><td>'+dif(R.a0,R.b0)+'</td></tr>'
        + '<tr><td><b>Mit deiner Sicht</b></td><td>'+f1(R.jb)+'</td><td>'+f1(R.ja)+'</td><td>'+dif(R.ja,R.jb)+'</td></tr></tbody></table>'
        + '<p class="note">Minus heißt besser als beim Amtsantritt, Plus schlechter.</p>'+(eu.indexOf('sichtkz')>0 ? eu : eu ? eu+gruppenBlock()+'</details>' : gruppenBlock())+'</div>';
    }
    var gi0 = h.length;
    h += '<p class="note">„Höherer Wert besser“ heißt: Ein höherer Wert der Kennzahl (siehe Zahl und Einheit darunter) ist für dich besser, der höchste Wert bekommt Platz 1. Bei „niedrigerer Wert besser“ ist es umgekehrt.</p>';
    var hinweis = function(i){ var g = gid(i.id); if(!g || !gruppeHatGew[g]) return ""; var G = GRP.filter(function(x){ return x.id===g; })[0], L = [];
      G.ids.forEach(function(id){ var m = D.indikatoren.filter(function(x){ return x.id===id; })[0]; if(m && istGew(m) && !m.ausgeblendet) L.push(esc(m.name)+" ("+(m.typ==="hoch"?"höherer":"niedrigerer")+" Wert besser)"); });
      return L.length ? '<span class="note sichthinw"><b>So zählt das:</b> Diese Kennzahl gehört zur Gruppe „'+esc(G.name)+'“. Die Seite wertet dort schon: '+L.join(", ")+'.</span>' : ""; };
    var zeile = function(i){ var d = S[i.id]||"", r = R.res.filter(function(x){ return x.i===i; })[0];
        var pd = r && r.vor!=null ? r.vor - r.jetzt : null, pdt = pd==null ? "" : pd===0 ? "Platz unverändert" : (pd>0 ? "Platz "+pd+" besser" : "Platz "+(-pd)+" schlechter");
        var wt = r && r.tr ? (r.tr==="gleich" ? "Wert nahezu unverändert" : "Wert "+(r.tr==="besser" ? '<b class="good">zu deinen Gunsten verändert</b>' : '<b class="bad">zu deinen Ungunsten verändert</b>')) : "";
        var info = r ? '<span class="note sichtinfo">Österreich nach deiner Wertung: <b>Platz '+r.jetzt+' von '+i.anzahlLaender+'</b>'+(r.vor!=null?' (beim Amtsantritt Platz '+r.vor+(pdt?', '+pdt:'')+')':'')+(wt?'. Seit Amtsantritt: '+wt:'')+'.</span>' : '';
        return '<div class="sichtz" data-id="'+esc(i.id)+'"'+(d?' data-gew="1"':'')+'><a href="indikator.html?id='+encodeURIComponent(i.id)+'">'+esc(i.name)+'</a>'
          + '<span class="note sichtmass">'+masz(i)+'</span>'
          + knoepfe(d,"data-d")+hinweis(i)+info+'</div>'; };
    var knoepfe = function(d, attr){ return '<span class="sichtw" role="group" aria-label="Was ist besser?"><button type="button" '+attr+'="h" class="'+(d==="h"?"on":"")+'" aria-pressed="'+(d==="h")+'">höherer Wert besser</button><button type="button" '+attr+'="n" class="'+(d==="n"?"on":"")+'" aria-pressed="'+(d==="n")+'">niedrigerer Wert besser</button><button type="button" '+attr+'="x" class="'+(d===""?"on":"")+'" aria-pressed="'+(d==="")+'">egal</button></span>'; };
    var gesehen = {};
    Object.keys(gr).sort(function(x,y){ return x.localeCompare(y,"de"); }).forEach(function(g){
      var teile = "", cnt = 0, offen = gr[g].some(function(i){ return S[i.id]; });
      gr[g].forEach(function(i){ var w = wahlKey(i), gi = gid(i.id);
        var Gw = gi && GRP.filter(function(x){ return x.id===gi; })[0]; if(w.charAt(0)==="g" || (Gw && Gw.wahl)){ if(gesehen[gi]) return; var mem = cand.filter(function(c){ return gid(c.id)===gi; });
          if(mem.length>1){ gesehen[gi] = 1; cnt++; var G = GRP.filter(function(x){ return x.id===gi; })[0], ds = mem.map(function(m){ return S[m.id]||""; }), gd = ds.every(function(x){ return x===ds[0]; }) ? ds[0] : null,
              misch = ds.indexOf("h")>=0 && ds.indexOf("n")>=0, einz = ds.some(function(x){ return x; });
            if(einz) offen = true;
            teile += '<div class="sichtgr"><div class="sichtz sichtall" data-gruppe="'+esc(gi)+'"'+(ds.every(function(x){ return x; })?' data-gew="1"':'')+'><span class="sichtgn"><b>'+esc(G.wahl||G.name)+'</b> <span class="note">(ganze Gruppe wählen: '+mem.length+' zusammengehörige Kennzahlen, die '+(G.wahl?'mit „'+esc(G.name)+'“ ':'')+'zusammen als eine Kennzahl zählen, mit dem Mittel ihrer Plätze)</span></span>'+knoepfe(gd==null?"?":gd,"data-gd")
              + (misch?'<span class="note sichtwarn">Achtung: In dieser Gruppe ist „höherer Wert besser“ und „niedrigerer Wert besser“ gemischt gewählt. Die Gruppe zählt als eine und wird im Mittel verrechnet, das kann sich widersprechen.</span>':'')+'</div>'
              + '<details class="sichtein"><summary>Einzelne Kennzahlen anzeigen und ändern: '+mem.map(function(m){ return esc(m.name); }).join(", ")+'</summary>'+mem.map(zeile).join("")+'</details></div>'; return; } }
        cnt++; teile += zeile(i); });
      h += '<details class="sichtg">'+'<summary><b>'+esc(g)+'</b> <span class="note">('+cnt+')</span></summary>'+teile+'</details>'; });
    h = h.slice(0,gi0) + '<details class="sichtg sichtgrk sichtauswahl"><summary><b>Kennzahlen ohne Wertung: selbst werten</b> <span class="note">('+cand.length+')</span></summary>' + h.slice(gi0) + '</details>';
    var GLOB = '<div class="sichtglob"><label><input type="checkbox" id="sichtglob"'+(window.sichtGlobalAn&&window.sichtGlobalAn()?' checked':'')+'> <b>Meine Sicht auf die ganze Seite anwenden</b></label></div>', ERKL = '<details class="sichterkl"><summary><b>So rechnet die Seite</b></summary><ol><li>Jede Kennzahl bekommt einen Platz im EU-Vergleich (Platz 1 = bester Wert). Das Durchschnittsranking ist der Durchschnitt dieser Plätze, jede Kennzahl zählt gleich viel, außer du gewichtest Bereiche unter „Erweiterte Einstellungen“ anders.</li><li>Zusammengehörige Kennzahlen (etwa mehrere Zahlen zur Abgabenquote) zählen <b>zusammen nur als eine</b>, mit dem Mittel ihrer Plätze, damit ein Thema nicht mehrfach zählt. Das gilt auch für deine Auswahl: Eine gewählte Kennzahl, die zu so einer Gruppe gehört, geht in deren Mittel ein und zählt nicht extra. Nur Kennzahlen ohne Gruppe kommen einzeln dazu.</li></ol></details>';
    var hMain = h; h = "";
    (function(){ var A, IN; try{ A = anteile(); IN = inhalt(); }catch(err){ return; } var ST = [["0","zählt nicht"],["0.5","halb"],["1","normal"],["2","doppelt"]];
      h += '<details class="sichtg sichtgwb"><summary><b>Themenbereiche gewichten</b> <span class="note">'+gwbTxt()+'</span></summary><p class="note">Ähnliche Kennzahlen bilden eine Gruppe und zählen als eine. „Doppelt“ verdoppelt das Gewicht des Bereichs in deinem Durchschnittsranking. Zähler, Stärken und Schwächen ändern sich dadurch nicht. Tippe auf einen Bereich, um seine Gruppen und Kennzahlen zu sehen.</p><div class="sichtglob"><label><input type="checkbox" id="sichtgleich"'+(gleich()?' checked':'')+'> <b>Alle Bereiche starten gleich</b></label><p class="note">Jeder Bereich zählt zuerst gleich viel, egal wie viele Gruppen er hat. Ohne Haken zählt jede Gruppe gleich viel.</p></div>'
        + BER.map(function(g){ var w = String(gewB(g)); return '<div class="sichtz" data-bg="'+esc(g)+'" data-gew="1"><details class="gwl"><summary><b>'+esc(g)+'</b><span class="note sichtmass">'+antTxt(A[g])+'</span></summary>'+inhHtml(IN[g])+'</details><span class="sichtw" role="group" aria-label="Gewicht">'+ST.map(function(s){ return '<button type="button" data-w="'+s[0]+'" class="'+(s[0]===w?'on':'')+'" aria-pressed="'+(s[0]===w)+'">'+s[1]+'</button>'; }).join('')+'</span></div>'; }).join('')+'</details>'; })();
    (function(){ var exN = R.ex, gw = {}; candG.forEach(function(i){ (gw[i.gruppe||"Weitere"] = gw[i.gruppe||"Weitere"] || []).push(i); });
      var exK = function(x, attr){ return '<span class="sichtw" role="group" aria-label="Soll die Kennzahl zählen?"><button type="button" '+attr+'="s" class="'+(x===false?"on":"")+'" aria-pressed="'+(x===false)+'">wie die Seite</button><button type="button" '+attr+'="x" class="'+(x===true?"on":"")+'" aria-pressed="'+(x===true)+'">zählt nicht</button></span>'; };
      var zG = function(i){ return '<div class="sichtz sichtzg" data-id="'+esc(i.id)+'"><a href="indikator.html?id='+encodeURIComponent(i.id)+'">'+esc(i.name)+'</a><span class="note sichtmass">'+masz(i)+' · die Seite wertet: '+(i.typ==="hoch"?"höher":"niedriger")+' ist besser</span>'+exK(S[i.id]==="x","data-ex")+'</div>'; };
      var gesG = {}, inner = Object.keys(gw).sort(function(x,y){ return x.localeCompare(y,"de"); }).map(function(g){ var teile = "", cnt = 0, offenG = gw[g].some(function(i){ return S[i.id]==="x"; });
        gw[g].forEach(function(i){ var gi = gid(i.id);
          if(gi){ if(gesG[gi]) return; var mem = candG.filter(function(c){ return gid(c.id)===gi; });
            if(mem.length>1){ gesG[gi] = 1; cnt++; var G = GRP.filter(function(x){ return x.id===gi; })[0], ds = mem.map(function(m){ return S[m.id]==="x"; }), gd = ds.every(function(x){ return x; }) ? true : (ds.some(function(x){ return x; }) ? null : false);
              teile += '<div class="sichtgr"><div class="sichtz sichtall" data-gruppeex="'+esc(gi)+'"><span class="sichtgn"><b>'+esc(G.name)+'</b> <span class="note">(ganze Gruppe: '+mem.length+' zusammengehörige Kennzahlen, die zusammen als eine zählen)</span></span>'+exK(gd,"data-gex")+'</div><details class="sichtein"'+(gd===null?' open':'')+'><summary>Einzelne Kennzahlen anzeigen und ändern: '+mem.map(function(m){ return esc(m.name); }).join(", ")+'</summary>'+mem.map(zG).join("")+'</details></div>'; return; } }
          cnt++; teile += zG(i); });
        return '<details class="sichtein">'+'<summary><b>'+esc(g)+'</b> <span class="note">('+cnt+')</span></summary>'+teile+'</details>'; }).join("");
      if(!candG.length) return;
      h += '<details class="sichtg sichtgewbox"><summary><b>Von der Seite bereits gewertete Kennzahlen</b> <span class="note">('+candG.length+(exN?', davon '+exN+' ausgeschlossen':'')+') – einzelne ausschließen</span></summary><p class="note">Hier stehen die Kennzahlen, die die Seite schon wertet. Mit „zählt nicht“ nimmst du eine Kennzahl aus deinem Durchschnittsranking, den Stärken und Schwächen und den Zählern heraus. Sie bleibt bewertet und sichtbar, nur dein Ergebnis rechnet ohne sie. Bei zusammengehörigen Kennzahlen ändert sich das Mittel der Gruppe, und schließt du alle einer Gruppe aus, entfällt die Gruppe.</p>'+inner+'</details>'; })();
    (function(){ var nw = D.indikatoren.filter(function(i){ return i.typ==="neutral" && !i.ausgeblendet && !i.zaehltNicht && cand.indexOf(i)<0 && atC.indexOf(i)<0 && !i.sichtOrig; });
      if(!nw.length) return;
      h += '<details class="sichtg sichtnw"><summary><b>Nicht wählbar</b> <span class="note">('+nw.length+') – warum hier keine Auswahl möglich ist</span></summary><p class="note">Diese Kennzahlen stehen ohne Wertung auf der Seite und lassen sich in „Meine Sicht“ nicht werten, weil dafür die Grundlage fehlt.</p><ul class="sichtnwl">'
        + nw.map(function(i){ var g = (!i.oesterreich || !i.oesterreich.rang || !i.anzahlLaender || !i.beste) ? "Es gibt nur Zahlen für Österreich, keinen Vergleich mit anderen EU-Ländern, also keinen Platz." : "Es gibt keine vergleichbare Zeitreihe, daher lässt sich die Entwicklung seit Amtsantritt nicht bewerten.";
          return '<li><b>'+esc(i.name)+'</b>: '+g+'</li>'; }).join("") + '</ul></details>'; })();
    (function(){ if(!atC.length) return;
      var z1 = function(v){ return v.toLocaleString("de-DE"); }, p1 = function(v){ return (v>0?"+":"")+v.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+" %"; };
      var beschr = function(i){ var t = i.seitStart; if(i.id==="warenkorb") return 'Mikrowarenkorb, Teuerung zum Vorjahresmonat: '+p1(t.mikro.wert)+' (März 2025) → '+p1(t.mikro.wertJetzt);
        if(i.id==="parteifoerderung") return 'Parteienförderung '+t.t+' (ohne Sonderförderung) → '+i.periode+': '+(t.sonder?t.wertVergleich:t.wert).toLocaleString("de-DE",{minimumFractionDigits:1})+' → '+t.wertJetzt.toLocaleString("de-DE",{minimumFractionDigits:1})+' Mio. € ('+p1(t.veraenderungProzent)+')';
        return t.t+' → '+i.periode+': '+z1(t.wert)+' → '+z1(t.wertJetzt)+' ('+p1(t.veraenderungProzent)+')'; };
      var zA = function(i){ var d = S[i.id]||"", tr = (d==="h"||d==="n") ? atTr(i,d) : null;
        return '<div class="sichtz sichtat" data-id="'+esc(i.id)+'"'+(d?' data-gew="1"':'')+'><a href="indikator.html?id='+encodeURIComponent(i.id)+'">'+esc(i.name)+'</a><span class="note sichtmass">'+esc(beschr(i))+'</span>'+knoepfe(d,"data-d")
          + (tr ? '<span class="note sichtinfo">Seit Amtsantritt: '+(tr==="gleich" ? "Wert nahezu unverändert" : tr==="besser" ? '<b class="good">zu deinen Gunsten verändert</b>' : '<b class="bad">zu deinen Ungunsten verändert</b>')+'.</span>' : '')+'</div>'; };
      var cn = atC.filter(function(i){ return S[i.id]==="h"||S[i.id]==="n"; }).length;
      h += '<details class="sichtg sichtatbox"><summary><b>Nur Österreich: Entwicklung seit Amtsantritt selbst werten</b> <span class="note">('+atC.length+')</span></summary><p class="note">Diese Kennzahlen gibt es nur für Österreich, einen Platz im EU-Vergleich gibt es nicht. Deine Wertung bestimmt, ob die Entwicklung seit dem Amtsantritt für dich besser oder schlechter ist (Zähler oben, Farbe auf der Detailseite). Das Durchschnittsranking ändert sich dadurch nicht.</p>'+atC.map(zA).join("")+'</details>'; })();
    var ei = hMain.indexOf('<div class="sichtres">'); if(ei<0) ei = hMain.indexOf('<p class="note">„Höherer Wert besser“'); if(ei<0) ei = hMain.length; hMain = hMain.slice(0,ei) + GLOB + ERKL + hMain.slice(ei);
    h = hMain + '<details class="sichterw"><summary><b>Erweiterte Einstellungen</b> <span class="note">– Bereiche gewichten, gewertete Kennzahlen ausschließen</span></summary>'+h+'</details>';
    h += '<div class="sichtbar"><button type="button" class="csvb" id="sichtzu">▲ Meine Sicht zuklappen</button><button type="button" class="csvb" id="sichtgrzu">Alle Gruppen einklappen</button></div>';
    h += '<p id="sichtresetp"><button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button></p>';
    h += '<div class="sichtsicher" id="sichtsicher"><button type="button" class="csvb" id="sichtlink">Meine Sicht als Link sichern</button>'+infoIcon("Der Link enthält deine Auswahl und wird nirgends gespeichert. Schick ihn dir selbst: Damit stellst du sie später oder auf einem anderen Gerät wieder her.")+'</div>';
    box.innerHTML = h;
    if(typeof teaserRender==="function") teaserRender();
    if(DIRTY) dirtyBar();
    box.classList.toggle("sichtnur", NUR);
    // „Nur noch nicht gewählte“: Themen mit offenen Kennzahlen aufklappen. Ganz offene Gruppen bleiben als Gruppe stehen, Einzelwerte öffnen sich nur, wenn in der Gruppe schon ein Teil gewählt ist
    if(NUR){ box.querySelectorAll("details.sichtauswahl").forEach(function(d){ d.open = true; d.querySelectorAll("details.sichtg").forEach(function(t){ t.open = !!t.querySelector(".sichtz:not([data-gew])"); }); });
      box.querySelectorAll(".sichtgr").forEach(function(g){ var e = g.querySelector("details.sichtein"); if(e) e.open = !!e.querySelector(".sichtz[data-gew]") && !!e.querySelector(".sichtz:not([data-gew])"); }); }
  }
  box.addEventListener("click", function(e){
    var t = e.target.closest("button"); if(!t) return;
    if(t.id==="sichtzu" || t.id==="sichtzu2"){ toggle(); teaser.scrollIntoView({behavior:"smooth",block:"center"}); return; }
    if(t.id==="sichtgrzu"){ box.querySelectorAll("details").forEach(function(d){ if(!d.classList.contains("sichtauswahl")) d.open = false; }); return; }
    if(t.id==="sichtnur"){ NUR = !NUR; render(); var q = document.getElementById("sichtnur"); if(q) q.scrollIntoView({block:"nearest"}); return; }
    if(t.id==="sichtlink"){ var lk = window.sichtLink(), sp = document.getElementById("sichtsicher");
      if(!lk){ t.textContent = "Noch keine Auswahl getroffen"; return; }
      var zeige = function(){ var old = sp.querySelector("input"); if(old) old.remove(); sp.insertAdjacentHTML("beforeend",'<input type="text" readonly value="'+esc(lk)+'" aria-label="Link">'); var inp = sp.querySelector("input"); inp.focus(); inp.select(); };
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(lk).then(function(){ t.textContent = "Link kopiert ✓"; setTimeout(function(){ t.textContent = "Meine Sicht als Link sichern"; },2500); }, zeige); } else zeige(); return; }
    if(t.id==="sichtreset"){ var rp=document.getElementById("sichtresetp"); if(rp) rp.innerHTML='Wirklich die ganze Auswahl zurücksetzen? <button type="button" class="csvb" id="sichtresetja">Ja, zurücksetzen</button> <button type="button" class="csvb" id="sichtresetnein">Abbrechen</button>'; return; }
    if(t.id==="sichtresetnein"){ var rq=document.getElementById("sichtresetp"); if(rq) rq.innerHTML='<button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button>'; return; }
    if(t.id==="sichtresetja"){ S = {}; save(); DIRTY = true; if(window.sichtGlobalAn&&window.sichtGlobalAn()){ box.querySelectorAll(".sichtw").forEach(function(w){ setzeKnoepfe(w, w.querySelector("[data-w]") ? "1" : w.querySelector("[data-ex],[data-gex]") ? "s" : "x"); }); var gl = document.getElementById("sichtgleich"); if(gl) gl.checked = false; antZeigen(); var rr = document.getElementById("sichtresetp"); if(rr) rr.innerHTML = '<button type="button" class="csvb" id="sichtreset">Auswahl zurücksetzen</button>'; dirtyBar(); return; } render(); return; }
    var z = t.closest(".sichtz"); if(!z) return;
    if(t.dataset.gex!=null){ var vx = t.dataset.gex; candG.forEach(function(c){ if(gid(c.id)===z.dataset.gruppeex){ if(vx==="x") S[c.id] = "x"; else delete S[c.id]; } }); }
    else if(t.dataset.ex!=null){ if(t.dataset.ex==="x") S[z.dataset.id] = "x"; else delete S[z.dataset.id]; }
    else if(t.dataset.gd!=null){ var v = t.dataset.gd; cand.forEach(function(c){ if(gid(c.id)===z.dataset.gruppe){ if(v==="x") delete S[c.id]; else S[c.id] = v; } }); }
    else if(t.dataset.d!=null){ if(t.dataset.d==="x") delete S[z.dataset.id]; else S[z.dataset.id] = t.dataset.d; }
    else if(t.dataset.w!=null){ var gk = window.sichtGewKey(z.dataset.bg), alt = S[gk], warn = z.querySelector(".sichtwarn"); if(warn) warn.remove(); if(t.dataset.w==="1") delete S[gk]; else S[gk] = t.dataset.w;
      if(!anteile()._s){ if(alt==null) delete S[gk]; else S[gk] = alt; z.insertAdjacentHTML("beforeend",'<span class="note sichtwarn">Mindestens ein Bereich muss zählen.</span>'); return; } }
    else return;
    save(); DIRTY = true; if(!z.classList.contains("sichtat") && window.sichtGlobalAn&&window.sichtGlobalAn()){ var wv = bw(t); var ww = t.closest(".sichtw"); if(ww) setzeKnoepfe(ww, wv); gleicheAb(); antZeigen(); dirtyBar(); return; }
    var key = function(d){ var m = d.querySelector("summary"); return d.classList.contains("sichtgwb") ? "gwb" : d.classList.contains("gwl") ? "gwl"+d.parentNode.dataset.bg : m ? m.textContent.slice(0,50) : ""; }, open = {}; box.querySelectorAll("details").forEach(function(d){ open[key(d)] = d.open; }); render(); box.querySelectorAll("details").forEach(function(d){ var k = key(d); if(k in open) d.open = open[k]; });
  });
  function stashPos(){ try{ var o = []; box.querySelectorAll("details").forEach(function(d){ if(d.open) o.push(dkey(d)); }); sessionStorage.setItem(PK, JSON.stringify({y:window.scrollY, o:o, t:Date.now()})); }catch(err){} }
  var toggle = function(){ box.hidden = !box.hidden; [btn,btn2].forEach(function(x){ if(x){ x.setAttribute("aria-expanded", String(!box.hidden)); x.classList.toggle("on", !box.hidden); } }); if(!box.hidden){ render(); box.scrollIntoView({behavior:"smooth",block:"nearest"}); } if(typeof teaserRender==="function") teaserRender(); };
  window.sichtOeffnen = function(){ if(box.hidden) toggle(); else box.scrollIntoView({behavior:"smooth",block:"nearest"}); };

  var teaser = document.createElement("div"); teaser.className = "sichtteaser"; box.parentNode.insertBefore(teaser, box);
  function teaserRender(){
    var ge = cand.concat(atC).filter(function(i){ return S[i.id]==="h"||S[i.id]==="n"; }).length, xn = Object.keys(AUS()).length, gn = gewN(), gl = gleich(), res = "";
    if(ge||xn||gn||gl){ try{ var E = rangEU(), at = E && E.mit.filter(function(x){ return x.code==="AT"; })[0], at0 = E && E.std.filter(function(x){ return x.code==="AT"; })[0]; if(at && at0) res = ' <b>Mit deiner Sicht liegt Österreich im Durchschnittsranking auf Platz '+at.pl+' von '+E.mit.length+'</b> (Standard: Platz '+at0.pl+'). '+(ge?'Du hast '+ge+' Kennzahl'+(ge===1?'':'en')+' gewählt':'')+(ge&&xn?' und ':'')+(xn?(ge?'':'Du hast ')+xn+' ausgeschlossen':'')+(ge||xn?'.':'')+(gn?' '+gn+(gn===1?' Bereich ist':' Bereiche sind')+' anders gewichtet.':'')+(gl?' Alle Bereiche starten gleich.':''); }catch(e){} }
    teaser.hidden = !box.hidden;
    teaser.innerHTML = '<div class="stx"><b class="sth" role="button" tabindex="0" aria-expanded="'+(TOPEN?'true':'false')+'">Siehst du das anders?</b><span class="stt2"'+(TOPEN?'':' hidden')+'> Die Seite wertet nur dort, wo die Richtung unstrittig ist. Bei den Kennzahlen ohne Wertung entscheidest du selbst, was besser ist. Bereits gewertete Kennzahlen kannst du ausschließen.'+res+'</div><button type="button" class="csvb" id="sichtteaserbtn">'+((ge||xn||gn||gl)?'Meine Sicht ansehen und ändern':'Meine Sicht festlegen')+'</button>';
  }
  var TOPEN = false;
  function teaserTog(h){ TOPEN = h.getAttribute("aria-expanded")!=="true"; h.setAttribute("aria-expanded", String(TOPEN)); var t = teaser.querySelector(".stt2"); if(t) t.hidden = !TOPEN; }
  teaser.addEventListener("click", function(e){ if(e.target.closest("#sichtteaserbtn")){ toggle(); return; } var h = teaser.querySelector(".sth"); if(h && !e.target.closest("button, a, .info")) teaserTog(h); });
  teaser.addEventListener("keydown", function(e){ var h = e.target.closest && e.target.closest(".sth"); if(h && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); teaserTog(h); } });
  btn.addEventListener("click", toggle); if(btn2) btn2.addEventListener("click", toggle);
  teaserRender();
  if(Object.keys(S).length){ render(); }
  // Klickt man in „Meine Sicht“ auf eine Kennzahl und kommt zurück, öffnet sich die Ansicht wieder an genau derselben Stelle (Scrollposition, offene Gruppen)
  var PK = "sichtPos", dkey = function(d){ var m = d.querySelector("summary"); return d.classList.contains("sichtgwb") ? "gwb" : d.classList.contains("gwl") ? "gwl"+d.parentNode.dataset.bg : m ? m.textContent.slice(0,50) : ""; };
  box.addEventListener("click", function(e){ var l = e.target.closest("a[href]"); if(!l) return; stashPos(); });
  box.addEventListener("change", function(e){ if(!e.target || e.target.id!=="sichtgleich") return;
    if(e.target.checked) S["gew.gleich"] = "1"; else delete S["gew.gleich"]; save(); DIRTY = true;
    if(window.sichtGlobalAn&&window.sichtGlobalAn()){ antZeigen(); dirtyBar(); return; }
    var open = {}; box.querySelectorAll("details").forEach(function(d){ open[dkey(d)] = d.open; }); render(); box.querySelectorAll("details").forEach(function(d){ var k = dkey(d); if(k in open) d.open = open[k]; }); var q = document.getElementById("sichtgleich"); if(q) q.focus({preventScroll:true}); });
  box.addEventListener("change", function(e){ if(!e.target || e.target.id!=="sichtglob") return;
    try{ if(e.target.checked) localStorage.setItem("sichtGlobal","1"); else localStorage.removeItem("sichtGlobal"); }catch(err){}
    try{ sessionStorage.removeItem("sichtPause"); }catch(err){}
    stashPos(); location.reload(); });
  try{
    var sp = JSON.parse(sessionStorage.getItem(PK)||"null"), nv = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    sessionStorage.removeItem(PK);
    if(sp && nv && (nv.type==="back_forward"||nv.type==="reload") && Date.now()-sp.t < 6*36e5){
      if(!sp.zu){
      box.hidden = false; [btn,btn2].forEach(function(x){ if(x){ x.setAttribute("aria-expanded","true"); x.classList.add("on"); } }); render();
      if(!sp.neu) box.querySelectorAll("details").forEach(function(d){ d.open = sp.o.indexOf(dkey(d))>=0; }); }
      if("scrollRestoration" in history) history.scrollRestoration = "manual";
      [0,150,400,900,1600].forEach(function(ms){ setTimeout(function(){ if(sp.neu && !sp.zu){ var bd = document.getElementById("sichtband"); window.scrollTo(0, Math.max(0, box.getBoundingClientRect().top + window.scrollY - (bd ? bd.offsetHeight : 0) - 8)); } else window.scrollTo(0, sp.y); }, ms); });
    }
  }catch(err){}
};
