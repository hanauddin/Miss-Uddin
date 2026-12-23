# Miss Uddin’s Code Academy — GCSE Python
A static, game-inspired learning resource for Year 10 students preparing for OCR J277 Paper 2. This is an independent teaching resource, not an OCR product or a past-paper repository.

## Deploy to GitHub Pages (free for a public repository)
1. Create a new public repository, e.g. `miss-uddin`. (Do not add a pupil list, marks or private study documents.)
2. Extract the ZIP. Upload **everything inside** the miss-uddin folder to the repository root, preserving the `vendor/pyodide/` folder and its files. The repository root must contain `index.html`. If the browser uploader doesn't retain folders, use GitHub Desktop or the git commands below.
3. Commit the files to the `main` branch. In repository **Settings → Pages**, select **Deploy from a branch → main → / (root) → Save**.
4. Wait for Pages to report a successful deployment. Share the URL it displays, e.g. `https://YOUR-USERNAME.github.io/miss-uddin/`.
5. Test one real Python mission on a school computer, including a loop and the progress export, before the class trial.

Alternative using GitHub CLI or GitHub Desktop: create a public repo first and authenticate on your own device. In a terminal opened at this directory:
```sh
git init -b main
git add .
git commit -m "Launch Miss Uddin’s Code Academy"
git remote add origin https://github.com/YOUR-USERNAME/miss-uddin.git
git push -u origin main
```
(For an existing non-empty repository, clone it first and copy the project files into it, rather than force-pushing.)

Official GitHub instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Test locally
Open a terminal in this directory and run:
```sh
python -m http.server 8000
```
Then open http://localhost:8000. Do not double-click index.html; browser workers require HTTP(S). The first coding exercise loads the bundled WebAssembly Python runtime. The initial download is approximately 14 MB before compression, so allow time for loading. The site itself uses no CDN, login, analytics, backend or API key. Some school network policies block WebAssembly or downloads; test on the actual school devices.

## How the course works
Seven levels: data types; variables and constants; input/output and casting; operators; selection; count-controlled iteration; condition-controlled iteration.
Each level has a concept page, five guided or coding missions, and paper practice with self-marking. Levels unlock in order, and past levels can be revisited. XP measures completion, not attainment. Paper self-marks are not validated OCR marks.

The code checker runs real Python 3 using Pyodide in a browser worker, restricted to the beginner constructs needed by this course. It checks sample and additional supplied test cases, and sometimes checks the required construct or variable. This is formative feedback, not a formal examiner or a secure untrusted-code sandbox. Input prompts are ignored for comparison; output text and spacing should match the requested results. Python inputs are provided by test cases. The runtime has a timeout and output limit. This early version covers the foundational section of the specification, not all of Paper 2.

## Progress and classroom use
- Saved in browser localStorage; no pupil account. Shared devices may share saved progress. Export before resetting storage; ask pupils to use school-approved browser profiles or the same assigned device.
- My progress → optional anonymous code → Export progress CSV. An export has one row per level with completion, first-attempt check passes, number of checked attempts, hints, first self-assessed paper marks and start/finish dates.
- Do not enter pupil names in the study-code field; educators must handle exported records using school-approved storage. No results are automatically sent to a teacher. Keep assessment booklets/mark schemes and all pupil results out of the public repository.
- Classroom activities are original exercises mapped to the OCR J277 2.2.1 and 2.2.2 topics. Specification: https://www.ocr.org.uk/Images/558027-specification-gcse-computer-science-j277.pdf

## Edit / extend
- `content.js`: level metadata, quiz prompts and explanations, allowed code requirements, test cases, exemplar solutions, and paper marking points.
- `app.js`: lesson UI, visualisations, progression and progress export.
- `style.css`: responsive visual design.
- `runner.py` and `worker.js`: Python execution and tests.
- `vendor/pyodide/`: pinned, unmodified Pyodide 0.27.7 distribution runtime and notices. See its accompanying licenses and upstream project.
- `.nojekyll`: serve all assets directly with Pages.

Future extensions: strings, lists/arrays, subprograms, file handling, random numbers, records, SQL, robust programming, algorithms and formal trace tables. The data model currently assumes six missions per level in a few UI labels; update those labels/export calculations if adding or removing missions.

## Version
1.0 classroom pilot; all supplied solutions tested with CPython and the bundled runtime. This resource should be piloted by the teacher rather than assumed to raise examination scores.
