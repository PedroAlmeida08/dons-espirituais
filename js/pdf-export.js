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
    void giftScores;

    const dt = formatDateTimePtBR(timestamp || new Date());
    const { jsPDF } = jspdfNs;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 16;
    const contentWidth = pageWidth - marginX * 2; // 178mm
    const topMarginPage2 = 20;
    const bottomLimit = pageHeight - 20;

    // Cohesive Navy + Warm Amber + Parchment Editorial Palette
    const COLOR_NAVY = [30, 58, 95];
    const COLOR_AMBER = [180, 83, 9];
    const COLOR_AMBER_DARK = [146, 64, 14];
    const COLOR_HEADER_BG = [252, 250, 246];
    const COLOR_DOM_BG = [254, 246, 234];
    const COLOR_SUB_BG = [238, 243, 248];
    const COLOR_TIE_BG = [254, 243, 199];
    const COLOR_PARCHMENT = [247, 244, 238];
    const COLOR_ANSWER_BG = [250, 248, 244];
    const COLOR_INK = [29, 37, 48];
    const COLOR_BODY = [58, 69, 84];
    const COLOR_MUTED = [105, 117, 134];
    const COLOR_BORDER = [223, 218, 206];
    const COLOR_RUNNING_HDR = [148, 163, 184];
    const COLOR_WHITE = [255, 255, 255];

    let y = topMarginPage2;

    function addNewPage() {
      doc.addPage();
      y = topMarginPage2;
    }

    function ensureSpace(neededHeight) {
      if (y + neededHeight > bottomLimit) {
        addNewPage();
      }
    }

    function setTextRgb(rgb) {
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    }

    function setFillRgb(rgb) {
      doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    }

    function setDrawRgb(rgb) {
      doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
    }

    function drawRule(yPos, rgb, width) {
      setDrawRgb(rgb);
      doc.setLineWidth(width || 0.25);
      doc.line(marginX, yPos, pageWidth - marginX, yPos);
    }

    function drawRoundedCardWithAccent(x, yPos, w, h, radius, opts) {
      const {
        fillRgb,
        borderRgb,
        borderWidth,
        accentRgb,
        accentSide,
        accentThickness
      } = opts;

      doc.saveGraphicsState();
      doc.roundedRect(x, yPos, w, h, radius, radius, null);
      doc.clip();
      doc.discardPath();

      if (fillRgb) {
        setFillRgb(fillRgb);
        doc.rect(x, yPos, w, h, 'F');
      }

      if (accentRgb && accentThickness > 0) {
        setFillRgb(accentRgb);
        if (accentSide === 'left') {
          doc.rect(x, yPos, accentThickness, h, 'F');
        } else if (accentSide === 'top') {
          doc.rect(x, yPos, w, accentThickness, 'F');
        } else if (accentSide === 'bottom') {
          doc.rect(x, yPos + h - accentThickness, w, accentThickness, 'F');
        }
      }

      doc.restoreGraphicsState();

      if (borderRgb) {
        setDrawRgb(borderRgb);
        doc.setLineWidth(borderWidth || 0.22);
        doc.roundedRect(x, yPos, w, h, radius, radius, 'S');
      }
    }

    // --- Page 1 Light Editorial Header Card ---
    const bannerTop = 12;
    const bannerHeight = 25.5;
    drawRoundedCardWithAccent(marginX, bannerTop, contentWidth, bannerHeight, 2.8, {
      fillRgb: COLOR_HEADER_BG,
      borderRgb: COLOR_BORDER,
      borderWidth: 0.28,
      accentRgb: COLOR_NAVY,
      accentSide: 'top',
      accentThickness: 2.4
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setTextRgb(COLOR_AMBER);
    doc.text(pdfSafe('AVALIAÇÃO DE DONS ESPIRITUAIS'), marginX + 6, bannerTop + 8.0);

    doc.setFont('times', 'bold');
    doc.setFontSize(18.5);
    setTextRgb(COLOR_NAVY);
    doc.text(pdfSafe('Relatório de Dons Espirituais'), marginX + 6, bannerTop + 15.6);

    doc.setFont('times', 'italic');
    doc.setFontSize(9);
    setTextRgb(COLOR_MUTED);
    doc.text(
      pdfSafe('Inspirado na metodologia de C. Peter Wagner (Descubra Seus Dons Espirituais)'),
      marginX + 6,
      bannerTop + 21.6
    );

    // --- Metadata Card (Nome & Data e horário) ---
    y = bannerTop + bannerHeight + 4.5;
    const displayName = participantName ? pdfSafe(participantName) : 'Não informado';
    const splitX = marginX + contentWidth * 0.6;
    const leftColWidth = contentWidth * 0.6 - 10;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    const nameLines = doc.splitTextToSize(displayName, leftColWidth);
    const metaHeight = Math.max(15, 10 + (nameLines.length - 1) * 4.5 + 4.5);

    setFillRgb(COLOR_PARCHMENT);
    setDrawRgb(COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, y, contentWidth, metaHeight, 2.2, 2.2, 'FD');

    setDrawRgb(COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.line(splitX, y + 3, splitX, y + metaHeight - 3);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setTextRgb(COLOR_MUTED);
    doc.text('Nome:', marginX + 5, y + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setTextRgb(COLOR_NAVY);
    doc.text(nameLines, marginX + 5, y + 10.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setTextRgb(COLOR_MUTED);
    doc.text(pdfSafe('Data e horário:'), splitX + 5, y + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setTextRgb(COLOR_INK);
    doc.text(pdfSafe(dt.human), splitX + 5, y + 10.2);

    y += metaHeight + 8.5;

    // --- Section Header Helper ---
    function drawSectionHeader(eyebrow, title, accentRgb) {
      ensureSpace(17);
      setFillRgb(accentRgb);
      doc.roundedRect(marginX, y - 0.5, 2.2, 9.5, 1, 1, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      setTextRgb(accentRgb);
      doc.text(pdfSafe(eyebrow.toUpperCase()), marginX + 5, y + 2.3);

      doc.setFont('times', 'bold');
      doc.setFontSize(13.5);
      setTextRgb(COLOR_NAVY);
      doc.text(pdfSafe(title), marginX + 5, y + 8.0);

      drawRule(y + 10.8, COLOR_BORDER, 0.25);
      y += 15.5;
    }

    // --- Section 1: Preliminary Gifts with Sequential Ranking Position ---
    drawSectionHeader('Passo 3  ·  Tópico 1', '1. Conjunto Preliminar de Dons', COLOR_AMBER);

    const safeClassification = classification || { dominant: [], subordinate: [] };
    let rankPosition = 1;

    function measureGiftCard(gift, accentRgb) {
      const textLeft = marginX + 6;
      const innerWidth = contentWidth - 11;
      const maxPossible = gift.maxPossible || 15;
      const isTied = Boolean(gift.isTiedScore);

      const scoreLabel = `${gift.total} / ${maxPossible} pts`;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      const scorePillWidth = doc.getTextWidth(pdfSafe(scoreLabel)) + 6.5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      const tiePillWidth = isTied ? doc.getTextWidth('Empate') + 5.5 : 0;

      const pillsTotalWidth = scorePillWidth + (isTied ? tiePillWidth + 2.2 : 0);
      const nameMaxWidth = Math.max(40, innerWidth - 9.5 - pillsTotalWidth - 4);

      doc.setFont('times', 'bold');
      doc.setFontSize(11.5);
      const nameLines = doc.splitTextToSize(pdfSafe(gift.name), nameMaxWidth);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const defLines = doc.splitTextToSize(pdfSafe(gift.definition), innerWidth);

      const refs = Array.isArray(gift.references)
        ? gift.references.join(', ')
        : String(gift.references || '').trim();
      const refText = refs ? `Referências bíblicas: ${refs}` : '';
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      const refLines = refText ? doc.splitTextToSize(pdfSafe(refText), innerWidth) : [];

      const topRowHeight = Math.max(6.4, nameLines.length * 4.8 + 1.0);
      const defOffset = 3.5 + topRowHeight + 3.4;
      const defLastBaseline = defOffset + (defLines.length - 1) * 4.3;
      const refOffset = refLines.length > 0 ? defLastBaseline + 5.0 : defLastBaseline;
      const lastBaseline =
        refLines.length > 0 ? refOffset + (refLines.length - 1) * 3.8 : defLastBaseline;
      const cardHeight = lastBaseline + 3.8;

      return {
        textLeft,
        maxPossible,
        isTied,
        scoreLabel,
        scorePillWidth,
        tiePillWidth,
        nameLines,
        defLines,
        refLines,
        defOffset,
        refOffset,
        cardHeight,
        accentRgb
      };
    }

    function renderGiftGroup(heading, subtitle, gifts, isDominant) {
      const accentRgb = isDominant ? COLOR_AMBER : COLOR_NAVY;
      const headerBgRgb = isDominant ? COLOR_DOM_BG : COLOR_SUB_BG;
      const headingTextRgb = isDominant ? COLOR_AMBER_DARK : COLOR_NAVY;

      const measuredGifts = (gifts || [])
        .filter(Boolean)
        .map((gift) => ({ gift, metrics: measureGiftCard(gift, accentRgb) }));

      const minFirstBlock =
        measuredGifts.length > 0 ? 11 + measuredGifts[0].metrics.cardHeight : 22;
      ensureSpace(minFirstBlock);

      // Group Banner Strip
      drawRoundedCardWithAccent(marginX, y, contentWidth, 7.6, 1.8, {
        fillRgb: headerBgRgb,
        accentRgb,
        accentSide: 'left',
        accentThickness: 2.2
      });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      setTextRgb(headingTextRgb);
      doc.text(pdfSafe(heading), marginX + 5.5, y + 5.1);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setTextRgb(COLOR_MUTED);
      doc.text(pdfSafe(subtitle), pageWidth - marginX - 4.5, y + 5.1, { align: 'right' });

      y += 10.6;

      if (measuredGifts.length === 0) {
        ensureSpace(12);
        setFillRgb(COLOR_PARCHMENT);
        setDrawRgb(COLOR_BORDER);
        doc.setLineWidth(0.22);
        doc.roundedRect(marginX, y, contentWidth, 10, 1.8, 1.8, 'FD');

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        setTextRgb(COLOR_MUTED);
        doc.text(pdfSafe('Nenhum dom pontuado acima de zero.'), marginX + 5, y + 6.3);
        y += 14.5;
        return;
      }

      measuredGifts.forEach(({ gift, metrics }, index) => {
        ensureSpace(metrics.cardHeight + 1);

        const cardTop = y;
        const cardRight = pageWidth - marginX;

        // Card Container with Clipped Left Accent Bar
        drawRoundedCardWithAccent(marginX, cardTop, contentWidth, metrics.cardHeight, 2.2, {
          fillRgb: COLOR_WHITE,
          borderRgb: COLOR_BORDER,
          borderWidth: 0.22,
          accentRgb,
          accentSide: 'left',
          accentThickness: 2.0
        });

        // Ranking Position Badge (1, 2, 3...)
        const badgeSize = 6.2;
        const badgeX = metrics.textLeft;
        const badgeY = cardTop + 3.4;
        setFillRgb(accentRgb);
        doc.roundedRect(badgeX, badgeY, badgeSize, badgeSize, 1.6, 1.6, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        setTextRgb(COLOR_WHITE);
        doc.text(String(rankPosition), badgeX + badgeSize / 2, badgeY + 4.35, {
          align: 'center'
        });

        // Gift Name
        doc.setFont('times', 'bold');
        doc.setFontSize(11.5);
        setTextRgb(COLOR_NAVY);
        doc.text(metrics.nameLines, badgeX + badgeSize + 2.8, cardTop + 7.8);

        // Score Pill (Right-aligned)
        const scoreX = cardRight - 5 - metrics.scorePillWidth;
        const pillY = cardTop + 3.7;
        setFillRgb(headerBgRgb);
        doc.roundedRect(scoreX, pillY, metrics.scorePillWidth, 5.6, 1.8, 1.8, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        setTextRgb(headingTextRgb);
        doc.text(
          pdfSafe(metrics.scoreLabel),
          scoreX + metrics.scorePillWidth / 2,
          pillY + 3.9,
          { align: 'center' }
        );

        // Empate Pill
        if (metrics.isTied) {
          const tieX = scoreX - metrics.tiePillWidth - 2.2;
          setFillRgb(COLOR_TIE_BG);
          doc.roundedRect(tieX, pillY + 0.2, metrics.tiePillWidth, 5.2, 1.6, 1.6, 'F');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          setTextRgb(COLOR_AMBER_DARK);
          doc.text('Empate', tieX + metrics.tiePillWidth / 2, pillY + 3.85, {
            align: 'center'
          });
        }

        // Definition
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        setTextRgb(COLOR_BODY);
        doc.text(metrics.defLines, metrics.textLeft, cardTop + metrics.defOffset);

        // Biblical References
        if (metrics.refLines.length > 0) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          setTextRgb(COLOR_MUTED);
          doc.text(metrics.refLines, metrics.textLeft, cardTop + metrics.refOffset);
        }

        rankPosition += 1;
        y += metrics.cardHeight + (index < measuredGifts.length - 1 ? 3.8 : 6.5);
      });
    }

    renderGiftGroup(
      'DONS DOMINANTES',
      'Maiores pontuações',
      safeClassification.dominant,
      true
    );

    renderGiftGroup(
      'DONS SECUNDÁRIOS',
      'Pontuações seguintes',
      safeClassification.subordinate,
      false
    );

    // --- Section 2: Reflection Topics 2 to 6 ---
    y += 2;
    drawSectionHeader('Passo 3  ·  Tópicos 2 a 6', 'Análise de Dons e Ministérios', COLOR_NAVY);

    const safeStep3 = step3 || {};
    const topic4Notes = (safeStep3.topic4Notes || '').trim();
    const topic4Lines = [`Situação selecionada: ${safeStep3.topic4Status || '(Não selecionada)'}`];
    if (topic4Notes) {
      topic4Lines.push(`Observações: ${topic4Notes}`);
    }

    const topicBlocks = [
      {
        number: STEP3_PROMPTS.topic2.number,
        title: STEP3_PROMPTS.topic2.title,
        prompt: STEP3_PROMPTS.topic2.prompt,
        body: (safeStep3.topic2 || '').trim() || '(Não preenchido)'
      },
      {
        number: STEP3_PROMPTS.topic3.number,
        title: STEP3_PROMPTS.topic3.title,
        prompt: STEP3_PROMPTS.topic3.prompt,
        body: (safeStep3.topic3 || '').trim() || '(Não preenchido)'
      },
      {
        number: STEP3_PROMPTS.topic4.number,
        title: STEP3_PROMPTS.topic4.title,
        prompt: STEP3_PROMPTS.topic4.prompt,
        body: topic4Lines.join('\n')
      },
      {
        number: STEP3_PROMPTS.topic5.number,
        title: STEP3_PROMPTS.topic5.title,
        prompt: STEP3_PROMPTS.topic5.prompt,
        body: (safeStep3.topic5 || '').trim() || '(Não preenchido)'
      },
      {
        number: STEP3_PROMPTS.topic6.number,
        title: STEP3_PROMPTS.topic6.title,
        prompt: STEP3_PROMPTS.topic6.prompt,
        body: (safeStep3.topic6 || '').trim() || '(Não preenchido)'
      }
    ];

    topicBlocks.forEach((topic, idx) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const titleLines = doc.splitTextToSize(pdfSafe(topic.title), contentWidth - 8.5);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      const promptLines = doc.splitTextToSize(pdfSafe(topic.prompt), contentWidth);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      const bodyLines = doc.splitTextToSize(pdfSafe(topic.body), contentWidth - 9.5);

      const titleRowHeight = Math.max(6.0, titleLines.length * 4.5 + 1.2);
      const promptHeight = promptLines.length * 4.0;
      const minFirstChunkLines = Math.min(bodyLines.length, 3);
      const minAnswerBoxHeight = 3.5 + 3.0 + (minFirstChunkLines - 1) * 4.6 + 3.5;

      ensureSpace(titleRowHeight + 1.8 + promptHeight + 2.5 + minAnswerBoxHeight + 2);

      // Topic Number Badge
      setFillRgb(COLOR_NAVY);
      doc.roundedRect(marginX, y, 5.8, 5.8, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      setTextRgb(COLOR_WHITE);
      doc.text(String(topic.number), marginX + 2.9, y + 4.15, { align: 'center' });

      // Topic Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      setTextRgb(COLOR_NAVY);
      doc.text(titleLines, marginX + 8.5, y + 4.25);

      y += titleRowHeight + 1.6;

      // Topic Prompt
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      setTextRgb(COLOR_MUTED);
      doc.text(promptLines, marginX, y + 2.8);
      y += promptHeight + 2.6;

      // Answer Box (supports safe multi-page splitting if very long)
      let lineIdx = 0;
      while (lineIdx < bodyLines.length) {
        const remainingSpace = bottomLimit - y;
        const maxLinesHere = Math.max(1, Math.floor((remainingSpace - 7.0) / 4.6));
        const chunk = bodyLines.slice(lineIdx, lineIdx + maxLinesHere);
        const boxHeight = 3.5 + 3.0 + (chunk.length - 1) * 4.6 + 3.5;

        drawRoundedCardWithAccent(marginX, y, contentWidth, boxHeight, 1.8, {
          fillRgb: COLOR_ANSWER_BG,
          borderRgb: COLOR_BORDER,
          borderWidth: 0.2,
          accentRgb: COLOR_NAVY,
          accentSide: 'left',
          accentThickness: 1.8
        });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.2);
        setTextRgb(COLOR_INK);
        doc.text(chunk, marginX + 5.2, y + 6.4);

        y += boxHeight;
        lineIdx += chunk.length;

        if (lineIdx < bodyLines.length) {
          addNewPage();
        }
      }

      if (idx < topicBlocks.length - 1) {
        y += 6.0;
      }
    });

    // --- Running Header (Pages 2+) & Editorial Footer (All Pages) ---
    const totalPages = doc.getNumberOfPages();
    const headerRightName =
      displayName.length > 52 ? `${displayName.slice(0, 49)}...` : displayName;

    for (let p = 1; p <= totalPages; p += 1) {
      doc.setPage(p);

      if (p >= 2) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        setTextRgb(COLOR_RUNNING_HDR);
        doc.text(pdfSafe('Relatório de Dons Espirituais'), marginX, 11);
        doc.text(pdfSafe(headerRightName), pageWidth - marginX, 11, { align: 'right' });
        drawRule(13.5, COLOR_BORDER, 0.2);
      }

      drawRule(pageHeight - 14, COLOR_BORDER, 0.22);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      setTextRgb(COLOR_MUTED);
      doc.text(
        pdfSafe(`Questionário de Dons Espirituais (inspirado em C. Peter Wagner)  ·  ${dt.human}`),
        marginX,
        pageHeight - 9.5
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      setTextRgb(COLOR_NAVY);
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
