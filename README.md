# CodeMonk

Java-focused blog website built with React and Vite.

## Features

- Password-free login and signup flow
- Protected multi-page routing with React Router
- Topic pages for `DSA Java`, `HLD`, `LLD`, and `System Design`
- Article pages with reading progress bar
- Java code snippets, diagram snapshots, and YouTube learning links
- Integrated links to `Java Monk` on Substack
- Vercel-ready SPA deployment config

## Local Development

```powershell
npm.cmd install
```

```powershell
npm.cmd run dev
```

## Production Build

```powershell
npm.cmd run build
```

## Vercel Deployment

This project includes `vercel.json` for Vite + React Router deployment.

Recommended Vercel settings:

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`

## GitHub Push

Initialize git if needed:

```powershell
git init -b main
```

Add files:

```powershell
git add .
```

Create first commit:

```powershell
git commit -m "Initial commit"
```

Add your GitHub remote:

```powershell
git remote add origin https://github.com/<your-username>/<your-repo>.git
```

Push:

```powershell
git push -u origin main
```
