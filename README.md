# Medicine Store - Keyboard-Friendly Autocomplete

## About this project
This is a first-year web development case study. It shows how a medicine search box can display matching suggestions while the user types. The user can select a suggestion with a mouse or keyboard.

## Technologies used
- HTML - webpage structure
- CSS - page design
- JavaScript - search and keyboard functions
- JSON - sample medicine catalogue

## Project files
- `index.html` - contains the page structure and search box.
- `style.css` - contains colours, spacing and responsive design.
- `script.js` - loads data, searches medicines, handles keyboard keys and stores recent searches.
- `products.json` - contains 86 sample catalogue records.

## How to run in VS Code
1. Download and extract the project ZIP.
2. Open the extracted folder in Visual Studio Code.
3. If needed, install the Live Server extension.
4. Right-click `index.html`.
5. Select **Open with Live Server**.

Live Server is needed because the JavaScript file uses `fetch()` to read `products.json`.

## Main functions included
1. The medicine data is loaded from JSON once when the page starts.
2. Search starts after the user types at least two characters.
3. Extra spaces are removed and the search ignores capital/small letter differences.
4. Names that start with the typed letters appear first. Other names containing the letters appear after them. Results in each group are alphabetical.
5. Matching letters are highlighted safely using DOM elements and text nodes.
6. Arrow Down and Arrow Up move through the suggestions.
7. Enter selects a suggestion. Escape closes the suggestion list.
8. Keyboard selection wraps from the last result to the first and from the first to the last.
9. The active result is scrolled into view while focus stays in the search input.
10. ARIA combobox, listbox and option attributes describe the search controls for assistive technology.
11. Product details are displayed after selection.
12. The five most recent different searches are saved in localStorage.
13. Search is delayed by 250 milliseconds after typing stops (debouncing).
14. The suggestion list displays up to eight results at a time.

## Testing ideas
- Search for `pa` and check that Paracetamol and Pain Relief matches are shown where relevant.
- Search using capital letters, such as `PARA`.
- Add spaces before and after a search word.
- Try a search with one letter and check that suggestions do not appear.
- Use Arrow Up, Arrow Down, Enter and Escape.
- Move past the last suggestion and check that selection returns to the first.
- Select a product and check the details card.
- Select more than five different products and check recent searches.
- Refresh the page and check that recent searches remain.

## About larger catalogues (Q15 / future scope)
This project loads a small JSON catalogue once and searches it in the browser. For a very large catalogue, such as 100,000 records, a real system should use a server/API and database with indexed search. The server can return a small page of matching results instead of sending the whole catalogue to the browser. Debouncing also helps reduce unnecessary requests. This is a future-scope explanation, not a claim that this demo is connected to a live database.

## Important note
This is sample catalogue data for a student project. It is not a real pharmacy, does not confirm stock or product authenticity, and does not provide medical advice. Ask a qualified healthcare professional about medicines.
