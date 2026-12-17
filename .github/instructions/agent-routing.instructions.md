---
applyTo: '**'
description: 'Route pasted BDD/Gherkin and Android page source XML to the matching custom agent, and define shared repo conventions'
---

# Agent routing & shared conventions

Android-only WebdriverIO v10 + Appium (UiAutomator2) + Cucumber (`@wdio/cucumber-framework`) + Allure, TypeScript (ESM, `"type": "module"`), Page Object Model for the Record Your Catch app. See `README.md` for setup.

## Route pasted input to the matching custom agent

Check every user message before doing anything else:

- **BDD / Gherkin** — contains `Feature:`, `Scenario:`, `Scenario Outline:`, `Background:` or lines starting with `Given` / `When` / `Then` / `And` / `But`, even with no other text. Treat it as "add these as tests" and delegate to the `BDD → Test Case` agent, passing the full text unchanged plus any extra instructions (target feature file, tag). If the message also contains page source XML, pass that too; the BDD agent delegates it to `XML → Page Object`.
- **Android page source XML only** — contains a `<hierarchy` element or `android.widget.*` / `android.view.*` nodes (inline or in an attached file), even with no other text. Treat it as "update the page object for this screen" (fix changed locators, add missing ones, or create the page object) and delegate to the `XML → Page Object` agent, passing the full XML or the attached file path.
- If subagents are unavailable, follow `.github/agents/bdd-to-testcase.agent.md` or `.github/agents/xml-to-pageobject.agent.md` yourself.

Afterwards, summarise the files created or changed and the check results.

## Shared repo facts

- **No iOS:** Android-only; never create iOS paths or files.
- **Logging:** `logStep` / `logInfo` / `logWarn` / `logError` from `test/common/logger.ts`. Never add `allureReporter.step` wrappers (Allure reports each Cucumber step).
- **Locator helpers (`test/helpers/locators.ts`)** — import and call directly (not via `this.`) instead of hand-writing XPath: `headingWithText()`, `headingContaining()`, `headingContainingAnyOf()`, `headingWithAnyText()`, `textViewWithText()`, `textViewStartingWith()`, `clickableWithText()`, `checkableWithText()`, `buttonWithText()`, `buttonWithContentDesc()`, `buttonWithContentDescContaining()`, `textContainingAnyOf()` / `textsContainingAnyOf()`, `xpathLiteral()`; for `a | b` unions use `anyOf()` with the XPath builders `textViewXPath()`, `buttonXPath()`, `containsAny()`, `invalidFieldXPath`.
- **`BasePage` (`test/page-objects/base/basePage.ts`)** — do not re-declare:
    - Elements: `offlineBanner`, `offlineBannerLabel`, `saveAndContinueButton`, `downloadPdfButton`, `referenceText`.
    - Actions: `saveAndContinue()`, `setFieldValue(getter, value)`, `hideKeyboard()`, `scrollUntilDisplayed(el, options)`, `scrollToTop()`, `goBack(times)`, `moveToBackground(seconds)`, `openApp()`, `close()`, `clickDownloadPdf()`, `getRecordReference()`.
    - Specialised bases in the same folder: `BaseSearchPage`, `BasePortPage`, `BaseYesNoPage`, `BaseDatePage`.
- **`homePage`:** `homeTab`, `goToHome()`, `openDraftRecord()`, `continueDraftRecord()`, `deleteDraftRecord()`.
- **Unconfirmed selectors:** mark with `// unverified: <reason>` (not `TODO`).
- **Live MCP grounding (`appium-mcp` / `wdio-mcp`):** only start a session to resolve an ambiguous or missing selector, never for screens already covered.
    - Appium: `appium-mcp-select_device` (Android) → `appium-mcp-appium_session_management` (`action=create`) → `appium-mcp-appium_get_page_source` / `appium-mcp-generate_locators` / `appium-mcp-appium_find_element` / `appium-mcp-appium_screenshot`.
    - WebdriverIO: `wdio-mcp-start_session`, `wdio-mcp-snapshot`, `wdio-mcp-get_screenshot`.
    - Always close the session (`appium-mcp-appium_session_management` `action=delete` / `wdio-mcp-close_session`).

## Checks & running tests

- **Static checks:** `npm run format && npm run git:pre-commit-hook && npm run steps:check` (`git:pre-commit-hook` = `format:check` + `lint` + `typecheck`; `steps:check` = Cucumber dry-run excluding `@manual`, fails on undefined steps).
- **Running scenarios** (needs an Android emulator/device, Appium, `ANDROID_TEST_EMAIL` / `ANDROID_TEST_PASSWORD`; only when asked):
    - Local: `npm run test:android:feature -- <feature path>`; filter with `CUCUMBER_TAGS='@tag'` (not `--cucumberOpts.tagExpression`, removed in Cucumber v13). `@skip` is always excluded.
    - BrowserStack: `NODE_USE_ENV_PROXY=1 npm run test:android:browserstack:feature -- <feature path>`.
