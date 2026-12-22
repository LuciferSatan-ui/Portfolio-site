# Puhaiev Illya personal site

Astro static site with Cloudflare adapter. Three pages: Home, About, Projects, each in EN and UK.

## Commands
- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Deploy: `npx wrangler deploy`

## Structure
- src/layouts/BaseLayout.astro — shared layout, nav, lang switcher, footer, hazard stripe
- src/pages — EN pages
- src/pages/uk — Ukrainian pages
- src/components/NewsletterForm.astro — unconnected email capture
- src/styles/global.css — theme
- public — favicon, robots.txt, sitemap.xml, portrait.jpg

## Notes
- Newsletter form not connected; shows temporary message only.
- Portrait at public/portrait.jpg.
- Project URL: https://ciganmactavish.wixsite.com/steel-heart
- Update sitemap URLs from example.com before launch.
