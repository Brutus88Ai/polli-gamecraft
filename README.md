# ArcadeForge

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

Describe the game you dream of and play it immediately in a sandboxed HTML5 Canvas studio — then **remix** mechanics with follow-up prompts, **auto-fix** runtime errors, export standalone `.html`, or copy a zero-Pollen **#game= share link** via Bring Your Own Pollen (`<polli-connect>`).

**Live App:** [https://brutus88ai.github.io/polli-gamecraft/](https://brutus88ai.github.io/polli-gamecraft/)

![ArcadeForge Preview](https://raw.githubusercontent.com/Brutus88Ai/polli-gamecraft/main/docs/screenshot.png)

## Features & Models

- **Free Code Generation (`paid_only: false`)**: `openai/gpt-5.4-nano`, `deepseek/deepseek-v4.1-flash`, and `z-ai/glm-5.3-flash` via `POST https://gen.pollinations.ai/v1/chat/completions`.
- **Optional Backdrop Art**: `tongyi-mai/z-image-turbo` via `GET https://gen.pollinations.ai/image/{prompt}`.
- **Sandboxed Error Bridge**: Catches `window.onerror` inside the `<iframe>` and unlocks one-click **Auto-Fix Runtime Error**.
- **Built-in Demo Examples**: 3 playable starter games (*Neon Asteroid Dodger*, *Lunar Gravity Lander*, *Crystal Cavern Dash*) work immediately at 0 Pollen.
- **Official BYOP**: Uses `<polli-connect app-key="pk_MGURr39qJEnVNdW5" models="text,image">`.

Built for [Pollinations Quest #20021](https://github.com/pollinations/pollinations/issues/20021).
