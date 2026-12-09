const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const EU="AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SK SI".split(" ");
async function es(c,extra){try{const r=await fetch(B+c+"?format=JSON&lang=EN&lastTimePeriod=3"+(extra||""));const t=await r.text();if(!r.ok){console.log("##",c,r.status);return}
 const j=JSON.parse(t);console.log("##",c,"|",j.label,"|",j.id.map((k,i)=>k+":"+j.size[i]).join(" "));
 for(const k of j.id){if(["freq","geo"].includes(k))continue;const cat=j.dimension[k].category;console.log("    ",k,Object.keys(cat.index).slice(0,14).map(x=>x+"="+String(cat.label[x]).slice(0,30)).join(" | "))}
 console.log("    geo:",Object.keys(j.dimension.geo.category.index).length,"Länder; time:",Object.keys(j.dimension.time.category.index).join(","))}catch(e){console.log("##",c,"ERR",e.message)}}
async function wb(ind){try{const u="https://api.worldbank.org/v2/country/"+EU.map(x=>x==="GR"?"GRC":x).join(";")+"/indicator/"+ind+"?format=json&per_page=500&date=2022:2025&source=3";const r=await fetch(u);const j=await r.json();const rows=(j[1]||[]).filter(x=>x.value!=null);const yrs={};rows.forEach(x=>{yrs[x.date]=(yrs[x.date]||0)+1});const at=rows.filter(x=>x.countryiso3code==="AUT").map(x=>x.date+"="+x.value.toFixed(2));console.log("## WB",ind,"|",j[0].total,"rows | Länder je Jahr:",JSON.stringify(yrs),"| AT:",at.join(" "),"|",(rows[0]||{}).indicator&&rows[0].indicator.value)}catch(e){console.log("## WB",ind,"ERR",e.message)}}
(async()=>{
for(const c of ["sdg_16_50","sdg_16_30","sdg_04_40","educ_outc_pisa","ilc_pw01","sdg_16_xx"]) await es(c);
await es("sts_cobp_a","&geo=AT&indic_bt=BPRM_DW&cpa2_1=CPA_F41001&unit=THS&s_adj=NSA");
for(const i of ["RL.EST","CC.EST","GE.EST","VA.EST","RQ.EST"]) await wb(i);
})();
