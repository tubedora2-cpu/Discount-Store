# Discount Store

Modern direct-to-consumer e-commerce storefront in PKR with live search, category filtering, quick-view product modal, slide-over shopping bag, promo codes (`ARCHIVE15`, `SAVE10`), checkout flow, and a hidden Admin Control Panel.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploying to GitHub Pages

This project is pre-configured with `base: './'` in `vite.config.ts` and a GitHub Actions workflow in `.github/workflows/deploy.yml`.

1. Push this repository to GitHub on the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Discount Store"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow will automatically build `dist/` and publish your live storefront.

## Accessing the Hidden Admin Panel

The Admin Control Panel is completely hidden from customers. To open it (passcode: `admin123`):
- Press **`Ctrl + Shift + A`** (`Cmd + Shift + A` on Mac), or
- Tap **`© 2026 Discount Store`** in the footer **5 times**, or
- Append **`#/admin`** or **`?admin=1`** to the URL.
