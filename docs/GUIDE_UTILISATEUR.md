# mTRANSLATOR : guide utilisateur

Version 2.0.2 · macOS 15 ou plus récent · Apple Silicon

mTRANSLATOR traduit les mods Skyrim, Fallout 4 et Starfield sur Mac. Il s'inspire de xTranslator (McGuffin).

## Installer et ouvrir un fichier

1. Décompressez le zip des releases GitHub (ou de Nexus Mods) et placez `mTRANSLATOR.app` dans Applications.
2. Cliquez sur **Ouvrir un fichier** (⌘O) ou déposez un plugin `.esp`, `.esm` ou `.esl` sur la fenêtre. Les textes MCM (`.txt`) et les tables `.strings`, `.dlstrings` et `.ilstrings` s'ouvrent aussi.
3. Pour essayer sans fichier, ouvrez un des trois projets de démonstration.

![Accueil](img/accueil-fr.png)

## La fenêtre

La langue des traductions se choisit en haut à droite. La liste montre le texte original à gauche et la traduction à droite, avec les balises du jeu mises en évidence. En bas, l'éditeur affiche la ligne choisie.

Le mode **Simple** montre l'essentiel. Le mode **Expert** ajoute les colonnes FormID, type et EditorID et tous les outils.

![Éditeur](img/editeur-fr.png)

## Traduire une ligne

| Couleur | État |
|---|---|
| Vert | traduite et validée |
| Orange | partielle, à revoir |
| Rouge | non traduite |
| Bleu | identique à l'original |

- F10 (ou **Valider et suivant**) valide et passe à la ligne non traduite suivante. Les flèches haut et bas changent de ligne.
- Cliquez sur une balise sous le texte original pour l'insérer. Une alerte signale les balises manquantes ou modifiées.
- **Identique** garde l'original, **Effacer** vide la traduction, **Annuler** remet la ligne choisie à l'état non traduit.
- Chaque ligne validée entre dans la mémoire locale et resservira sur vos prochains mods.

## Traduction automatique

**Traduire automatiquement** ouvre le choix du moteur et du périmètre.

| Moteur | Clé | Remarque |
|---|---|---|
| Google | aucune | gratuit, moteur par défaut |
| DeepL | la vôtre | 500 000 caractères par mois en offre gratuite ; quota épuisé, Google prend le reste |
| Gemini | la vôtre | clé sur aistudio.google.com, quotas limités |

Cliquer sur **Lancer la traduction** envoie les textes au service choisi. Les noms officiels du jeu viennent de vos dictionnaires SST et ne sont repris qu'en français.

![Traduction automatique](img/auto-fr.png)

## Dictionnaires

- Sur un plugin ouvert depuis le disque, indiquez une fois votre dossier de dictionnaires xTranslator avec l'icône dossier du panneau **Suggestions**.
- **Traductions connues** remplit la liste : les correspondances exactes sont validées, les approchantes restent à relire.
- **Outils > Dictionnaires** sert à créer un SST et à consulter la base locale.
- N'utilisez pas **Scanner un dossier** sur les `.sst` de xTranslator : ils sont binaires et rempliraient la base d'entrées illisibles.

![Dictionnaires](img/dictionnaires-fr.png)

## Traduction par lots

1. Ajoutez les plugins (ou déposez-en plusieurs sur la fenêtre) et choisissez un dossier de sortie différent du leur.
2. Choisissez les sorties : plugin traduit, dictionnaire `_FR.sst`. La case **Compléter par traduction automatique** est cochée d'origine : décochez-la pour n'envoyer aucun texte.
3. Cliquez sur **Lancer**, puis sur **Ouvrir** pour relire un plugin dans l'éditeur.

![Lots](img/lots-fr.png)

## Relire

**Rechercher et remplacer** (menu Traduction) accepte la casse, le mot entier et les expressions régulières, et le dernier remplacement s'annule. **Outils > Statistiques** donne l'avancement et un rapport TXT.

## Comparer deux versions

Quand l'auteur met son mod à jour, ouvrez l'ancienne version avec vos traductions, puis **Outils > Comparer les versions**.

1. **Plugin ou SST…** choisit la nouvelle version du plugin (ou du texte MCM), ou un dictionnaire SST. **Export…** lit un fichier JSON, CSV, XML, TXT ou SST au format XML.
2. Les lignes sont rapprochées par leur identifiant (type, champ, FormID, ou clé `$` des textes MCM). La fenêtre compte les lignes ajoutées, modifiées, supprimées et identiques.
3. **Fusionner** applique le résultat.

- Avec une nouvelle version du plugin, le projet passe sur ce fichier et vos traductions suivent. Une ligne dont l'original a changé garde sa traduction, à relire (orange). Les traductions des lignes supprimées ne suivent pas : exportez-les avant.
- Avec un export, seules les traductions sont reprises dans le plugin ouvert. Aucune ligne n'est retirée.
- Une traduction validée n'est remplacée que si vous cochez la case prévue.

![Comparaison](img/diff-fr.png)

## Enregistrer et exporter

- ⌘S écrit le plugin traduit à l'emplacement choisi. Si vous écrasez un fichier, l'ancienne version est gardée en `.bak`.
- **Fichier > Exporter** : dictionnaire SST, texte MCM, CSV, JSON ou plugin traduit.
- En mode Expert, le menu **Enregistrer** exporte et importe aussi le XML de xTranslator.
- Les chaînes de scripts (VMAD) sont masquées. Le filtre **Chaînes de scripts** du mode Expert les affiche : ne traduisez que les textes visibles en jeu.

## Langues, raccourcis, mises à jour

L'interface existe en français, anglais, italien et espagnol. Elle suit la langue du Mac ; le menu **Langue** en impose une autre.

| Raccourci | Action |
|---|---|
| ⌘O, ⌘S | ouvrir, enregistrer |
| F10 | valider et suivant |
| ↑ ↓ | ligne précédente, suivante |
| ⌘+, ⌘−, ⌘0 | zoom de l'interface |
| ⌃⌘F | plein écran |

L'appli cherche une nouvelle version sur GitHub une fois par jour. La fenêtre de mise à jour montre les notes et propose d'installer et relancer, de reporter ou d'ignorer la version.

## En cas de problème

- Pas de suggestions : ouvrez le plugin depuis le disque, puis choisissez le dossier de dictionnaires.
- Clé refusée : vérifiez la clé avec le bouton à côté du champ, et la connexion.
- Bouton **Lancer** grisé : ajoutez un plugin, choisissez une sortie et un dossier différent de celui des plugins et des dictionnaires.

## Vos données

Les plugins et dictionnaires restent sur le Mac. Seuls les textes envoyés à la traduction automatique en sortent. Les clés DeepL et Gemini sont gardées sur ce Mac.

## Aide et licence

[Discord du Skyrim Mac Toolkit](https://discord.gg/jRS4rvynx6) · [GitHub](https://github.com/starbudweiser/mTRANSLATOR/issues) · licence MIT, sans garantie.
