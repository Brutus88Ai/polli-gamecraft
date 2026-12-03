import { ArcadeClient, injectSandboxBridge } from "./pollinations-client.js";
import { encodeGameHash, decodeGameHash } from "./share-codec.js";
import { STARTER_GAMES } from "./starter-games.js";

const client = new ArcadeClient();
let activeGame = { title: STARTER_GAMES[0].title, dream: STARTER_GAMES[0].dream, html: STARTER_GAMES[0].html };
let lastSandboxError = "";
let showingCode = false;

const els = {
    dreamInput: document.getElementById("dream-input"),
    modelSelect: document.getElementById("model-select"),
    backdropToggle: document.getElementById("backdrop-toggle"),
    btnGenerate: document.getElementById("btn-generate"),
    remixInput: document.getElementById("remix-input"),
    btnRemix: document.getElementById("btn-remix"),
    btnAutofix: document.getElementById("btn-autofix"),
    errorBanner: document.getElementById("error-banner"),
    demoList: document.getElementById("demo-list"),
    btnShare: document.getElementById("btn-share"),
    btnDownload: document.getElementById("btn-download"),
    statusLine: document.getElementById("status-line"),
    gameTitle: document.getElementById("game-title"),
    gameFrame: document.getElementById("game-frame"),
    codeViewer: document.getElementById("code-viewer"),
    btnRestart: document.getElementById("btn-restart"),
    btnToggleCode: document.getElementById("btn-toggle-code"),
    authStatus: document.getElementById("auth-status")
};

function clearError() {
    lastSandboxError = "";
    els.errorBanner.classList.add("hidden");
    els.btnAutofix.classList.add("hidden");
}

function loadGameIntoFrame(gameObj) {
    activeGame = { ...gameObj };
    clearError();
    els.gameTitle.textContent = activeGame.title;
    els.gameFrame.srcdoc = injectSandboxBridge(activeGame.html);
    els.codeViewer.textContent = activeGame.html;
}

function renderDemoButtons() {
    els.demoList.innerHTML = "";
    STARTER_GAMES.forEach((g) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn";
        btn.textContent = `▶ ${g.title}`;
        btn.addEventListener("click", () => {
            els.dreamInput.value = g.dream;
            loadGameIntoFrame(g);
            els.statusLine.textContent = `Loaded built-in demo: ${g.title} (0 Pollen).`;
        });
        els.demoList.appendChild(btn);
    });
}

async function handleGenerate() {
    const dream = els.dreamInput.value.trim();
    if (!dream) return alert("Describe your game idea first.");
    if (!client.getApiKey()) {
        els.statusLine.textContent = "Sign in with <polli-connect> above to forge a custom AI game (BYOP).";
        return;
    }

    els.btnGenerate.disabled = true;
    els.statusLine.textContent = `Forging playable game with ${els.modelSelect.value}...`;
    try {
        const html = await client.generateGame({
            dream,
            model: els.modelSelect.value,
            withBackdrop: els.backdropToggle.checked
        });
        const title = dream.split(/\s+/).slice(0, 5).join(" ") + " (AI Forged)";
        loadGameIntoFrame({ title, dream, html });
        els.statusLine.textContent = "Game forged! Click inside the canvas to play, remix, or share link.";
    } catch (err) {
        els.statusLine.textContent = `Generation error: ${err.message}`;
    } finally {
        els.btnGenerate.disabled = false;
    }
}

async function handleRemix(instructionOverride = "") {
    const instruction = instructionOverride || els.remixInput.value.trim();
    if (!instruction) return alert("Enter a remix tweak or bug fix instruction.");
    if (!client.getApiKey()) {
        els.statusLine.textContent = "Connect via <polli-connect> above to remix games with AI.";
        return;
    }

    els.btnRemix.disabled = true;
    els.btnAutofix.disabled = true;
    els.statusLine.textContent = "Applying AI remix to current game code...";
    try {
        const html = await client.remixGame({
            currentHtml: activeGame.html,
            instruction,
            model: els.modelSelect.value
        });
        loadGameIntoFrame({ ...activeGame, html });
        if (!instructionOverride) els.remixInput.value = "";
        els.statusLine.textContent = "Remix applied cleanly!";
    } catch (err) {
        els.statusLine.textContent = `Remix error: ${err.message}`;
    } finally {
        els.btnRemix.disabled = false;
        els.btnAutofix.disabled = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    renderDemoButtons();

    document.querySelectorAll("#vibe-chips .chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            els.dreamInput.value = chip.dataset.dream || "";
        });
    });

    const hashGame = (() => {
        try { return decodeGameHash(window.location.hash); } catch { return null; }
    })();

    if (hashGame) {
        els.dreamInput.value = hashGame.dream || "";
        loadGameIntoFrame(hashGame);
        els.statusLine.textContent = "Loaded shared playable game from URL (#game=...).";
    } else {
        els.dreamInput.value = STARTER_GAMES[0].dream;
        loadGameIntoFrame(STARTER_GAMES[0]);
    }

    els.btnGenerate.addEventListener("click", handleGenerate);
    els.btnRemix.addEventListener("click", () => handleRemix());
    els.btnAutofix.addEventListener("click", () => handleRemix(`Fix this runtime error cleanly: ${lastSandboxError}`));
    els.btnRestart.addEventListener("click", () => loadGameIntoFrame(activeGame));

    els.btnToggleCode.addEventListener("click", () => {
        showingCode = !showingCode;
        els.codeViewer.classList.toggle("hidden", !showingCode);
        els.btnToggleCode.textContent = showingCode ? "Back to Game" : "View Source";
    });

    els.btnShare.addEventListener("click", async () => {
        const hash = encodeGameHash(activeGame);
        const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
        window.location.hash = hash;
        try {
            await navigator.clipboard.writeText(shareUrl);
            els.statusLine.textContent = "Playable share URL copied to clipboard!";
        } catch {
            els.statusLine.textContent = "Share URL updated in address bar.";
        }
    });

    els.btnDownload.addEventListener("click", () => {
        const blob = new Blob([activeGame.html], { type: "text/html" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "arcadeforge-game.html";
        a.click();
        URL.revokeObjectURL(a.href);
    });

    window.addEventListener("message", (ev) => {
        if (ev.data?.type === "ARCADE_ERROR") {
            lastSandboxError = ev.data.message;
            els.errorBanner.textContent = `Sandbox runtime error: ${lastSandboxError}`;
            els.errorBanner.classList.remove("hidden");
            els.btnAutofix.classList.remove("hidden");
        }
    });

    const connectWidget = document.querySelector("polli-connect");
    if (connectWidget) {
        connectWidget.addEventListener("change", () => {
            const key = connectWidget.apiKey;
            if (key) {
                localStorage.setItem("polli:key", key);
                els.authStatus.textContent = `BYOP Connected (${key.slice(0, 6)}…)`;
            } else {
                localStorage.removeItem("polli:key");
                els.authStatus.textContent = "Demo Mode · Sign in to forge with AI";
            }
        });
    }
});
