const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');

// 1. Mostra contexto perto de subview-desafios
const idx = h.indexOf('subview-desafios');
const ctx = h.substring(idx - 150, idx);
console.log('CONTEXT BEFORE desafios:');
console.log(JSON.stringify(ctx));

// 2. Conta blocos scanner
const cnt = (h.match(/SCANNER MESSIER/g)||[]).length;
console.log('Scanner count:', cnt);
