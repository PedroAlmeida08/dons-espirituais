/**
 * Motor de cálculo do Gráfico Modificado (Passo 2) e classificação automática
 * dos Dons Dominantes e Secundários (Passo 3 — Tópico 1).
 */

(function (App) {
  'use strict';

  const { TESTED_GIFTS } = App;

  /**
   * Calcula a pontuação de cada uma das 27 linhas (A a AA).
   * @param {Record<number, number>} answers Mapa { [questionId]: 0 | 1 | 2 | 3 }
   */
  function calculateGiftScores(answers) {
  return TESTED_GIFTS.map((gift) => {
    const items = gift.questions.map((qId) => {
      const val = Object.prototype.hasOwnProperty.call(answers, qId) ? answers[qId] : null;
      return {
        questionId: qId,
        score: typeof val === 'number' ? val : null
      };
    });

    const answeredCount = items.filter((item) => item.score !== null).length;
    const total = items.reduce((acc, item) => acc + (item.score ?? 0), 0);
    const maxPossible = 15;
    const percentage = Math.round((total / maxPossible) * 100);

    return {
      ...gift,
      items,
      answeredCount,
      total,
      maxPossible,
      percentage
    };
  });
}

/**
 * Seleciona um grupo de até `targetCount` dons a partir de uma lista já ordenada
 * em ordem decrescente de pontuação, expandindo automaticamente em caso de empate
 * na última posição (quando a nota de corte for maior que zero).
 */
function pickGroupWithTies(sortedList, targetCount = 3) {
  if (sortedList.length === 0) {
    return { selected: [], rest: [], hasCutoffTie: false };
  }

  if (sortedList.length <= targetCount) {
    return { selected: [...sortedList], rest: [], hasCutoffTie: false };
  }

  const cutoffScore = sortedList[targetCount - 1].total;

  // Se a nota de corte for 0, não expandimos dezenas de dons zerados como empate relevante
  if (cutoffScore === 0) {
    const positiveOnly = sortedList.filter((g) => g.total > 0);
    const rest = sortedList.slice(positiveOnly.length);
    return {
      selected: positiveOnly,
      rest,
      hasCutoffTie: false
    };
  }

  let endIndex = targetCount;
  while (endIndex < sortedList.length && sortedList[endIndex].total === cutoffScore) {
    endIndex += 1;
  }

  const selected = sortedList.slice(0, endIndex);
  const rest = sortedList.slice(endIndex);
  const hasCutoffTie = endIndex > targetCount;

  return { selected, rest, hasCutoffTie };
}

/**
 * Classifica automaticamente os Dons Dominantes (3 maiores + empates)
 * e Dons Secundários (3 seguintes + empates) para o Tópico 1 do Passo 3.
 */
  function classifyDominantAndSubordinate(giftScores) {
  const sorted = [...giftScores].sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    return a.index - b.index;
  });

  // Detecta quais pontuações positivas possuem empate dentro da lista geral
  const scoreCounts = new Map();
  for (const g of sorted) {
    if (g.total > 0) {
      scoreCounts.set(g.total, (scoreCounts.get(g.total) || 0) + 1);
    }
  }

  const domResult = pickGroupWithTies(sorted, 3);
  const subResult = pickGroupWithTies(domResult.rest, 3);

  const annotate = (list, tier) =>
    list.map((gift) => ({
      ...gift,
      tier,
      isTiedScore: (scoreCounts.get(gift.total) || 0) > 1
    }));

  const dominant = annotate(domResult.selected, 'dominant');
  const subordinate = annotate(subResult.selected, 'subordinate');

  const dominantIds = new Set(dominant.map((g) => g.id));
  const subordinateIds = new Set(subordinate.map((g) => g.id));

  return {
    sorted,
    dominant,
    subordinate,
    dominantIds,
    subordinateIds,
    hasDominantCutoffTie: domResult.hasCutoffTie,
    hasSubordinateCutoffTie: subResult.hasCutoffTie
  };
}

/**
 * Formata data e hora em pt-BR para exibição e registro no PDF.
 * @param {Date} date
 */
  function formatDateTimePtBR(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      return '';
    }
    const pad = (n) => String(n).padStart(2, '0');
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return {
      human: `${day}/${month}/${year} às ${hours}:${minutes}:${seconds}`,
      dateOnly: `${day}/${month}/${year}`,
      timeOnly: `${hours}:${minutes}:${seconds}`,
      fileSlug: `${year}-${month}-${day}_${hours}h${minutes}`
    };
  }

  App.calculateGiftScores = calculateGiftScores;
  App.classifyDominantAndSubordinate = classifyDominantAndSubordinate;
  App.formatDateTimePtBR = formatDateTimePtBR;
})(window.GiftsApp = window.GiftsApp || {});
