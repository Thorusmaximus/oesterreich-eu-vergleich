const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
async function q(ds,f){ try{ const r=await fetch(`${B}${ds}?format=JSON&lang=EN&${f}`); if(!r.ok){console.log(ds,"HTTP",r.status);return;} const j=await r.json(); const geo=j.dimension.geo.category.index, time=j.dimension.time.category.index; const dims=j.id, sz=j.size; console.log(ds,"dims",dims.join(","),"sizes",sz.join(","),"values",Object.keys(j.value).length);
  const gi=geo["AT"], out=[]; const times=Object.keys(time); for(const t of times){ const idx=dims.map((d,k)=>d==="geo"?gi:d==="time"?time[t]:0); let pos=0,mul=1; for(let k=dims.length-1;k>=0;k--){pos+=idx[k]*mul;mul*=sz[k];} if(j.value[pos]!=null) out.push(t+"="+j.value[pos]); } console.log(" AT",out.slice(-14).join(" ")); }catch(e){console.log(ds,"ERR",e.message);} }
(async()=>{
 await q("migr_asypenctza","citizen=TOTAL&sex=T&age=TOTAL&unit=PER&sinceTimePeriod=2019");
 await q("migr_asypenctzm","citizen=TOTAL&sex=T&age=TOTAL&unit=PER&sinceTimePeriod=2025-01&geo=AT");
 await q("migr_asyappctza","citizen=TOTAL&sex=T&age=TOTAL&applicant=TOTAL&unit=PER&sinceTimePeriod=2019");
 await q("migr_asyappctzm","citizen=TOTAL&sex=T&age=TOTAL&applicant=TOTAL&unit=PER&sinceTimePeriod=2025-01&geo=AT");
})();
