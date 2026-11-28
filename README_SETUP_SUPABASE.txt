CONFIGURATION DE L'UPLOAD PERMANENT (SUPABASE)

Le site utilise Supabase pour conserver les PDF après refresh, après déploiement, et sur les autres appareils.
Il faut faire cette configuration une seule fois.

1) Créer un projet Supabase
   - https://supabase.com/ -> New project
   - Choisir un nom et conserver les identifiants du projet.

2) Créer le bucket de stockage
   - Storage -> New bucket
   - Nom : portfolio-pdfs
   - Activer Public bucket (les visiteurs peuvent consulter les PDF)

3) Créer la table et les permissions
   - Supabase -> SQL Editor -> New query
   - Copier/coller le contenu de supabase_setup.sql puis Run.

4) Créer l'administrateur
   - Authentication -> Users -> Add user
   - Créer TON email et mot de passe admin.
   - Dans Authentication -> Providers/Settings, désactiver les inscriptions publiques (Sign-ups), si activées.
   - Ne partage pas le mot de passe admin.

5) Configurer le site
   - Project Settings -> API (ou API Keys)
   - Copier Project URL et la clé anon/public (NE PAS copier service_role/secret key).
   - Dans script.js remplacer :
       YOUR_SUPABASE_PROJECT_URL par l'URL du projet
       YOUR_SUPABASE_ANON_KEY par la clé anon/public
   - Ne jamais mettre la clé service_role dans le site.

6) Déployer
   - Déployer le dossier contenant index.html, script.js, style.css, assets, documents sur Netlify.

Usage : bouton « Ajouter mes PDF » -> email admin + mot de passe -> choisir PDF -> entrer titre, description, catégorie.
Les fichiers sont sauvegardés dans Storage et leurs infos dans la table; les visiteurs voient les cartes et peuvent consulter/télécharger.

Remarque : une session admin reste ouverte dans le navigateur après connexion. Déconnexion/effacement des données du navigateur la ferme.
Sans configuration Supabase, l'ajout local temporaire n'est pas activé par ce bouton; configure Supabase pour l'upload permanent.
