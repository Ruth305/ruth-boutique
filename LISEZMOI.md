# Ruth Accessoires et Boutiques

## Vos images
- `images/accueil.jpg` : photo principale
- `images/apropos.jpg` : photo de la page À propos
- Photos des produits : ajoutez-les depuis la page `admin.html`

## Supabase
1. Créez un projet, puis collez `supabase.sql` dans SQL Editor et cliquez sur Run.
2. Authentication > Users : créez l'utilisateur ruthaugusme050@gmail.com avec un mot de passe.
3. Authentication : désactivez l'inscription de nouveaux utilisateurs.
4. Copiez l'URL du projet et la clé publique (anon ou publishable) dans `js/config.js`.

## EmailJS
1. Ajoutez un service e-mail (Gmail).
2. Modèle commande. To : {{email}}. Texte : Bonjour {{nom}}, votre commande {{numero}} ({{total}} HTG) est : {{statut}}.
3. Modèle contact. To : ruthaugusme050@gmail.com. Reply To : {{email}}. Texte : {{nom}} : {{message}}
4. Copiez la clé publique et les trois identifiants dans `js/config.js`.

## Netlify
Glissez le dossier `ruth-boutique` sur https://app.netlify.com/drop

## Limite de la démo
Le total est calculé dans le navigateur : vérifiez-le avant de confirmer une commande.
