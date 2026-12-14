# MunchShift

[Open MunchShift](https://begonebot.github.io/MunchShift/) · [Download the offline app](https://github.com/begoneBOT/MunchShift/raw/refs/heads/main/MunchShift.html)

Spend a simulated day at Ternline, a fictional ferry company. Switch between three desks, skim the inbox, review a live draft and edit the team capacity workbook. Everything runs in one tab. Save the HTML file to use it offline.

## Try a shift

- Pick CEO, Engineer or Analyst with the buttons or keys **1**, **2**, **3**. Each desk remembers its latest file, inbox and chat while you switch.
- Type letters and numbers outside search fields or tap **+ Activity**. Watch the activity meter, quotes, chat and meetings. All prices and business data are fictional.
- Open a file, show the whole draft or replay it. Choose **Pause** to freeze the simulation. It also pauses while the tab is hidden or the workbook is open.
- Use **Spreadsheet** or **Esc** to switch views. Select a cell, enter a value and press **Enter**. **F2** opens the formula bar. Delta is Actual minus Plan. Clear an override to restore the calculation. Undo and redo are available on the toolbar.
- The theme starts black. Select the sun or moon to change it. Only that preference is saved when browser storage is available.
- **Reshuffle the day** and reload both reset all three desks and discard workbook edits.

On a phone, the workbook opens with the team names and planned hours in view. Tap a cell, choose **Edit cell**, then tap the check mark to apply the change. In landscape, Undo, Redo and Edit share a row with the formula bar. Swipe the grid horizontally for additional columns.

## Development

The workbook is created on first use and reused for the rest of the session. Opening it pauses the desk. Returning to the desk preserves the workbook's selection and history.

The current edition uses plain JavaScript, CSS and SVG. It includes no runtime dependencies. The first release was a different implementation, preserved with its original license in [the historical snapshot](https://github.com/begoneBOT/MunchShift/tree/beb9232).

Use Node.js 24 or newer. Run `npm run build` to generate both `MunchShift.html` and `docs/index.html`. Run `npm run check` to compare them against the sources. To run the simulated interaction tests, install test dependencies with `npm ci`, then run `npm test`.

GitHub Pages serves the docs folder on main. [MIT license](LICENSE)
