const base="https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD/.TAX_REV.S13.T_1100+T_2000+T_3000._T.PT_B1GQ.A?startPeriod=";
(async()=>{ for (const sp of ["2022","2020"]) for (const ua of [null,"Mozilla/5.0"]) {
  const h={Accept:"application/vnd.sdmx.data+csv"}; if(ua) h["User-Agent"]=ua;
  try{ const r=await fetch(base+sp,{headers:h}); const t=await r.text(); console.log("DIAG",sp,ua,r.status,t.length,t.slice(0,120).replace(/\n/g," ")); }catch(e){console.log("DIAG",sp,ua,"ERR",e.message);} } })();
