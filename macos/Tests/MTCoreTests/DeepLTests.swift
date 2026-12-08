// Moteur DeepL : masquage XML des balises, glossaire réutilisé ou créé, quota épuisé repris par Google. Réseau simulé.

import XCTest
@testable import MTCore

final class FakeDeepL: Transport, @unchecked Sendable {
    let lock = NSLock()
    var calls: [(method: String, url: String, body: [String: Any]?)] = []
    var glossaries: [[String: Any]] = []
    var quotaExceeded = false

    func send(url: String, body: Data?, headers: [String: String], timeout: TimeInterval) throws -> HTTPResult {
        let method = headers[httpMethodHeader] ?? (body == nil ? "GET" : "POST")
        let obj = body.flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
        lock.lock(); calls.append((method, url, obj)); lock.unlock()
        func js(_ o: Any) -> Data { try! JSONSerialization.data(withJSONObject: o) }
        if headers["Authorization"] != "DeepL-Auth-Key k:fx" { return HTTPResult(status: 403, data: js(["message": "Forbidden"])) }
        if url.hasSuffix("/v2/usage") { return HTTPResult(status: 200, data: js(["character_count": 1200, "character_limit": 500000])) }
        if url.hasSuffix("/v2/glossaries") && method == "GET" { return HTTPResult(status: 200, data: js(["glossaries": glossaries])) }
        if url.contains("/v2/glossaries/") && method == "DELETE" {
            let id = url.components(separatedBy: "/").last!
            lock.lock(); glossaries.removeAll { ($0["glossary_id"] as? String) == id }; lock.unlock()
            return HTTPResult(status: 204, data: Data())
        }
        if url.hasSuffix("/v2/glossaries") && method == "POST" {
            let g: [String: Any] = ["glossary_id": "new-id", "name": obj!["name"]!, "source_lang": "en", "target_lang": "fr"]
            lock.lock(); glossaries.append(g); lock.unlock()
            return HTTPResult(status: 201, data: js(g))
        }
        if url.hasSuffix("/v2/translate") {
            if quotaExceeded { return HTTPResult(status: 456, data: js(["message": "Quota exceeded"])) }
            let texts = obj!["text"] as! [String]
            // Traduction simulée : « Whiterun » → « Blancherive » si glossaire, balises XML gardées, « Hello » → « Bonjour ».
            let tr = texts.map { t -> [String: Any] in
                var r = t.replacingOccurrences(of: "Hello", with: "Bonjour")
                if obj!["glossary_id"] != nil { r = r.replacingOccurrences(of: "Whiterun", with: "Blancherive") }
                return ["text": r]
            }
            return HTTPResult(status: 200, data: js(["translations": tr]))
        }
        throw NetError.other("inconnu")
    }
}

final class DeepLTests: XCTestCase {
    let fake = FakeDeepL()
    var savedWords = ""
    override func setUp() {
        Engines.transport = fake
        savedWords = Engines.wordsPath
        Engines.wordsPath = "/nonexistent"
        Engines.resetWords()
        Engines.deeplGlossaryIDs = [:]
    }
    override func tearDown() {
        Engines.wordsPath = savedWords
        Engines.resetWords()
    }

    let glossary = Engines.buildGlossary([
        ["rec": "LCTN", "field": "FULL", "source": "Whiterun", "dest": "Blancherive"],
        ["rec": "LCTN", "field": "FULL", "source": "Riften", "dest": "Faillaise"],
    ])

    func testXMLRoundTrip() {
        let (m, tags) = Engines.mask("Hello <Alias=Player> & %d gold\nBye", nil)
        let x = Engines.toXML(m)
        XCTAssertFalse(x.contains("<Alias"))
        XCTAssertTrue(x.contains("&amp;"))
        XCTAssertEqual(Engines.unmask(Engines.fromXML(x), tags), "Hello <Alias=Player> & %d gold\nBye")
        XCTAssertEqual(Engines.fromXML(#"a <x i="3"></x> b"#), "a ⟦3⟧ b")
    }

    func testBatchWithGlossary() {
        fake.glossaries = [["glossary_id": "old", "name": "mTRANSLATOR 000000000000", "source_lang": "en", "target_lang": "fr"]]
        let texts = ["  Hello Whiterun <Alias=Player>!  ", "%d", "", "Hello Whiterun <Alias=Player>!"]
        let (out, warn) = Engines.deeplBatch(texts, key: "k:fx", tl: "fr", glossary: glossary)
        XCTAssertNil(warn)
        XCTAssertEqual(out, ["  Bonjour Blancherive <Alias=Player>!  ", "%d", "", "Bonjour Blancherive <Alias=Player>!"])
        // Ancien glossaire supprimé, nouveau créé ; texte en double envoyé une seule fois, point d'accès gratuit
        XCTAssertEqual(fake.glossaries.map { $0["glossary_id"] as! String }, ["new-id"])
        let tr = fake.calls.filter { $0.url.hasSuffix("/v2/translate") }
        XCTAssertEqual(tr.count, 1)
        XCTAssertTrue(tr[0].url.hasPrefix("https://api-free.deepl.com"))
        XCTAssertEqual((tr[0].body!["text"] as! [String]).count, 1)
        XCTAssertEqual(tr[0].body!["glossary_id"] as? String, "new-id")

        // Deuxième lot : glossaire en cache, aucune nouvelle création
        fake.calls = []
        _ = Engines.deeplBatch(["Hello"], key: "k:fx", glossary: glossary)
        XCTAssertFalse(fake.calls.contains { $0.url.contains("glossaries") })
    }

    func testGlossaryReusedFromAccount() throws {
        let name = Engines.glossaryName(Engines.glossaryTSV(glossary!))
        fake.glossaries = [["glossary_id": "kept", "name": name, "source_lang": "en", "target_lang": "fr"]]
        XCTAssertEqual(try Engines.deeplGlossary(glossary!, key: "k:fx"), "kept")
        XCTAssertFalse(fake.calls.contains { $0.method == "POST" })
    }

    func testQuotaFallsBackToGoogle() {
        fake.quotaExceeded = true
        let (out, warn) = Engines.deeplBatch(["Hello"], key: "k:fx", glossary: nil)
        XCTAssertEqual(out, [nil])
        XCTAssertTrue(warn?.contains("456") ?? false)
    }

    func testUsageAndBadKey() throws {
        let u = try Engines.deeplUsage("k:fx")
        XCTAssertEqual(u.count, 1200)
        XCTAssertEqual(u.limit, 500000)
        XCTAssertThrowsError(try Engines.deeplUsage("bad"))
        XCTAssertTrue(fake.calls.last!.url.hasPrefix("https://api.deepl.com"))
    }
}
