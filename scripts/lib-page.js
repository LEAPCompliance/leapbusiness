/* Shared page shell for the generated register pages (LWF, Professional Tax). */
const fs = require('fs');
const esc = s => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page({ path, title, desc, crumbs, head, body, script, extraHead, image, ogType }) {
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: 'https://www.leapbusiness.in' + c[1] })) };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-MVF2MKYVWJ"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    if (['localhost','127.0.0.1','[::1]'].indexOf(location.hostname) > -1) window['ga-disable-G-MVF2MKYVWJ'] = true; gtag('config', 'G-MVF2MKYVWJ');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:type" content="${ogType || 'website'}" />
  <meta property="og:url" content="https://www.leapbusiness.in${path}" />
  <meta property="og:site_name" content="LEAP Business Solutions" />
  <meta property="og:image" content="https://www.leapbusiness.in${image || '/assets/og-image.jpg'}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="canonical" href="https://www.leapbusiness.in${path}" />
  <link rel="icon" href="/assets/favicon.png?v=2" type="image/png" />
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />
  <link rel="stylesheet" href="/css/style.css?v=17" />
  <link rel="stylesheet" href="/css/register.css?v=4" />
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
${extraHead || ''}  <link rel="stylesheet" href="/css/theme.css?v=1" />
</head>
<body>
<div id="navbar-placeholder"></div>

<header class="rg-head">
  <div class="container">
    <div class="rg-crumb">${crumbs.slice(0, -1).map(c => `<a href="${c[1]}">${esc(c[0])}</a> / `).join('')}<span>${esc(crumbs[crumbs.length - 1][0])}</span></div>
${head}
  </div>
</header>

<main class="rg-main">
  <div class="container">
${body}
  </div>
</main>

<div id="footer-placeholder"></div>
<div id="whatsapp-placeholder"></div>
<script src="/js/components.js?v=26"></script>
<script>renderNavbar('resources');renderFooter();renderWhatsApp();</script>
<script src="/js/main.js?v=12"></script>
${script || ''}</body>
</html>
`;
  const dir = path.slice(1);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', html);
}

module.exports = page;
