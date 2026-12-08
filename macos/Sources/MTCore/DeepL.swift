// Moteur DeepL (clé API de l'utilisateur, offre gratuite ou payante).
//
// - Les balises Bethesda sont masquées comme pour Google, puis envoyées à DeepL sous forme de balises XML <x i="n"/>
//   (tag_handling=xml) : DeepL les garde en place et traduit la phrase entière autour.
// - Les noms officiels (Blancherive, Faillaise…) partent dans un glossaire DeepL anglais → français, créé une fois sur
//   le compte et réutilisé tant que les dictionnaires ne changent pas : DeepL les accorde dans la phrase (« de
//   Blancherive », « d'Épervine »), là où le masquage de Google les recolle après coup.

import Foundation
import CryptoKit

extension Engines {
    static let deeplChunkTexts = 50       // limite de l'API par requête
    static let deeplChunkChars = 60_000   // corps de requête < 128 Kio
    static let glossaryPrefix = "mTRANSLATOR "

    struct DeepLError: Error, CustomStringConvertible {
        let status: Int
        let description: String
    }

    /// Clés de l'offre gratuite : suffixe « :fx », point d'accès dédié.
    static func deeplBase(_ key: String) -> String {
        key.hasSuffix(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com"
    }

    static func deeplHeaders(_ key: String, method: String? = nil) -> [String: String] {
        var h = UA
        h["Authorization"] = "DeepL-Auth-Key \(key)"
        h["Content-Type"] = "application/json"
        if let method { h[httpMethodHeader] = method }
        return h
    }

    static func deeplTarget(_ tl: String) -> String { tl == "en" ? "EN-GB" : tl.uppercased() }

    static func deeplCheck(_ res: HTTPResult) throws {
        guard res.status >= 400 else { return }
        var msg = ""
        if let o = try? JSONSerialization.jsonObject(with: res.data) as? [String: Any], let m = o["message"] as? String { msg = m }
        let human: String
        switch res.status {
        case 403: human = L("clé DeepL refusée")
        case 456: human = L("quota DeepL du mois épuisé")
        case 429: human = L("trop de requêtes DeepL, réessayer plus tard")
        default: human = msg.isEmpty ? (reasons[res.status] ?? "") : msg
        }
        throw DeepLError(status: res.status, description: "DeepL \(res.status) : \(human)")
    }

    static func deeplJSON(_ url: String, key: String, body: [String: Any]? = nil, method: String? = nil,
                          timeout: TimeInterval = 30) throws -> [String: Any] {
        let data = try body.map { try JSONSerialization.data(withJSONObject: $0, options: [.withoutEscapingSlashes]) }
        let res = try transport.send(url: url, body: data, headers: deeplHeaders(key, method: method), timeout: timeout)
        try deeplCheck(res)
        if res.data.isEmpty { return [:] }
        return (try? JSONSerialization.jsonObject(with: res.data) as? [String: Any]) ?? [:]
    }

    /// Caractères utilisés et plafond du mois pour cette clé (vérifie aussi la clé).
    public static func deeplUsage(_ key: String) throws -> (count: Int, limit: Int) {
        let o = try deeplJSON(deeplBase(key) + "/v2/usage", key: key)
        return ((o["character_count"] as? Int) ?? 0, (o["character_limit"] as? Int) ?? 0)
    }

    // MARK: XML

    static let XTAG = compile(#"<x i="(\d+)"\s*/>|<x i="(\d+)"\s*>\s*</x>"#)
    static let DIGITS = compile(#"\d+"#)

    static func xmlEscape(_ s: String) -> String {
        s.replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "<", with: "&lt;").replacingOccurrences(of: ">", with: "&gt;")
    }

    static func xmlUnescape(_ s: String) -> String {
        s.replacingOccurrences(of: "&lt;", with: "<").replacingOccurrences(of: "&gt;", with: ">")
            .replacingOccurrences(of: "&quot;", with: "\"").replacingOccurrences(of: "&apos;", with: "'")
            .replacingOccurrences(of: "&amp;", with: "&")
    }

    /// Texte masqué (⟦n⟧) → XML pour DeepL.
    static func toXML(_ masked: String) -> String {
        PH.sub(xmlEscape(masked)) { t in "<x i=\"\(t.dropFirst().dropLast())\"/>" }
    }

    /// Réponse XML de DeepL → texte masqué (⟦n⟧).
    static func fromXML(_ xml: String) -> String {
        let marked = XTAG.sub(xml) { t in "\u{1}\(DIGITS.all(t).first?.text ?? "0")\u{2}" }
        return xmlUnescape(marked).replacingOccurrences(of: "\u{1}", with: "⟦").replacingOccurrences(of: "\u{2}", with: "⟧")
    }

    // MARK: Glossaire

    nonisolated(unsafe) static var deeplGlossaryIDs: [String: String] = [:]
    static let deeplGlossaryLock = NSLock()

    /// Entrées TSV du glossaire, triées (même contenu → même empreinte → même glossaire réutilisé).
    static func glossaryTSV(_ g: Glossary) -> String {
        g.terms.map { ($0.key.s, $0.value) }
            .filter { s, d in !s.isEmpty && !d.isEmpty && !(s + d).contains(where: { $0 == "\t" || $0 == "\n" || $0 == "\r" }) }
            .sorted { pyLess($0.0, $1.0) }
            .map { "\($0.0)\t\($0.1)" }.joined(separator: "\n")
    }

    static func glossaryName(_ tsv: String) -> String {
        let digest = SHA256.hash(data: Data(tsv.utf8)).map { String(format: "%02x", $0) }.joined()
        return glossaryPrefix + digest.prefix(12)
    }

    /// Identifiant du glossaire DeepL des noms officiels : réutilisé s'il existe sur le compte, sinon créé ;
    /// les anciens glossaires de mTRANSLATOR (dictionnaires d'avant) sont supprimés.
    static func deeplGlossary(_ g: Glossary, key: String) throws -> String? {
        let tsv = glossaryTSV(g)
        if tsv.isEmpty { return nil }
        let name = glossaryName(tsv)
        let cacheKey = key + "|" + name
        deeplGlossaryLock.lock(); defer { deeplGlossaryLock.unlock() }
        if let id = deeplGlossaryIDs[cacheKey] { return id }
        let base = deeplBase(key)
        var found: String?
        let list = (try deeplJSON(base + "/v2/glossaries", key: key)["glossaries"] as? [[String: Any]]) ?? []
        for gl in list {
            guard let id = gl["glossary_id"] as? String, let n = gl["name"] as? String, n.hasPrefix(glossaryPrefix) else { continue }
            if n == name && (gl["source_lang"] as? String) == "en" && (gl["target_lang"] as? String) == "fr" && found == nil {
                found = id
            } else {
                _ = try? deeplJSON(base + "/v2/glossaries/" + id, key: key, method: "DELETE")
            }
        }
        if found == nil {
            let o = try deeplJSON(base + "/v2/glossaries", key: key, body: [
                "name": name, "source_lang": "en", "target_lang": "fr", "entries": tsv, "entries_format": "tsv",
            ], timeout: 60)
            found = o["glossary_id"] as? String
        }
        if let id = found { deeplGlossaryIDs[cacheKey] = id }
        return found
    }

    // MARK: Traduction

    static func deeplChunk(_ xmls: [String], key: String, tl: String, glossaryID: String?, game: String) throws -> [String] {
        var body: [String: Any] = [
            "text": xmls, "target_lang": deeplTarget(tl), "source_lang": "EN",
            "tag_handling": "xml", "ignore_tags": ["x"], "preserve_formatting": true,
            "context": "Textes d'un mod pour le jeu vidéo \(game) (Bethesda) : noms de lieux, d'objets et de personnages, dialogues, livres, quêtes.",
        ]
        if let glossaryID { body["glossary_id"] = glossaryID }
        var attempt = 0
        while true {
            do {
                let o = try deeplJSON(deeplBase(key) + "/v2/translate", key: key, body: body, timeout: 120)
                let tr = (o["translations"] as? [[String: Any]]) ?? []
                guard tr.count == xmls.count else { throw DeepLError(status: 0, description: L("réponse DeepL incomplète")) }
                return tr.map { pyStr($0["text"] ?? "") }
            } catch let e as DeepLError where (e.status == 429 || e.status >= 500) && attempt < 2 {
                attempt += 1
                Thread.sleep(forTimeInterval: Double(attempt) * 1.5)
            }
        }
    }

    /// Traduit avec DeepL ; nil pour un texte non traduit (erreur, quota) : Google le reprend ensuite.
    public static func deeplBatch(_ texts: [String], key: String, tl: String = "fr", glossary: Glossary? = nil,
                                  game: String = "Skyrim") -> ([String?], String?) {
        struct Prep { let lead: String; let masked: String; let tags: [String]; let trail: String }
        var out = [String?](repeating: nil, count: texts.count)
        var preps = [Prep?](repeating: nil, count: texts.count)
        var unique: [String] = [], seen = Set<PyStr>()
        for (i, t) in texts.enumerated() {
            let core = pyStrip(t)
            let (m, tags) = mask(core, nil)
            if core.isEmpty || !LETTER.found(PH.sub(m) { _ in "" }) { out[i] = t; continue }
            let lead = String(t.unicodeScalars.prefix(pyLen(t) - pyLen(pyLStrip(t))))
            let trail = String(t.unicodeScalars.suffix(pyLen(t) - pyLen(pyRStrip(t))))
            preps[i] = Prep(lead: lead, masked: m, tags: tags, trail: trail)
            let x = toXML(m)
            if seen.insert(PyStr(x)).inserted { unique.append(x) }
        }
        if unique.isEmpty { return (out, nil) }

        let lock = NSLock()
        nonisolated(unsafe) var errors: [String] = []
        var glossaryID: String?
        if let g = glossary, tl == "fr" {
            do { glossaryID = try deeplGlossary(g, key: key) } catch { errors.append("\(error)") }
        }

        var chunks: [[String]] = [], cur: [String] = [], size = 0
        for x in unique {
            if !cur.isEmpty && (cur.count >= deeplChunkTexts || size + pyLen(x) > deeplChunkChars) { chunks.append(cur); cur = []; size = 0 }
            cur.append(x)
            size += pyLen(x)
        }
        if !cur.isEmpty { chunks.append(cur) }

        nonisolated(unsafe) var done: [PyStr: String] = [:]
        let gid = glossaryID
        parallel(chunks.count, workers: 3) { c in
            do {
                let res = try deeplChunk(chunks[c], key: key, tl: tl, glossaryID: gid, game: game)
                lock.lock(); for (k, v) in zip(chunks[c], res) { done[PyStr(k)] = v }; lock.unlock()
            } catch {
                lock.lock(); errors.append("\(error)"); lock.unlock()
            }
        }

        for (i, p) in preps.enumerated() {
            guard let p, let tr = done[PyStr(toXML(p.masked))], let line = unmask(fromXML(tr), p.tags) else { continue }
            let src = unmask(p.masked, p.tags) ?? ""
            out[i] = p.lead + restoreNames(src, line) + p.trail
        }
        return (out, errors.first)
    }
}
