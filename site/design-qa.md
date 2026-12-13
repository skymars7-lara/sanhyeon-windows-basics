# Design QA — 산현중 윈도우 기본기능 정복하기

final result: passed for checked notebook and preview states

## Approved design

Preserve the second pixel-game title artwork, white Persian cat holding a tablet, and the exact speech bubble 윈도우는 처음이지? 함께하자. Latest user corrections supersede the earlier dropdown design: left menu heading at the top, all 18 lessons visible, start-from-beginning at the bottom, no 어느 단원이든… note, and no scrolling on the home or menu. Every lesson now uses hands-on virtual Windows operations adapted from the original supplied HTML.

## Findings resolved

- Removed objective-choice React lessons and their Practice component. All 18 metadata entries point to distinct simulator stages.
- Added virtual Start/search/power/settings, Chrome navigation/tabs, account sign-in/out, Gmail attachments, Classroom upload/final submit, and Drive sharing to the original virtual filesystem and window engine.
- Removed lesson dropdowns and preserved the full lesson list throughout practice.
- Long original hand diagrams and additional explanations now open through a help button. Completed instructions give way to success feedback. The final file checklist became six short action steps.
- Removed duplicate internal stage numbering that disagreed with the visible lesson number.
- Kept title artwork intact, with no controls over the title or cat. Narrower aspect ratios intentionally leave navy background around the image.

## Five fidelity surfaces

- Typography: original image lettering preserved; readable Korean labels and visible focus. Sidebar shows all titles without truncation at the checked sizes.
- Spacing: top-aligned menu, bottom start button, remaining viewport for artwork or simulator. Home/menu document heights equal viewport heights at 858×702 and 1366×768. Revised typing and final-mission panels also fit the default preview height.
- Color: navy/mint/yellow/coral palette retained. Dark text on mint and pale chips; light text on navy.
- Images: title, tablet, white Persian cat, exact bubble preserved. Evidence: qa/home-sidebar.jpg.
- Content: virtual services explicitly labelled; fake credentials and recipient only. No persistent progress, actual mail, account creation, or remote file sharing.

## Verification

- Opened all 18 lessons through the visible sidebar and confirmed each starts in the virtual desktop.
- Completed power-on → Start → shutdown and sign-in → account confirmation → logout → close → completion screens.
- Completed desktop selection → Explorer launch → minimize/restore → Start search for 메모장 → launch.
- Completed Gmail compose → recipient/subject/body → virtual document picker → attachment → send → sent folder.
- Checked help dialog, compact original typing/file panels, final mission, all-lesson menu, bottom start button, removed note, and zero home dropdowns.
- Production build and 19 automated checks passed. Checks cover virtual browser navigation/credentials, state reset/download/app launch, mail attachments, Drive rights, Classroom upload/submit, lesson coverage, script load order/syntax, and Sites packaging. GitHub Pages CI runs the whole suite after building.

## Limits

Not every action in every original simulator stage was replayed. Physical school notebooks, actual school accounts and a 30-student classroom session have not been tested. Very narrow screens are unsuitable for a full virtual desktop and keyboard; the target remains shared notebook screens.
