import test from "node:test";
import assert from "node:assert/strict";
import { encodeGameHash, decodeGameHash } from "../share-codec.js";
import { extractGameHtml, injectSandboxBridge } from "../pollinations-client.js";
import { STARTER_GAMES } from "../starter-games.js";

test("encodeGameHash and decodeGameHash roundtrip preserves HTML and unicode title", () => {
    const sample = {
        title: "Star Courier — ★",
        dream: "Dodge solar flares",
        html: "<!DOCTYPE html><html><body><canvas id='c'></canvas></body></html>"
    };
    const hash = encodeGameHash(sample);
    assert.ok(hash.startsWith("#game="));
    const decoded = decodeGameHash(hash);
    assert.deepEqual(decoded, sample);
});

test("extractGameHtml strips markdown code fences cleanly", () => {
    const raw = "Here is your game:\n```html\n<!DOCTYPE html><html><body><canvas></canvas><script>1</script></body></html>\n```";
    const extracted = extractGameHtml(raw);
    assert.ok(extracted.startsWith("<!DOCTYPE html>"));
    assert.ok(!extracted.includes("```"));
});

test("injectSandboxBridge injects error hook and optional backdrop URI", () => {
    const wrapped = injectSandboxBridge("<html><head></head><body></body></html>", "data:image/png;base64,AAA");
    assert.match(wrapped, /window\.__ARCADE_BG__/);
    assert.match(wrapped, /ARCADE_ERROR/);
});

test("starter demo games each contain canvas and script", () => {
    assert.equal(STARTER_GAMES.length, 3);
    for (const g of STARTER_GAMES) {
        assert.match(g.html, /<canvas/i);
        assert.match(g.html, /<script>/i);
    }
});
