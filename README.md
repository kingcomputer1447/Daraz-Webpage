# daraz – Mini E-Commerce (HTML + CSS + vanilla JS + LocalStorage)

Open `index.html` in a browser (or use VS Code Live Server). No build step, no backend, no CDN libraries.
Only the sample product photos are loaded from the internet; a placeholder is shown if they can't load.

**Admin login:** daraz.admin@gmail.com / admin123 (created automatically on first load)
**Theme:** light / dark switch (sun/moon button) in the navbar and on the login/signup pages. The choice is remembered; on a first visit it follows your device setting.
**Customers:** use Sign up. Orders are cash on delivery; delivery is free over Rs. 5,000, otherwise Rs. 250.

Change the admin email/password in `ADMIN_EMAIL` / `ADMIN_PASS` at the top of `js/storage.js`.
All data is stored in the browser under the `daraz.` prefix; anything saved by the old version is deleted on load.
