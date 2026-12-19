/* Sprachauswahl Deutsch/Englisch.
   Die Seite wird auf Deutsch erzeugt. Für Englisch werden Texte nach dem Aufbau der Seite übersetzt
   (Wörterbuch + Regeln für wiederkehrende Satzmuster). Lange Erklärtexte sind noch deutsch (Stufe 2). */
(function(){
  var L = "de";
  try { var q = /[?&]lang=(de|en)/.exec(location.search); if(q){ localStorage.setItem("lang", q[1]); L = q[1]; } else { L = localStorage.getItem("lang") || "de"; } } catch(e){}
  if(L !== "en") L = "de";
  window.LANG = L;
  document.documentElement.lang = L;

  // Umschalter
  var bauSchalter = function(){
    if(document.getElementById("langsw")) return;
    var b = document.createElement("div"); b.id = "langsw"; b.className = "langsw"; b.setAttribute("role", "group"); b.setAttribute("aria-label", L==="en" ? "Language" : "Sprache");
    var AT = '<svg class="flg" viewBox="0 0 18 18" aria-hidden="true"><defs><clipPath id="fc1"><circle cx="9" cy="9" r="9"/></clipPath></defs><g clip-path="url(#fc1)"><rect width="18" height="18" fill="#fff"/><rect width="18" height="6" fill="#ed2939"/><rect y="12" width="18" height="6" fill="#ed2939"/></g></svg>';
    var GB = '<svg class="flg" viewBox="0 0 18 18" aria-hidden="true"><defs><clipPath id="fc2"><circle cx="9" cy="9" r="9"/></clipPath></defs><g clip-path="url(#fc2)"><rect width="18" height="18" fill="#039"/><circle cx="9.00" cy="4.00" r="0.9" fill="#fc0"/><circle cx="11.50" cy="4.67" r="0.9" fill="#fc0"/><circle cx="13.33" cy="6.50" r="0.9" fill="#fc0"/><circle cx="14.00" cy="9.00" r="0.9" fill="#fc0"/><circle cx="13.33" cy="11.50" r="0.9" fill="#fc0"/><circle cx="11.50" cy="13.33" r="0.9" fill="#fc0"/><circle cx="9.00" cy="14.00" r="0.9" fill="#fc0"/><circle cx="6.50" cy="13.33" r="0.9" fill="#fc0"/><circle cx="4.67" cy="11.50" r="0.9" fill="#fc0"/><circle cx="4.00" cy="9.00" r="0.9" fill="#fc0"/><circle cx="4.67" cy="6.50" r="0.9" fill="#fc0"/><circle cx="6.50" cy="4.67" r="0.9" fill="#fc0"/></g></svg>';
    b.innerHTML = '<button type="button" data-l="de" aria-pressed="'+(L==="de")+'" title="Deutsch">'+AT+'<span>DE</span></button><button type="button" data-l="en" aria-pressed="'+(L==="en")+'" title="English (EU)">'+GB+'<span>EN</span></button>';
    b.addEventListener("click", function(e){ var t = e.target.closest("button"); if(!t) return; var l = t.getAttribute("data-l"); if(l === L) return; try { localStorage.setItem("lang", l); } catch(x){} var u = location.href.replace(/([?&])lang=(de|en)&?/, "$1").replace(/[?&]$/, ""); location.href = u; });
    document.body.appendChild(b);
  };
  if(document.body) bauSchalter(); else document.addEventListener("DOMContentLoaded", bauSchalter);
  if(L !== "en") return;
  // Die englischen Texte (Wörterbuch, Regeln) stehen in i18n-en.js und werden nur für Englisch geladen
  var cs = document.currentScript, u = cs && cs.src ? cs.src.replace(/i18n\.js/, "i18n-en.js") : "i18n-en.js";
  document.write('<script src="' + u + '"><\/script>');
})();
