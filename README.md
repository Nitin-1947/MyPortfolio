# MyPortfolio

My personal portfolio website showcasing my cybersecurity journey, technical skills, certifications, and projects. Built to highlight my experience in cybersecurity, cloud security, Python, and Generative AI while presenting my work in a modern and responsive design.

## Highlights

- **Zero-framework static stack:** Plain HTML, CSS (`@layer`, `oklch()`, `light-dark()`, scroll-driven animations), and vanilla JavaScript.
- **Interactive sections:** SOC Alert Triage Lab, Interactive Terminal, Command Palette (`Ctrl/Cmd + K`), Project Case-Study dialogs, and Certificate Preview modal.
- **Hardened security posture:** Strict CSP (`default-src 'none'`, `require-trusted-types-for 'script'`), no `innerHTML` or inline scripts/styles, self-hosted variable fonts, EXIF-stripped WebP images, HSTS/COOP/CORP headers (`vercel.json` / `_headers`), and `.well-known/security.txt`.

## Local Development

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.
