<p align="center"><img src="assets/banner.ru.svg" alt="Universal LLM Prompt Anonymizer" width="100%"></p>

<h1 align="center">Universal LLM Prompt Anonymizer для DeepSeek Harness</h1>

<p align="center">
  <b>Не отправляйте персональные данные в облачные промпты.</b><br>
  Плагин DeepSeek Harness запускает локальный прокси, заменяет имена, email, телефоны и другие персональные данные стабильными токенами, а затем возвращает реальные значения в ответе.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="Лицензия: MIT"></a>
  <img src="https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-4D6BFE?style=flat-square" alt="DeepSeek Harness 0.2.x">
  <img src="https://img.shields.io/badge/node-%3E%3D22.15-339933?style=flat-square" alt="Node.js 22.15+">
  <img src="https://img.shields.io/badge/data-stays%20local-06b6d4?style=flat-square" alt="Данные остаются локально">
</p>

<p align="center">
  <a href="README.md">English</a> | <b>Русский</b>
</p>

Это плагин DeepSeek Harness, а не skill. Он запускает локальный прокси при загрузке плагина и останавливает его при выгрузке.

```
Вы:       Меня зовут Иван Петров, email ivan@example.com.
Облако:   Меня зовут [[PERSON_a812_1]], email [[EMAIL_a812_1]].
Вы видите: Меня зовут Иван Петров, email ivan@example.com.
```

## Что делает плагин

1. Запускает локальный прокси приватности на `http://127.0.0.1:8787` вместе с DeepSeek Harness.
2. Находит и заменяет имена, email, телефоны, адреса, карты, IBAN, SSN, идентификаторы, IP-адреса и другие персональные данные.
3. Держит стабильную карту токенов в памяти, отправляет провайдеру заполнители и возвращает реальные значения в потоковом ответе.
4. Не делает облачных запросов, кроме запроса к провайдеру, который пересылает прокси.
5. Хранит карту только в памяти. Она не пишется на диск.

## Требования

- DeepSeek Harness со стандартным профилем desktop или web.
- Node.js 22.15 или новее для локальных NER-моделей.
- Около 1 ГБ свободного места для первой загрузки моделей. Дальше используется локальный кэш.
- Сеть для первой установки и первой загрузки NER-моделей.

## Установка

### Через страницу Plugins (рекомендуется)

1. Откройте DeepSeek Harness.
2. Откройте **Plugins** в боковой панели.
3. Нажмите **Add plugin** или **Install**.
4. Вставьте адрес репозитория:

```text
https://github.com/Closegamer/universal-llm-prompt-anonymizer-dsh
```

5. Нажмите **Install**. Менеджер плагинов добавит пакет, установит зависимости и включит bundle.
6. Перезапустите DeepSeek Harness один раз, чтобы прокси стартовал вместе с приложением.

Если `pnpm` попросит разрешить build-скрипты для нативного runtime моделей, разрешите их на странице Plugins.

### Ручная установка в профиль (для продвинутых)

1. Добавьте пакет в профиль:

```powershell
dsh plugin --profile desktop add github:Closegamer/universal-llm-prompt-anonymizer-dsh
```

2. Добавьте `universal-llm-prompt-anonymizer-dsh` в `dsh.profile.bundles` в `%USERPROFILE%\.dsh\profiles\desktop\package.json`:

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

3. Перезапустите DeepSeek Harness.

## Направьте DeepSeek Harness на прокси

Плагин запускает прокси, но не меняет настройки провайдеров. Измените base URL провайдера в настройках или профиле DeepSeek Harness на подходящий префикс прокси.

| Провайдер | Base URL |
| --- | --- |
| OpenAI | `http://127.0.0.1:8787/openai/v1` |
| Anthropic | `http://127.0.0.1:8787/anthropic` |
| DeepSeek | `http://127.0.0.1:8787/deepseek/v1` |
| Google Gemini | `http://127.0.0.1:8787/gemini` |
| OpenRouter | `http://127.0.0.1:8787/openrouter/v1` |
| Groq | `http://127.0.0.1:8787/groq/openai/v1` |
| Mistral | `http://127.0.0.1:8787/mistral/v1` |
| xAI | `http://127.0.0.1:8787/xai/v1` |

Клиент продолжает использовать свой API-ключ. Прокси пересылает заголовки авторизации и никогда их не сохраняет.

Пример переопределения профиля:

```yaml
- id: llm-deepseek
  name: '@deepseek-ai/dsh-llm-deepseek-api-key'
  config:
    baseURL: http://127.0.0.1:8787/deepseek/v1
```

## Настройка

Создайте `anonymizer.config.json` рядом с установленным пакетом плагина или укажите путь в `PROMPT_ANONYMIZER_CONFIG`. Пример лежит в `anonymizer.config.example.json`.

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

Чтобы отключить модель имён, установите `ner.enabled` в `false`. Структурные детекторы продолжат работать.

## Проверка

1. Запустите DeepSeek Harness.
2. Откройте `http://127.0.0.1:8787/health` в браузере. Вы должны увидеть `"service": "universal-llm-prompt-anonymizer"`.
3. Отправьте промпт с email через проксируемого провайдера.
4. В ответе должен быть ваш реальный email, а провайдер получил заполнитель.

## Как это устроено

1. Плагин регистрирует один Cordis effect при загрузке.
2. Effect запускает прокси через `src/server.js` и закрывает его при выгрузке.
3. Прокси сканирует JSON и SSE, заменяет персональные данные стабильными токенами, пересылает запрос и восстанавливает значения в ответе.
4. Карта токенов живёт только в памяти процесса.

## Ограничения

1. Плагин только запускает прокси. Вы сами направляете base URL провайдера на него.
2. Детекторы работают по принципу best effort. Проверяйте чувствительные промпты перед отправкой.
3. Первая загрузка NER-моделей может занять время и место на диске. Дальше используется кэш.
4. Локальные провайдеры вроде Ollama не проходят через прокси.
5. Карта токенов хранится в памяти, поэтому после перезапуска токены начинаются заново.

## Удаление

Откройте **Plugins**, откройте плагин и нажмите **Remove**. При ручной установке уберите имя пакета из `dsh.profile.bundles` и выполните:

```powershell
dsh plugin --profile desktop remove universal-llm-prompt-anonymizer-dsh
```

## Лицензия

MIT. См. [LICENSE](LICENSE).

---

writtenBy('Closegamer', 2026)
