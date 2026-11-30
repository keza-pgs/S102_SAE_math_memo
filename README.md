# Mémo SAE S1.02

Site de révision pour la SAE S1.02 (résolution de SAT en Python) : toutes les fonctions du squelette, dans l'ordre, avec leurs points (barème sur 26, ramené à 15). Une seule page statique (`index.html` + `verif.js`), sans installation.
Lien vers le site web : https://keza-pgs.github.io/S102_SAE_math_memo/

## Contenu

- 21 fonctions Python réparties en 5 groupes : fonctions de base, parcours d'arbre, simplification de la formule, DPLL, bonus Sudoku.
- Chaque fonction affiche ses points ; chaque groupe affiche son total.
- Chaque fiche se déplie et contient l'énoncé, un exemple de test du prof et le code de référence.

## Suivi de progression

- Barre de progression basée sur les points des fonctions maîtrisées.
- Compteurs : fonctions maîtrisées sur le total, points maîtrisés sur le total.
- Bouton « Je la maîtrise » / « Marquer à revoir » par fonction (coche ✓ quand elle est validée).
- Progression sauvegardée dans le navigateur (`localStorage`) ; le bouton « Réinitialiser » remet tout à zéro.

## Les 4 modes de révision

1. **Étude (code visible)** : lecture du code avec coloration syntaxique.
2. **À trous** : des éléments du code sont masqués, un clic les révèle.
   - Le curseur « Difficulté » règle le pourcentage de trous (15 à 90 %).
   - « Nouveaux trous » régénère un tirage aléatoire.
3. **Rappel (code caché)** : on récite la fonction de tête, puis « Vérifier » affiche le code (« Recacher » le masque à nouveau).
4. **Test écrit** : on retape la fonction de mémoire dans un éditeur.
   - « Corriger » exécute réellement le code Python dans le navigateur (Pyodide) avec les tests du prof et affiche chaque test en vert (OK) ou rouge (Try again).
   - Si tous les tests passent, la fonction est validée automatiquement.
   - Les erreurs (syntaxe, fonction non définie…) sont affichées.
   - « Effacer » vide la saisie.
5. **Rappel des barèmes**: les barèmes de l'année 2026 (à modifier en fonction des années).

## Éditeur du test écrit

- Coloration syntaxique en direct, avec surlignage en rouge des parenthèses non appariées.
- Indentation automatique (un niveau de plus après un `:`).
- Fermeture automatique de `(`, `[`, `{`, `"` et `'`.
- Retour arrière par blocs de 4 espaces ; Tab insère 4 espaces.
- Auto-complétion : Tab (ou toucher) complète avec les appels des fonctions précédentes (signature comprise), les paramètres, les mots déjà tapés, les mots-clés et les méthodes après un point. Flèches pour choisir, Échap pour fermer.
- La première ligne `def …` est pré-remplie.

## Interface

- Panneau « Réglages » flottant : thème clair/sombre (suit aussi la préférence du système), couleur d'accent personnalisable, activation/désactivation des couleurs du code.
- Réglages mémorisés dans le navigateur.
- Adapté au mobile (viewport, zones sûres iOS) et icône d'onglet personnalisée.

## Remarque technique

Pyodide est chargé depuis un CDN (jsDelivr) : le mode « Test écrit » nécessite une connexion internet. Les autres modes fonctionnent hors ligne une fois la page chargée.

## Le mot de la fin

Ce site a été conçu dans un but éducatif seulement. Les modifications et reprises/améliorations sont le bienvenu.  
