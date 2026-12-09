const C="AUT;BEL;BGR;CYP;CZE;DEU;DNK;EST;ESP;FIN;FRA;GRC;HRV;HUN;IRL;ITA;LTU;LUX;LVA;MLT;NLD;POL;PRT;ROU;SWE;SVK;SVN";
(async()=>{
for(const ind of ["GOV_WGI_RL.EST","GOV_WGI_CC.EST","GOV_WGI_VA.EST","GOV_WGI_GE.EST"]){
 try{const r=await fetch("https://api.worldbank.org/v2/country/"+C+"/indicator/"+ind+"?format=json&per_page=500&date=2021:2025&source=3");const j=await r.json();
  if(!j[1]){console.log("## WB",ind,JSON.stringify(j).slice(0,250));continue}
  const rows=j[1].filter(x=>x.value!=null);const y={};rows.forEach(x=>{y[x.date]=y[x.date]||{};y[x.date][x.countryiso3code]=x.value});
  console.log("## WB",ind,j[1][0].indicator.value,"|",Object.keys(y).sort().map(d=>d+": "+Object.keys(y[d]).length+" Länder, AT="+(y[d].AUT!=null?y[d].AUT.toFixed(2):"-")).join(" | "))}catch(e){console.log("## WB",ind,"ERR",e.message)}}
try{const r=await fetch("https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sts_cobp_a?format=JSON&lang=EN&geo=AT&geo=DE&geo=FR&indic_bt=BPRM_DW&cpa2_1=CPA_F41001&unit=THS&s_adj=NSA&lastTimePeriod=5");const t=await r.text();console.log("## NEUBAU",r.status,t.slice(0,600))}catch(e){console.log("## NEUBAU ERR",e.message)}
})();
