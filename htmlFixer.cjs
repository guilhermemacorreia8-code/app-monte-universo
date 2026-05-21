const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove Tailwind CDN
html = html.replace('<script src="https://cdn.tailwindcss.com"></script>\n', '');
html = html.replace('<script src="https://cdn.tailwindcss.com"></script>\r\n', '');

// 2. Change script.js to main.js as ES module
html = html.replace('<script src="script.js?v=2026040301"></script>', '<script type="module" src="/main.js"></script>');

// 3. Fix the broken HTML logic near mission-filter-bar
// Need to handle different newline characters (\r\n vs \n)
html = html.replace(/<div id="mission-filter-bar" class="mission-filter-bar mb-4">\s*◈ Todas\s*<\/button>/g, 
`<div id="mission-filter-bar" class="mission-filter-bar mb-4">
                <button class="mission-filter-btn rounded-xl" onclick="filtrarMissoes('todas')" data-filter="todas">
                    ◈ Todas
                </button>`);

fs.writeFileSync('index.html', html, 'utf8');
console.log('HTML updated.');
