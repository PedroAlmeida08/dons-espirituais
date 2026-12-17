(function (App) {
  'use strict';

  const { STEP3_PROMPTS, formatDateTimePtBR } = App;

  function pdfSafe(input) {
    return String(input || '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u2026/g, '...')
      .replace(/\u00A0/g, ' ')
      .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
  }

  function exportResultsToPdf(payload) {
    const jspdfNs = window.jspdf;
    if (!jspdfNs || !jspdfNs.jsPDF) {
      return {
        ok: false,
        error:
          'Não foi possível carregar o gerador de PDF local. Recarregue a página e tente novamente.'
      };
    }

    const {
      participantName,
      timestamp,
      answeredCount,
      totalQuestions,
      giftScores,
      classification,
      step3
    } = payload;

    void answeredCount;
    void totalQuestions;

    const dt = formatDateTimePtBR(timestamp || new Date());
    const { jsPDF } = jspdfNs;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 20;
    const contentWidth = pageWidth - marginX * 2;
    const topMargin = 20;
    const bottomLimit = pageHeight - 20;

    // Minimalist editorial palette
    const COLOR_INK = [28, 25, 23];
    const COLOR_BODY = [60, 56, 53];
    const COLOR_MUTED = [120, 113, 108];
    const COLOR_ACCENT = [142, 60, 26];
    const COLOR_RULE = [222, 216, 206];
    const COLOR_HAIRLINE = [238, 234, 226];

    let y = topMargin;

    function addNewPage() {
      doc.addPage();
      y = topMargin;
    }

    function ensureSpace(neededHeight) {
      if (y + neededHeight > bottomLimit) {
        addNewPage();
      }
    }

    function setColor(rgb) {
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    }

    function drawRule(yPos, rgb, width) {
      doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
      doc.setLineWidth(width || 0.25);
      doc.line(marginX, yPos, pageWidth - marginX, yPos);
    }

    // --- Page 1 Header ---
    doc.setFillColor(COLOR_ACCENT[0], COLOR_ACCENT[1], COLOR_ACCENT[2]);
    doc.rect(marginX, 13, contentWidth, 0.7, 'F');

    y = 22;
    doc.setFont('times', 'bold');
    doc.setFontSize(19);
    setColor(COLOR_INK);
    doc.text(pdfSafe('Relatório de Dons Espirituais'), marginX, y);

    y += 5.5;
    doc.setFont('times', 'italic');
    doc.setFontSize(9.5);
    setColor(COLOR_MUTED);
    doc.text(
      pdfSafe('Inspirado na metodologia de C. Peter Wagner (Descubra Seus Dons Espirituais)'),
      marginX,
      y
    );

    // Clean metadata lines without background box
    y += 8;
    const displayName = participantName ? pdfSafe(participantName) : 'Não informado';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setColor(COLOR_MUTED);
    doc.text('Nome:', marginX, y);

    doc.setFont('helvetica', 'normal');
    setColor(COLOR_INK);
    const nameLines = doc.splitTextToSize(displayName, contentWidth - 14);
    doc.text(nameLines, marginX + 14, y);
    y += nameLines.length * 4.5 + 1.5;

    doc.setFont('helvetica', 'bold');
    setColor(COLOR_MUTED);
    doc.text(pdfSafe('Data e horário:'), marginX, y);

    doc.setFont('helvetica', 'normal');
    setColor(COLOR_INK);
    doc.text(pdfSafe(dt.human), marginX + 27, y);

    y += 5.5;
    drawRule(y, COLOR_RULE, 0.3);
    y += 9;

    // --- Section 1: Preliminary Gifts ---
    function drawSectionHeader(eyebrow, title) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      setColor(COLOR_ACCENT);
      doc.text(pdfSafe(eyebrow.toUpperCase()), marginX, y);
      y += 5;

      doc.setFont('times', 'bold');
      doc.setFontSize(13.5);
      setColor(COLOR_INK);
      doc.text(pdfSafe(title), marginX, y);
      y += 3;
      drawRule(y, COLOR_RULE, 0.25);
      y += 6.5;
    }

    drawSectionHeader('Passo 3  ·  Tópico 1', '1. Conjunto Preliminar de Dons');

    const safeClassification = classification || { dominant: [], subordinate: [] };

    function renderGiftGroup(heading, subtitle, gifts) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      setColor(COLOR_INK);
      doc.text(pdfSafe(heading), marginX, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      setColor(COLOR_MUTED);
      doc.text(pdfSafe(subtitle), pageWidth - marginX, y, { align: 'right' });

      y += 2.5;
      drawRule(y, COLOR_HAIRLINE, 0.2);
      y += 5.5;

      if (!gifts || gifts.length === 0) {
        ensureSpace(8);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        setColor(COLOR_MUTED);
        doc.text(pdfSafe('Nenhum dom pontuado acima de zero.'), marginX, y);
        y += 8;
        return;
      }

      gifts.forEach((gift, index) => {
        if (!gift) return;

        const isTied = Boolean(gift.isTiedScore);
        const maxPossible = gift.maxPossible || 15;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const defLines = doc.splitTextToSize(pdfSafe(gift.definition), contentWidth);

        const refs = Array.isArray(gift.references)
          ? gift.references.join(', ')
          : String(gift.references || '').trim();
        const refText = refs ? `Referências bíblicas: ${refs}` : '';
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        const refLines = refText ? doc.splitTextToSize(pdfSafe(refText), contentWidth) : [];

        const refBlockHeight = refLines.length > 0 ? 1.5 + refLines.length * 3.8 : 0;
        const blockHeight = 5 + defLines.length * 4.2 + refBlockHeight + 5.5;
        ensureSpace(blockHeight);

        doc.setFont('times', 'bold');
        doc.setFontSize(11);
        setColor(COLOR_INK);
        doc.text(pdfSafe(gift.name), marginX, y);

        const scoreLabel = isTied
          ? `Empate  ·  ${gift.total} / ${maxPossible}`
          : `${gift.total} / ${maxPossible}`;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        setColor(COLOR_ACCENT);
        doc.text(pdfSafe(scoreLabel), pageWidth - marginX, y, { align: 'right' });

        y += 4.8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        setColor(COLOR_BODY);
        doc.text(defLines, marginX, y);
        y += defLines.length * 4.2;

        if (refLines.length > 0) {
          y += 1.5;
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          setColor(COLOR_MUTED);
          doc.text(refLines, marginX, y);
          y += refLines.length * 3.8;
        }

        if (index < gifts.length - 1) {
          y += 3;
          drawRule(y, COLOR_HAIRLINE, 0.15);
          y += 5;
        } else {
          y += 6.5;
        }
      });
    }

    renderGiftGroup(
      'DONS DOMINANTES',
      'Maiores pontuações',
      safeClassification.dominant
    );

    renderGiftGroup(
      'DONS SECUNDÁRIOS',
      'Pontuações seguintes',
      safeClassification.subordinate
    );

    // --- Section 2: Reflection Topics 2 to 6 ---
    y += 2;
    drawSectionHeader('Passo 3  ·  Tópicos 2 a 6', 'Análise de Dons e Ministérios');

    const safeStep3 = step3 || {};
    const topic4Notes = (safeStep3.topic4Notes || '').trim();
    const topic4Lines = [`Situação selecionada: ${safeStep3.topic4Status || '(Não selecionada)'}`];
    if (topic4Notes) {
      topic4Lines.push(`Observações: ${topic4Notes}`);
    }

    const topicBlocks = [
      {
        heading: `${STEP3_PROMPTS.topic2.number}. ${STEP3_PROMPTS.topic2.title}`,
        prompt: STEP3_PROMPTS.topic2.prompt,
        body: (safeStep3.topic2 || '').trim() || '(Não preenchido)'
      },
      {
        heading: `${STEP3_PROMPTS.topic3.number}. ${STEP3_PROMPTS.topic3.title}`,
        prompt: STEP3_PROMPTS.topic3.prompt,
        body: (safeStep3.topic3 || '').trim() || '(Não preenchido)'
      },
      {
        heading: `${STEP3_PROMPTS.topic4.number}. ${STEP3_PROMPTS.topic4.title}`,
        prompt: STEP3_PROMPTS.topic4.prompt,
        body: topic4Lines.join('\n')
      },
      {
        heading: `${STEP3_PROMPTS.topic5.number}. ${STEP3_PROMPTS.topic5.title}`,
        prompt: STEP3_PROMPTS.topic5.prompt,
        body: (safeStep3.topic5 || '').trim() || '(Não preenchido)'
      },
      {
        heading: `${STEP3_PROMPTS.topic6.number}. ${STEP3_PROMPTS.topic6.title}`,
        prompt: STEP3_PROMPTS.topic6.prompt,
        body: (safeStep3.topic6 || '').trim() || '(Não preenchido)'
      }
    ];

    topicBlocks.forEach((topic, idx) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      const titleLines = doc.splitTextToSize(pdfSafe(topic.heading), contentWidth);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      const promptLines = doc.splitTextToSize(pdfSafe(topic.prompt), contentWidth);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const bodyLines = doc.splitTextToSize(pdfSafe(topic.body), contentWidth - 4);

      const headerHeight = titleLines.length * 4.5 + 1.2 + promptLines.length * 4.0 + 2.5;
      ensureSpace(headerHeight + Math.min(bodyLines.length, 3) * 4.4 + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      setColor(COLOR_INK);
      doc.text(titleLines, marginX, y);
      y += titleLines.length * 4.5 + 1.2;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      setColor(COLOR_MUTED);
      doc.text(promptLines, marginX, y);
      y += promptLines.length * 4.0 + 2.5;

      let lineIdx = 0;
      while (lineIdx < bodyLines.length) {
        const remainingSpace = bottomLimit - y;
        const linesThatFit = Math.max(1, Math.floor(remainingSpace / 4.4));
        const chunk = bodyLines.slice(lineIdx, lineIdx + linesThatFit);
        const chunkHeight = chunk.length * 4.4;

        doc.setDrawColor(COLOR_RULE[0], COLOR_RULE[1], COLOR_RULE[2]);
        doc.setLineWidth(0.5);
        doc.line(marginX + 0.8, y - 3, marginX + 0.8, y + chunkHeight - 3.2);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        setColor(COLOR_BODY);
        doc.text(chunk, marginX + 4, y);
        y += chunkHeight;
        lineIdx += chunk.length;

        if (lineIdx < bodyLines.length) {
          addNewPage();
        }
      }

      if (idx < topicBlocks.length - 1) {
        y += 5;
      }
    });

    // --- Minimalist Footer on All Pages ---
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
      doc.setPage(p);
      drawRule(pageHeight - 14, COLOR_HAIRLINE, 0.2);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      setColor(COLOR_MUTED);
      doc.text(
        pdfSafe(`Questionário de Dons Espirituais (inspirado em C. Peter Wagner)  ·  ${dt.human}`),
        marginX,
        pageHeight - 9.5
      );
      doc.text(
        pdfSafe(`Página ${p} de ${totalPages}`),
        pageWidth - marginX,
        pageHeight - 9.5,
        { align: 'right' }
      );
    }

    const filename = `resultado-dons-espirituais-${dt.fileSlug}.pdf`;
    doc.save(filename);
    return { ok: true };
  }

  App.exportResultsToPdf = exportResultsToPdf;
})(window.GiftsApp = window.GiftsApp || {});
