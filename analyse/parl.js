(async () => {
  const u = "https://www.parlament.gv.at/gegenstand/XXVIII/I/67";
  const j = await (await fetch(u + "?json=true", { headers: { Accept: "application/json" } })).json(); const c = j.content;
  console.log("title:", c.title, "| vhg_fertig:", c.vhg_fertig, "| statementsstate:", JSON.stringify(c.statementsstate).slice(0, 200));
  console.log("process:", JSON.stringify(c.process).slice(0, 700));
  console.log("progress:", JSON.stringify(c.progress).slice(0, 1500));
  console.log("history_ind:", JSON.stringify(c.history_ind).slice(0, 300), "| correspondence:", JSON.stringify(c.correspondence).slice(0, 300));
  const all = JSON.stringify(c); const m = all.match(/\/gegenstand\/[A-Z]+\/ME\/\d+|\/PAKT\/VHG\/[A-Z]+\/ME\/[A-Z_0-9]+/g); console.log("ME-Links:", m ? [...new Set(m)].join(", ") : "keine");
  for (const [name, body] of [["RV", { BEZUG_GP_CODE: ["XXVIII"], BEZUG_ITYP: ["I"], BEZUG_INR: [67] }]]) {
    const r = await fetch("https://www.parlament.gv.at/Filter/api/filter/data/142?js=eval&showAll=true&export=true", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
    const t = await r.text(); console.log("Filter", name, "HTTP", r.status, "Länge", t.length, t.slice(0, 500));
  }
})();
