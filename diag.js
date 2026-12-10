const UA={"User-Agent":"regierungstracker-diag/1.0 (https://github.com/Thorusmaximus/oesterreich-eu-vergleich)"};
const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const EU="AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SK SI".split(" ");
const sl=ms=>new Promise(r=>setTimeout(r,ms));
async function dims(c,f){try{const r=await fetch(B+c+"?format=JSON&lang=EN&geo=AT&lastTimePeriod=1"+(f||""));if(!r.ok){console.log("## DIM",c,r.status);return}const j=await r.json();console.log("## DIM",c,"|",j.label,"|",j.id.map((k,i)=>k+":"+j.size[i]).join(" "));for(const k of j.id){if(["freq","geo","time"].includes(k))continue;const cat=j.dimension[k].category;console.log("    ",k,Object.keys(cat.index).slice(0,30).map(x=>x+"="+String(cat.label[x]).slice(0,40)).join(" | "))}}catch(e){console.log("## DIM",c,"ERR",e.message)}}
async function cov(n,c,f){try{const r=await fetch(B+c+"?format=JSON&lang=EN&"+f);const t=await r.text();if(!r.ok){console.log("## COV",n,r.status,t.slice(0,120));return}const j=JSON.parse(t);const g=j.dimension.geo.category,tm=j.dimension.time.category;const nt=Object.keys(tm.index).length;const per={};Object.keys(g.index).forEach(k=>{if(!EU.includes(k))return;for(const tt of Object.keys(tm.index)){const v=j.value[g.index[k]*nt+tm.index[tt]];if(v!=null){per[tt]=per[tt]||{};per[tt][k]=v}}});console.log("## COV",n,j.id.map((k,i)=>k+":"+j.size[i]).join(" "),"|",Object.keys(per).map(y=>y+": "+Object.keys(per[y]).length+" L, AT="+per[y].AT).join(" | "))}catch(e){console.log("## COV",n,"ERR",e.message)}}
const Q=[["2026-10","Versorgungssicherheit Gewerbeordnung"],["2026-09","Dürrehilfe"],["2026-07","Doppelbudget Österreich"],["2026-05","Mehrwertsteuer Österreich"],["2026-05","Familiennachzug Österreich"],["2025-12","Kopftuchverbot Österreich"],["2025-10","Pensionsanpassung Österreich"],["2025-07","Staatstrojaner Österreich"],["2025-06","Doppelbudget Österreich 2025"],["2025-03","Bildungskarenz"],["2026-04","Wohnschirm"],["2026-03","Medienfreiheitsgesetz"]];
(async()=>{
await dims("sts_cobp_a");await dims("sts_cobp_q");await dims("nama_10_an6");
await cov("Baugenehmigungen Wohnungen (Anzahl)","sts_cobp_a","indic_bt=BPNDW&cpa2_1=CPA_F41001&unit=I15&s_adj=NSA&lastTimePeriod=3");
await cov("Wohnbau-Investitionen % BIP","nama_10_an6","asset10=N111G&na_item=P51G&unit=CP_MEUR&lastTimePeriod=3");
await cov("Wohnbauinvestitionen2","nama_10_an6","asset10=N111G&unit=CP_MEUR&lastTimePeriod=3");
for(const [m,q] of Q){try{
 const s=await(await fetch("https://de.wikipedia.org/w/api.php?action=query&list=search&srsearch="+encodeURIComponent(q)+"&srlimit=1&format=json",{headers:UA})).json();const t=s.query.search[0]&&s.query.search[0].title;
 if(!t){console.log("## WIKI",m,q,"kein Artikel");continue}
 const a=m.replace("-","")+"01",y=+m.slice(0,4),mo=+m.slice(5);const e=new Date(Date.UTC(y,mo,1)).toISOString().slice(0,10).replace(/-/g,"");const s0=new Date(Date.UTC(y,mo-4,1)).toISOString().slice(0,10).replace(/-/g,"");
 const r=await fetch("https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/de.wikipedia/all-access/user/"+encodeURIComponent(t.replace(/ /g,"_"))+"/monthly/"+s0+"/"+e,{headers:UA});const j=await r.json();
 console.log("## WIKI",m,q,"->",t,"|",(j.items||[]).map(x=>x.timestamp.slice(0,6)+"="+x.views).join(" "));
 }catch(e){console.log("## WIKI",m,q,"ERR",e.message)}await sl(300)}
})();
