(async () => {
  for (const u of process.argv.slice(2)) {
    const r = await fetch(u + "?json=true", { headers: { Accept: "application/json" } });
    const j = await r.json(); const c = j.content;
    console.log("\n=== " + u);
    console.log("content keys:", Object.keys(c).join(", "));
    const st = c.statements; console.log("statements keys:", st && Object.keys(st).join(", "));
    console.log("statements JSON:", JSON.stringify(st).slice(0, 1800));
    for (const k of Object.keys(c)) { const s = JSON.stringify(c[k]); const m = s.match(/Ministerialentw[^"]{0,100}|ME_\d+|\/ME\/[^"]{0,40}/g); if (m) console.log("  ME-Hinweis in", k, ":", [...new Set(m)].slice(0, 5).join(" || ")); }
    console.log("Verlauf-Keys:", c.progress ? Object.keys(c.progress).join(", ") : "-");
  }
})();
