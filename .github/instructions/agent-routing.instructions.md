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

Single source of truth for both custom agents (`.github/agents/*.agent.md`), which read this file first instead of repeating it.

- **No iOS:** Android-only; never create iOS paths or files.
- **Code style:** 4-space indentation; relative imports without file extensions.
- **Logging:** `logStep` / `logInfo` / `logWarn` / `logError` from `test/common/logger.ts`. Never add `allureReporter.step` wrappers (Allure reports each Cucumber step).
- **Unconfirmed selectors:** mark with `// unverified: <reason>` (not `TODO`). Never invent ids or texts.
- **`{page}` parameter:** register `Then I should be on the ... page` destinations in `test/support/pages.ts` only (`parameterTypes.ts` reads `pageNames`).

### Page objects

- `test/page-objects/<category>/` (`app`, `auth`, `catch-area`, `gear`, `species`, `submission`, `trip`); file `camelCasePage.ts`, `export class PascalCasePage extends <Base>`, last line `export default new PascalCasePage();`.
- Getters return elements without `await`; collections use `$$()`; parameterised elements are methods returning `$()`. Every action method starts with `logStep('...')`.
- Bases in `test/page-objects/base/` — never re-declare what they provide:
    - `BasePage` (default) — elements `offlineBanner`, `offlineBannerLabel`, `saveAndContinueButton`, `downloadPdfButton`, `referenceText`; actions `saveAndContinue()`, `setFieldValue(getter, value)`, `hideKeyboard()`, `scrollUntilDisplayed(el, options)`, `scrollToTop()`, `isDisplayedWithin(el, timeout)` / `expectAbsentWhileScrolling(el, description)` (negative checks), `goBack(times)`, `moveToBackground(seconds)`, `openApp()`, `close()`, `clickDownloadPdf()`, `getRecordReference()`.
    - `BaseSearchPage` — search + suggestions; implement `searchResult(name)`; provides `searchField`, `firstSuggestion`, `searchAndSelect()`, `searchSelectAndContinue()`.
    - `BasePortPage` — saved-port/add-port screens (`addPortButton`, `clickAddPort()`).
    - `BaseYesNoPage` — Yes/No radios (`yesOption`, `noOption`, `selectYes()`, `selectNo()`).
    - `BaseDatePage` — day/month/year pickers (`enterDate()`, `enterDateAndContinue()`).
- `homePage`: `homeTab`, `goToHome()`, `openDraftRecord()`, `continueDraftRecord()`, `deleteDraftRecord()`.

### Locator helpers (`test/helpers/locators.ts`)

Import and call directly (`import { headingWithText } from '../../helpers/locators'`, not `this.`). They escape quotes with `xpathLiteral()`; never hand-write an XPath a helper covers, and never use raw `$('...')` in step definitions.

| Element                                                 | Write                                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Heading (`heading="true"`) — exact / partial            | `headingWithText('...')` (whitespace-tolerant: `'normalized'`) / `headingContaining('...')` |
| Heading — any of several (copy varies by state)         | `headingWithAnyText([...])` (exact) / `headingContainingAnyOf([...])`                       |
| `TextView` — exact / prefix                             | `textViewWithText('...')` / `textViewStartingWith('...')`                                   |
| `TextView` containing any of several strings            | `textContainingAnyOf([...])` (list: `textsContainingAnyOf`)                                 |
| Clickable `View` containing text (buttons, links, rows) | `clickableWithText('...')`                                                                  |
| Checkable `View` containing text (radio, checkbox)      | `checkableWithText('...')` (prefix: `checkableWithText('...', 'prefix')`)                   |
| Clickable-or-checkable row (search results)             | `selectableWithText('...')` (substring: `'partial'`)                                        |
| `EditText` labelled by a child `content-desc`           | `editTextWithLabel('...'[, 'prefix'])` / `editTextWithLabelContainingAnyOf([...])`          |
| Unlabelled `EditText` — first / filtered / nth / all    | `editText()` / `editText('@password="true"')` / `nthEditText(n)` / `editTexts()`            |
| Any element whose text or `content-desc` contains text  | `textOrDescContaining('...')`                                                               |
| `Button` by `@text`                                     | `buttonWithText('...')`                                                                     |
| `Button` by `content-desc` — exact / partial            | `buttonWithContentDesc('...')` / `buttonWithContentDescContaining('...')`                   |
| Composite XPath (sibling, nested card, custom state)    | `textViewWithTextXPath('...')`, `viewWithTextXPath(state, '...')`, `TEXT_VIEW`              |
| Union, e.g. error-summary `Button` or invalid field     | `anyOf(buttonXPath(containsAny([...])), invalidFieldXPath)`                                 |

If a pattern recurs and no helper fits, add one to `locators.ts`. Otherwise, in order:

1. Stable non-empty `content-desc`: `$('~<content-desc>')`.
2. Meaningful `resource-id`: `$('//*[@resource-id="<pkg>:id/<name>"]')`.
3. XPath built with `textViewXPath()` / `buttonXPath()` / `editTextXPath()` / `xpathLiteral(value)`; comment dynamic text with an example value. Avoid `/hierarchy/...`, `@bounds`, `@index`, `@drawing-order`; if unavoidable, add `// unverified: brittle selector — confirm a stable id`.

### Live MCP grounding (`appium-mcp` / `wdio-mcp`)

Only start a session to resolve an ambiguous or missing selector, never for screens already covered.

- Appium: `appium-mcp-select_device` (Android) → `appium-mcp-appium_session_management` (`action=create`) → `appium-mcp-appium_get_page_source` / `appium-mcp-generate_locators` / `appium-mcp-appium_find_element` / `appium-mcp-appium_screenshot`.
- WebdriverIO: `wdio-mcp-start_session`, `wdio-mcp-snapshot`, `wdio-mcp-get_screenshot`.
- Always close the session (`appium-mcp-appium_session_management` `action=delete` / `wdio-mcp-close_session`).

## Checks & running tests

- **Static checks** (run after every change and fix every failure): `npm run format && npm run git:pre-commit-hook && npm run steps:check` (`git:pre-commit-hook` = `format:check` + `lint` + `typecheck`; `steps:check` = Cucumber dry-run excluding `@manual`, fails on undefined steps).
- **Running scenarios** (needs an Android emulator/device, Appium, `ANDROID_TEST_EMAIL` / `ANDROID_TEST_PASSWORD`; never unless asked):
    - Local: `npm run test:android:feature -- <feature path>`; filter with `CUCUMBER_TAGS='@tag'` (not `--cucumberOpts.tagExpression`, removed in Cucumber v13). `@skip` is always excluded.
    - BrowserStack: `NODE_USE_ENV_PROXY=1 npm run test:android:browserstack:feature -- <feature path>`.
