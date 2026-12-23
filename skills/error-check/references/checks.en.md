# Checks and real cases

[한국어](checks.md)

The cases are bugs that really appeared while building web apps.

## 1. No response

Look for: pressing or dropping changes nothing at all: no screen, value, message or file.

- A palette showed the full list of subjects, but dropping looked them up in a different list. Subjects missing from that list silently went nowhere.
- Pressing [Add] in a dialog changed the value but did not redraw the dialog. Users thought it had failed, pressed again, and kept adding more.
- A message was hidden behind an open dialog.
- Places that did not accept the dragged item still looked like valid drop targets.

Where to look in the code: a bare `return` when a condition fails, `null` when nothing is found, an empty `catch`.

## 2. Page errors and messages

- The raw text of an unexpected error is shown to the user
- A redraw replaces the `input[type=file]`, so the file chosen in the picker is lost
- Messages overlap too quickly to be read

## 3. Undo

Method: capture the whole state as text after every button press and compare.

- Undo by recalculating changes values that were edited by hand. Restore the exact values from just before the change.
- One user action is split into several undo steps
- Ctrl+Z in a text field undoes work on the screen behind it

## 4. Recalculate and re-import

- Importing other data again overwrites values edited by hand. Mark the values that were edited directly.
- Changing the data deletes finished results without asking

## 5. Save, then open

- A newly added setting is missing from the save file
- Splitting long text for saving cuts an emoji in half, and the file no longer opens
- Putting a downloaded template back unchanged alters values
- Values from the work opened first leak into the work opened later

## 6. Cancel and failure

- [Cancel] was pressed, but part of the change had already been made
- Opening a damaged file stops midway and leaves only half of the previous work
- The save dialog was cancelled, but the app says "Saved"

## 7. Recounting results

Method: write a small separate script that reads only the result file. Do not call the app's functions. Checking with the same function repeats the same mistake.

- Whether one person is in two places at the same time
- Whether the totals match the original data
- Whether any row breaks the conditions that were set

## 8. Edge values

- The app hangs on a spreadsheet whose used range is recorded as endlessly wide
- The academic year is off by one in January and February
- Two people with the same name get mixed up
- Full-width digits, leading and trailing spaces, names with brackets
- If one value already breaks a rule, the whole check for that rule switches off

## 9. Overlap

- Pressing [Save] twice saves twice
- Changing a value during a calculation lets the old result overwrite the new value
- The result of an unfinished task appears on another screen

## 10. Appearance

- Text shows through above a table header
- Buttons are cut off on a narrow screen
- Grey text is hard to read
- Redrawing a dialog jumps back to the top

## Why checks miss bugs

| Why it was missed | What to do |
|---|---|
| No error text counts as a pass | Count "nothing changed" as a bug too |
| Tested with a single item | Try every item in the list, one by one |
| Only functions were called, not the screen | Use real buttons and real drag-and-drop |
| Only values were checked, not the screen | Check that values and screen change together |
| Only the first screen was seen | Fill in data, then open dialogs and collapsed sections |
