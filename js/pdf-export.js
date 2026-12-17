/**
 * Gerador client-side de relatório em PDF (usando jsPDF + AutoTable locais)
 * com registro explícito de data e horário, Gráfico Modificado (A-AA) e Passo 3 completo.
 */

(function (App) {
  'use strict';

  const { STEP3_PROMPTS, formatDateTimePtBR } = App;

/**
 * Normaliza caracteres especiais fora do conjunto Latin-1 (WinAnsi) para garantir
 * renderização perfeita nas fontes nativas do PDF em qualquer leitor.
 */
function pdfSafe(input) {
  if (input === null || input === undefined) return '';
  return String(input)
    .normalize('NFC')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
}

/**
 * Gera e inicia o download do PDF completo no navegador do usuário.
 */
  function exportResultsToPdf({
  participantName,
  timestamp,
  answeredCount,
  totalQuestions,
  giftScores,
  classification,
  step3
}) {
  const jspdfNs = window.jspdf;
  if (!jspdfNs || !jspdfNs.jsPDF) {
    window.alert('Não foi possível carregar o gerador de PDF local. Tente usar a opção "Imprimir Página / Salvar via Impressão".');
    return;
  }

  const { jsPDF } = jspdfNs;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const dt = formatDateTimePtBR(timestamp);

  // Cores institucionais do documento
  const COLOR_PRIMARY = [30, 58, 95];
  const COLOR_ACCENT = [180, 83, 9];
  const COLOR_SUBTLE_BG = [245, 243, 238];
  const COLOR_WARNING_BG = [255, 251, 235];
  const COLOR_TEXT = [29, 37, 48];
  const COLOR_MUTED = [100, 112, 128];

  let cursorY = 14;

  function checkPageBreak(neededHeight) {
    if (cursorY + neededHeight > pageHeight - 18) {
      doc.addPage();
      cursorY = 16;
    }
  }

  function drawSectionHeading(eyebrow, title) {
    checkPageBreak(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLOR_ACCENT);
    doc.text(pdfSafe(eyebrow.toUpperCase()), marginX, cursorY);
    cursorY += 4.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...COLOR_PRIMARY);
    doc.text(pdfSafe(title), marginX, cursorY);
    cursorY += 2.5;

    doc.setDrawColor(215, 208, 196);
    doc.setLineWidth(0.35);
    doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
    cursorY += 5;
  }

  /* ==================== CABEÇALHO DO RELATÓRIO ==================== */
  doc.setFillColor(...COLOR_PRIMARY);
  doc.roundedRect(marginX, cursorY, contentWidth, 23, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe('RELATÓRIO DE DONS ESPIRITUAIS E ANÁLISE MINISTERIAL'), marginX + 5, cursorY + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(219, 228, 239);
  doc.text(
    pdfSafe('Inspirado na metodologia do Questionário e Gráfico Modificado de C. Peter Wagner (Descubra Seus Dons Espirituais)'),
    marginX + 5,
    cursorY + 14.5
  );
  doc.text(
    pdfSafe('Escala adotada: 0 = Nada | 1 = Pouco | 2 = Moderadamente | 3 = Muito'),
    marginX + 5,
    cursorY + 19.3
  );

  cursorY += 26.5;

  // Quadro de metadados (Participante + Data e Horário + Status + Privacidade)
  doc.setFillColor(...COLOR_SUBTLE_BG);
  doc.setDrawColor(210, 204, 192);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, cursorY, contentWidth, 21, 1.5, 1.5, 'FD');

  const displayName = participantName ? pdfSafe(participantName) : 'Não informado';
  const statusText =
    answeredCount === totalQuestions
      ? `Completo (${answeredCount}/${totalQuestions} afirmações)`
      : `Parcial (${answeredCount}/${totalQuestions} afirmações - questões em branco contadas como 0)`;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLOR_PRIMARY);
  doc.text(pdfSafe('Participante:'), marginX + 4, cursorY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT);
  doc.text(displayName, marginX + 27, cursorY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_PRIMARY);
  doc.text(pdfSafe('Data e Horário do Teste:'), marginX + 102, cursorY + 6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_ACCENT);
  doc.text(pdfSafe(dt.human), marginX + 142, cursorY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLOR_PRIMARY);
  doc.text(pdfSafe('Preenchimento:'), marginX + 4, cursorY + 11.8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLOR_TEXT);
  doc.text(pdfSafe(statusText), marginX + 31, cursorY + 11.8);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(...COLOR_MUTED);
  doc.text(
    pdfSafe('Registro único gerado localmente no dispositivo do participante. Nenhum resultado fica salvo na plataforma web.'),
    marginX + 4,
    cursorY + 17.5
  );

  cursorY += 26.5;

  /* ==================== PASSO 3 (TÓPICO 1): DOMINANTES E SECUNDÁRIOS ==================== */
  drawSectionHeading(
    'Passo 3 - Tópico 1 (Preenchimento Automático)',
    '1. Conjunto Preliminar de Dons: Dominantes e Secundários'
  );

  function renderClusterTable(groupTitle, headerColor, list) {
    const rows =
      list.length > 0
        ? list.map((g, idx) => [
            `${idx + 1}º`,
            pdfSafe(`${g.name} (Linha ${g.row})`),
            pdfSafe(`${g.total} / 15${g.isTiedScore ? ' (Empate)' : ''}`),
            pdfSafe(`${g.definition}\nRef.: ${g.references}`)
          ])
        : [['-', pdfSafe('Nenhum dom pontuado acima de zero'), '0 / 15', '-']];

    doc.autoTable({
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      head: [[pdfSafe('#'), pdfSafe(groupTitle), pdfSafe('Pontos'), pdfSafe('Definição Resumida e Base Bíblica')]],
      body: rows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.3,
        cellPadding: 2.4,
        textColor: COLOR_TEXT,
        lineColor: [220, 215, 205],
        lineWidth: 0.25,
        valign: 'top'
      },
      headStyles: {
        fillColor: headerColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
        1: { cellWidth: 42, fontStyle: 'bold' },
        2: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
        3: { cellWidth: contentWidth - 76 }
      }
    });

    cursorY = doc.lastAutoTable.finalY + 5;
  }

  renderClusterTable('Dons Dominantes (Maiores Notas)', COLOR_ACCENT, classification.dominant);
  renderClusterTable('Dons Secundários (Notas Seguintes)', COLOR_PRIMARY, classification.subordinate);

  /* ==================== PASSO 2: GRÁFICO MODIFICADO COMPLETO (A a AA) ==================== */
  // Inicia em nova página se restar pouco espaço para a grade de 27 linhas
  if (cursorY > pageHeight - 95) {
    doc.addPage();
    cursorY = 16;
  } else {
    cursorY += 2;
  }

  drawSectionHeading(
    'Passo 2 - Grade Completa de Pontuação',
    'Gráfico Modificado de Wagner (Linhas A até AA - 135 Afirmações)'
  );

  const chartBody = giftScores.map((gift) => {
    const isDom = classification.dominantIds.has(gift.id) && gift.total > 0;
    const isSub = classification.subordinateIds.has(gift.id) && gift.total > 0;
    const tierText = isDom ? 'Dominante' : isSub ? 'Secundário' : '-';

    const stmtCols = gift.items.map((item) => {
      const valStr = item.score !== null ? String(item.score) : '-';
      return `${item.questionId}: ${valStr}`;
    });

    return [
      gift.row,
      stmtCols[0],
      stmtCols[1],
      stmtCols[2],
      stmtCols[3],
      stmtCols[4],
      `${gift.total}/15`,
      '', // Barra gráfica desenhada via didDrawCell
      pdfSafe(gift.name),
      pdfSafe(tierText)
    ];
  });

  doc.autoTable({
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [
      [
        'Lin.',
        'Q1',
        'Q2',
        'Q3',
        'Q4',
        'Q5',
        'Total',
        pdfSafe('Gráfico'),
        pdfSafe('Dom Espiritual'),
        pdfSafe('Destaque')
      ]
    ],
    body: chartBody,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.7,
      cellPadding: 1.55,
      textColor: COLOR_TEXT,
      lineColor: [222, 217, 207],
      lineWidth: 0.2,
      valign: 'middle'
    },
    headStyles: {
      fillColor: COLOR_PRIMARY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8,
      halign: 'center'
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 14.5, halign: 'center' },
      2: { cellWidth: 14.5, halign: 'center' },
      3: { cellWidth: 14.5, halign: 'center' },
      4: { cellWidth: 14.5, halign: 'center' },
      5: { cellWidth: 14.5, halign: 'center' },
      6: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
      7: { cellWidth: 26 },
      8: { cellWidth: 38.5, fontStyle: 'bold', halign: 'left' },
      9: { cellWidth: 21, halign: 'center', fontSize: 7.3 }
    },
    didParseCell(data) {
      if (data.section === 'body') {
        const gift = giftScores[data.row.index];
        if (gift && classification.dominantIds.has(gift.id) && gift.total > 0) {
          data.cell.styles.fillColor = COLOR_WARNING_BG;
        }
      }
    },
    didDrawCell(data) {
      if (data.section === 'body' && data.column.index === 7) {
        const gift = giftScores[data.row.index];
        if (!gift) return;
        const padX = 2;
        const barMaxW = data.cell.width - padX * 2;
        const barH = 3.2;
        const barX = data.cell.x + padX;
        const barY = data.cell.y + (data.cell.height - barH) / 2;

        doc.setFillColor(232, 228, 220);
        doc.roundedRect(barX, barY, barMaxW, barH, 1, 1, 'F');

        if (gift.total > 0) {
          const fillW = Math.max(1.5, (gift.total / 15) * barMaxW);
          const isDom = classification.dominantIds.has(gift.id);
          if (isDom) {
            doc.setFillColor(...COLOR_ACCENT);
          } else {
            doc.setFillColor(...COLOR_PRIMARY);
          }
          doc.roundedRect(barX, barY, fillW, barH, 1, 1, 'F');
        }
      }
    }
  });

  cursorY = doc.lastAutoTable.finalY + 8;

  /* ==================== PASSO 3 (TÓPICOS 2 A 6): ANÁLISE REFLEXIVA ==================== */
  drawSectionHeading(
    'Passo 3 - Tópicos 2 a 6 (Reflexão e Vocação)',
    'Análise Pessoal de Dons, Ministérios e Confirmação Comunitária'
  );

  function renderReflectionBlock(number, promptText, answerText) {
    const cleanPrompt = pdfSafe(`${number}. ${promptText}`);
    const cleanAnswer = pdfSafe((answerText || '').trim());

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.3);
    const promptLines = doc.splitTextToSize(cleanPrompt, contentWidth);
    const promptHeight = promptLines.length * 4.3;

    if (cleanAnswer) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const ansLines = doc.splitTextToSize(cleanAnswer, contentWidth - 7);
      const boxHeight = Math.max(12, ansLines.length * 4.3 + 5);

      checkPageBreak(promptHeight + boxHeight + 8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.3);
      doc.setTextColor(...COLOR_PRIMARY);
      doc.text(promptLines, marginX, cursorY);
      cursorY += promptHeight + 1.5;

      doc.setFillColor(252, 251, 249);
      doc.setDrawColor(200, 194, 182);
      doc.setLineWidth(0.25);
      doc.roundedRect(marginX, cursorY, contentWidth, boxHeight, 1.2, 1.2, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(ansLines, marginX + 3.5, cursorY + 5);
      cursorY += boxHeight + 5.5;
    } else {
      // Espaço pautado caso o participante deseje preencher à mão após imprimir
      const boxHeight = 22;
      checkPageBreak(promptHeight + boxHeight + 8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.3);
      doc.setTextColor(...COLOR_PRIMARY);
      doc.text(promptLines, marginX, cursorY);
      cursorY += promptHeight + 1.5;

      doc.setFillColor(253, 252, 250);
      doc.setDrawColor(210, 205, 195);
      doc.setLineWidth(0.25);
      doc.roundedRect(marginX, cursorY, contentWidth, boxHeight, 1.2, 1.2, 'FD');

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.6);
      doc.setTextColor(...COLOR_MUTED);
      doc.text(pdfSafe('(Não preenchido na tela - espaço reservado para anotações manuais)'), marginX + 3, cursorY + 4.5);

      doc.setDrawColor(225, 220, 212);
      doc.setLineWidth(0.2);
      for (let lineY = cursorY + 9.5; lineY <= cursorY + 19.5; lineY += 5) {
        doc.line(marginX + 3, lineY, pageWidth - marginX - 3, lineY);
      }
      cursorY += boxHeight + 5.5;
    }
  }

  renderReflectionBlock(2, STEP3_PROMPTS.topic2.prompt, step3.topic2);
  renderReflectionBlock(3, STEP3_PROMPTS.topic3.prompt, step3.topic3);

  const topic4Combined = [
    step3.topic4Status ? `Condição selecionada: ${step3.topic4Status}` : '',
    step3.topic4Notes ? `Complemento: ${step3.topic4Notes}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  renderReflectionBlock(4, STEP3_PROMPTS.topic4.prompt, topic4Combined);
  renderReflectionBlock(5, STEP3_PROMPTS.topic5.prompt, step3.topic5);
  renderReflectionBlock(6, STEP3_PROMPTS.topic6.prompt, step3.topic6);

  /* ==================== NUMERAÇÃO DE PÁGINAS E RODAPÉ ==================== */
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(220, 215, 205);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 11.5, pageWidth - marginX, pageHeight - 11.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(
      pdfSafe(`Questionário de Dons Espirituais (inspirado em C. Peter Wagner) • Emitido em ${dt.human}`),
      marginX,
      pageHeight - 7.3
    );
    doc.text(pdfSafe(`Página ${p} de ${totalPages}`), pageWidth - marginX, pageHeight - 7.3, {
      align: 'right'
    });
  }

    const filename = `resultado-dons-espirituais-${dt.fileSlug}.pdf`;
    doc.save(filename);
  }

  App.exportResultsToPdf = exportResultsToPdf;
})(window.GiftsApp = window.GiftsApp || {});
