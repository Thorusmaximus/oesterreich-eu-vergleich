/* Zuordnung Gesetzesbeschluss → berührte Kennzahlen.
   Rein nach Stichwörtern im Titel (kein Urteil über Wirkung oder Qualität). Regeln hier ändern, sie gelten sofort für alle Beschlüsse.
   Jede Regel: [Muster im Titel (klein geschrieben), Kennzahl-IDs]. */
window.VERKNUEPFUNG_REGELN = [
  [/bundesfinanzgesetz|bundesvoranschlag|bundesfinanzrahmen|budgetbegleit|budgetprovisorium|bundeshaushaltsgesetz|bundesrechnungsabschluss|fiskalrat/, ["defizit","schulden","staatsquote"]],
  [/pensionsgesetz|pensionsantritt/, ["pensionsausgaben","ersatzquote","erwerbsdauer"]],
  [/asylgesetz|fremdenpolizei|aufenthaltsgesetz|niederlassungs|ausländerbeschäftigung/, ["asyl","asylOffen","nettozuwanderung"]],
  [/erneuerbaren-ausbau|ökostrom/, ["erneuerbare"]],
  [/elektrizität|strompreis|stromkosten|anstieg der strom/, ["strompreis","strompreis-industrie"]],
  [/mineralöl|kraftstoffe/, ["benzin","diesel","heizoel"]],
  [/mietrecht|mieten-wertsicherung|richtwert|wohnkosten/, ["mieten","wohnkosten"]],
  [/preisgesetz|preisauszeichnung|preise für sachgüter|preissenkung/, ["inflation"]],
  [/arbeitsmarktservice|arbeitsmarktpolitik|arbeitslosenversicherung|tourismusbeschäftigten/, ["arbeitslosigkeit","langzeitAL","beschaeftigung"]],
  [/universitätsgesetz|fachhochschul|hochschulgesetz/, ["hochschulabschluss"]],
  [/pflichtschulabschluss|schulpflicht/, ["schulabbrecher","sekundarabschluss"]],
  [/bildungsinvestition/, ["ausgabenBildung"]],
  [/ärztegesetz/, ["aerzte"]],
  [/einkommensteuer|lohnsteuer|dienstgeberabgabe/, ["abgabenquote","abgabenArbeit"]],
  [/körperschaftsteuer|umsatzsteuer|grunderwerbsteuer|verbrauchsteuer|elektrizitätsabgabe/, ["abgabenquote"]],
  [/strafvollzug/, ["gefaengnis"]],
  [/geldwäsche|wirtschaftliche eigentümer|kontenregister/, ["geldwaesche"]],
  [/finanzierung politischer parteien|klubfinanzierung/, ["parteifoerderung"]],
  [/straßenverkehrsordnung|führerscheingesetz/, ["verkehrstote"]],
  [/hochleistungsstrecken|eisenbahn/, ["bahn","oepnv"]],
  [/bundesstraßen/, ["autobahn"]],
  [/investitionsprämie/, ["unternehmensinvestitionen"]],
  [/börsegesetz|kapitalmarktgesetz|investmentfonds|wertpapieraufsicht/, ["kapitalmarkt","aktionaersquote"]],
  [/restrukturierungsordnung|insolvenz/, ["insolvenzen","insolvenzenEU"]]
];
window.verknuepft = function(b){
  if(b.__vk) return b.__vk; var t=String(b.t||"").toLowerCase(), r=[];
  window.VERKNUEPFUNG_REGELN.forEach(function(x){ if(x[0].test(t)) x[1].forEach(function(id){ if(r.indexOf(id)<0) r.push(id); }); });
  return (b.__vk=r);
};

// Welches Stichwort im Titel hat die Zuordnung ausgelöst (für die Anzeige)
window.verknuepftStichwort = function(b){
  var t=String(b.t||"").toLowerCase(), r=[];
  window.VERKNUEPFUNG_REGELN.forEach(function(x){ var m=t.match(x[0]); if(m && r.indexOf(m[0])<0) r.push(m[0]); });
  return r;
};
