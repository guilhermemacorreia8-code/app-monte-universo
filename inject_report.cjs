const fs = require('fs');
let h = fs.readFileSync('index.html', 'utf8');

// Âncora: o div#logbook-entries é o último elemento antes do </div> de fechamento do logbook
// Inserimos o botão de relatório APÓS o closing tag de logbook-entries
const ANCHOR = 'id="logbook-entries"';
const idxAnchor = h.indexOf(ANCHOR);
if (idxAnchor === -1) { console.error('Âncora logbook-entries não encontrada'); process.exit(1); }

// Acha o final do div logbook-entries (o </div> após o comment)
const afterAnchor = h.indexOf('</div>', idxAnchor);
if (afterAnchor === -1) { console.error('</div> de logbook-entries não encontrado'); process.exit(1); }

const BUTTON_HTML = `
                <!-- Gerado via JS -->
            </div>

            <!-- BOTÃO GERAR RELATÓRIO PDF -->
            <div style="margin-top:24px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.08);">
                <p style="font-size:9px;color:#6b7280;text-align:center;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;">Fim da expedição? Gere seu relatório.</p>
                <button
                    id="btn-gerar-relatorio"
                    onclick="gerarRelatorio()"
                    style="width:100%;padding:16px;border-radius:14px;border:none;cursor:pointer;
                        background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);
                        color:#fff;font-size:11px;font-weight:900;text-transform:uppercase;
                        letter-spacing:0.12em;
                        box-shadow:0 0 24px rgba(99,102,241,0.4),0 4px 16px rgba(0,0,0,0.4);
                        transition:all 0.2s;touch-action:manipulation;">
                    📄 Gerar Portfólio PDF
                </button>
                <p style="font-size:8px;color:#4b5563;text-align:center;margin-top:8px;">
                    Inclui fotos das missões · pontuação · condições da noite · diário de bordo
                </p>
            </div>`;

// Substitui o final de logbook-entries + o comment interno
const OLD = `id="logbook-entries" class="space-y-3">
                <!-- Gerado via JS -->
            </div>`;
const NEW = `id="logbook-entries" class="space-y-3">${  BUTTON_HTML}`;

if (!h.includes(OLD)) {
  // Tenta variação com \r\n
  const OLD2 = OLD.replace(/\n/g, '\r\n');
  if (!h.includes(OLD2)) {
    console.error('Fragmento exato não encontrado. Tentando substituição alternativa...');
    // Inserção via posição: insere APÓS o </div> de logbook-entries
    const insertPos = afterAnchor + 6; // após </div>
    const BUTTON_STANDALONE = `

            <!-- BOTÃO GERAR RELATÓRIO PDF -->
            <div style="margin-top:24px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.08);">
                <p style="font-size:9px;color:#6b7280;text-align:center;margin-bottom:12px;text-transform:uppercase;letter-spacing:0.1em;font-weight:700;">Fim da expedição? Gere seu relatório.</p>
                <button
                    id="btn-gerar-relatorio"
                    onclick="gerarRelatorio()"
                    style="width:100%;padding:16px;border-radius:14px;border:none;cursor:pointer;background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);color:#fff;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.12em;box-shadow:0 0 24px rgba(99,102,241,0.4),0 4px 16px rgba(0,0,0,0.4);transition:all 0.2s;touch-action:manipulation;">
                    &#x1F4C4; Gerar Portfólio PDF
                </button>
                <p style="font-size:8px;color:#4b5563;text-align:center;margin-top:8px;">Inclui fotos das missões &bull; pontuação &bull; condições da noite &bull; diário de bordo</p>
            </div>`;
    h = h.substring(0, insertPos) + BUTTON_STANDALONE + h.substring(insertPos);
    console.log('Botão inserido via posição após logbook-entries');
  } else {
    h = h.replace(OLD2, NEW);
    console.log('Botão inserido via replace (CRLF)');
  }
} else {
  h = h.replace(OLD, NEW);
  console.log('Botão inserido via replace (LF)');
}

// Verifica
const hasBotao = h.includes('btn-gerar-relatorio');
console.log('Botão presente no HTML:', hasBotao);
if (!hasBotao) { console.error('FALHA: botão não encontrado no HTML final'); process.exit(1); }

fs.writeFileSync('index.html', h, 'utf8');
console.log('SUCCESS');
