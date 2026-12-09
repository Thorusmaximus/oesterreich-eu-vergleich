const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const EU="AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SK SI".split(" ");
async function es(n,c,f){try{const r=await fetch(B+c+"?format=JSON&lang=EN&"+f);const j=await r.json();const g=j.dimension.geo.category,t=j.dimension.time.category;const nt=Object.keys(t.index).length;const per={};
 Object.keys(g.index).forEach(k=>{if(!EU.includes(k))return;for(const tt of Object.keys(t.index)){const v=j.value[g.index[k]*nt+t.index[tt]];if(v!=null){per[tt]=per[tt]||{};per[tt][k]=v}}});
 console.log("##",n,Object.keys(per).map(y=>y+": "+Object.keys(per[y]).length+" Länder, AT="+per[y].AT).join(" | "))}catch(e){console.log("##",n,"ERR",e.message)}}
async function wb(ind){for(const u of ["https://api.worldbank.org/v2/country/AUT;DEU;FRA/indicator/"+ind+"?format=json&date=2023:2024&source=3","https://api.worldbank.org/v2/country/AUT/indicator/"+ind+"?format=json"]){try{const r=await fetch(u);const t=await r.text();console.log("## WB",ind,r.status,t.slice(0,300).replace(/\s+/g," "))}catch(e){console.log("## WB",ind,"ERR",e.message)}}}
(async()=>{
await es("CPI","sdg_16_50","unit=SC&lastTimePeriod=3");
await es("PISA Lesen niedrig","educ_outc_pisa","levels=LOW&field=READ&sex=T&unit=PC&lastTimePeriod=3");
await es("PISA Mathe niedrig","educ_outc_pisa","levels=LOW&field=EF461&sex=T&unit=PC&lastTimePeriod=3");
await es("Lebenszufriedenheit","ilc_pw01","statinfo=AVG&unit=RTG&isced11=TOTAL&life_sat=LIFE&sex=T&age=Y_GE16&lastTimePeriod=3");
await es("Wohnungsbau-Genehmigungen","sts_cobp_a","indic_bt=BPRM_DW&cpa2_1=CPA_F41001&unit=THS&s_adj=NSA&lastTimePeriod=3");
await wb("RL.EST");
})();
