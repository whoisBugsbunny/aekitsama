# aekitsama

My portfolio. Plain HTML, CSS and JavaScript with no build step.

## Run it

Open the folder in VS Code and start **Live Server**, then go to http://127.0.0.1:5501.
Opening `index.html` directly will not work, because browsers block JavaScript modules from `file://`.

## Where things are

| To change | Edit |
| --- | --- |
| Projects | `js/data/projects.js`, screenshots in `images/projects/` |
| Contact links | `js/data/contacts.js` |
| Portrait text | `js/data/about.js` |
| Colours and fonts | `css/base.css` |
| Animations | `css/animations.css` and `js/animations.js` |
| Resumes on the files page | `files/data/documents.js`, PDFs in `docs/` |
| Files shown in the terminal | `files/data/site-tree.js` |

Each part of the main page has one CSS file and one JS file with the same name, such as `css/work.css` and `js/work.js`.

## Turn on uploads

The files page (`/files/`) stores uploads through [One For All](https://github.com/whoisBugsbunny/one-for-all). Uploads stay off until these steps are done:

1. In one-for-all, run the migration `202612290001_project_files.sql` in Supabase, then deploy the API.
2. Add `https://aekitsama.com` and `http://127.0.0.1:5501` to `CORS_ORIGINS` on the API.
3. In the control room, register this site as a project with **full** access and add yourself as a member.
4. Copy its 32-character project code into `files/js/config.js`.
