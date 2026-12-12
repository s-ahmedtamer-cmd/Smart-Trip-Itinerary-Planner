# Accessibility audit report

## Scope
Manual implementation review of the Smart Trip & Itinerary Planner interface against the assignment's WCAG AA requirements.

## Implemented checks
- Semantic landmarks, headings, labels, and native form controls are used throughout the workspace.
- Activity creation uses labelled inputs and displays validation errors next to their fields.
- Dialogs expose `role="dialog"`, `aria-modal="true"`, and labelled headings. Escape dismisses the activity and conflict dialogs.
- Destructive actions require confirmation through an alert dialog.
- Budget and overpacked-day status messages are exposed to assistive technology.
- Drag handles have a keyboard-accessible alternative through activity edit and day selection; keyboard shortcuts support undo, redo, and quick add.
- Focus-visible outlines and high-contrast text styles are provided.

## Verification status
This is an implementation checklist, not an automated axe-core result. Run the app and execute axe DevTools or Lighthouse Accessibility in the target browser before submission. Record the actual tool version, date, tested route, and any remaining findings here. Do not claim a zero-issue automated scan until it has been run.

## Manual test cases
1. Navigate the page using Tab and Shift+Tab.
2. Create an activity using only the keyboard.
3. Trigger a validation error and confirm the message is announced.
4. Open and dismiss dialogs with Escape.
5. Enable dark mode and inspect text and control contrast.
6. Filter activities and confirm the result state is understandable.
