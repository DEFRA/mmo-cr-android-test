# Layer and overlap audit - Sign in (Android)

| Item          | Value                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------- |
| Flow          | Sign in screen, sign in, sign out, offline notice                                                                    |
| E2E source    | [`test/features/signIn.feature`](../../../test/features/signIn.feature) (14 scenarios)                               |
| App source    | `mmo-cr-android` `app/src/main/java/uk/gov/defra/mmocatchrecord/feature/signin`, `core/root/SessionCoordinator`      |
| App tests     | `mmo-cr-android` `app/src/test/.../feature/signin/**`, `core/root/SessionCoordinatorTests.kt`                        |
| Requirements  | `record-your-catch-requirements` skill, section 1 (`REQ-AUTH-01`-`11`); this baseline was written for **web**       |
| Method        | `shift-left-testing` skill (Q1-Q6, R1-R11) plus the proposed mobile rules R12-R15 below                              |
| Status        | Draft for review. No code changed.                                                                                   |
| Date          | 2026-12-23                                                                                                           |

## Android layers used in this audit

| Code    | Layer                         | Tooling in `mmo-cr-android`                                       | Sign-in examples                                                    |
| ------- | ----------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| **U**   | Unit                          | JUnit + fakes, `src/test`, no Robolectric                         | `SignInViewModelTests`, `SignInUseCaseTests`, `MsalSignInRepositoryTests`, `SessionCoordinatorTests` |
| **CUI** | Compose UI component (JVM)    | Robolectric + `createComposeRule`, `src/test`                     | `SignInScreenTests`, `SignInScreenAccessibilityTests`               |
| **E**   | Device E2E                    | Appium + WebdriverIO + Cucumber (this repo)                       | `signIn.feature`                                                    |

Proposed mobile rules (to add to the `shift-left-testing` skill once agreed):

- **R12** Offline/sync/retry logic → **U/I**; one **E** case for the visible end-to-end recovery.
- **R13** Real OS/device behaviour (actual connectivity changes, process death, backgrounding, notifications, browser hand-off) → **E**.
- **R14** Screen copy, field errors, TalkBack semantics, font scale, contrast and Welsh copy → **CUI**, not **E**.
- **R15** The real identity provider (Entra) is external and there is no mobile **S** layer, so behaviour that depends on Entra's real response needs **one E** case.

## 1. Layer assignment and overlap (existing E2E scenarios)

| #   | Scenario (signIn.feature)                                     | Req ID                    | Already proven lower                                                                                                   | Recommended layer | Verdict | Action                                                                                                                   |
| --- | ------------------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1   | Displays the sign-in controls                                 | AUTH-01                   | CUI: "sign in content renders fields, header, trouble section and the expandable details"                              | CUI               | ❌      | Remove from E. Every E journey already lands on this screen.                                                             |
| 2   | Expands and collapses the create account instructions        | AUTH-07                   | CUI renders the expandable details; toggle open/close **not confirmed** in a test name                                 | CUI               | ⚠️      | Add a CUI toggle test if missing, then remove from E.                                                                    |
| 3   | Keeps expanded instructions visible after scrolling           | AUTH-07                   | CUI: "renders every control at the maximum supported font scale"                                                       | CUI               | ⚠️      | Move to CUI (state kept on scroll). Low value on a device.                                                               |
| 4   | Opens Reset your password from Sign in                        | (REQ-PWD)                 | CUI: "forgotten password opens the reset journey…"; `ResetPasswordNavigationTests`                                     | CUI               | ❌      | Remove. `forgottenPassword.feature` already starts from this link on a device.                                           |
| 5   | Accepts email and password input (masked)                     | AUTH-01                   | CUI: "typing into the username and password fields updates the controlled state"; masking **not confirmed**            | CUI               | ⚠️      | Add a CUI assertion that the password is visually masked, then remove from E.                                            |
| 6   | Validates both empty fields                                   | AUTH-03                   | U: "submitting blank fields shows an inline error on each…"; CUI: "blank field errors show inline with the Error prefix" | E (one case)      | ✅      | **Keep** as the single representative validation case (R2).                                                             |
| 7   | Email-required message when email is empty                    | AUTH-03                   | U: "only the blank field is flagged, and editing a field clears its error"                                             | U                 | ⚠️      | Remove from E (R2, R3).                                                                                                  |
| 8   | Password-required message when password is empty              | AUTH-03                   | Same as #7                                                                                                             | U                 | ⚠️      | Remove from E (R2, R3).                                                                                                  |
| 9   | Error for an invalid email address (`not-an-email`)           | not in baseline           | U maps `InvalidCredentialsOrUnknownAccount` → generic message. Android has **no client-side email format check**        | E (fold into #10) | ⚠️      | Fold into the #10/#11 outline as a third example, or drop. See OQ-A1.                                                    |
| 10  | Error when the test account password is incorrect             | AUTH-02                   | U: enumeration guard in view model, use case and repository; CUI: same message on both fields                          | E (outline)       | ✅      | **Keep**, merged with #11 into one Scenario Outline (R15: proves real Entra responses are identical). See risk RK-1.     |
| 11  | Error for an unregistered email address                       | AUTH-02                   | As #10                                                                                                                 | E (outline)       | ✅      | **Keep** as the second outline example.                                                                                  |
| 12  | Signs in with valid credentials, then signs out               | AUTH-01, AUTH-05          | U: `SessionCoordinatorTests` sign-in/sign-out phases; `MsalSignInRepositoryTests`                                      | E                 | ✅      | **Keep**. Critical journey (R7).                                                                                         |
| 13  | Offline notice when launched in offline mode                  | (Android-only)            | CUI: "offline shows the notice, blocks sign in and the notice action re-checks"                                        | E (fold into #14) | ⚠️      | Drop or merge with #14. One real-device connectivity case is enough (R13).                                               |
| 14  | Handles losing connectivity while on the sign-in screen       | (Android-only)            | CUI covers the notice; real network change is device-only                                                             | E                 | ✅      | **Keep** (R13).                                                                                                          |

**Result:** 14 E scenarios → **4 E scenarios** (#6, outline #10/#11, #12, #14). That's 5 device runs if #9 is dropped, 6 if it's kept as an outline example. Prerequisite: add the 3 missing CUI checks (#2 toggle, #3 state on scroll, #5 masking).

## 2. Requirement alignment (REQ-AUTH vs Android)

| Req ID      | Android verdict         | Evidence                                                                                                  | Note / action                                                                                                       |
| ----------- | ----------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| AUTH-01     | Matches                 | `MsalSignInRepository`, `SessionCoordinator` → HOME                                                       | Destination is the **Home** screen, not `/records`. Add an Android acceptance criterion.                            |
| AUTH-02     | Matches                 | Enumeration-guard tests in three layers; `signin_error_invalid_credentials`                               | -                                                                                                                   |
| AUTH-03     | Differs (copy)          | `strings.xml`: "Enter your email address**.**" / "Enter your password**.**" plus "Error:" prefix          | Android copy ends with a full stop; web copy doesn't. Confirm which is correct (OQ-A2).                              |
| AUTH-04     | Differs (platform)      | `SessionCoordinator`: no session → SIGN_IN                                                                | No URLs on Android. Rewrite as "the app opens on Sign in when there's no valid session".                            |
| AUTH-05     | Matches                 | "signing out clears session and returns to SIGN_IN" (+ wipes downloaded records, cancels sync)            | Android also deletes the records stored on the device; add this as an Android acceptance criterion.                 |
| AUTH-06     | Matches (U only)        | "a rejected refresh signs out locally and shows sign in"                                                  | Can't be forced in E (same as web OQ-G6). U is the right layer.                                                     |
| AUTH-07     | Matches                 | CUI renders the expandable details; E #2                                                                  | -                                                                                                                   |
| AUTH-08     | Out of scope here       | -                                                                                                         | Belongs to vessel and records flows.                                                                                |
| AUTH-09     | **Unknown / not handled** | No lockout mapping in `feature/signin`; an Entra lockout would surface as Unknown → generic message     | OQ-A3. Risk RK-1 applies to the test account.                                                                       |
| AUTH-10     | **Differs**             | `CodeRequired` → `VerificationNotSupported` ("…needs a verification step the app does not support yet…"); `BrowserRequired` → browser fallback | Android doesn't support entering a one-time code in the app. Add an Android acceptance criterion or mark as a known gap (OQ-A4). |
| AUTH-11     | **Not implemented?**    | No `trim` in `feature/signin`                                                                             | Leading or trailing spaces may reach Entra. Add a U test in the app, and check with developers (OQ-A5).             |

**Android-only behaviour with no `REQ-*` ID yet** (all covered in U or CUI; propose new IDs such as `REQ-AUTH-M01`…):

| Behaviour                                                                     | Covered by                                                 | ADR                 |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------- |
| Offline sign-in grace period (14 days, configurable; up to 14 days is allowed, 14 days + 1 second is refused) | U `SessionCoordinatorTests`                                | ADR-0031            |
| Biometric app lock and re-entry after timeout                                 | U `SessionCoordinatorTests`                                | -                   |
| Offline notice blocks sign in; notice action re-checks                        | CUI, E #14                                                 | -                   |
| Network failure message (can retry); generic failure message                  | U, CUI                                                     | ADR-0011            |
| "Could not save your sign-in on this device" notice                           | U, CUI                                                     | -                   |
| Browser hand-off notice announced before the browser opens                    | U, CUI (a11y)                                              | ADR-0019            |
| Password cleared from memory after every outcome                              | U `MsalSignInRepositoryTests`                              | ADR-0019            |
| In-app Welsh toggle overrides the device language                             | CUI                                                        | ADR-0012            |
| Sign-out deletes the records downloaded to the device and cancels the sync and notification jobs | U `SessionCoordinatorTests`                                | ADR-0028, ADR-0030  |
| WCAG: 48dp targets, contrast, font scale, live regions, password-manager content types | CUI `SignInScreenAccessibilityTests`                       | -                   |

## 3. Shift-left opportunities

| Scenario(s)        | From | To  | Owner                                                  | Reason                                                     |
| ------------------ | ---- | --- | ------------------------------------------------------ | ---------------------------------------------------------- |
| #1, #4             | E    | CUI | already covered                                        | Pure duplicates.                                           |
| #2, #3, #5         | E    | CUI | `mmo-cr-android` `SignInScreenTests`                   | Screen state only; add the missing assertions first.       |
| #7, #8             | E    | U   | already covered (`SignInViewModelTests`)               | Validation matrix belongs in U (R2, R3).                   |
| #13                | E    | CUI | already covered                                        | One real-device connectivity case (#14) is enough.         |
| AUTH-11 trim       | -    | U   | `mmo-cr-android` `SignInViewModelTests`                | Pure input rule; currently untested and possibly missing.  |

## 4. Pyramid summary (sign-in only)

Counts are test functions in `mmo-cr-android` whose names relate to sign-in. `SessionCoordinatorTests` is counted in full because most of its tests concern the session.

```
Current                         Proposed
E    ██████████████  14         E    ████             4 (5-6 runs)
CUI  ███████████████ 31         CUI  ████████████████ 34 (+3)
U    ███████████████ 100+       U    ███████████████  100+ (+1 trim)
```

The app layers already form a healthy pyramid. The E layer is **top-heavy for this flow**: 10 of 14 device scenarios repeat checks that run in seconds on the JVM. Trimming them cuts device and BrowserStack time and lowers the risk of locking the test account (RK-1).

## 5. Risks and open questions

| ID    | Type     | Detail                                                                                                                                                         |
| ----- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RK-1  | Risk     | #10 submits a wrong password for the **shared test account** on every run. If Entra lockout (AUTH-09) is enabled, parallel or repeated runs can lock it. Use a dedicated "wrong password" account, or confirm the lockout threshold. |
| OQ-A1 | Question | Should Android check the email format before calling Entra? Web baseline doesn't define one. If not, drop #9.                                                   |
| OQ-A2 | Question | Error copy: trailing full stop on Android vs web. Which is the agreed copy?                                                                                      |
| OQ-A3 | Question | What should the user see when Entra locks the account? Android currently shows the generic error.                                                               |
| OQ-A4 | Question | Is "one-time code not supported in the app" an accepted Android limitation, or a gap against AUTH-10?                                                          |
| OQ-A5 | Question | Is the email trimmed anywhere on Android (Entra or the MSAL SDK)? If not, it's a defect against AUTH-11.                                                       |

## Next steps (when approved)

1. Agree the open questions with the PO/BA and update the requirements skill (Android acceptance criteria and the `REQ-AUTH-M*` IDs).
2. App team adds the 3 CUI checks and the trim unit test.
3. Trim `signIn.feature` to the 4 kept scenarios and tag them, e.g. `@REQ-AUTH-02 @layer-E`.
4. Repeat this audit for the next flow and add the result to `docs/test-strategy/scenario-catalogue/`.
