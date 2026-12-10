# Expense Tracker

A simple expense tracker built with **HTML, CSS and React**. Add expenses, filter them, and see where your money goes. Data is saved in your browser, so it stays after a refresh. There is no build step or installation.

[**View Live Demo**](https://jayanshisinha-ui.github.io/Expense-Tracker/)

## Features

- Add an expense with title, amount, category and date (with validation)
- Summary cards: total spent, this month, top category
- Spending by category with percentage bars
- Search by title and filter by category
- Delete one expense, or clear all with an in-page confirmation
- Data saved with `localStorage`
- Responsive layout

## Tech Stack

- HTML5
- CSS3 (Grid, Flexbox, CSS variables)
- JavaScript (ES6)
- React 18 from a CDN, with Babel Standalone for JSX

## Project Structure

```
├── index.html   # Page shell that loads React and app.jsx
├── style.css    # All styling
├── app.jsx      # All React components
└── README.md
```

## How to Run

`app.jsx` loads as a separate file, so open the project through a local server. Double-clicking `index.html` will show a blank page.

- **VS Code:** install **Live Server**, right-click `index.html`, then choose **Open with Live Server**
- **Python:** run `python -m http.server 8000`, then open `http://localhost:8000`
- **GitHub Pages:** Settings → Pages → branch `main`, folder `/ (root)`

## How It Works

- `useState` holds the expense list and the form and filter values
- `useEffect` saves the list to `localStorage` whenever it changes
- `useMemo` filters and sorts the list only when the list or filters change
- Totals and category percentages are calculated from the list, so there is no duplicate data to keep in sync

## Future Improvements

- Edit an existing expense
- Monthly budget with warnings
- Export to CSV
- Charts with Chart.js
- Backend or Firebase for syncing across devices
