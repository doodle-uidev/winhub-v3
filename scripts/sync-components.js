/**
 * Common Component Synchronizer
 * File: scripts/sync-components.js
 * Usage:
 *   node scripts/sync-components.js          # Sync once
 *   node scripts/sync-components.js --watch  # Auto sync on change
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const COMPONENTS_DIR = path.join(ROOT, 'components');

const TARGETS = [
  'index.html',
  'pages/about.html',
  'pages/works.html',
  'pages/contact.html',
  'pages/works-detail.html',
  'pages/policy-terms.html',
  'pages/policy-privacy.html',
  'pages/policy-email.html',
];

function syncAll() {
  const headHtml = fs.readFileSync(path.join(COMPONENTS_DIR, 'head.html'), 'utf8').trim();
  const headerHtml = fs.readFileSync(path.join(COMPONENTS_DIR, 'header.html'), 'utf8').trim();
  const footerHtml = fs.readFileSync(path.join(COMPONENTS_DIR, 'footer.html'), 'utf8').trim();

  TARGETS.forEach((relPath) => {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) return;
    let content = fs.readFileSync(fullPath, 'utf8');

    // 1. Sync Head
    const headMarkerRegex = /<!-- @component:head -->[\s\S]*?<!-- @component:head:end -->/i;
    const headBlock = `<!-- @component:head -->\n  ${headHtml.replace(/\n/g, '\n  ')}\n  <!-- @component:head:end -->`;

    if (headMarkerRegex.test(content)) {
      content = content.replace(headMarkerRegex, headBlock);
    } else {
      const initialHeadRegex = /(<head[^>]*>\s*)([\s\S]*?)(<title[\s\S]*?<\/head>)/i;
      content = content.replace(initialHeadRegex, (match, openHead, beforeTitle, restHead) => {
        let cleanedRest = restHead
          .replace(/<link[^>]*cominvi-staging\.webflow\.shared[^>]*\/?>\s*/gi, '')
          .replace(/<link[^>]*Favicon32[^>]*\/?>\s*/gi, '')
          .replace(/<link[^>]*favicon256[^>]*\/?>\s*/gi, '')
          .replace(/<link[^>]*assets\/css\/global\.css[^>]*\/?>\s*/gi, '')
          .replace(/<link[^>]*assets\/css\/custom\.css[^>]*\/?>\s*/gi, '')
          .replace(/<link[^>]*assets\/css\/components\/footer\.css[^>]*\/?>\s*/gi, '')
          .replace(/<meta[^>]*viewport[^>]*\/?>\s*/gi, '')
          .replace(/<link[^>]*d3e54v103j8qbb[^>]*\/?>\s*/gi, '');
        return `${openHead}  ${headBlock}\n\n  ${cleanedRest}`;
      });
    }

    // 2. Sync Header (between <div class="global"></div> and <div class="page-info">)
    const headerMarkerRegex = /<!-- @component:header -->[\s\S]*?<!-- @component:header:end -->/i;
    const headerBlock = `<!-- @component:header -->\n  ${headerHtml.replace(/\n/g, '\n  ')}\n  <!-- @component:header:end -->`;

    if (headerMarkerRegex.test(content)) {
      content = content.replace(headerMarkerRegex, headerBlock);
    } else {
      const headerBetweenRegex = /(<div class="global"><\/div>\s*)([\s\S]*?)(\s*<div class="page-info">)/i;
      if (headerBetweenRegex.test(content)) {
        content = content.replace(headerBetweenRegex, `$1\n  ${headerBlock}\n\n$3`);
      }
    }

    // 3. Sync Footer
    const footerMarkerRegex = /<!-- @component:footer -->[\s\S]*?<!-- @component:footer:end -->/i;
    const footerBlock = `<!-- @component:footer -->\n      ${footerHtml.replace(/\n/g, '\n      ')}\n      <!-- @component:footer:end -->`;

    if (footerMarkerRegex.test(content)) {
      content = content.replace(footerMarkerRegex, footerBlock);
    } else {
      const footerRegex = /(<footer[\s\S]*?<\/footer>|<div class="footer">[\s\S]*?)(?=\s*<\/main>)/i;
      if (footerRegex.test(content)) {
        content = content.replace(footerRegex, footerBlock);
      }
    }

    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('[sync-components] Synced:', relPath);
  });
}

syncAll();

if (process.argv.includes('--watch')) {
  console.log('[sync-components] Watching components/ for changes...');
  fs.watch(COMPONENTS_DIR, (eventType, filename) => {
    if (filename && filename.endsWith('.html')) {
      console.log(`[sync-components] Change detected in components/${filename}. Syncing...`);
      try {
        syncAll();
      } catch (err) {
        console.error('[sync-components] Sync error:', err.message);
      }
    }
  });
}
