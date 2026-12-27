# SkillSwap

A peer-to-peer skill exchange website where students discover skills, offer to teach one and ask to learn another.

- **Live website:** `[LIVE WEBSITE URL]`
- **GitHub repository:** `[GITHUB REPOSITORY URL]`
- **Developer:** `[YOUR NAME]`, `[EMAIL]`, `[PHONE]`

## Features

- Responsive navigation with a mobile hamburger menu
- Hero section with an original "example swap" illustration
- Eight skill cards with instant, case-insensitive search and category filters
- "Learn This Skill" buttons that fill in the request form
- Validated form that blocks teaching and learning the same skill
- Requests saved in LocalStorage, listed on the page and removable
- Keyboard support, visible focus states and reduced-motion support

> **Data notice:** this is a static website. Requests stay in the visitor's own browser. Nothing is sent to a server, and students are not matched with each other.

## Technology

HTML5, CSS3, vanilla JavaScript, LocalStorage, [Lucide](https://lucide.dev) icons, Inter and Bricolage Grotesque fonts. All files are self-hosted. There is no build step, backend or CDN.

## Project structure

```
SkillSwap/
├── index.html
├── css/style.css
├── js/script.js
├── assets/
│   ├── images/   hero portraits (SVG)
│   ├── icons/    favicon and Lucide licence
│   └── fonts/    web fonts and their licences
├── README.md
└── .gitignore
```

The Lucide icons used on the page are inlined in `index.html` as an SVG sprite, so they also work when the file is opened from disk.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Adding a skill

1. Copy one `<li class="skill-card">` block in `index.html` and set `data-name`, `data-category`, the icon, text and button label.
2. Add an `<option>` with the same name to both dropdowns.
3. Update the starting text "8 skills found" (JavaScript recalculates it on load).

## GitHub setup

1. Create an account at github.com and choose **New repository**.
2. Name it `skillswap`. Do not add a README or .gitignore, because the project has them.
3. In a terminal, inside the `SkillSwap` folder:

```bash
git init
git add .
git commit -m "Add SkillSwap website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/skillswap.git
git push -u origin main
```

Git may ask you to sign in through the browser. Without the command line, use **uploading an existing file** on the empty repository page and drag in the folder's contents.

## Deploy on HostPeppy

HostPeppy's website describes cPanel hosting. Screen names below may differ slightly in your account.

### 1. Create an account
1. Go to https://hostpeppy.com and select **Register** (https://hostpeppy.com/billing/user/register.php).
2. Choose a shared hosting plan. This site is small static files, so an entry plan is enough. Check the current price and storage before paying.
3. Complete payment and keep the cPanel login details you receive. Never commit them to GitHub.

### 2. Set up a domain or subdomain
- **Domain:** register one with HostPeppy or point an existing domain to the nameservers HostPeppy gives you. DNS changes can take up to 48 hours.
- **Subdomain (optional):** in cPanel open **Domains** (or **Subdomains**), create for example `skillswap.yourdomain.com` and note its **document root** folder.

### 3. Upload the files
1. Log in to cPanel and open **File Manager**.
2. Open `public_html` for the main domain, or the subdomain's document root.
3. Upload `SkillSwap-hosting.zip`.
4. Right-click it, choose **Extract**, then delete the zip.

### 4. Check the location of index.html
The result must be `public_html/index.html` with `css`, `js` and `assets` beside it. If you see `public_html/SkillSwap/index.html`, either move the contents up one level or use the address `yourdomain.com/SkillSwap/`.

Back up or check any existing files before replacing them.

### 5. Check asset paths
All paths are relative (`css/style.css`, not `/css/style.css`). File names are case-sensitive on Linux servers, so keep them unchanged. If the page is unstyled, check that the folders were extracted next to `index.html`.

### 6. Enable HTTPS
HostPeppy advertises free SSL on its plans. In cPanel open **SSL/TLS Status**, select the domain and choose **Run AutoSSL** (if available). Once `https://` loads, turn on **Force HTTPS Redirect** under **Domains**. If you cannot find these options, ask HostPeppy support (info@hostpeppy.com).

### 7. Test the live site
On a computer and a phone:
- [ ] Page loads over `https://` with styling, fonts and icons
- [ ] Menu links and hamburger menu work
- [ ] Search, filters and Clear filters work
- [ ] "Learn This Skill" fills the form
- [ ] Empty and same-skill submissions show errors
- [ ] A valid request shows success and survives a refresh
- [ ] No errors in the browser console

## Testing

See the project report for what was tested and what still needs checking.

## Credits and licences

Lucide icons (ISC). Inter and Bricolage Grotesque (SIL Open Font License). Licence files are in `assets/`. Built with AI assistance (Claude by Anthropic).
