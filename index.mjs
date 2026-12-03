// writtenBy('Closegamer', 2026)
// Universal LLM Prompt Anonymizer for DeepSeek Harness.
// Starts the local PII proxy with the plugin and stops it on unload.
import path from "node:path"
import { fileURLToPath } from "node:url"
import { loadConfig } from "./src/config.js"
import { startServer } from "./src/server.js"

const dir = path.dirname(fileURLToPath(import.meta.url))

async function isProxy(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/health`, {
      signal: AbortSignal.timeout(1000),
    })
    const body = await response.json()
    return body?.service === "universal-llm-prompt-anonymizer"
  } catch {
    return false
  }
}

export const name = "prompt-anonymizer"

export function apply(ctx, config = {}) {
  ctx.effect(() => {
    let server
    let stopped = false
    const port = Number(config.port ?? 8787)

    void (async () => {
      try {
        if (await isProxy(port)) {
          console.error(`[prompt-anonymizer] reusing the proxy on port ${port}`)
          return
        }

        const loaded = loadConfig(config.configFile ?? path.join(dir, "anonymizer.config.json"))
        loaded.config.port = port
        loaded.config.host = config.host ?? loaded.config.host
        if (config.noNer) loaded.config.ner.enabled = false

        const started = await startServer(loaded.config)
        if (stopped) {
          started.server.close()
          return
        }
        server = started.server
        console.error(`[prompt-anonymizer] proxy listening on ${started.url}`)
      } catch (error) {
        console.error(`[prompt-anonymizer] proxy failed: ${error.message}`)
      }
    })()

    return () => {
      stopped = true
      if (server) server.close()
    }
  })
}
