const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
(async()=>{
for(const c of ["isoc_ciegi_ac","isoc_ciegi_ac_s"]){try{
 const r=await fetch(B+c+"?format=JSON&lang=EN&geo=AT&unit=PC_IND&ind_type=IND_TOTAL");
 if(!r.ok){console.log(c,r.status);continue}
 const j=await r.json();const ids=j.id,sz=j.size;console.log("##",c,ids.join(","),sz.join(","));
 const ind=j.dimension.indic_is,tm=j.dimension.time;
 const ik=Object.keys(ind.category.index),tk=Object.keys(tm.category.index);
 const pos={};ids.forEach((k,i)=>pos[k]=i);
 for(const k of ik){const yrs=[];tk.forEach(t=>{ // index calc
   let idx=0,mul=1;for(let d=ids.length-1;d>=0;d--){const k2=ids[d];const ci=k2==="indic_is"?ind.category.index[k]:k2==="time"?tm.category.index[t]:0;idx+=ci*mul;mul*=sz[d];}
   if(j.value[idx]!=null)yrs.push(t+"="+Number(j.value[idx]).toFixed(1));});
  console.log(k,"|",ind.category.label[k].slice(0,90),"|",yrs.join(" "));}
}catch(e){console.log(c,"ERR",e.message)}}
})();
