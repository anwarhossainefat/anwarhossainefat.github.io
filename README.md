# anwarhossainefat.github.io

Personal academic website of **Anwar Hossain Efat**, MS student in Computer Science at Idaho State University.

Live site: https://anwarhossainefat.github.io

Plain HTML and CSS, with no build step. Edit a file on GitHub, commit, and the site updates in 1–2 minutes (check the **Actions** tab for a green check, then press Ctrl + F5 on the site).

## Where things are

| File / folder | What it is |
|---|---|
| `index.html` | Home: bio, research interests, education and positions, selected publications, **News** (at the bottom) |
| `research.html` | Current Research: projects and methods |
| `publications.html` | Full publication list with topic filters |
| `projects.html` | DeltaDraw, the germophobia game, the HPC project, SnakeGo |
| `teaching.html` | Positions, each with its courses and supervision; research mentoring |
| `awards.html` | Awards and scholarships |
| `service.html` | Peer review, leadership, research ethics, training |
| `files/` | CV and certificates (PDF) |
| `assets/img/` | Photo, social preview card, project images |
| `assets/css/style.css` | Colours, fonts, layout |
| `assets/js/site.js` | Theme button and publication filter |
| `sitemap.xml`, `robots.txt` | For search engines |
| `google….html` | Google Search Console verification. **Never delete.** |

## Common edits

### Add a News item (`index.html`)
Find the comment `<!-- NEWS: ...` and add a new line directly under `<ul class="news">`:

```html
    <li><time datetime="2027-01">Jan 2027</time><div>Your news text here.</div></li>
```

Use `<em>...</em>` for paper titles and `<a href="https://...">text</a>` for links.

### Add a DOI to a paper (`publications.html`, and `index.html` if it is a selected paper)
Find the paper's title. Two lines below it is the `pub-venue` line, followed by an empty line. Replace the empty line with:

```html
    <div class="pub-meta"><a class="doi" href="https://doi.org/PASTE-DOI-HERE" target="_blank" rel="noopener">DOI</a></div>
```

### Add a new publication (`publications.html`)
Copy a whole `<li class="pub" ...> ... </li>` block from the right section and paste it at the top of that section. Then change:
- `data-tags="..."` and the tag `<span>`s: use HCI, SE, XR, SEC, CV, ML, XAI, HPC
- the title, authors and venue
- the counts in the stats box at the top of the page (including first- and second-authored), and "All 49 publications" on `index.html`
- your own name stays in bold: `<strong class="me">A.H. Efat</strong>` (no † or ‡ marks)

### Replace the CV
Upload the new PDF into `files/` with exactly the same name: `Anwar_Hossain_Efat_CV.pdf`.

### After changing `assets/css/style.css` or `assets/js/site.js`
Every page loads the style and script files with a date, for example `assets/css/style.css?v=2026-12-08` and `assets/js/site.js?v=2026-12-08`. Browsers keep an old copy of these files, so after changing either one, change the date in all 8 HTML files (search for `?v=`). Visitors then get the new version straight away.

### Background (the graph that colours itself)
Behind every page, a faint network of nodes colours itself so that no two connected nodes share a colour, like the exam-timetabling research. Clashes flash red and get fixed, the mouse pushes nodes aside, and it starts again every 32 seconds. Visitors who turn animations off see a finished colouring, standing still.
- It is drawn by `assets/js/site.js` (search for "Background: a graph"). How strongly it shows in light and dark mode is set in `readLook()` there.
- How faint it is behind the text is `--bg-lane` in `assets/css/style.css`, and how strong it is on the pages is the `opacity` of `.bg-graph` there (now `.7`; while a page opener plays it is at full strength).

### Page openers (the short animation when a page is first opened)
Each page plays its own opener the first time a visitor opens it during a visit: Welcome / স্বাগতম on Home, a heartbeat (a different rate each time) on Current Research, papers landing on a pile on Publications, the DeltaDraw machine on Projects, a line of code on Teaching, a medal on Awards, and a "Reviewed" stamp on Service. They are skipped for visitors who turn animations off, and a click or any key skips them.
- They are made in `assets/js/site.js` (search for "Page openers") and styled in `assets/css/style.css`.
- To turn one off, remove `data-opener="…"` from the first line of that page: `<html lang="en" data-opener="…">`.
- The number of papers (Publications) and journals (Service) is counted from the page, so it stays right when you add more.

### Replace an image
Upload the new image into the same folder with exactly the same file name.

On the home page, the profile photo sits inside `<div class="portrait-ring">…</div>`. Keep that wrapper: it draws the two turning rings around the photo (their colours and speeds are under `.portrait-ring` in `assets/css/style.css`).

## If something breaks
Open the **Commits** list (clock icon above the file list), find the last good version, and compare. Every change is saved, so nothing is ever lost.
