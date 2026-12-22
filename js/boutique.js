// Exemples affichés tant que Supabase n'est pas configuré
const EXEMPLES = ["Bijoux", "Parfums", "Vaseline", "Déodorants"].map((c, i) => ({ id: "ex" + i, nom: "Exemple : " + c, categorie: c, prix: 500, description: "Produit d'exemple" }));
const photo = (p) => `<div class="photo">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.nom)}">` : "Photo à ajouter"}</div>`;

(async () => {
  let produits = EXEMPLES;
  if (db) {
    const { data, error } = await db.from("produits").select("*").order("cree", { ascending: false });
    if (error) return ($("main").innerHTML += "<p>Les produits ne se chargent pas. Réessayez plus tard.</p>");
    produits = data;
  }

  function ajouter(id) {
    const p = produits.find((x) => x.id === id);
    const panier = lire("panier", []);
    const ligne = panier.find((x) => x.id === id);
    ligne ? ligne.qte++ : panier.push({ id, nom: p.nom, prix: p.prix, qte: 1 });
    ecrire("panier", panier);
    alert("Produit ajouté au panier.");
  }
  document.onclick = (e) => { if (e.target.dataset.ajout) ajouter(e.target.dataset.ajout); };

  const carte = (p) => `<article>${photo(p)}<h3><a href="produit.html?id=${p.id}">${esc(p.nom)}</a></h3><p>${p.prix} HTG</p><button data-ajout="${p.id}">Ajouter</button></article>`;

  if ($("#detail")) {
    const p = produits.find((x) => x.id === new URLSearchParams(location.search).get("id"));
    $("#detail").innerHTML = p ? `<section class="accueil">${photo(p)}<div><h1>${esc(p.nom)}</h1><p>${esc(p.description)}</p><p>${p.prix} HTG</p><button data-ajout="${p.id}">Ajouter au panier</button></div></section>` : "<p>Produit introuvable.</p>";
    return;
  }

  const afficher = () => {
    const texte = $("#recherche")?.value.toLowerCase() || "";
    const cat = $("#categorie")?.value || "";
    const limite = Number($("#liste").dataset.limite) || produits.length;
    $("#liste").innerHTML = produits.filter((p) => p.nom.toLowerCase().includes(texte) && (!cat || p.categorie === cat)).slice(0, limite).map(carte).join("") || "<p>Aucun produit trouvé.</p>";
  };
  if ($("#categorie")) {
    new Set(produits.map((p) => p.categorie)).forEach((c) => $("#categorie").add(new Option(c, c)));
    $("#recherche").oninput = $("#categorie").onchange = afficher;
  }
  afficher();
})();
