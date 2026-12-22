const STATUTS = ["reçue", "confirmée", "en préparation", "en livraison", "livrée", "annulée"];
let produits = [], commandes = [];
const f = $("form#produit");

async function charger() {
  const { data: { session } } = await db.auth.getSession();
  $("#connexion").hidden = !!session;
  $("#espace").hidden = !session;
  if (!session) return;
  produits = (await db.from("produits").select("*").order("cree", { ascending: false })).data || [];
  commandes = (await db.from("commandes").select("*").order("cree", { ascending: false })).data || [];
  $("#produits").innerHTML = produits.map((p) => `<p class="ligne">${esc(p.nom)} : ${p.prix} HTG <button data-modifier="${p.id}">Modifier</button><button data-supprimer="${p.id}">Supprimer</button></p>`).join("");
  $("#commandes").innerHTML = commandes.map((c) => {
    let tel = c.telephone.replace(/\D/g, "");
    if (tel.length === 8) tel = "509" + tel;
    const msg = encodeURIComponent(`Bonjour ${c.nom}, votre commande ${c.id.slice(0, 8)} est : ${c.statut}.`);
    return `<div class="ligne"><p>${esc(c.nom)}, ${esc(c.telephone)}, ${esc(c.adresse)}<br>${c.articles.map((a) => `${esc(a.nom)} × ${esc(a.qte)}`).join(", ")}. ${c.total} HTG, ${esc(c.paiement)}</p>
    <select data-commande="${c.id}">${STATUTS.map((s) => `<option ${s === c.statut ? "selected" : ""}>${s}</option>`).join("")}</select> <a href="https://wa.me/${tel}?text=${msg}" target="_blank">WhatsApp</a></div>`;
  }).join("") || "<p>Aucune commande.</p>";
}

if (!db) $("main").innerHTML = "<p>Configurez d'abord Supabase (voir LISEZMOI.md).</p>";
else {
  $("#connexion").onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
    if (error) alert("E-mail ou mot de passe incorrect.");
    charger();
  };
  $("#sortir").onclick = async () => { await db.auth.signOut(); charger(); };

  f.onsubmit = async (e) => {
    e.preventDefault();
    const { id, photo, ...p } = Object.fromEntries(new FormData(f));
    if (photo.size) {
      const chemin = crypto.randomUUID() + "." + photo.name.split(".").pop();
      const { error } = await db.storage.from("photos").upload(chemin, photo);
      if (error) return alert("La photo n'a pas été envoyée.");
      p.image = db.storage.from("photos").getPublicUrl(chemin).data.publicUrl;
    }
    const { error } = id ? await db.from("produits").update(p).eq("id", id) : await db.from("produits").insert(p);
    if (error) return alert("Le produit n'a pas été enregistré.");
    f.reset();
    f.elements.id.value = "";
    charger();
  };

  $("#produits").onclick = async (e) => {
    const { modifier, supprimer } = e.target.dataset;
    if (modifier) {
      const p = produits.find((x) => x.id === modifier);
      ["id", "nom", "categorie", "prix", "description"].forEach((n) => (f.elements[n].value = p[n] ?? ""));
      f.scrollIntoView();
    }
    if (supprimer && confirm("Supprimer ce produit ?")) {
      const { error } = await db.from("produits").delete().eq("id", supprimer);
      if (error) alert("Suppression impossible.");
      charger();
    }
  };

  $("#commandes").onchange = async (e) => {
    const c = commandes.find((x) => x.id === e.target.dataset.commande);
    const statut = e.target.value;
    const { error } = await db.from("commandes").update({ statut }).eq("id", c.id);
    if (error) return alert("Statut non modifié.");
    const ok = await envoyer(CONFIG.modeleCommande, { nom: c.nom, email: c.email, statut, numero: c.id.slice(0, 8), total: c.total });
    if (!ok) alert("Statut modifié, mais l'e-mail n'est pas parti.");
    charger();
  };
  charger();
}
