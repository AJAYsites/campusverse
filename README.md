# CAMPUSVERSE v1.0 — Android-phone setup

This is a starter Progressive Web App (PWA). It works as a responsive website and can be installed on compatible Android browsers. Study notes, quiz, XP, level and quiz count work locally in the browser.

## Files
- `index.html` — app screens and navigation
- `style.css` — colorful responsive design
- `app.js` — notes, quiz, XP, local progress and optional Firebase Google sign-in
- `firebase-config.js` — your Firebase Web App configuration
- `manifest.json`, `icon.svg`, `sw.js` — installability and basic offline cache

## Step 1 — Open on your Android phone
1. Download and extract `CAMPUSVERSE_v1.zip` using your phone's file manager.
2. Open Acode (or another code editor) and open the extracted `CAMPUSVERSE_v1` folder.
3. For a quick local preview, open `index.html` in a browser. Some browsers block JavaScript modules when opened as a local file. If that happens, publish the folder using GitHub Pages (Step 3) and open the HTTPS website.

## Step 2 — Turn on Google sign-in (free Firebase tier)
Google sign-in is included in the code but requires your own Firebase project. Until you configure it, use the app as a guest; the quiz and XP still work.

1. Open https://console.firebase.google.com/ and sign in to your Google account. If you are under 18, ask a parent/guardian to help with account setup and review the service terms.
2. Create a project named `campusverse` (or another available project ID). You can skip Google Analytics for this starter.
3. In Project Overview, add a Web app (</>) and register it as `CAMPUSVERSE`.
4. Copy the Firebase web config values shown. In `firebase-config.js`, replace the four `PASTE_...` placeholders with the matching values. Keep the quotes around each value.
5. In Firebase Console, open Build → Authentication → Get started → Sign-in method → Google → Enable → Save.
6. In Authentication → Settings → Authorized domains, add your published host, for example `YOUR-USERNAME.github.io`. For local testing, add `localhost` if you use a local web server.
7. Publish/reload the site over HTTPS and test Continue with Google.

Firebase web config is designed to be used by client apps. Do not add private service-account keys, passwords or other server secrets to this project. For a production app, add proper database security rules and privacy information before collecting or syncing student data.

Official guide: https://firebase.google.com/docs/auth/web/google-signin

## Step 3 — Publish free with GitHub Pages
1. Create/sign in to https://github.com/.
2. Create a new public repository named `campusverse`.
3. Upload all files from this folder to the repository root (not the ZIP file).
4. Open repository Settings → Pages.
5. Under Build and deployment, choose Deploy from a branch, select `main` and `/ (root)`, then Save.
6. Wait for the Pages deployment. Your free site address will look like `https://YOUR-USERNAME.github.io/campusverse/`.
7. Add `YOUR-USERNAME.github.io` as an authorized domain in Firebase Authentication.

## Step 4 — Install on Android
1. Open your published HTTPS website in Chrome.
2. Open the Chrome menu (⋮).
3. Tap Install app or Add to Home screen (wording varies).
4. Confirm. CAMPUSVERSE will appear on your home screen.

## Important starter-version limitations
- Guest progress is stored only in the current browser on this device. Clearing browser data can erase it.
- Google sign-in authenticates the user, but this starter does not sync XP or notes to a cloud database.
- No multiplayer, real leaderboard, admin panel, ads or payments are connected yet.
- The service worker caches the app shell; first load requires internet.
- This is a learning prototype, not a production-ready platform.
