let panier = lire("panier", []);
const total = () => panier.reduce((s, l) => s + l.prix * l.qte, 0);
function afficher() {
  $("#panier").innerHTML = panier.length
    ? panier.map((l, i) => `<p class="ligne">${esc(l.nom)} × ${l.qte} : ${l.prix * l.qte} HTG <button data-i="${i}">Retirer</button></p>`).join("") + `<h3>Total : ${total()} HTG</h3>`
    : "<p>Votre panier est vide.</p>";
}
$("#panier").onclick = (e) => {
  if (e.target.dataset.i === undefined) return;
  panier.splice(e.target.dataset.i, 1);
  ecrire("panier", panier);
  afficher();
};
$("#commande").onsubmit = async (e) => {
  e.preventDefault();
  if (!panier.length) return alert("Votre panier est vide.");
  if (!db) return alert("Configurez Supabase pour commander (voir LISEZMOI.md).");
  const bouton = e.target.querySelector("button");
  bouton.disabled = true;
  const c = { ...Object.fromEntries(new FormData(e.target)), id: crypto.randomUUID(), articles: panier, total: total() };
  const { error } = await db.from("commandes").insert(c);
  bouton.disabled = false;
  if (error) return alert("La commande n'a pas été enregistrée. Réessayez.");
  const ok = await envoyer(CONFIG.modeleCommande, { nom: c.nom, email: c.email, statut: "reçue", numero: c.id.slice(0, 8), total: c.total });
  panier = [];
  ecrire("panier", panier);
  afficher();
  e.target.reset();
  alert("Commande reçue." + (ok ? " Un e-mail vous a été envoyé." : " L'e-mail n'a pas pu être envoyé."));
};
afficher();
