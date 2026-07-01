# Hosting Gratis Cloudflare Pages — Panenku

## Opsi Hosting

- **Cloudflare Pages** (pilihan ini)
- **Vercel**
- **Firebase Hosting**

Kalau mau yang paling simpel dan graatis, pakai **Firebase Hosting** aja. Panduannya sudah ada di `docs/HOSTING_FIREBASE.md`.

## Cloudflare Pages

1. Build project:
```powershell
npm run build:firebase
```

2. Upload hasil build:
- Build output: `dist`
- Upload folder `dist` ke Cloudflare Pages

Catatan:
- Cloudflare Pages untuk file statis.
- Project ini memakai TanStack Start versi yang di-build menjadi file statis di `dist`.