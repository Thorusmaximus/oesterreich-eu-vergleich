const urls = process.argv.slice(2);
(async () => {
  for (const u of urls) {
    const r = await fetch(u + "?json=true", { headers: { "Accept": "application/json" } });
    console.log("\n" + u, "HTTP", r.status, r.headers.get("content-type"));
    const t = await r.text(); console.log("Länge", t.length);
    let j; try { j = JSON.parse(t); } catch { console.log(t.slice(0, 300)); continue; }
    console.log("Top-Keys:", Object.keys(j).join(", "));
    const walk = (o, p, d) => { if (d > 4 || o == null) return; if (typeof o === "object") for (const [k, v] of Object.entries(o)) { if (/stellungnahm|begutacht|ME_|SNME|vorparl|verkn|ministerial/i.test(k) || (typeof v === "string" && /Stellungnahm|Ministerialentwurf/i.test(v))) console.log("  ", p + "." + k, typeof v === "string" ? v.slice(0, 120) : JSON.stringify(v).slice(0, 160)); walk(v, p + "." + k, d + 1); } };
    walk(j, "", 0);
  }
})();
