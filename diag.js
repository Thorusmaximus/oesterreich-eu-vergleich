const T=async(n,u)=>{try{const r=await fetch(u,{headers:{"User-Agent":"regierungstracker-diag/1.0 (github.com/Thorusmaximus)"}});const t=await r.text();console.log("##",n,r.status,t.length,"|",t.replace(/\s+/g," ").slice(0,350))}catch(e){console.log("##",n,"ERR",e.message)}};
(async()=>{
await T("wiki-pageviews","https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/de.wikipedia/all-access/user/Bildungskarenz/monthly/20250101/20251201");
await T("gdelt","https://api.gdeltproject.org/api/v2/doc/doc?query=Bildungskarenz%20sourcecountry:AU&mode=timelinevol&format=json&timespan=12months");
await T("parlament-ME","https://www.parlament.gv.at/recherchieren/gegenstaende/?GP=XXVIII&VHG=ME");
await T("parlament-RV","https://www.parlament.gv.at/gegenstand/XXVIII/I/1");
await T("parlament-stellungnahmen","https://www.parlament.gv.at/gegenstand/XXVIII/ME/1?selectedStage=100");
await T("trends","https://trends.google.com/trends/api/explore?hl=de&tz=-60&req=%7B%7D");
await T("apa-ots","https://www.ots.at/");
})();
