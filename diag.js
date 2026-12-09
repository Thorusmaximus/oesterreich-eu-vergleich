const B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const L=[
 ["ilc_caindform25","geo=AT&lastTimePeriod=1"],
 ["hlth_silc_08","geo=AT&lastTimePeriod=1&age=Y_GE16&sex=T"],
 ["ilc_lvho02","geo=AT&lastTimePeriod=1"],
 ["ilc_lvho01","geo=AT&lastTimePeriod=1"],
 ["ilc_mded01","geo=AT&lastTimePeriod=1"],
 ["hlth_ehis_pn1e","geo=AT&lastTimePeriod=1"],
 ["ilc_hch11","geo=AT&lastTimePeriod=1"]
];
(async()=>{for(const [d,q] of L){
 try{const r=await fetch(B+d+"?format=JSON&lang=EN&"+q);const j=await r.json();
  console.log("=== "+d+" status "+r.status);
  if(!j.id){console.log(JSON.stringify(j).slice(0,300));continue;}
  j.id.forEach((k,i)=>{const c=j.dimension[k].category;const ix=Object.keys(c.index);console.log(k+" ("+j.size[i]+"): "+ix.slice(0,40).map(x=>x+"="+((c.label||{})[x]||"")).join(" | "));});
  console.log("values:",JSON.stringify(j.value).slice(0,400));
 }catch(e){console.log(d,"ERR",e.message);}
}})();
