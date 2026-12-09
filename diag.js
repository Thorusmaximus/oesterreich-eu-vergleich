const Q=[
["2026-10-14","Versorgungssicherheit","(Versorgungssicherheit OR Gewerbeordnung) Nationalrat"],
["2026-09-23","Dürrehilfe","Dürrehilfe Landwirtschaft"],
["2026-07-10","Doppelbudget 2027/28","Doppelbudget 2027 Budget Nationalrat"],
["2026-06-10","Budgetmaßnahmengesetz","Budgetmaßnahmengesetz"],
["2026-05-21","Mehrwertsteuer Grundnahrungsmittel","Mehrwertsteuer Lebensmittel Senkung"],
["2026-05-20","Asylpakt","(Asylpakt OR Migrationspakt OR Familiennachzug) Nationalrat"],
["2026-02-25","Shrinkflation","(Shrinkflation OR Mogelpackung)"],
["2025-12-11","Kopftuchverbot","Kopftuchverbot Schule"],
["2025-10-16","Pensionsanpassung","Pensionsanpassung 2026"],
["2025-10-16","Weiterbildungsbeihilfe","Weiterbildungsbeihilfe"],
["2025-10-16","Trinkgeld-Pauschale","Trinkgeld Pauschale"],
["2025-07-09","Messenger-Überwachung","(Messenger-Überwachung OR Messengerüberwachung OR Staatstrojaner)"],
["2025-06-18","Doppelbudget 2025/26","Doppelbudget Budget Nationalrat"],
["2025-03-07","Bildungskarenz","Bildungskarenz"],
["2026-04-23","Wohnschirm","Wohnschirm"],
["2025-12-11","Gesundheitsreformfonds","Gesundheitsreformfonds"],
["2026-03-25","Medienfreiheitsgesetz","(Medienfreiheitsgesetz OR Politische-Werbung-Gesetz)"],
["2026-11-18","Zustellförderung","(Zustellförderung OR Medienpaket)"]];
const f=d=>d.replace(/-/g,"");
const add=(d,n)=>{const x=new Date(d+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{for(const [d,n,q] of Q){
 const s=f(add(d,-30))+"000000",e=f(add(d,3))+"235959";
 const u="https://api.gdeltproject.org/api/v2/doc/doc?query="+encodeURIComponent(q+" sourcecountry:AU")+"&mode=artlist&maxrecords=250&format=json&startdatetime="+s+"&enddatetime="+e;
 let out="ERR";
 for(let k=0;k<3;k++){try{const r=await fetch(u);const t=await r.text();if(r.status===429){await sl(8000);continue}
   try{const j=JSON.parse(t);const a=j.articles||[];const dom={};a.forEach(x=>dom[x.domain]=(dom[x.domain]||0)+1);out=a.length+" Artikel | "+Object.entries(dom).sort((x,y)=>y[1]-x[1]).slice(0,4).map(x=>x.join(":")).join(", ")}catch(_){out="status "+r.status+" "+t.slice(0,80)}break}catch(x){out="ERR "+x.message;break}}
 console.log("## "+d+" | "+n+" | "+out);await sl(6000);}})();
