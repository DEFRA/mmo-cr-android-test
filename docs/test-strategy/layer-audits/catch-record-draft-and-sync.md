# Layer and overlap audit - Continue a catch record after closing (Android)

| Item          | Value                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Flow          | Catch area map after the app is minimised (feature title: "Continue a catch record after closing")                                                     |
| E2E source    | [`test/features/catchRecordDraftAndSync.feature`](../../../test/features/catchRecordDraftAndSync.feature) (1 scenario)                                 |
| App source    | `mmo-cr-android` `app/src/main/java/uk/gov/defra/mmocatchrecord/feature/catchrecord/presentation/wizard/map`, `feature/catchrecord/data/map`, `feature/catchrecord/data/local` |
| App tests     | `mmo-cr-android` `app/src/test/.../wizard/map/**` (`MapScreenTests`, `MapCanvasTests`, `MapCameraTests`, `MapSupportTests`), `data/map/AssetMapDataRepositoryTests`, `app/src/androidTest/.../wizard/map/MapScreenTest` |
| Requirements  | `record-your-catch-requirements` skill, sections 4 (`REQ-DRF`) and 9 (`REQ-ARE`), section 17 (`REQ-NFR`); this baseline was written for **web**        |
| Method        | `shift-left-testing` skill (Q1-Q6, R1-R11) plus the proposed mobile rules R12-R15 below                                                                |
| Status        | Draft for review. No code changed.                                                                                                                     |
| Date          | 2026-12-23                                                                                                                                             |

## Android layers used in this audit

| Code    | Layer                         | Tooling in `mmo-cr-android`                                                     | Examples for this flow                                                         |
| ------- | ----------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **U**   | Unit                          | JUnit + fakes, `src/test`, no Robolectric                                       | `MapCameraTests`, `MapSupportTests`, `MapDataViewModelTests`, `CatchRecordFlowViewModelTests` |
| **CUI** | Compose UI component          | Robolectric + `createComposeRule` in `src/test`, or Compose tests in `androidTest` | `MapScreenTests`, `MapCanvasTests`, `androidTest` `MapScreenTest`              |
| **I**   | Integration (Android)         | Room in-memory / WorkManager test / MockWebServer (Robolectric)                 | `AssetMapDataRepositoryTests` (asset loading with fallback)                    |
| **E**   | Device E2E                    | Appium + WebdriverIO + Cucumber (this repo)                                     | `catchRecordDraftAndSync.feature`                                              |

Proposed mobile rules (to add to the `shift-left-testing` skill once agreed):

- **R12** Offline/sync/retry logic → **U/I**; one **E** case for the visible end-to-end recovery.
- **R13** Real OS/device behaviour (actual connectivity changes, process death, backgrounding, notifications, browser hand-off) → **E**.
- **R14** Screen copy, field errors, TalkBack semantics, font scale, contrast and Welsh copy → **CUI**, not **E**.
- **R15** The real identity provider (Entra) is external and there is no mobile **S** layer, so behaviour that depends on Entra's real response needs **one E** case.

**What the steps really do** (from `test/step-definitions`):

- `I minimise the app for 10 seconds` → `driver.execute('mobile: backgroundApp', { seconds: 10 })`. The process is **not** killed; this only proves `onStop` → `onStart`, not state restoration after process death.
- `I select a statistical sub area on the map` → `catchAreaPage.selectLocation()`. The step comment says the app "saves the area and moves on by itself", which matches the app (`MapScreenTests` "gridScreenShowsIdentifyingMeasurementInTitleAndSubmitsTappedCell").
- `the selected area is highlighted` → only checks that the code the map announced matches `SUB_AREA_CODE`, **or** that the species page is shown. It never checks a highlight, because the screen has already moved on. The step name over-claims.

## 1. Layer assignment and overlap (existing E2E scenarios)

| #   | Scenario (catchRecordDraftAndSync.feature)          | Req ID                         | Already proven lower                                                                                                                                                                                                                                                           | Recommended layer         | Verdict | Action                                                                                                                                                                                                                                       |
| --- | --------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Catch area map resumes after the app is minimised   | ARE-02, (Android-only, REQ-OFF-M06) | CUI: "gridScreenShowsIdentifyingMeasurementInTitleAndSubmitsTappedCell", `MapCanvasTests` "tappingASeaOverlappingRectangleSelectsItAndDrawsGridLandLabelsAndPorts"; U: `MapCameraTests` "Saver round trips a camera through save and restore". Map state uses `rememberSaveable` (seen in `MapScreen.kt`), but a test that **recreates** the map screen (`StateRestorationTester` / activity recreate) is **not confirmed** | CUI + E (one case, moved) | ⚠️      | Add a CUI state-restoration test for the map. Then either drop this scenario, or move it to `catchSubAreaMap.feature` as the single R13 lifecycle case, using real process death instead of a 10-second background, and rename the last step to what it proves ("I move on to the species page"). |

**Result:** 1 E scenario → **0 E scenarios in this file** (optionally 1 moved to `catchSubAreaMap.feature`). The feature file can then be deleted. Its title and narrative ("saved and sent when I have a connection") describe the draft and sync rules that actually live in `manageCatchRecordsOffline.feature`; see the overlap note below.

**Overlap with the other two features in this batch:** none in steps, but a **naming overlap**: this feature's title and narrative promise draft saving and sync, which are tested by `manageCatchRecordsOffline.feature` (#8, #9, #6, #7) and `offlineSubmissionNotification.feature`. Readers looking for draft/sync coverage will land here and find a map test. Map overlap is with `catchSubAreaMap.feature` "Select area using the map" (same selection step).

## 2. Requirement alignment (REQ-ARE / REQ-DRF / REQ-NFR vs Android)

| Req ID      | Android verdict         | Evidence                                                                                                                                                         | Note / action                                                                                                                                                                         |
| ----------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ARE-02      | Differs (platform)      | `MapCanvasTests` "tappingASeaOverlappingRectangleSelectsItAndDrawsGridLandLabelsAndPorts", "tappingOutsideEverySeaOverlappingRectangleClearsSelection"; `MapScreenTests` "gridScreenShowsIdentifyingMeasurementInTitleAndSubmitsTappedCell" | Web: selecting highlights the rectangle and shows its code, then the user saves. Android: a tap selects **and submits**, so the highlight is never visible to E. Add an Android acceptance criterion (OQ-SYN2). |
| ARE-03      | Differs (platform)      | `MapScreenTests` "gridScreenWhenMapDataFailsToLoadStillShowsOtherAndAccessibleError"; `MapDataViewModelTests` "retry re-invokes the repository and can recover from a prior failure" | Android map data is a bundled asset (ADR-0013), so "could not be loaded" is a local parse failure, not a network one. Other is still offered.                                        |
| ARE-05      | Unknown                 | `MapScreenTests` "returningAfterTheGearsRectangleWasSavedStillShowsThatGearInsteadOfAnError"; `MapSupportTests` camera fallbacks                                 | "Resuming a draft re-centres the map on the saved area" is **not confirmed** in a test name. "Offline-only map selection can't be saved" does not apply: Android saves offline by design (ADR-0013). OQ-SYN4. |
| DRF-02      | Matches                 | U `CatchRecordFlowViewModelTests` "fresh viewmodel rehydrates persisted draft after process death"                                                              | Relevant to the feature title. The E scenario here does not test it; `manageCatchRecordsOffline.feature` #8/#9 do.                                                                    |
| NFR-01      | Differs (platform)      | As ARE-03                                                                                                                                                        | No network dependency for the map on Android.                                                                                                                                         |

**Android-only behaviour with no `REQ-*` ID yet** (propose IDs in the `REQ-OFF-M*` series; IDs shared with the other two audits in this batch):

| Proposed ID  | Behaviour                                                                                                     | Covered by                                                                                                     | ADR                 |
| ------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------- |
| REQ-OFF-M06  | The map works offline from bundled data, with fallback parsing when the generated asset is missing or stale   | I `AssetMapDataRepositoryTests` "falls back to on-device parsing when the generated asset is missing", "…is corrupt", "…is a stale format version" | ADR-0013            |
| REQ-OFF-M06  | Map camera and selection survive configuration change / process death (`rememberSaveable`, `MapCamera.Saver`) | U `MapCameraTests` "Saver round trips a camera through save and restore"; screen-level restore **not confirmed** | ADR-0013            |
| REQ-OFF-M01  | Draft answers are saved at each step and rehydrated after process death                                      | U `CatchRecordFlowViewModelTests` "fresh viewmodel rehydrates persisted draft after process death", "vessel selected with no existing draft persists it immediately so it survives back navigation" | ADR-0006, ADR-0018  |
| -            | Map initial camera falls back to nearby rectangles, then a UK-waters default, never throwing                  | U `MapCameraTests` "falls back to the union bbox centroid of the nearby rectangle codes when no port matches", "null departure port with no nearby matches still returns a camera, never throwing" | ADR-0017            |
| -            | Map accessibility: custom action to the radio list; port labels named, not just dots                         | CUI `MapScreenTests` "mapNodeExposesACustomAccessibilityActionToTheRadioList"; `MapCanvasTests` "aVisiblePortIsNamedOnTheMapNotJustMarkedWithADot" | -                   |

## 3. Shift-left opportunities

| Scenario(s)              | From | To  | Owner                                                   | Reason                                                                                                   |
| ------------------------ | ---- | --- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| #1 (state after resume)  | E    | CUI | `mmo-cr-android` `MapScreenTests`                       | Add a `StateRestorationTester` case: selected code and camera are restored. Runs in seconds on the JVM.   |
| #1 (map shown, tap)      | E    | CUI | already covered (`MapScreenTests`, `MapCanvasTests`)    | Rendering and tap-to-select are already proven in two Compose suites (JVM and `androidTest`).            |
| ARE-05 re-centre         | -    | U   | `mmo-cr-android` `MapCameraTests`                       | "Initial camera centres on the saved code" is a pure function of the saved code; add if missing.         |

## 4. Pyramid summary (map resume only)

Counts are `@Test` functions found with `grep -c "@Test"` in the named classes. U = `MapCameraTests` (13) + `MapSupportTests` (20) + `MapDataViewModelTests` (3) + the 2 process-death tests in `CatchRecordFlowViewModelTests`. I = `AssetMapDataRepositoryTests` (7). CUI = `MapScreenTests` (31) + `MapCanvasTests` (15) + `androidTest` `MapScreenTest` (15).

```
Current                         Proposed
E    █                1         E    ▏                0 (optionally 1, moved)
CUI  ███████████████  61        CUI  ███████████████  62 (+1 restore)
I    ██               7         I    ██               7
U    ██████████       38        U    ██████████       38-39 (+1 re-centre if missing)
```

The app layers already form a healthy pyramid for the map. The single E scenario adds little: it does not kill the process, and its last assertion cannot see a highlight. The value it was aiming at (state survives the app being closed) is better proven by a CUI restore test, plus at most one real process-death case on a device.

## 5. Risks and open questions

| ID     | Type     | Detail                                                                                                                                                                                                 |
| ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RK-SYN1 | Risk    | `mobile: backgroundApp` for 10 s keeps the process alive, so the scenario passes even if state restoration after process death is broken. It gives false confidence for the feature's stated goal.  |
| RK-SYN2 | Risk    | "the selected area is highlighted" falls back to "species page is shown" when the map announces no code. The scenario can pass without any area being selected on the map.                           |
| RK-SYN3 | Risk    | Reaching the catch area screen needs vessel, dates, ports and gear on a real device (several minutes per run on BrowserStack) for a check that runs in under a second in CUI.                           |
| OQ-SYN1 | Question | What is this feature meant to cover? Its title and narrative ("saved and sent when I have a connection") match `manageCatchRecordsOffline.feature`, but its only scenario is a map lifecycle check. Merge or delete? |
| OQ-SYN2 | Question | Is "tap a rectangle selects **and** moves on" the agreed Android behaviour? It differs from REQ-ARE-02 (highlight, then save) and conflicts with the "Statistical area" example in `manageCatchRecordsOffline.feature` #1, which presses Save and continue on the map. `catchSubAreaMap.feature` "No area selected" is `@skip` for the same reason. |
| OQ-SYN3 | Question | Must the wizard (including the map) restore after real process death, or only after backgrounding? If process death is an AC, the E case should use it.                                               |
| OQ-SYN4 | Question | Does resuming a draft re-centre the map on the saved area (REQ-ARE-05)? Not confirmed in an Android test name.                                                                                         |

## Next steps (when approved)

1. Agree OQ-SYN1 and OQ-SYN2 with the PO/BA; add the `REQ-OFF-M*` IDs (shared with the other two audits) to the requirements skill.
2. App team adds the CUI map state-restoration test (and the re-centre U test if missing).
3. Delete `catchRecordDraftAndSync.feature`, or move its scenario to `catchSubAreaMap.feature` with a real process-death step and an honest final step name, tagged e.g. `@REQ-OFF-M06 @layer-E`.
4. Read this audit together with `manage-catch-records-offline.md` and `offline-submission-notification.md`, which hold the draft and sync coverage this feature's title promises.
