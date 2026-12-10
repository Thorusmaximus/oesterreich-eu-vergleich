const UA={"User-Agent":"regierungstracker-diag/1.0 (https://github.com/Thorusmaximus/oesterreich-eu-vergleich)"};
const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const EU="AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SK SI".split(" ");
const sl=ms=>new Promise(r=>setTimeout(r,ms));
async function dims(c,f){try{const r=await fetch(B+c+"?format=JSON&lang=EN&geo=AT&lastTimePeriod=1"+(f||""));if(!r.ok){console.log("## DIM",c,r.status);return}const j=await r.json();console.log("## DIM",c,"|",j.label,"|",j.id.map((k,i)=>k+":"+j.size[i]).join(" "));for(const k of j.id){if(["freq","geo","time"].includes(k))continue;const cat=j.dimension[k].category;console.log("    ",k,Object.keys(cat.index).slice(0,30).map(x=>x+"="+String(cat.label[x]).slice(0,40)).join(" | "))}}catch(e){console.log("## DIM",c,"ERR",e.message)}}
async function cov(n,c,f){try{const r=await fetch(B+c+"?format=JSON&lang=EN&"+f);const t=await r.text();if(!r.ok){console.log("## COV",n,r.status,t.slice(0,120));return}const j=JSON.parse(t);const g=j.dimension.geo.category,tm=j.dimension.time.category;const nt=Object.keys(tm.index).length;const per={};Object.keys(g.index).forEach(k=>{if(!EU.includes(k))return;for(const tt of Object.keys(tm.index)){const v=j.value[g.index[k]*nt+tm.index[tt]];if(v!=null){per[tt]=per[tt]||{};per[tt][k]=v}}});console.log("## COV",n,j.id.map((k,i)=>k+":"+j.size[i]).join(" "),"|",Object.keys(per).map(y=>y+": "+Object.keys(per[y]).length+" L, AT="+per[y].AT).join(" | "))}catch(e){console.log("## COV",n,"ERR",e.message)}}
(async()=>{
await cov("Genehmigungen Wohnungen THS gesamt","sts_cobp_a","indic_bt=BPRM_DW&cpa2_1=CPA_F41001&unit=THS&s_adj=NSA&lastTimePeriod=4");
await cov("Genehmigungen Wohnungen THS Gebäude gesamt","sts_cobp_a","indic_bt=BPRM_DW&cpa2_1=CPA_F41001_41002&unit=THS&s_adj=NSA&lastTimePeriod=4");
await cov("Genehmigungen m2 Wohngebäude MIO_M2","sts_cobp_a","indic_bt=BPRM_SQM&cpa2_1=CPA_F41001&unit=MIO_M2&s_adj=NSA&lastTimePeriod=4");
await cov("Wohnbauinvestitionen PC_GDP","nama_10_an6","asset10=N111G&unit=PC_GDP&lastTimePeriod=4");
await cov("Bevölkerung (Nenner)","demo_gind","indic_de=AVG&lastTimePeriod=2");
})();
