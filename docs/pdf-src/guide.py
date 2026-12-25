"""mTRANSLATOR, document « Guide d'utilisation » (FR | EN)."""
from socle_pdf import *

d = Doc("guide", ("Guide d'utilisation", "User guide"), "cover-guide.jpg")
d.cover(("Ouvrir un plugin, traduire avec les dictionnaires et la traduction automatique, relire, enregistrer.",
         "Open a plugin, translate with dictionaries and machine translation, review, save."))
d.toc(art="toc-guide.jpg")

# 1
d.opener("1", ("Installer et ouvrir", "Install and open"),
         ("L'installation, l'écran d'accueil et la fenêtre de travail.", "Installation, the welcome screen and the workspace."),
         "ouvrir.jpg", ("Démarrer", "Start"))
d.add(title(("Installer", "Install"), ("Installer et ouvrir un fichier", "Install and open a file")) +
      steps([("Il faut un Mac Apple Silicon sous macOS 15 ou plus récent. Décompressez le zip des releases GitHub (ou de Nexus Mods) et placez l'appli dans <b>Applications</b>.",
              "You need an Apple Silicon Mac with macOS 15 or later. Unzip the file from the GitHub releases (or Nexus Mods) and move the app to <b>Applications</b>."),
             ("Cliquez sur <b>Ouvrir un fichier</b> (<kbd>⌘O</kbd>) ou déposez un plugin .esp, .esm ou .esl sur la fenêtre. Les textes MCM (.txt) et les tables .strings, .dlstrings et .ilstrings s'ouvrent aussi.",
              "Click <b>Open a file</b> (<kbd>⌘O</kbd>) or drop an .esp, .esm or .esl plugin on the window. MCM texts (.txt) and .strings, .dlstrings and .ilstrings tables open too."),
             ("Pour essayer sans fichier, ouvrez un des trois projets de démonstration.", "To try it without a file, open one of the three demo projects.")]) +
      shot("accueil", ("L'écran d'accueil.", "The welcome screen."), width="92%"),
      ("Démarrer", "Start"))
d.add(title(("Fenêtre", "Window"), ("La fenêtre de travail", "The workspace")) +
      shot_marked("editeur", [(96, 3.5), (8, 16.5), (20, 16.5), (32, 33), (25, 76), (72, 76)],
        [("Langue des traductions (ici de l'anglais vers le français).", "Translation language (here English to French)."),
         ("Ouvrir et enregistrer.", "Open and save."),
         ("<b>Traduire automatiquement</b> les lignes restantes.", "<b>Auto-translate</b> the remaining lines."),
         ("La liste : texte original à gauche, traduction à droite, balises du jeu mises en évidence.", "The list: original on the left, translation on the right, game tags highlighted."),
         ("Le texte original de la ligne choisie.", "The original text of the selected line."),
         ("Votre traduction.", "Your translation.")]),
      ("Démarrer", "Start"))

# 2
d.opener("2", ("Traduire", "Translate"),
         ("Ligne par ligne, ou en laissant un moteur faire un premier jet.", "Line by line, or with an engine doing a first draft."),
         "traduire.jpg", ("Traduire", "Translate"), right=True)
d.add(title(("Éditeur", "Editor"), ("Traduire une ligne", "Translate a line")) +
      table((["État d'une ligne", "Sens"], ["Line status", "Meaning"]),
            [(["Vert", "traduite et validée"], ["Green", "translated and validated"]),
             (["Orange", "partielle, à revoir"], ["Orange", "partial, to review"]),
             (["Rouge", "non traduite"], ["Red", "not translated"]),
             (["Bleu", "identique à l'original (nom propre)"], ["Blue", "identical to the original (proper noun)"])]) +
      bullets([("<kbd>F10</kbd> (ou <b>Valider et suivant</b>) valide la ligne et passe à la suivante non traduite. Les flèches haut et bas changent de ligne.", "<kbd>F10</kbd> (or <b>Validate and next</b>) validates the line and jumps to the next untranslated one. Up and down arrows move between lines."),
               ("Sous le texte original, cliquez sur une balise pour l'insérer. Une alerte signale les balises manquantes ou modifiées.", "Under the original, click a tag to insert it. A warning flags missing or changed tags."),
               ("<b>Identique</b> garde l'original, <b>Effacer</b> vide la traduction, <b>Annuler</b> remet la ligne choisie à l'état non traduit.", "<b>Identical</b> keeps the original, <b>Clear</b> empties the translation, <b>Undo</b> puts the selected line back to untranslated."),
               ("Chaque ligne validée entre dans la mémoire locale et resservira sur vos prochains mods.", "Every validated line goes into the local memory and is reused on your next mods.")]) +
      note(("Le mode <b>Simple</b> montre l'essentiel. Le mode <b>Expert</b>, en haut de la fenêtre, ajoute les colonnes FormID, type et EditorID et tous les outils.",
            "<b>Simple</b> mode shows the essentials. <b>Expert</b> mode, at the top of the window, adds the FormID, type and EditorID columns and every tool.")),
      ("Traduire", "Translate"))
d.add(title(("Automatique", "Machine"), ("La traduction automatique", "Machine translation")) +
      shot("auto", ("Le choix du moteur, le périmètre et le bouton de lancement.", "Engine, scope and the start button."), width="70mm") +
      table((["Moteur", "Clé", "Remarque"], ["Engine", "Key", "Note"]),
            [(["Google", "aucune", "gratuit, moteur par défaut"], ["Google", "none", "free, default engine"]),
             (["DeepL", "la vôtre", "500 000 caractères par mois en offre gratuite ; quota épuisé, Google prend le reste"], ["DeepL", "yours", "500,000 characters a month on the free plan; when the quota is gone, Google takes the rest"]),
             (["Gemini", "la vôtre", "clé sur aistudio.google.com, quotas limités"], ["Gemini", "yours", "key from aistudio.google.com, limited quotas"])]) +
      note(("Cliquer sur <b>Lancer la traduction</b> envoie les textes au service choisi. Les noms officiels du jeu viennent des dictionnaires SST, en français seulement : sans dossier de dictionnaires, ils ne sont pas repris.",
            "Clicking <b>Start translation</b> sends the texts to the chosen service. The game's official names come from the SST dictionaries, for French only: without a dictionary folder they are not used.")),
      ("Traduire", "Translate"))

# 3
d.opener("3", ("Dictionnaires et lots", "Dictionaries and batches"),
         ("Réutiliser ce qui est déjà traduit, et traiter plusieurs plugins à la fois.", "Reuse what is already translated, and handle several plugins at once."),
         "dictionnaires.jpg", ("Dictionnaires", "Dictionaries"))
d.add(title(("Dictionnaires", "Dictionaries"), ("Vos dictionnaires", "Your dictionaries")) +
      shot("dictionnaires", ("La fenêtre des dictionnaires (menu Outils > Dictionnaires).", "The dictionaries window (Tools menu > Dictionaries)."), width="86%") +
      bullets([("Sur un plugin ouvert depuis le disque, indiquez une fois votre dossier de dictionnaires xTranslator par l'icône dossier du panneau <b>Suggestions</b>.", "On a plugin opened from disk, point the <b>Suggestions</b> panel to your xTranslator dictionary folder once, with its folder icon."),
               ("<b>Traductions connues</b> remplit la liste : les correspondances exactes sont validées, les approchantes restent à relire.", "<b>Known translations</b> fills the list: exact matches are validated, close ones are left for review."),
               ("La fenêtre des dictionnaires sert aussi à créer un SST et à consulter la base locale.", "The dictionaries window also creates an SST and shows the local database.")]) +
      note(("N'utilisez pas <b>Scanner un dossier</b> sur les .sst d'xTranslator : ils sont binaires et rempliraient la base d'entrées illisibles.",
            "Do not use <b>Scan a folder</b> on xTranslator .sst files: they are binary and would fill the database with unreadable entries.")),
      ("Dictionnaires", "Dictionaries"))
d.add(title(("Lots", "Batch"), ("Plusieurs plugins d'un coup", "Several plugins at once")) +
      shot("lots", ("La traduction par lots.", "Batch translation."), width="76%") +
      steps([("Ajoutez les plugins (ou déposez-en plusieurs sur la fenêtre) et choisissez un <b>dossier de sortie</b> différent du leur.", "Add the plugins (or drop several on the window) and pick an <b>output folder</b> other than theirs."),
             ("Choisissez les sorties : plugin traduit, dictionnaire _FR.sst. La case <b>Compléter par traduction automatique</b> est cochée d'origine : décochez-la pour n'envoyer aucun texte.", "Choose the outputs: translated plugin, _FR.sst dictionary. <b>Complete with machine translation</b> is ticked by default: untick it to send no text."),
             ("Cliquez sur <b>Lancer</b>, puis sur <b>Ouvrir</b> pour relire un plugin dans l'éditeur.", "Click <b>Lancer</b> (this button stays in French), then <b>Open</b> to review a plugin in the editor.")]),
      ("Dictionnaires", "Dictionaries"))

# 4
d.chapter("4", ("Relire et enregistrer", "Review and save"))
d.add(title(("Relire", "Review"), ("Remplacer et compter", "Replace and count")) +
      shot("remplacer", ("Rechercher et remplacer dans les traductions.", "Find and replace in translations."), width="88mm") +
      shot("stats", ("Les statistiques et le rapport TXT.", "Statistics and the TXT report."), width="58mm") +
      text("La recherche accepte la casse, le mot entier et les expressions régulières. Le dernier remplacement s'annule.",
           "Search supports case, whole word and regular expressions. The last replacement can be undone."),
      ("Relire", "Review"))
d.add(title(("Versions", "Versions"), ("Comparer deux versions", "Compare two versions")) +
      shot("diff", ("La comparaison avec la nouvelle version d'un plugin.", "Comparing with a new version of a plugin."), width="94mm") +
      steps([("Ouvrez l'ancienne version avec vos traductions, puis <b>Outils > Comparer les versions</b>.", "Open the old version with your translations, then <b>Tools > Compare versions</b>."),
             ("Choisissez la nouvelle version avec <b>Plugin ou SST…</b>, ou un fichier JSON, CSV, XML ou TXT avec <b>Export…</b>.", "Pick the new version with <b>Plugin or SST…</b>, or a JSON, CSV, XML or TXT file with <b>Export file…</b>."),
             ("Lisez les lignes ajoutées, modifiées et supprimées, puis cliquez sur <b>Fusionner</b>.", "Review the added, changed and removed lines, then click <b>Merge</b>.")]) +
      note(("Avec une nouvelle version, le projet passe sur ce fichier : vos traductions suivent, et celles dont l'original a changé sont à relire. Exportez d'abord celles des lignes supprimées. Avec un export, seules les traductions sont reprises. Une traduction validée n'est remplacée que si vous cochez la case.",
            "With a new version, the project moves to that file: your translations follow, and those whose original changed need a review. Export those of removed lines first. With an export, only translations are taken. A validated translation is replaced only if you tick the box.")),
      ("Relire", "Review"))
d.add(title(("Enregistrer", "Save"), ("Enregistrer et exporter", "Save and export")) +
      bullets([("<kbd>⌘S</kbd> ou <b>Enregistrer</b> écrit le plugin traduit à l'emplacement choisi. Si vous écrasez un fichier, l'ancienne version est gardée en .bak.", "<kbd>⌘S</kbd> or <b>Save</b> writes the translated plugin where you choose. If you overwrite a file, the old version is kept as .bak."),
               ("Menu <b>Fichier > Exporter</b> : dictionnaire SST, texte MCM, CSV, JSON ou plugin traduit.", "<b>File > Export</b> menu: SST dictionary, MCM text, CSV, JSON or translated plugin."),
               ("En mode Expert, le menu <b>Enregistrer</b> exporte et importe aussi le XML d'xTranslator.", "In Expert mode, the <b>Save</b> menu also exports and imports xTranslator XML."),
               ("Les chaînes de scripts (VMAD) sont masquées. Le filtre <b>Chaînes de scripts</b> du mode Expert les affiche : ne traduisez que les textes visibles en jeu.", "Script strings (VMAD) are hidden. The <b>Script strings</b> filter in Expert mode shows them: only translate text that appears in game.")]) +
      shot("expert", ("Le mode Expert.", "Expert mode."), width="92%"),
      ("Enregistrer", "Save"))

# 5
d.chapter("5", ("Réglages et dépannage", "Settings and troubleshooting"))
d.add(title(("Réglages", "Settings"), ("Langues, raccourcis, mises à jour", "Languages, shortcuts, updates")) +
      text("L'interface existe en français, anglais, italien et espagnol. Elle suit la langue du Mac ; le menu <b>Langue</b> en impose une autre. La langue des traductions se règle à part, en haut à droite.",
           "The interface comes in English, French, Italian and Spanish. It follows the Mac's language; the <b>Language</b> menu sets another one. The translation language is set separately, top right.") +
      table((["Raccourci", "Action"], ["Shortcut", "Action"]),
            [(["⌘O · ⌘S", "ouvrir · enregistrer"], ["⌘O · ⌘S", "open · save"]),
             (["F10", "valider et suivant"], ["F10", "validate and next"]),
             (["↑ ↓", "ligne précédente, suivante"], ["↑ ↓", "previous, next line"]),
             (["⌘+ · ⌘− · ⌘0", "zoom de l'interface"], ["⌘+ · ⌘− · ⌘0", "interface zoom"]),
             (["⌃⌘F", "plein écran"], ["⌃⌘F", "full screen"])]) +
      text("L'appli cherche une nouvelle version sur GitHub une fois par jour. La fenêtre de mise à jour montre les notes et propose d'installer et relancer, de reporter ou d'ignorer la version. Le menu de l'appli permet de chercher à la demande.",
           "The app looks for a new version on GitHub once a day. The update window shows the notes and offers to install and relaunch, postpone or skip the version. You can also check on demand from the app menu."),
      ("Réglages", "Settings"))
d.add(title(("Aide", "Help"), ("En cas de problème", "If something goes wrong")) +
      table((["Constat", "Que faire"], ["Symptom", "What to do"]),
            [(["Pas de suggestions ni de Traductions connues", "ouvrir le plugin depuis le disque, puis choisir le dossier de dictionnaires"], ["No suggestions or Known translations", "open the plugin from disk, then choose the dictionary folder"]),
             (["Clé refusée", "vérifier la clé avec le bouton à côté du champ et la connexion"], ["Key rejected", "check the key with the button next to the field, and your connection"]),
             (["Bouton Lancer grisé (lots)", "ajouter un plugin, choisir une sortie et un dossier différent de celui des plugins et des dictionnaires"], ["Lancer button greyed out (batch)", "add a plugin, pick an output and a folder other than the plugins' and dictionaries' folders"])]) +
      h3(("Vos données", "Your data")) +
      text("Les plugins et dictionnaires restent sur le Mac. Seuls les textes envoyés à la traduction automatique en sortent. Les clés DeepL et Gemini sont gardées sur ce Mac.",
           "Plugins and dictionaries stay on the Mac. Only the texts sent to machine translation leave it. DeepL and Gemini keys are kept on this Mac.") +
      identity("mTRANSLATOR fait partie du Skyrim Mac Toolkit. Licence MIT, sans garantie. Aide : discord.gg/jRS4rvynx6",
               "mTRANSLATOR is part of the Skyrim Mac Toolkit. MIT license, no warranty. Help: discord.gg/jRS4rvynx6"),
      ("Aide", "Help"))
