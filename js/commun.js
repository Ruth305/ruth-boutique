// Code partagé par toutes les pages
const db = CONFIG.supabaseUrl ? supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseCle) : null;
const $ = (s) => document.querySelector(s);
// Empêche qu'un texte saisi soit exécuté comme du code
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} };

// En-tête, pied de page et thème
document.body.insertAdjacentHTML("afterbegin", `<header class="entete"><a class="marque" href="index.html">Ruth Accessoires et Boutiques</a>
<nav><a href="index.html">Accueil</a><a href="boutique.html">Boutique</a><a href="panier.html">Panier</a><a href="apropos.html">À propos</a><a href="contact.html">Contact</a></nav>
<button id="theme" type="button"></button></header>`);
document.body.insertAdjacentHTML("beforeend", `<footer>WhatsApp +509 3940 5178. <a href="admin.html">Administration</a></footer>`);
function appliquer(theme) {
  document.documentElement.dataset.theme = theme;
  $("#theme").textContent = theme === "sombre" ? "Mode clair" : "Mode sombre";
  ecrire("theme", theme);
}
appliquer(lire("theme", "clair"));
$("#theme").onclick = () => appliquer(document.documentElement.dataset.theme === "sombre" ? "clair" : "sombre");

// Envoi d'un e-mail avec EmailJS. Renvoie false en cas d'échec.
async function envoyer(modele, donnees) {
  try { await emailjs.send(CONFIG.emailService, modele, donnees, { publicKey: CONFIG.emailCle }); return true; }
  catch { return false; }
}

const contact = $("form#contact");
if (contact) contact.onsubmit = async (e) => {
  e.preventDefault();
  const ok = await envoyer(CONFIG.modeleContact, Object.fromEntries(new FormData(contact)));
  alert(ok ? "Message envoyé." : "Envoi impossible. Écrivez-nous sur WhatsApp.");
  if (ok) contact.reset();
};
