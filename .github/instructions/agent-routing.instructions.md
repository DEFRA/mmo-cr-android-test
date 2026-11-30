---
applyTo: '**'
description: 'Route pasted BDD/Gherkin and Android page source XML to the matching custom agent, and define shared repo conventions'
---

# Agent routing & shared conventions

Android-only WebdriverIO v10 + Appium (UiAutomator2) + Cucumber (`@wdio/cucumber-framework`) + Allure, TypeScript (ESM, `"type": "module"`), Page Object Model for the Record Your Catch app. See `README.md` for setup.

## Route pasted input to the matching custom agent

Check every user message before doing anything else:

- **BDD / Gherkin** — the message contains `Feature:`, `Scenario:`, `Scenario Outline:`, `Background:` or lines starting with `Given` / `When` / `Then` / `And` / `But`, even with no other text. Treat it as a request to add tests. Delegate to the `BDD → Test Case` custom agent as a subagent, passing the user's full pasted text unchanged plus any extra instructions (for example which feature file or tag to use). If subagents are unavailable, follow `.github/agents/bdd-to-testcase.agent.md` yourself.
- **Android page source XML** — the message (or an attached file) contains a `<hierarchy` element or `android.widget.*` / `android.view.*` nodes, even with no other text. Treat it as a request to update the page object for that screen: fix locators that changed and add missing ones, or create the page object if none exists. Delegate to the `XML → Page Object` custom agent the same way (pass the full XML, or the attached file path), or follow `.github/agents/xml-to-pageobject.agent.md` yourself.

After the agent finishes, summarise the files it created or changed and the result of its checks.

## Shared repo facts

- **No iOS:** This repo is Android-only; never create iOS paths or files.
- **Logging:** Use `logStep`, `logInfo`, `logWarn`, `logError` from `test/common/logger.ts`. Never add `allureReporter.step` wrappers (Allure reports each Cucumber step).
- **Shared `BasePage` (`test/page-objects/base/basePage.ts`):** Provides `offlineBanner`, `offlineBannerLabel`, `saveAndContinueButton`, `saveAndContinue()`, `hideKeyboard()`, `setFieldValue(getter, value)`, `scrollUntilDisplayed(element, options)`, `openApp()`, `close()`. `homePage` provides `homeTab`, `goToHome()`, `openDraftRecord()`, `continueDraftRecord()`, `deleteDraftRecord()`. Do not re-declare these.
- **Live MCP grounding (`appium-mcp` / `wdio-mcp`):** Only start/attach a session when resolving or confirming an ambiguous/missing selector; never spin one up for screens already covered.
    - **Appium MCP:** `appium-mcp-select_device` (Android) → `appium-mcp-appium_session_management` (`action=create`) → `appium-mcp-appium_get_page_source` / `appium-mcp-generate_locators` / `appium-mcp-appium_find_element` / `appium-mcp-appium_screenshot`.
    - **WebdriverIO MCP:** `wdio-mcp-start_session`, `wdio-mcp-snapshot`, `wdio-mcp-get_screenshot`.
    - **Always close sessions** (`appium-mcp-appium_session_management` `action=delete` / `wdio-mcp-close_session`) when finished.

## Checks & running tests

- **Static checks:** `npm run format && npm run git:pre-commit-hook && npm run steps:check` (`git:pre-commit-hook` runs `format:check`, `lint`, and `typecheck`; `steps:check` runs Cucumber dry-run excluding `@manual`).
- **Running scenarios:** Requires an Android emulator/device + Appium + `ANDROID_TEST_EMAIL` / `ANDROID_TEST_PASSWORD`:
    - Local Android: `npm run test:android:feature -- <feature path>` (filter by tag using `CUCUMBER_TAGS='@tag'`, not `--cucumberOpts.tagExpression`, which Cucumber v13 removed).
    - BrowserStack: `NODE_USE_ENV_PROXY=1 npm run test:android:browserstack:feature -- <feature path>`.
