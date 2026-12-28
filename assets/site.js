// Inscriptions par ville : Web3Forms envoie chaque inscription à contact@ (clé publique, faite pour être dans le code).
var W3F_KEY = "a4f6ae0e-dc1d-4ea9-b04a-1de9e9daf871";
// D’où vient la visite : envoyé seulement avec une inscription, rien n’est gardé sur l’appareil.
var ORIGINE = (function () {
  var q = new URLSearchParams(location.search);
  var s = ((q.get("de") || q.get("utm_source") || "") + " " + document.referrer).toLowerCase();
  if (/^ami\b/.test(s)) return "ami";
  if (/^(ig|instagram)\b|instagram\.com/.test(s)) return "instagram";
  if (/^recherche\b|google\.|bing\.|duckduckgo|ecosia|qwant/.test(s)) return "recherche";
  if (/^(fb|facebook)\b|facebook\.com/.test(s)) return "facebook";
  if (/^autre\b/.test(s) || (document.referrer && document.referrer.indexOf(location.origin) !== 0)) return "autre";
  return "direct";
})();
if (ORIGINE !== "direct") document.querySelectorAll('.city-name a, .chips a, .foot-cities a, .crumb a').forEach(function (a) {
  if (a.pathname) a.search = "?de=" + ORIGINE;
});
document.querySelectorAll(".notify").forEach(function (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var propose = form.classList.contains("propose");
    var city = form.dataset.city || (form.ville && form.ville.value.trim());
    var btn = form.querySelector("button");
    if (form.botcheck && form.botcheck.checked) return;
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "…";
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: W3F_KEY,
        subject: (propose ? "Ville proposée — " : "Prévenez-moi — ") + city,
        from_name: "Site Sans Gluten Festival",
        ville: city,
        page: location.pathname,
        origine: ORIGINE,
        email: form.email.value.trim()
      })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.success) throw new Error(res.message);
      var done = document.createElement("p");
      done.className = "notify-done";
      done.setAttribute("role", "status");
      done.textContent = propose
        ? "Merci ! On note " + city + ", et on vous écrit si on y va."
        : "C’est noté ! On vous écrit dès qu’il y a une date à " + city + ". Pour y arriver plus vite, envoyez la page à quelqu’un qui lit les étiquettes.";
      var share = form.parentNode.querySelector(".share");
      if (share && !propose) {
        share.hidden = false;
        share.classList.add("share-big");
        share.lastChild.textContent = "Envoyer à un ami";
      }
      var lead = form.parentNode.querySelector(".lead");
      if (lead) lead.remove();
      form.replaceWith(done);
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = label;
      var err = form.querySelector(".notify-err") || document.createElement("span");
      err.className = "notify-err";
      err.setAttribute("role", "alert");
      err.textContent = "L’envoi n’a pas marché. Réessayez, ou écrivez à contact@sansglutenfestival.fr";
      form.appendChild(err);
    });
  });
});

// « Prévenir un ami » : feuille de partage du téléphone si elle existe, sinon WhatsApp
document.querySelectorAll(".share").forEach(function (a) {
  a.addEventListener("click", function (e) {
    if (!navigator.share) return;
    e.preventDefault();
    navigator.share({ title: "Sans Gluten Festival", text: a.dataset.text.replace(a.dataset.url, "").trim(), url: a.dataset.url }).catch(function () {});
  });
});

// Bingo : tout se passe sur l'appareil, aucune réponse n'est envoyée ni gardée.
(function () {
  var cases = document.querySelectorAll(".case");
  if (!cases.length) return;
  var share = document.querySelector(".score .share");
  cases.forEach(function (c) {
    c.addEventListener("click", function () {
      c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true");
      var n = document.querySelectorAll('.case[aria-pressed="true"]').length;
      document.querySelector(".score .n").textContent = n;
      document.querySelector(".score .mot").textContent = !n ? "Cochez ce que vous avez déjà entendu."
        : n < 4 ? "Gardez vos amis. Ils sont rares."
        : n < 7 ? "Vous connaissez la salade par son prénom."
        : n < 9 ? "Bingo\u00a0! Vous avez gagné une compote. Non, même pas."
        : "9 sur 9. Carton plein. Sans gluten, le carton.";
      share.dataset.text = "J’ai fait " + n + "/9 au bingo du sans gluten. Et vous, vous en avez dit combien\u00a0? " + share.dataset.url;
      share.href = "https://wa.me/?text=" + encodeURIComponent(share.dataset.text);
    });
  });
})();
