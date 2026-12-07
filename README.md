# Mala' Store Manager

Application web de gestion commerciale pour Mala' Store. Interface responsive en thème sombre avec accents dorés.

## Fonctionnalités
- Tableau de bord : chiffre d'affaires, bénéfice estimé, stock et clients.
- Produits : catégories, prix d'achat, prix de vente et quantités.
- Ventes : enregistrement d'une vente et déduction automatique du stock.
- Clients : répertoire de clients.
- Finances : dépenses et estimation du bénéfice.
- Sauvegarde locale automatique via `localStorage`.
- Export JSON des données.

## Lancer en local
Prérequis : Node.js 18 ou supérieur.

```bash
npm install
npm run dev
```

Ouvrir l'adresse indiquée par Vite (souvent http://localhost:5173).

## Construire pour production
```bash
npm run build
npm run preview
```

## Publier sur GitHub
1. Décompresser l'archive ZIP.
2. Créer un nouveau dépôt GitHub, par exemple `mala-store-manager`.
3. Cliquer sur **Add file → Upload files**.
4. Envoyer le contenu du dossier (pas le dossier ZIP lui-même).
5. Valider avec **Commit changes**.

Pour publier gratuitement avec GitHub Pages, configurer ensuite une action de déploiement Vite ou utiliser Netlify/Vercel.

## Important
Cette version stocke les données dans le navigateur utilisé. Elle ne synchronise pas les données entre plusieurs appareils et ne comporte pas encore de comptes utilisateurs ni de base de données distante. Exportez régulièrement le fichier JSON via le bouton de sauvegarde. Les suppressions de ventes dans l'historique ne rétablissent pas automatiquement le stock.
