# Design QA — 산현중 윈도우 기본기능 정복하기

final result: passed

## Visual target and approved changes

The source is the second displayed title concept, followed by the user-approved speech-bubble revision: `확정_제목_말풍선_v2.png`. User explicitly requested a viewport-sized home with no scrolling, a lesson dropdown, a start button, and the exact bubble text `윈도우는 처음이지? 함께하자`. The source title image is not a complete lesson-screen mock; lesson structure reuses the supplied simulator and follows the same navy/mint palette.

## Findings and fixes

- Initial P2: long home course grid required scrolling. Removed it and used one immediately available lesson dropdown.
- Initial P2: outer frame reduced image area. Removed home frame and margins, used a full-viewport artwork stage and compact bottom controls.
- P2: legacy pale topbar chips inherited white text. Set chip text to a dark color.
- P2: source artwork and browser UI showed different browser branding. Replaced the legacy Edge taskbar icon and label with Chrome using the Simple Icons asset.
- No outstanding P0/P1/P2 visual findings in the checked final states. On narrow displays, maintaining image aspect ratio intentionally leaves some background area rather than distorting or cropping the title.

## Five fidelity surfaces

- Typography: original title lettering retained inside the artwork; readable Noto Sans KR body and Do Hyeon headings. Form labels are explicit and keyboard focus is visible.
- Spacing: full-viewport home, compact bottom controls, dropdown navigation and short mission pages. Actual browser metrics were 858×702 with document height 702 and 1366×768 with document height 768; no outer scroll on home.
- Color: deep navy, mint controls, warm yellow accents and coral title match the chosen direction. Dark text is used on mint controls; light text is used on navy.
- Images: white Persian cat and tablet, title text and requested bubble visible. The generated PNG was encoded losslessly as WebP and decoded pixels were verified identical. Original/generated title and rendered final home were shown together in the same comparison input. Final screenshot: `qa/home-fullscreen.jpg`.
- Content: exact school title, no app login or persistent progress; all 18 lessons open. Training labels distinguish simulated mail/submit actions from actual services.

## Interaction checks

- Chrome: free selection of lesson 13, wrong/correct answer feedback, next mission, composing a virtual email, its simulated sent state, mouse selection, folder double-click, no console errors in checked states, and upload/final-submit distinction.
- Final compact layout: in-app browser after Chrome extension disconnected; dropdown to a later lesson, start from beginning, actual practice-file chooser selection and success feedback all passed. The Chrome extension's upload automation was unavailable, and its file URL permission was not changed.
- Earlier responsive check: 390px home had no horizontal overflow. Simulator lessons are intended for notebook screens and retain a minimum usable virtual desktop width on smaller displays.
- Build, three learning checks, and four Sites-compatibility checks passed before publication. No 30-student physical classroom test was performed. School Wi-Fi and Google service availability remain environmental variables.

## Follow-up

Pilot the exercises on the school's actual notebooks and account configuration. Review optional refinements only after real student feedback.
