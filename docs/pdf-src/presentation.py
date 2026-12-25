"""mTRANSLATOR, document « Présentation » (FR | EN)."""
from socle_pdf import *

d = Doc("presentation", ("Présentation", "Overview"), "cover-presentation.jpg")
d.cover(("Traduire les mods Skyrim, Fallout 4 et Starfield sur Mac, sans Windows ni machine virtuelle.",
         "Translate Skyrim, Fallout 4 and Starfield mods on a Mac, without Windows or a virtual machine."))
d.toc(art="toc-presentation.jpg")

d.opener("1", ("Pourquoi mTRANSLATOR", "Why mTRANSLATOR"),
         ("L'outil de référence, xTranslator, tourne sous Windows. mTRANSLATOR reprend son principe dans une appli Mac native.",
          "The reference tool, xTranslator, runs on Windows. mTRANSLATOR brings the same approach to a native Mac app."),
         "pourquoi.jpg", ("Présentation", "Overview"))
d.add(title(("Présentation", "Overview"), ("Ce que fait l'appli", "What the app does")) +
      cards([("Les fichiers du jeu", "Plugins .esp, .esm et .esl, tables de chaînes et textes MCM.", "Game files", ".esp, .esm and .esl plugins, string tables and MCM texts."),
             ("Les dictionnaires", "Elle lit les SST d'xTranslator et retient vos lignes validées dans une mémoire locale.", "Dictionaries", "It reads xTranslator SSTs and keeps your validated lines in a local memory."),
             ("La traduction automatique", "Google gratuit, ou DeepL et Gemini avec votre clé. Les balises du jeu sont protégées.", "Machine translation", "Free Google, or DeepL and Gemini with your own key. Game tags are protected."),
             ("Les lots", "Plusieurs plugins traduits en une passe, puis relus dans l'éditeur.", "Batches", "Several plugins translated in one pass, then reviewed in the editor.")]) +
      shot("editeur", ("Un projet de démonstration ouvert.", "A demo project."), width="88%"),
      ("Présentation", "Overview"))

d.opener("2", ("Comment ça marche", "How it works"),
         ("Ouvrir, remplir avec ce qui est connu, traduire le reste, enregistrer.", "Open, fill in what is known, translate the rest, save."),
         "traduire.jpg", ("Fonctionnement", "How it works"), right=True)
d.add(title(("Fonctionnement", "How it works"), ("En quatre étapes", "In four steps")) +
      steps([("<b>Ouvrir</b> un plugin ou le déposer sur la fenêtre.", "<b>Open</b> a plugin or drop it on the window."),
             ("<b>Reprendre</b> les traductions connues de vos dictionnaires.", "<b>Reuse</b> the known translations from your dictionaries."),
             ("<b>Traduire</b> le reste à la main ou avec un moteur, et relire.", "<b>Translate</b> the rest by hand or with an engine, then review."),
             ("<b>Enregistrer</b> le plugin traduit ou un dictionnaire.", "<b>Save</b> the translated plugin or a dictionary.")]) +
      shot("deepl", ("Le choix du moteur de traduction.", "Choosing a translation engine."), width="64mm"),
      ("Fonctionnement", "How it works"))

d.opener("3", ("En bref", "At a glance"),
         ("La fiche technique et les limites.", "Specs and limits."),
         "fiche.jpg", ("En bref", "At a glance"))
d.add(title(("En bref", "At a glance"), ("Fiche technique", "Facts and limits")) +
      table((["Sujet", "Détail"], ["Topic", "Detail"]),
            [(["Version", "2.0.2 · licence MIT"], ["Version", "2.0.2 · MIT license"]),
             (["Système", "macOS 15 ou plus récent · Apple Silicon"], ["System", "macOS 15 or later · Apple Silicon"]),
             (["Interface", "français, anglais, italien, espagnol"], ["Interface", "English, French, Italian, Spanish"]),
             (["Jeux", "Skyrim, Fallout 4, Starfield"], ["Games", "Skyrim, Fallout 4, Starfield"]),
             (["Construction", "Swift (AppKit, WebKit), interface React, cœur Rust"], ["Built with", "Swift (AppKit, WebKit), React interface, Rust core"])]) +
      h3(("À savoir", "Good to know")) +
      bullets([("La traduction automatique demande Internet et envoie les textes au service choisi.", "Machine translation needs the Internet and sends the texts to the chosen service."),
               ("Une traduction automatique se relit avant publication.", "Machine translation should be reviewed before you publish it."),
               ("Les noms officiels du jeu demandent vos dictionnaires SST, et ne sont repris qu'en français.", "Official game names need your SST dictionaries, and are applied to French only.")]),
      ("En bref", "At a glance"))

d.chapter("4", ("Licence et soutien", "License and support"))
d.add(title(("Licence et soutien", "License and support"), ("Libre et gratuit", "Free and open source")) +
      identity("mTRANSLATOR fait partie du Skyrim Mac Toolkit.", "mTRANSLATOR is part of the Skyrim Mac Toolkit.") +
      text(["mTRANSLATOR est publié sous <b>licence MIT</b>, en l'état et sans garantie. Code source : <b>github.com/starbudweiser/mTRANSLATOR</b>. Aide : <b>discord.gg/jRS4rvynx6</b>."],
           ["mTRANSLATOR is released under the <b>MIT license</b>, as is and without warranty. Source code: <b>github.com/starbudweiser/mTRANSLATOR</b>. Help: <b>discord.gg/jRS4rvynx6</b>."], tags=True) +
      stats([("3", ("jeux pris en charge", "supported games")), ("4", ("langues d'interface", "interface languages")), ("3", ("moteurs de traduction", "translation engines")), ("2.0.2", ("version décrite ici", "version described here"))]),
      ("Licence", "License"))
