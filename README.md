<p align="center"><img src="assets/banner.svg" alt="Universal LLM Prompt Anonymizer" width="100%"></p>

<h1 align="center">Universal LLM Prompt Anonymizer for DeepSeek Harness</h1>

<p align="center">
  <b>Keep personal data out of cloud prompts.</b><br>
  A DeepSeek Harness plugin that starts a local proxy, replaces names, emails, phones and other PII with stable tokens, then restores the real values in the response.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-4D6BFE?style=flat-square" alt="DeepSeek Harness 0.2.x">
  <img src="https://img.shields.io/badge/node-%3E%3D22.15-339933?style=flat-square" alt="Node.js 22.15+">
  <img src="https://img.shields.io/badge/data-stays%20local-06b6d4?style=flat-square" alt="Data stays local">
</p>

<p align="center">
  <b>English</b> | <a href="README.ru.md">Русский</a>
</p>

This is a DeepSeek Harness plugin, not a skill. It starts the local proxy when the plugin loads and stops it when the plugin unloads.

```
You:      My name is Sarah Connor, email sarah@example.com.
Cloud:    My name is [[PERSON_a812_1]], email [[EMAIL_a812_1]].
You see:  My name is Sarah Connor, email sarah@example.com.
```

## What it does

1. Starts the local privacy proxy on `http://127.0.0.1:8787` with DeepSeek Harness.
2. Detects and replaces names, emails, phones, addresses, cards, IBANs, SSNs, IDs, IP addresses and other PII.
3. Keeps a stable token map in memory, sends placeholders to the provider, and restores real values in the streamed response.
4. Makes no cloud call except the provider request the proxy forwards.
5. Leaves the vault in memory only. It is not written to disk.

## Requirements

- DeepSeek Harness with the standard desktop or web profile.
- Node.js 22.15 or newer for the local NER models.
- About 1 GB of free disk space for the first model download. Later runs use the local cache.
- Network access for the first installation and the first NER model download.

## Installation

### From the Plugins page (recommended)

1. Open DeepSeek Harness.
2. Open **Plugins** in the sidebar.
3. Click **Add plugin** or **Install**.
4. Paste the repository URL:

```text
https://github.com/Closegamer/universal-llm-prompt-anonymizer-dsh
```

5. Click **Install**. The plugin manager adds the package, installs its dependencies, and enables the bundle.
6. Restart DeepSeek Harness once so the proxy starts with the app.

If `pnpm` asks to allow build scripts for the native model runtime, approve them in the Plugins page.

### Manual profile install (advanced)

1. Add the package to the profile:

```powershell
dsh plugin --profile desktop add github:Closegamer/universal-llm-prompt-anonymizer-dsh
```

2. Add `universal-llm-prompt-anonymizer-dsh` to `dsh.profile.bundles` in `%USERPROFILE%\.dsh\profiles\desktop\package.json`:

```json
{
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "universal-llm-prompt-anonymizer-dsh"
      ]
    }
  }
}
```

3. Restart DeepSeek Harness.

## Point DeepSeek Harness at the proxy

The plugin starts the proxy but does not rewrite your provider settings. Change the base URL of the provider you use in the DeepSeek Harness settings or profile to the matching proxy prefix.

| Provider | Base URL |
| --- | --- |
| OpenAI | `http://127.0.0.1:8787/openai/v1` |
| Anthropic | `http://127.0.0.1:8787/anthropic` |
| DeepSeek | `http://127.0.0.1:8787/deepseek/v1` |
| Google Gemini | `http://127.0.0.1:8787/gemini` |
| OpenRouter | `http://127.0.0.1:8787/openrouter/v1` |
| Groq | `http://127.0.0.1:8787/groq/openai/v1` |
| Mistral | `http://127.0.0.1:8787/mistral/v1` |
| xAI | `http://127.0.0.1:8787/xai/v1` |

The client keeps using its own API key. The proxy forwards authentication headers and never stores them.

Example profile override:

```yaml
- id: llm-deepseek
  name: '@deepseek-ai/dsh-llm-deepseek-api-key'
  config:
    baseURL: http://127.0.0.1:8787/deepseek/v1
```

## Configuration

Create `anonymizer.config.json` beside the installed plugin package or set `PROMPT_ANONYMIZER_CONFIG` to its path. The example is in `anonymizer.config.example.json`.

```json
{
  "port": 8787,
  "routes": {
    "/corp": "https://llm.corp.example/v1"
  },
  "ner": {
    "enabled": true,
    "latinThreshold": 0.75,
    "cyrillicThreshold": 0.6
  },
  "skipUpstreamHosts": ["localhost", "127.0.0.1", "::1", "[::1]"],
  "allowUnscanned": false,
  "log": true
}
```

To turn the name model off, set `ner.enabled` to `false`. Structured detectors still work.

## Verify

1. Start DeepSeek Harness.
2. Open `http://127.0.0.1:8787/health` in a browser. You should see `"service": "universal-llm-prompt-anonymizer"`.
3. Send a prompt with an email through the proxied provider.
4. The answer should show your real email, while the provider received a placeholder.

## How it works

1. The plugin registers one Cordis effect on load.
2. The effect starts the proxy with `src/server.js` and closes it on unload.
3. The proxy scans JSON and SSE bodies, replaces PII with stable tokens, forwards the request, and restores values in the response.
4. The token map lives only in process memory.

## Limits

1. The plugin starts the proxy only. You must point your provider base URL at it.
2. Detection is best effort. Review sensitive prompts before sending them.
3. The first NER model load can take time and disk space. Later loads use the cache.
4. Local providers such as Ollama are not routed through the proxy.
5. The proxy keeps the vault in memory, so a restart forgets the tokens and starts a new map.

## Uninstall

Open **Plugins**, open the plugin, and click **Remove**. For a manual install, remove the package name from `dsh.profile.bundles` and run:

```powershell
dsh plugin --profile desktop remove universal-llm-prompt-anonymizer-dsh
```

## License

MIT. See [LICENSE](LICENSE).

---

writtenBy('Closegamer', 2026)
