/**
 * RELATÓRIO DE EXPEDIÇÃO — Monte Universo PWA
 * Gera um PDF de portfólio com:
 *   - Capa com nome da expedição + fase lunar + clima da noite
 *   - Seção de missões concluídas (com foto quando disponível)
 *   - Pontuação total + patente conquistada
 *   - Registros do Diário de Bordo
 *
 * ISOLAMENTO TOTAL: lê apenas localStorage e window.gamificationState
 * Ponto de entrada único: window.gerarRelatorio()
 * Biblioteca: jsPDF via CDN (carregada dinamicamente)
 */

// ─────────────────────────────────────────────────────────────
// 1. HELPERS
// ─────────────────────────────────────────────────────────────

/** Carrega jsPDF dinamicamente (CDN), retorna Promise<jsPDF> */
function _loadJsPDF() {
  return new Promise((resolve, reject) => {
    if (window.jspdf?.jsPDF) { resolve(window.jspdf.jsPDF); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload  = () => resolve(window.jspdf.jsPDF);
    s.onerror = () => reject(new Error('Falha ao carregar jsPDF'));
    document.head.appendChild(s);
  });
}

/** Converte data URL de imagem para base64 usável pelo jsPDF */
function _imgFormat(dataUrl) {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,/i);
  if (!match) return null;
  return { data: dataUrl, fmt: match[1].toUpperCase().replace('JPG','JPEG') };
}

/** Retorna cor hex por categoria de missão */
function _catColor(cat) {
  const m = { camera: '#818cf8', mobile: '#4ade80', seestar: '#f472b6', sensor: '#fbbf24' };
  return m[cat] || '#a1a1aa';
}

/** Faz um retângulo arredondado no PDF */
function _roundRect(doc, x, y, w, h, r, fillColor) {
  doc.setFillColor(...fillColor);
  doc.roundedRect(x, y, w, h, r, r, 'F');
}

// ─────────────────────────────────────────────────────────────
// 2. LEITURA DE DADOS DO APP
// ─────────────────────────────────────────────────────────────
function _coletarDados() {
  // Estado de gamificação
  const gs = JSON.parse(localStorage.getItem('bocainaGamification')) || { pontos: 0, concluidas: [] };

  // Todas as missões (flat)
  const todasMissoes = [];
  if (window.missoesGamificacao) {
    window.missoesGamificacao.forEach(modulo => {
      modulo.missoes.forEach(m => todasMissoes.push({ ...m, modulo: modulo.titulo }));
    });
  }

  // Missões concluídas com fotos
  const concluidas = todasMissoes.filter(m => gs.concluidas.includes(m.id)).map(m => ({
    ...m,
    foto: localStorage.getItem('bocainaFoto_' + m.id) || null,
  }));

  // Patente atual
  const patente = document.getElementById('gamification-patente')?.innerText || 'Observador Iniciante';

  // Clima e lua
  const temp    = document.getElementById('tempVal')?.innerText    || '--';
  const vento   = document.getElementById('windVal')?.innerText    || '--';
  const nuvens  = document.getElementById('cloudVal')?.innerText   || '--';
  const luaFase = document.getElementById('moon-phase-label')?.innerText || '--';

  // Diário de Bordo
  const logEntries = JSON.parse(localStorage.getItem('bocainaLogbook') || '[]');

  // Data da expedição
  const dataExp = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day:'numeric', month:'long', year:'numeric' });

  return { gs, concluidas, todasMissoes, patente, temp, vento, nuvens, luaFase, logEntries, dataExp };
}

// ─────────────────────────────────────────────────────────────
// 3. GERAÇÃO DO PDF
// ─────────────────────────────────────────────────────────────
async function gerarRelatorio() {
  // Feedback imediato ao usuário
  const btn = document.getElementById('btn-gerar-relatorio');
  if (btn) { btn.innerText = '⏳ Gerando PDF...'; btn.disabled = true; }

  try {
    const jsPDF = await _loadJsPDF();
    const dados = _coletarDados();
    const doc   = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = 210, H = 297;
    let y = 0;

    // ── CAPA ────────────────────────────────────────────────
    // Fundo escuro
    _roundRect(doc, 0, 0, W, H, 0, [10, 10, 25]);

    // Gradiente simulado (retângulos em camadas)
    for (let i = 0; i < 60; i++) {
      const alpha = 0.3 - i * 0.005;
      doc.setFillColor(30 + i, 20 + i * 0.5, 80 + i);
      doc.rect(0, i * 2, W, 2, 'F');
    }
    _roundRect(doc, 0, 0, W, H, 0, [8, 8, 20]);

    // Estrelas decorativas
    doc.setFillColor(255, 255, 255);
    [[20,30],[45,15],[80,25],[130,10],[170,35],[195,20],[55,60],[160,55],[30,80]].forEach(([sx,sy]) => {
      doc.circle(sx, sy, 0.4, 'F');
    });
    [[100,18],[145,42],[75,50]].forEach(([sx,sy]) => {
      doc.circle(sx, sy, 0.7, 'F');
    });

    // Logo / título
    doc.setFontSize(28);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('MONTE', W/2, 60, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(165, 180, 252); // indigo-300
    doc.text('UNIVERSO', W/2, 72, { align: 'center' });
    doc.text('WORKSHOP DE ASTROFOTOGRAFIA', W/2, 80, { align: 'center' });

    // Linha decorativa
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(0.5);
    doc.line(30, 87, W - 30, 87);

    // Data e local
    doc.setFontSize(9);
    doc.setTextColor(161, 161, 170);
    doc.text(dados.dataExp.toUpperCase(), W/2, 95, { align: 'center' });
    doc.text('SERRA DA BOCAINA — SÃO PAULO, BRASIL', W/2, 102, { align: 'center' });

    // Card de condições da noite
    _roundRect(doc, 20, 112, W - 40, 55, 3, [20, 20, 50]);
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(0.3);
    doc.roundedRect(20, 112, W - 40, 55, 3, 3, 'S');

    doc.setFontSize(7);
    doc.setTextColor(99, 102, 241);
    doc.text('CONDIÇÕES DA EXPEDIÇÃO', W/2, 120, { align: 'center' });

    // Ícones de clima
    const climaItems = [
      { label: 'TEMPERATURA', val: dados.temp },
      { label: 'VENTO',       val: dados.vento + 'km/h' },
      { label: 'NUVENS',      val: dados.nuvens },
      { label: 'FASE LUNAR',  val: dados.luaFase.substring(0, 20) },
    ];
    climaItems.forEach((item, i) => {
      const cx = 30 + i * 40;
      _roundRect(doc, cx, 124, 35, 34, 2, [10, 10, 35]);
      doc.setFontSize(6);
      doc.setTextColor(130, 130, 180);
      doc.text(item.label, cx + 17.5, 130, { align: 'center' });
      doc.setFontSize(11);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.text(item.val, cx + 17.5, 142, { align: 'center' });
      doc.setFont('helvetica', 'normal');
    });

    // Pontuação e patente
    _roundRect(doc, 20, 175, W - 40, 40, 3, [20, 20, 50]);
    doc.setFontSize(8);
    doc.setTextColor(165, 180, 252);
    doc.text('PATENTE CONQUISTADA', W/2, 184, { align: 'center' });
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(dados.patente, W/2, 196, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(129, 140, 248);
    doc.text(`${dados.gs.pontos} PONTOS  •  ${dados.concluidas.length} MISSÕES CONCLUÍDAS`, W/2, 206, { align: 'center' });

    // Rodapé da capa
    doc.setFontSize(7);
    doc.setTextColor(80, 80, 120);
    doc.text('Gerado pelo App Monte Universo  •  app-monte-universo.web.app', W/2, H - 12, { align: 'center' });

    // ── PÁGINA 2: MISSÕES ───────────────────────────────────
    doc.addPage();
    _roundRect(doc, 0, 0, W, H, 0, [8, 8, 20]);

    y = 15;
    doc.setFontSize(10);
    doc.setTextColor(165, 180, 252);
    doc.setFont('helvetica', 'bold');
    doc.text('MISSÕES CONCLUÍDAS', 15, y);
    doc.setFont('helvetica', 'normal');
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(0.3);
    doc.line(15, y + 3, W - 15, y + 3);
    y += 12;

    if (dados.concluidas.length === 0) {
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 140);
      doc.text('Nenhuma missão concluída ainda.', 15, y);
    } else {
      // Duas colunas para missões SEM foto; uma coluna para missões COM foto
      for (const missao of dados.concluidas) {
        const cardH = missao.foto ? 60 : 28;

        // Nova página se necessário
        if (y + cardH > H - 20) {
          doc.addPage();
          _roundRect(doc, 0, 0, W, H, 0, [8, 8, 20]);
          y = 15;
        }

        // Card de missão
        _roundRect(doc, 12, y, W - 24, cardH, 2, [18, 18, 45]);

        // Barra colorida lateral (categoria)
        const catHex = _catColor(missao.categoria);
        doc.setFillColor(
          parseInt(catHex.slice(1,3),16),
          parseInt(catHex.slice(3,5),16),
          parseInt(catHex.slice(5,7),16)
        );
        doc.rect(12, y, 2.5, cardH, 'F');

        // Título da missão
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text(missao.titulo, 20, y + 8);
        doc.setFont('helvetica', 'normal');

        // Módulo + pts
        doc.setFontSize(7);
        doc.setTextColor(130, 130, 180);
        doc.text(missao.modulo + '  •  ' + missao.pts + ' pts', 20, y + 15);

        // Descrição
        doc.setFontSize(7);
        doc.setTextColor(180, 180, 200);
        const descLines = doc.splitTextToSize(missao.desc, missao.foto ? 80 : W - 50);
        doc.text(descLines, 20, y + 22);

        // Foto da missão (se disponível)
        if (missao.foto) {
          const imgInfo = _imgFormat(missao.foto);
          if (imgInfo) {
            try {
              doc.addImage(imgInfo.data, imgInfo.fmt, W - 80, y + 5, 60, 50);
              // Borda sutil na foto
              doc.setDrawColor(99, 102, 241);
              doc.setLineWidth(0.2);
              doc.rect(W - 80, y + 5, 60, 50, 'S');
              // Label
              doc.setFontSize(5);
              doc.setTextColor(99, 102, 241);
              doc.text('FOTO DA MISSÃO', W - 50, y + 58, { align: 'center' });
            } catch (_) { /* ignora erro de imagem */ }
          }
        }

        // Badge de concluído
        _roundRect(doc, W - 36, y + 4, 22, 8, 2, [22, 90, 50]);
        doc.setFontSize(6);
        doc.setTextColor(74, 222, 128);
        doc.text('✓ CONCLUÍDA', W - 25, y + 10, { align: 'center' });

        y += cardH + 5;
      }
    }

    // ── PÁGINA 3: DIÁRIO DE BORDO ───────────────────────────
    if (dados.logEntries.length > 0) {
      doc.addPage();
      _roundRect(doc, 0, 0, W, H, 0, [8, 8, 20]);

      y = 15;
      doc.setFontSize(10);
      doc.setTextColor(165, 180, 252);
      doc.setFont('helvetica', 'bold');
      doc.text('DIÁRIO DE BORDO', 15, y);
      doc.setFont('helvetica', 'normal');
      doc.setDrawColor(99, 102, 241);
      doc.line(15, y + 3, W - 15, y + 3);
      y += 12;

      dados.logEntries.forEach(entry => {
        if (y > H - 30) {
          doc.addPage();
          _roundRect(doc, 0, 0, W, H, 0, [8, 8, 20]);
          y = 15;
        }
        _roundRect(doc, 12, y, W - 24, 30, 2, [18, 18, 45]);
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text(entry.alvo || 'Registro', 18, y + 8);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(130, 130, 180);
        const detalhes = [
          entry.iso   ? `ISO ${entry.iso}` : '',
          entry.speed ? `${entry.speed}` : '',
          entry.abertura ? `f/${entry.abertura}` : '',
          entry.lente ? `${entry.lente}` : '',
        ].filter(Boolean).join('  •  ');
        doc.text(detalhes, 18, y + 16);
        doc.setTextColor(180, 180, 200);
        doc.setFontSize(7);
        if (entry.hora) doc.text(entry.hora, W - 16, y + 8, { align: 'right' });
        y += 35;
      });
    }

    // ── SALVA ───────────────────────────────────────────────
    const nomeArquivo = `MonteUniverso_Relatorio_${new Date().toISOString().slice(0,10)}.pdf`;
    doc.save(nomeArquivo);

    if (btn) { btn.innerText = '✅ PDF Baixado!'; btn.disabled = false; }
    setTimeout(() => { if (btn) btn.innerText = '📄 Gerar Portfólio PDF'; }, 3000);

  } catch (err) {
    console.error('Erro ao gerar PDF:', err);
    if (btn) { btn.innerText = '❌ Erro — tente novamente'; btn.disabled = false; }
    setTimeout(() => { if (btn) btn.innerText = '📄 Gerar Portfólio PDF'; }, 3000);
  }
}

// Expõe globalmente
window.gerarRelatorio = gerarRelatorio;
