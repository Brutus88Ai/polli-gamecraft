export const API_BASE = "https://gen.pollinations.ai";

export function extractGameHtml(rawText) {
    const text = String(rawText || "").trim();
    const fence = text.match(/```(?:html)?\s*([\s\S]*?)```/i);
    const html = (fence ? fence[1] : text).trim();
    const docIdx = html.search(/<!doctype\s+html|<html/i);
    return docIdx >= 0 ? html.slice(docIdx).trim() : html;
}

export function injectSandboxBridge(html, backdropDataUrl = "") {
    const bridge = `<script>
window.__ARCADE_BG__ = ${JSON.stringify(backdropDataUrl || "")};
window.addEventListener("error", function (e) {
  try { parent.postMessage({ type: "ARCADE_ERROR", message: e.message || "Runtime error" }, "*"); } catch (_) {}
});
window.addEventListener("unhandledrejection", function (e) {
  try { parent.postMessage({ type: "ARCADE_ERROR", message: String(e.reason || "Promise rejection") }, "*"); } catch (_) {}
});
</script>`;
    if (/<\/head>/i.test(html)) {
        return html.replace(/<\/head>/i, `${bridge}\n</head>`);
    }
    return `${bridge}\n${html}`;
}

export class ArcadeClient {
    getApiKey() {
        const widget = typeof document !== "undefined" ? document.querySelector("polli-connect") : null;
        return widget?.apiKey || localStorage.getItem("polli:key") || null;
    }

    async generateGame({ dream, model, withBackdrop }) {
        const key = this.getApiKey();
        if (!key) {
            throw new Error("Please connect via <polli-connect> first (Bring Your Own Pollen).");
        }

        let backdropDataUrl = "";
        if (withBackdrop) {
            const imgPrompt = encodeURIComponent(`atmospheric retro arcade game background art for: ${dream}, rich colors, dark contrast, no text, no UI`);
            const imgUrl = `${API_BASE}/image/${imgPrompt}?model=tongyi-mai/z-image-turbo&width=800&height=450&nologo=true`;
            try {
                const imgRes = await fetch(imgUrl, { headers: { Authorization: `Bearer ${key}` } });
                if (imgRes.ok) {
                    const blob = await imgRes.blob();
                    backdropDataUrl = await new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(String(reader.result || ""));
                        reader.readAsDataURL(blob);
                    });
                }
            } catch {
                // Proceed without custom backdrop if image generation fails.
            }
        }

        const systemPrompt = `You are an expert HTML5 Canvas indie game developer.
Output ONE complete, self-contained HTML5 file (starting with <!DOCTYPE html>) with inline CSS and JavaScript.
Requirements:
- Responsive 100% viewport <canvas> centered on #060913 background, playable immediately with keyboard (Arrow keys / WASD / Space) and click/touch controls.
- Clear crisp HUD showing score, lives/health, game-over overlay, and Press R / Click to Restart.
- Subtle procedural WebAudio sound effects unlocked on first user key/click (never throws on headless browsers).
- If window.__ARCADE_BG__ is a non-empty URL/data URI, optionally draw it softly behind the gameplay or fallback to procedural parallax.
- Return ONLY the raw HTML file inside a single \`\`\`html code block. No prose outside the block.`;

        const res = await fetch(`${API_BASE}/v1/chat/completions`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${key}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: `Build a fun playable browser game based on this idea:\n${dream}` }
                ]
            })
        });

        if (!res.ok) {
            throw new Error(`Pollinations API error (${res.status}): ${await res.text()}`);
        }
        const data = await res.json();
        const html = extractGameHtml(data.choices?.[0]?.message?.content || "");
        if (!/<canvas/i.test(html) || !/<script/i.test(html)) {
            throw new Error("Generated output was missing a playable <canvas> or <script>. Please retry.");
        }
        return injectSandboxBridge(html, backdropDataUrl);
    }

    async remixGame({ currentHtml, instruction, model }) {
        const key = this.getApiKey();
        if (!key) {
            throw new Error("Please connect via <polli-connect> to remix games with AI.");
        }
        const res = await fetch(`${API_BASE}/v1/chat/completions`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${key}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model,
                messages: [
                    {
                        role: "system",
                        content: "Modify the provided self-contained HTML5 Canvas game cleanly according to the user's tweak. Keep all existing controls working and return ONLY one complete ```html code block."
                    },
                    {
                        role: "user",
                        content: `Requested tweak:\n${instruction}\n\nCurrent game HTML:\n\`\`\`html\n${currentHtml.slice(0, 18000)}\n\`\`\``
                    }
                ]
            })
        });
        if (!res.ok) {
            throw new Error(`Remix failed (${res.status}): ${await res.text()}`);
        }
        const data = await res.json();
        const html = extractGameHtml(data.choices?.[0]?.message?.content || "");
        return injectSandboxBridge(html);
    }
}
