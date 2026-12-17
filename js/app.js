/**
 * Controlador principal da aplicação (zero servidor; rascunho salvo apenas localmente em localStorage).
 */

(function (App) {
  'use strict';

  const {
    SCALE_OPTIONS,
    ALL_GLOSSARY_GIFTS,
    QUESTIONS,
    STEP3_PROMPTS,
    calculateGiftScores,
    classifyDominantAndSubordinate,
    formatDateTimePtBR,
    exportResultsToPdf
  } = App;

const BLOCK_SIZE = 27;
const TOTAL_QUESTIONS = QUESTIONS.length; // 135
const TOTAL_BLOCKS = Math.ceil(TOTAL_QUESTIONS / BLOCK_SIZE); // 5
const STORAGE_KEY = 'dons_espirituais_draft_v1';

/**
 * Estado da sessão (mantido em memória e espelhado localmente via localStorage)
 */
const state = {
  activeView: 'intro', // 'intro' | 'step1' | 'step2' | 'step3'
  participantName: '',
  answers: {}, // { [1..135]: 0 | 1 | 2 | 3 }
  currentBlock: 0, // 0..4 ou 'all'
  onlyUnanswered: false,
  chartSort: 'row', // 'row' | 'score'
  completedAt: null, // Date registrada ao concluir 135/135 ou emitir resultado
  step3: {
    topic2: '',
    topic3: '',
    topic4Status: '',
    topic4Notes: '',
    topic5: '',
    topic6: ''
  }
};

/* ==================== ELEMENTOS DO DOM ==================== */
const els = {
  navTabs: document.querySelectorAll('.step-nav__item'),
  views: {
    intro: document.getElementById('view-intro'),
    step1: document.getElementById('view-step1'),
    step2: document.getElementById('view-step2'),
    step3: document.getElementById('view-step3')
  },
  navProgressPill: document.getElementById('nav-progress-pill'),
  participantNameIntro: document.getElementById('participant-name'),
  participantNameStep3: document.getElementById('participant-name-step3'),
  participantNameStep3Display: document.getElementById('participant-name-step3-display'),
  btnStartQuestionnaire: document.getElementById('btn-start-questionnaire'),

  // Passo 1
  quizProgressText: document.getElementById('quiz-progress-text'),
  quizProgressBar: document.getElementById('quiz-progress-bar'),
  filterUnanswered: document.getElementById('filter-unanswered'),
  btnJumpUnanswered: document.getElementById('btn-jump-unanswered'),
  btnClearStep1Answers: document.getElementById('btn-clear-step1-answers'),
  blockTabs: document.getElementById('block-tabs'),
  questionsContainer: document.getElementById('questions-container'),
  btnPrevBlock: document.getElementById('btn-prev-block'),
  btnNextBlock: document.getElementById('btn-next-block'),
  blockStatusLabel: document.getElementById('block-status-label'),
  finishStep1Hint: document.getElementById('finish-step1-hint'),
  btnFinishStep1: document.getElementById('btn-finish-step1'),

  // Passo 2
  step2IncompleteBanner: document.getElementById('step2-incomplete-banner'),
  step2IncompleteText: document.getElementById('step2-incomplete-text'),
  btnReturnUnansweredStep2: document.getElementById('btn-return-unanswered-from-step2'),
  step2TimestampValue: document.getElementById('step2-timestamp-value'),
  btnSortRow: document.getElementById('btn-sort-row'),
  btnSortScore: document.getElementById('btn-sort-score'),
  btnGoStep3: document.getElementById('btn-go-step3'),
  wagnerChartTbody: document.getElementById('wagner-chart-tbody'),

  // Passo 3
  step3IncompleteBanner: document.getElementById('step3-incomplete-banner'),
  step3IncompleteText: document.getElementById('step3-incomplete-text'),
  btnReturnUnansweredStep3: document.getElementById('btn-return-unanswered-from-step3'),
  topic1Description: document.getElementById('topic1-description'),
  dominantGiftsList: document.getElementById('dominant-gifts-list'),
  subordinateGiftsList: document.getElementById('subordinate-gifts-list'),
  labelTopic2: document.getElementById('label-topic2'),
  labelTopic3: document.getElementById('label-topic3'),
  labelTopic4: document.getElementById('label-topic4'),
  labelTopic5: document.getElementById('label-topic5'),
  labelTopic6: document.getElementById('label-topic6'),
  inputTopic2: document.getElementById('step3-topic2'),
  inputTopic3: document.getElementById('step3-topic3'),
  topic4Options: document.getElementById('topic4-options'),
  inputTopic4Notes: document.getElementById('step3-topic4-notes'),
  inputTopic5: document.getElementById('step3-topic5'),
  inputTopic6: document.getElementById('step3-topic6'),
  exportTimestampPreview: document.getElementById('export-timestamp-preview'),
  btnDownloadPdfBottom: document.getElementById('btn-download-pdf-bottom'),
  pdfValidationFeedback: document.getElementById('pdf-validation-feedback'),
  pdfValidationText: document.getElementById('pdf-validation-text'),
  btnResetAll: document.getElementById('btn-reset-all'),

  // Glossário e Tabela em Modal
  glossaryModal: document.getElementById('glossary-modal'),
  btnOpenGlossary: document.getElementById('btn-open-glossary'),
  btnIntroGlossary: document.getElementById('btn-intro-glossary'),
  btnCloseGlossary: document.getElementById('btn-close-glossary'),
  glossarySearch: document.getElementById('glossary-search'),
  glossaryList: document.getElementById('glossary-list'),
  chartModal: document.getElementById('chart-modal'),
  btnCloseChartModal: document.getElementById('btn-close-chart-modal'),
  chartModalStatus: document.getElementById('chart-modal-status'),
  btnModalSortRow: document.getElementById('btn-modal-sort-row'),
  btnModalSortScore: document.getElementById('btn-modal-sort-score'),
  chartModalTbody: document.getElementById('chart-modal-tbody'),
  confirmModal: document.getElementById('confirm-modal'),
  confirmModalEyebrow: document.getElementById('confirm-modal-eyebrow'),
  confirmModalTitle: document.getElementById('confirm-modal-title'),
  confirmModalMessage: document.getElementById('confirm-modal-message'),
  btnCloseConfirmModal: document.getElementById('btn-close-confirm-modal'),
  btnConfirmModalCancel: document.getElementById('btn-confirm-modal-cancel'),
  btnConfirmModalOk: document.getElementById('btn-confirm-modal-ok')
};

/* ==================== UTILITÁRIOS DE ESTADO ==================== */
function getAnsweredCount() {
  return Object.keys(state.answers).length;
}

function hasUserEnteredAnyData() {
  if (getAnsweredCount() > 0) return true;
  if (state.participantName.trim() !== '') return true;
  const s3 = state.step3;
  return Boolean(
    s3.topic2.trim() ||
      s3.topic3.trim() ||
      s3.topic4Status ||
      s3.topic4Notes.trim() ||
      s3.topic5.trim() ||
      s3.topic6.trim()
  );
}

function getFirstUnansweredQuestionId() {
  for (const q of QUESTIONS) {
    if (!Object.prototype.hasOwnProperty.call(state.answers, q.id)) {
      return q.id;
    }
  }
  return null;
}

function ensureTimestampIfComplete() {
  if (getAnsweredCount() === TOTAL_QUESTIONS && !state.completedAt) {
    state.completedAt = new Date();
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ==================== NAVEGAÇÃO ENTRE SEÇÕES ==================== */
function switchView(targetView, { scrollTop = true, persist = true } = {}) {
  state.activeView = targetView;

  els.navTabs.forEach((tab) => {
    const isMatch = tab.dataset.target === targetView;
    tab.classList.toggle('is-active', isMatch);
    tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
  });

  Object.entries(els.views).forEach(([key, sectionEl]) => {
    const visible = key === targetView;
    sectionEl.hidden = !visible;
    sectionEl.classList.toggle('is-visible', visible);
  });

  if (targetView === 'step1') {
    renderStep1();
  } else if (targetView === 'step2') {
    renderStep2();
  } else if (targetView === 'step3') {
    renderStep3();
  }

  if (persist) {
    saveStateToStorage();
  }

  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function saveStateToStorage() {
  try {
    const payload = {
      activeView: state.activeView,
      participantName: state.participantName,
      answers: state.answers,
      currentBlock: state.currentBlock,
      chartSort: state.chartSort,
      completedAt: state.completedAt instanceof Date && !Number.isNaN(state.completedAt.getTime())
        ? state.completedAt.toISOString()
        : null,
      step3: { ...state.step3 }
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignora falhas caso o navegador bloqueie localStorage (ex.: modo privado restrito)
  }
}

function clearStateStorage() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora falhas de acesso ao localStorage
  }
}

function restoreStateFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;

    if (['intro', 'step1', 'step2', 'step3'].includes(parsed.activeView)) {
      state.activeView = parsed.activeView;
    }

    if (typeof parsed.participantName === 'string') {
      state.participantName = parsed.participantName;
      els.participantNameIntro.value = parsed.participantName;
    }

    if (parsed.answers && typeof parsed.answers === 'object') {
      const sanitizedAnswers = {};
      for (const [k, v] of Object.entries(parsed.answers)) {
        const qId = Number(k);
        if (Number.isInteger(qId) && qId >= 1 && qId <= TOTAL_QUESTIONS && [0, 1, 2, 3].includes(v)) {
          sanitizedAnswers[qId] = v;
        }
      }
      state.answers = sanitizedAnswers;
    }

    if (
      parsed.currentBlock === 'all' ||
      (Number.isInteger(parsed.currentBlock) && parsed.currentBlock >= 0 && parsed.currentBlock < TOTAL_BLOCKS)
    ) {
      state.currentBlock = parsed.currentBlock;
    }

    if (parsed.chartSort === 'row' || parsed.chartSort === 'score') {
      state.chartSort = parsed.chartSort;
    }

    if (typeof parsed.completedAt === 'string') {
      const parsedDate = new Date(parsed.completedAt);
      if (!Number.isNaN(parsedDate.getTime())) {
        state.completedAt = parsedDate;
      }
    }

    if (parsed.step3 && typeof parsed.step3 === 'object') {
      if (typeof parsed.step3.topic2 === 'string') state.step3.topic2 = parsed.step3.topic2;
      if (typeof parsed.step3.topic3 === 'string') state.step3.topic3 = parsed.step3.topic3;
      if (typeof parsed.step3.topic4Status === 'string') state.step3.topic4Status = parsed.step3.topic4Status;
      if (typeof parsed.step3.topic4Notes === 'string') state.step3.topic4Notes = parsed.step3.topic4Notes;
      if (typeof parsed.step3.topic5 === 'string') state.step3.topic5 = parsed.step3.topic5;
      if (typeof parsed.step3.topic6 === 'string') state.step3.topic6 = parsed.step3.topic6;
    }

    els.inputTopic2.value = state.step3.topic2;
    els.inputTopic3.value = state.step3.topic3;
    els.inputTopic4Notes.value = state.step3.topic4Notes;
    els.inputTopic5.value = state.step3.topic5;
    els.inputTopic6.value = state.step3.topic6;

    els.topic4Options.querySelectorAll('.radio-card').forEach((card) => {
      const input = card.querySelector('input');
      const isMatch = Boolean(input && input.value === state.step3.topic4Status);
      if (input) input.checked = isMatch;
      card.classList.toggle('is-selected', isMatch);
    });
  } catch {
    // Ignora rascunho corrompido ou bloqueado
  }
}

/* ==================== PASSO 1: RENDERIZAÇÃO E EVENTOS ==================== */
function updateProgressIndicators() {
  const answered = getAnsweredCount();
  const pct = Math.round((answered / TOTAL_QUESTIONS) * 100);

  els.navProgressPill.textContent = `${answered}/${TOTAL_QUESTIONS}`;
  els.quizProgressText.textContent = `${answered} de ${TOTAL_QUESTIONS} respondidas (${pct}%)`;
  els.quizProgressBar.style.width = `${pct}%`;

  const remaining = TOTAL_QUESTIONS - answered;
  els.btnJumpUnanswered.disabled = remaining === 0;
  els.btnClearStep1Answers.disabled = answered === 0;

  if (remaining === 0) {
    ensureTimestampIfComplete();
    const formatted = formatDateTimePtBR(state.completedAt);
    els.finishStep1Hint.innerHTML = `<strong>Todas as 135 afirmações foram respondidas!</strong> Conclusão registrada em <strong>${escapeHtml(formatted.human)}</strong>. Avance para visualizar sua Tabela de Dons e a Análise de Dons.`;
  } else {
    els.finishStep1Hint.textContent = `Faltam ${remaining} ${remaining === 1 ? 'afirmação' : 'afirmações'} para completar as 135 questões do teste.`;
  }
}

function renderBlockTabs() {
  const buttonsHtml = [];

  for (let b = 0; b < TOTAL_BLOCKS; b += 1) {
    const start = b * BLOCK_SIZE + 1;
    const end = Math.min((b + 1) * BLOCK_SIZE, TOTAL_QUESTIONS);
    let blockAnswered = 0;
    for (let qId = start; qId <= end; qId += 1) {
      if (Object.prototype.hasOwnProperty.call(state.answers, qId)) {
        blockAnswered += 1;
      }
    }
    const blockTotal = end - start + 1;
    const isComplete = blockAnswered === blockTotal;
    const isActive = state.currentBlock === b;

    buttonsHtml.push(`
      <button
        type="button"
        class="block-tab ${isActive ? 'is-active' : ''} ${isComplete ? 'is-complete' : ''}"
        data-block="${b}"
      >
        <span>Bloco ${b + 1} (${start}–${end})</span>
        <span class="block-tab__count">${blockAnswered}/${blockTotal}</span>
      </button>
    `);
  }

  const isAllActive = state.currentBlock === 'all';
  buttonsHtml.push(`
    <button
      type="button"
      class="block-tab ${isAllActive ? 'is-active' : ''}"
      data-block="all"
    >
      <span>Ver todas (1–135)</span>
    </button>
  `);

  els.blockTabs.innerHTML = buttonsHtml.join('');
}

function getVisibleQuestions() {
  let subset = QUESTIONS;
  if (typeof state.currentBlock === 'number') {
    const startIdx = state.currentBlock * BLOCK_SIZE;
    subset = QUESTIONS.slice(startIdx, startIdx + BLOCK_SIZE);
  }
  if (state.onlyUnanswered) {
    subset = subset.filter((q) => !Object.prototype.hasOwnProperty.call(state.answers, q.id));
  }
  return subset;
}

function renderQuestionsList() {
  const visibleQuestions = getVisibleQuestions();

  if (visibleQuestions.length === 0) {
    els.questionsContainer.innerHTML = `
      <div class="empty-filter-state">
        <p class="mb-xs"><strong>Nenhuma afirmação em branco neste bloco!</strong></p>
        <p class="mb-0">Desmarque o filtro "Mostrar apenas em branco" ou selecione outro bloco acima.</p>
      </div>
    `;
    return;
  }

  const cardsHtml = visibleQuestions.map((q) => {
    const selectedVal = Object.prototype.hasOwnProperty.call(state.answers, q.id)
      ? state.answers[q.id]
      : null;
    const isAnswered = selectedVal !== null;
    const paddedNum = String(q.id).padStart(3, '0');

    const buttonsHtml = SCALE_OPTIONS.map((opt) => {
      const isSelected = selectedVal === opt.value;
      return `
        <button
          type="button"
          class="scale-btn ${isSelected ? 'is-selected' : ''}"
          data-qid="${q.id}"
          data-score="${opt.value}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
          title="${escapeHtml(opt.description)}"
        >
          <span class="scale-btn__score">${opt.value}</span>
          <span class="scale-btn__label">${escapeHtml(opt.shortLabel)}</span>
        </button>
      `;
    }).join('');

    return `
      <article class="question-card ${isAnswered ? 'is-answered' : ''}" id="q-card-${q.id}">
        <div class="question-card__header">
          <span class="question-card__num">#${paddedNum}</span>
          <p class="question-card__text">${escapeHtml(q.text)}</p>
        </div>
        <div class="scale-buttons" role="group" aria-label="Pontuação da afirmação ${q.id}">
          ${buttonsHtml}
        </div>
      </article>
    `;
  });

  els.questionsContainer.innerHTML = cardsHtml.join('');
}

function updateBlockFooterNav() {
  if (state.currentBlock === 'all') {
    els.btnPrevBlock.disabled = true;
    els.btnNextBlock.disabled = true;
    els.blockStatusLabel.textContent = 'Exibindo todas as 135 afirmações';
  } else {
    els.btnPrevBlock.disabled = state.currentBlock <= 0;
    els.btnNextBlock.disabled = state.currentBlock >= TOTAL_BLOCKS - 1;
    const start = state.currentBlock * BLOCK_SIZE + 1;
    const end = Math.min((state.currentBlock + 1) * BLOCK_SIZE, TOTAL_QUESTIONS);
    els.blockStatusLabel.textContent = `Bloco ${state.currentBlock + 1} de ${TOTAL_BLOCKS} (Questões ${start} a ${end})`;
  }
}

function renderStep1() {
  updateProgressIndicators();
  renderBlockTabs();
  renderQuestionsList();
  updateBlockFooterNav();
}

function jumpToFirstUnanswered() {
  const missingId = getFirstUnansweredQuestionId();
  if (!missingId) return;

  const targetBlock = Math.floor((missingId - 1) / BLOCK_SIZE);
  state.onlyUnanswered = false;
  els.filterUnanswered.checked = false;

  if (state.activeView !== 'step1') {
    state.currentBlock = targetBlock;
    switchView('step1', { scrollTop: false });
  } else if (state.currentBlock !== 'all' && state.currentBlock !== targetBlock) {
    state.currentBlock = targetBlock;
    renderStep1();
  }

  requestAnimationFrame(() => {
    const card = document.getElementById(`q-card-${missingId}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('is-highlighted');
      setTimeout(() => card.classList.remove('is-highlighted'), 2200);
    }
  });
}

/* ==================== PASSO 2: GRÁFICO MODIFICADO ==================== */
function renderIncompleteBanner(bannerEl, textEl) {
  const answered = getAnsweredCount();
  const missing = TOTAL_QUESTIONS - answered;
  if (missing > 0) {
    bannerEl.hidden = false;
    textEl.textContent = `Você respondeu ${answered} de ${TOTAL_QUESTIONS} afirmações (faltam ${missing}). Questões em branco contam provisoriamente como 0 ponto até serem preenchidas.`;
  } else {
    bannerEl.hidden = true;
  }
}

function buildWagnerChartRowsHtml(sortMode) {
  const rawScores = calculateGiftScores(state.answers);
  const classification = classifyDominantAndSubordinate(rawScores);

  const rowsToRender = sortMode === 'score' ? classification.sorted : rawScores;

  return rowsToRender
    .map((gift) => {
      const isDom = classification.dominantIds.has(gift.id) && gift.total > 0;
      const isSub = classification.subordinateIds.has(gift.id) && gift.total > 0;

      const stmtCells = gift.items
        .map((item) => {
          const hasScore = item.score !== null;
          const displayScore = hasScore ? item.score : '—';
          return `
          <td class="stmt-cell" title="Questão #${item.questionId}">
            <span class="stmt-cell__q">${item.questionId}:</span>
            <span class="stmt-cell__val ${hasScore ? '' : 'is-missing'}">${displayScore}</span>
          </td>
        `;
        })
        .join('');

      let tierBadge = '';
      if (isDom) {
        tierBadge = '<span class="tier-tag tier-tag--dominant">Dominante</span>';
      } else if (isSub) {
        tierBadge = '<span class="tier-tag tier-tag--subordinate">Secundário</span>';
      }

      return `
      <tr class="${isDom ? 'row-dominant' : ''}">
        <td class="col-row"><span class="row-code-badge">${escapeHtml(gift.row)}</span></td>
        ${stmtCells}
        <td class="col-total"><span class="total-score-pill">${gift.total}</span> <small class="text-muted">/15</small></td>
        <td class="col-bar">
          <div class="score-bar-track" aria-label="${gift.total} de 15 pontos">
            <div class="score-bar-fill" style="width: ${gift.percentage}%"></div>
          </div>
        </td>
        <td class="col-gift">
          <div class="gift-cell">
            <button type="button" class="gift-link-btn" data-open-gift="${escapeHtml(gift.id)}">
              ${escapeHtml(gift.name)}
            </button>
            ${tierBadge}
          </div>
        </td>
      </tr>
    `;
    })
    .join('');
}

function renderStep2() {
  ensureTimestampIfComplete();
  renderIncompleteBanner(els.step2IncompleteBanner, els.step2IncompleteText);

  if (state.completedAt) {
    els.step2TimestampValue.textContent = formatDateTimePtBR(state.completedAt).human;
  } else {
    els.step2TimestampValue.textContent = `Parcial (${getAnsweredCount()}/135 respondidas)`;
  }

  els.btnSortRow.classList.toggle('is-active', state.chartSort === 'row');
  els.btnSortScore.classList.toggle('is-active', state.chartSort === 'score');

  els.wagnerChartTbody.innerHTML = buildWagnerChartRowsHtml(state.chartSort);
}

/* ==================== PASSO 3: ANÁLISE E EXPORTAÇÃO ==================== */
function renderClusterList(containerEl, list, emptyMessage) {
  if (list.length === 0) {
    containerEl.innerHTML = `<p class="text-muted mb-0">${escapeHtml(emptyMessage)}</p>`;
    return;
  }

  containerEl.innerHTML = list
    .map((gift, idx) => {
      const tieLabel = gift.isTiedScore ? ' • Empate' : '';
      return `
        <div class="cluster-item">
          <div class="cluster-item__top">
            <button type="button" class="gift-link-btn cluster-item__name" data-open-gift="${escapeHtml(gift.id)}">
              ${idx + 1}. ${escapeHtml(gift.name)} <small>(Linha ${escapeHtml(gift.row)})</small>
            </button>
            <span class="cluster-item__score">${gift.total} / 15 pts${tieLabel}</span>
          </div>
          <div class="cluster-item__refs">Ref. Bíblicas: ${escapeHtml(gift.references)}</div>
          <p class="cluster-item__def">${escapeHtml(gift.definition)}</p>
        </div>
      `;
    })
    .join('');
}

function initStep3StaticPrompts() {
  const escapedDesc = escapeHtml(STEP3_PROMPTS.topic1.description);
  els.topic1Description.innerHTML = escapedDesc.replace(
    'tabela de dons',
    '<button type="button" class="inline-link-btn" id="btn-open-chart-modal" data-open-chart-modal>tabela de dons</button>'
  );
  els.labelTopic2.textContent = `2. ${STEP3_PROMPTS.topic2.prompt}`;
  els.inputTopic2.placeholder = STEP3_PROMPTS.topic2.placeholder;

  els.labelTopic3.textContent = `3. ${STEP3_PROMPTS.topic3.prompt}`;
  els.inputTopic3.placeholder = STEP3_PROMPTS.topic3.placeholder;

  els.labelTopic4.textContent = `4. ${STEP3_PROMPTS.topic4.prompt}`;
  els.inputTopic4Notes.placeholder = STEP3_PROMPTS.topic4.notesPlaceholder;

  els.topic4Options.innerHTML = STEP3_PROMPTS.topic4.options
    .map(
      (opt, idx) => `
      <label class="radio-card" data-radio-card>
        <input
          type="radio"
          name="vocational-status"
          value="${escapeHtml(opt.value)}"
          id="vocational-opt-${idx}"
        />
        <span>${escapeHtml(opt.label)}</span>
      </label>
    `
    )
    .join('');

  els.labelTopic5.textContent = `5. ${STEP3_PROMPTS.topic5.prompt}`;
  els.inputTopic5.placeholder = STEP3_PROMPTS.topic5.placeholder;

  els.labelTopic6.textContent = `6. ${STEP3_PROMPTS.topic6.prompt}`;
  els.inputTopic6.placeholder = STEP3_PROMPTS.topic6.placeholder;
}

function getMissingStep3Topics() {
  const missing = [];
  if (!state.step3.topic2.trim()) missing.push(2);
  if (!state.step3.topic3.trim()) missing.push(3);
  if (!state.step3.topic4Status) missing.push(4);
  if (!state.step3.topic5.trim()) missing.push(5);
  if (!state.step3.topic6.trim()) missing.push(6);
  return missing;
}

function updatePdfButtonAvailability() {
  const missingObjective = TOTAL_QUESTIONS - getAnsweredCount();
  const missingDiscursive = getMissingStep3Topics();
  const ready = missingObjective === 0 && missingDiscursive.length === 0;

  els.btnDownloadPdfBottom.classList.toggle('is-unavailable', !ready);
  els.btnDownloadPdfBottom.setAttribute('aria-disabled', ready ? 'false' : 'true');

  if (ready) {
    els.pdfValidationFeedback.hidden = true;
    els.pdfValidationFeedback.setAttribute('hidden', '');
  }
}

function renderStep3() {
  ensureTimestampIfComplete();
  renderIncompleteBanner(els.step3IncompleteBanner, els.step3IncompleteText);

  const trimmedName = state.participantName.trim();
  if (trimmedName) {
    els.participantNameStep3.hidden = true;
    els.participantNameStep3.setAttribute('hidden', '');
    els.participantNameStep3Display.hidden = false;
    els.participantNameStep3Display.removeAttribute('hidden');
    els.participantNameStep3Display.textContent = trimmedName;
  } else {
    els.participantNameStep3.hidden = false;
    els.participantNameStep3.removeAttribute('hidden');
    els.participantNameStep3.value = '';
    els.participantNameStep3Display.hidden = true;
    els.participantNameStep3Display.setAttribute('hidden', '');
    els.participantNameStep3Display.textContent = '';
  }

  if (state.completedAt) {
    els.exportTimestampPreview.textContent = formatDateTimePtBR(state.completedAt).human;
  } else {
    els.exportTimestampPreview.textContent = 'Será registrado no instante do download do PDF';
  }

  const rawScores = calculateGiftScores(state.answers);
  const classification = classifyDominantAndSubordinate(rawScores);

  renderClusterList(
    els.dominantGiftsList,
    classification.dominant,
    'Responda às afirmações do Passo 1 (com pontuações maiores que zero) para identificar seus dons dominantes.'
  );

  renderClusterList(
    els.subordinateGiftsList,
    classification.subordinate,
    'Os dons secundários aparecerão automaticamente após o preenchimento das afirmações.'
  );

  updatePdfButtonAvailability();
}

/* ==================== GLOSSÁRIO DOS 28 DONS ==================== */
function renderGlossary(searchTerm = '', focusGiftId = null) {
  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filtered = ALL_GLOSSARY_GIFTS.filter((gift) => {
    if (!normalizedQuery) return true;
    const haystack = `${gift.name} ${gift.definition} ${gift.references} ${gift.note || ''}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  if (filtered.length === 0) {
    els.glossaryList.innerHTML = `
      <p class="text-muted">Nenhum dom encontrado para "<strong>${escapeHtml(searchTerm)}</strong>".</p>
    `;
    return;
  }

  els.glossaryList.innerHTML = filtered
    .map((gift) => {
      const isFocused = gift.id === focusGiftId;
      return `
        <article class="glossary-item ${isFocused ? 'is-focused' : ''}" id="glossary-gift-${escapeHtml(gift.id)}">
          <div class="glossary-item__head">
            <h3 class="glossary-item__name">${escapeHtml(gift.name)}</h3>
          </div>
          <div class="glossary-item__refs">Referências: ${escapeHtml(gift.references)}</div>
          <p class="glossary-item__def">${escapeHtml(gift.definition)}</p>
          ${
            gift.note
              ? `<p class="glossary-item__note"><strong>Nota:</strong> ${escapeHtml(gift.note)}</p>`
              : ''
          }
        </article>
      `;
    })
    .join('');

  if (focusGiftId) {
    requestAnimationFrame(() => {
      const targetEl = document.getElementById(`glossary-gift-${focusGiftId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }
}

function syncBodyScrollLock() {
  const anyModalOpen = !els.glossaryModal.hidden || !els.chartModal.hidden || !els.confirmModal.hidden;
  document.body.style.overflow = anyModalOpen ? 'hidden' : '';
}

let activeConfirmDialog = null;

function openConfirmDialog({
  eyebrow = 'Confirmação',
  title = '',
  message = '',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'primary',
  showCancel = true,
  onConfirm = null,
  onCancel = null
}) {
  activeConfirmDialog = { onConfirm, onCancel };

  els.confirmModalEyebrow.textContent = eyebrow;
  els.confirmModalTitle.textContent = title;
  els.confirmModalMessage.textContent = message;

  els.btnConfirmModalOk.textContent = confirmLabel;
  els.btnConfirmModalOk.classList.remove('btn--primary', 'btn--accent', 'btn--danger');
  if (variant === 'danger') {
    els.btnConfirmModalOk.classList.add('btn--danger');
  } else if (variant === 'accent') {
    els.btnConfirmModalOk.classList.add('btn--accent');
  } else {
    els.btnConfirmModalOk.classList.add('btn--primary');
  }

  els.btnConfirmModalCancel.textContent = cancelLabel;
  if (showCancel) {
    els.btnConfirmModalCancel.hidden = false;
    els.btnConfirmModalCancel.removeAttribute('hidden');
  } else {
    els.btnConfirmModalCancel.hidden = true;
    els.btnConfirmModalCancel.setAttribute('hidden', '');
  }

  els.confirmModal.hidden = false;
  els.confirmModal.removeAttribute('hidden');
  els.confirmModal.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();

  requestAnimationFrame(() => {
    const focusTarget = showCancel ? els.btnConfirmModalCancel : els.btnConfirmModalOk;
    focusTarget.focus({ preventScroll: true });
  });
}

function closeConfirmDialog() {
  activeConfirmDialog = null;
  els.confirmModal.hidden = true;
  els.confirmModal.setAttribute('hidden', '');
  els.confirmModal.setAttribute('aria-hidden', 'true');
  syncBodyScrollLock();
}

function renderChartModal() {
  const answered = getAnsweredCount();
  els.chartModalStatus.textContent =
    answered === TOTAL_QUESTIONS
      ? `Questionário completo (${answered}/${TOTAL_QUESTIONS} afirmações)`
      : `Preenchimento parcial (${answered}/${TOTAL_QUESTIONS} afirmações — questões em branco contam como 0)`;

  els.btnModalSortRow.classList.toggle('is-active', state.chartSort === 'row');
  els.btnModalSortScore.classList.toggle('is-active', state.chartSort === 'score');
  els.chartModalTbody.innerHTML = buildWagnerChartRowsHtml(state.chartSort);
}

function openChartModal() {
  renderChartModal();
  els.chartModal.hidden = false;
  els.chartModal.removeAttribute('hidden');
  els.chartModal.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  requestAnimationFrame(() => {
    els.btnCloseChartModal.focus({ preventScroll: true });
  });
}

function closeChartModal() {
  els.chartModal.hidden = true;
  els.chartModal.setAttribute('hidden', '');
  els.chartModal.setAttribute('aria-hidden', 'true');
  syncBodyScrollLock();
}

function openGlossary(focusGiftId = null) {
  const targetId = typeof focusGiftId === 'string' ? focusGiftId : null;
  els.glossarySearch.value = '';
  renderGlossary('', targetId);
  els.glossaryModal.hidden = false;
  els.glossaryModal.removeAttribute('hidden');
  els.glossaryModal.setAttribute('aria-hidden', 'false');
  syncBodyScrollLock();
  requestAnimationFrame(() => {
    els.glossarySearch.focus({ preventScroll: true });
  });
}

function closeGlossary() {
  els.glossaryModal.hidden = true;
  els.glossaryModal.setAttribute('hidden', '');
  els.glossaryModal.setAttribute('aria-hidden', 'true');
  syncBodyScrollLock();
}

/* ==================== EXPORTAÇÃO PDF E REINÍCIO ==================== */
function handlePdfDownload() {
  const answered = getAnsweredCount();
  const missingObjective = TOTAL_QUESTIONS - answered;
  const missingDiscursive = getMissingStep3Topics();

  if (missingObjective > 0 || missingDiscursive.length > 0) {
    let message = '';
    if (missingObjective > 0 && missingDiscursive.length > 0) {
      message = `Antes de baixar o PDF, preencha todas as questões objetivas sobre os dons no Passo 1 (faltam ${missingObjective} de ${TOTAL_QUESTIONS}) e todas as questões discursivas do Passo 3 (Tópicos pendentes: ${missingDiscursive.join(', ')}).`;
    } else if (missingObjective > 0) {
      message = `Antes de baixar o PDF, preencha todas as questões objetivas sobre os dons no Passo 1 (faltam ${missingObjective} de ${TOTAL_QUESTIONS}).`;
    } else {
      message = `Antes de baixar o PDF, preencha todas as questões discursivas do Passo 3 (Tópicos pendentes: ${missingDiscursive.join(', ')}).`;
    }

    els.pdfValidationText.textContent = message;
    els.pdfValidationFeedback.hidden = false;
    els.pdfValidationFeedback.removeAttribute('hidden');
    return;
  }

  els.pdfValidationFeedback.hidden = true;
  els.pdfValidationFeedback.setAttribute('hidden', '');

  const exportDate = state.completedAt || new Date();
  if (!state.completedAt) {
    state.completedAt = exportDate;
    saveStateToStorage();
  }

  const giftScores = calculateGiftScores(state.answers);
  const classification = classifyDominantAndSubordinate(giftScores);

  const exportResult = exportResultsToPdf({
    participantName: state.participantName.trim(),
    timestamp: exportDate,
    answeredCount: answered,
    totalQuestions: TOTAL_QUESTIONS,
    giftScores,
    classification,
    step3: { ...state.step3 }
  });

  if (exportResult && exportResult.ok === false) {
    openConfirmDialog({
      eyebrow: 'Aviso',
      title: 'Não foi possível gerar o PDF',
      message: exportResult.error,
      confirmLabel: 'Entendi',
      showCancel: false,
      variant: 'primary'
    });
    return;
  }

  if (state.activeView === 'step3') {
    els.exportTimestampPreview.textContent = formatDateTimePtBR(exportDate).human;
  }
}

function handleClearStep1Answers() {
  const answered = getAnsweredCount();
  if (answered === 0) return;

  openConfirmDialog({
    eyebrow: 'Atenção',
    title: 'Apagar respostas do Passo 1',
    message: `Você está prestes a apagar ${answered} de ${TOTAL_QUESTIONS} ${answered === 1 ? 'resposta preenchida' : 'respostas preenchidas'} no Passo 1. Esta ação não pode ser desfeita.`,
    confirmLabel: 'Apagar respostas',
    cancelLabel: 'Cancelar',
    variant: 'danger',
    onConfirm: () => {
      state.answers = {};
      state.completedAt = null;
      state.onlyUnanswered = false;
      els.filterUnanswered.checked = false;

      saveStateToStorage();
      renderStep1();
      updatePdfButtonAvailability();
    }
  });
}

function performResetAll() {
  state.participantName = '';
  state.answers = {};
  state.currentBlock = 0;
  state.onlyUnanswered = false;
  state.completedAt = null;
  state.step3 = {
    topic2: '',
    topic3: '',
    topic4Status: '',
    topic4Notes: '',
    topic5: '',
    topic6: ''
  };

  clearStateStorage();

  els.participantNameIntro.value = '';
  els.participantNameStep3.value = '';
  els.participantNameStep3.hidden = false;
  els.participantNameStep3.removeAttribute('hidden');
  els.participantNameStep3Display.hidden = true;
  els.participantNameStep3Display.setAttribute('hidden', '');
  els.participantNameStep3Display.textContent = '';
  els.pdfValidationFeedback.hidden = true;
  els.pdfValidationFeedback.setAttribute('hidden', '');
  els.pdfValidationText.textContent = '';
  els.filterUnanswered.checked = false;
  els.inputTopic2.value = '';
  els.inputTopic3.value = '';
  els.inputTopic4Notes.value = '';
  els.inputTopic5.value = '';
  els.inputTopic6.value = '';
  els.topic4Options.querySelectorAll('input[type="radio"]').forEach((r) => {
    r.checked = false;
  });
  els.topic4Options.querySelectorAll('.radio-card').forEach((card) => {
    card.classList.remove('is-selected');
  });

  updateProgressIndicators();
  updatePdfButtonAvailability();
  switchView('intro', { persist: false });
}

function handleResetAll() {
  if (!hasUserEnteredAnyData()) {
    clearStateStorage();
    switchView('intro', { persist: false });
    return;
  }

  const answered = getAnsweredCount();
  const message =
    answered > 0
      ? `Você está prestes a apagar ${answered} de ${TOTAL_QUESTIONS} ${answered === 1 ? 'resposta do Passo 1' : 'respostas do Passo 1'}, além do nome informado e das reflexões do Passo 3. Esta ação não pode ser desfeita.`
      : 'Você está prestes a apagar o nome informado e as reflexões preenchidas no Passo 3 para reiniciar do zero. Esta ação não pode ser desfeita.';

  openConfirmDialog({
    eyebrow: 'Atenção',
    title: 'Limpar tudo e reiniciar do zero',
    message,
    confirmLabel: 'Limpar tudo',
    cancelLabel: 'Cancelar',
    variant: 'danger',
    onConfirm: performResetAll
  });
}

/* ==================== REGISTRO DE EVENTOS ==================== */
function bindEvents() {
  // Navegação principal por abas
  els.navTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchView(tab.dataset.target);
    });
  });

  // Sincronização do nome opcional (salvo localmente no navegador)
  els.participantNameIntro.addEventListener('input', (e) => {
    state.participantName = e.target.value;
    saveStateToStorage();
  });
  els.participantNameStep3.addEventListener('input', (e) => {
    state.participantName = e.target.value;
    els.participantNameIntro.value = e.target.value;
    saveStateToStorage();
  });

  els.btnStartQuestionnaire.addEventListener('click', () => {
    switchView('step1');
  });

  // Seleção/desmarcação de notas nas afirmações (delegação de eventos)
  els.questionsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.scale-btn');
    if (!btn) return;

    const qId = Number(btn.dataset.qid);
    const score = Number(btn.dataset.score);
    const alreadySelected =
      Object.prototype.hasOwnProperty.call(state.answers, qId) && state.answers[qId] === score;

    if (alreadySelected) {
      delete state.answers[qId];
      state.completedAt = null;
    } else {
      state.answers[qId] = score;
      if (getAnsweredCount() === TOTAL_QUESTIONS && !state.completedAt) {
        state.completedAt = new Date();
      }
    }

    saveStateToStorage();
    updateProgressIndicators();
    renderBlockTabs();
    updatePdfButtonAvailability();

    if (state.onlyUnanswered) {
      renderQuestionsList();
    } else {
      const card = document.getElementById(`q-card-${qId}`);
      if (card) {
        card.classList.toggle('is-answered', !alreadySelected);
        card.querySelectorAll('.scale-btn').forEach((b) => {
          const selected = !alreadySelected && Number(b.dataset.score) === score;
          b.classList.toggle('is-selected', selected);
          b.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
      }
    }
  });

  // Seleção de blocos de perguntas
  els.blockTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.block-tab');
    if (!tab) return;
    const raw = tab.dataset.block;
    state.currentBlock = raw === 'all' ? 'all' : Number(raw);
    saveStateToStorage();
    renderStep1();
    window.scrollTo({ top: els.blockTabs.offsetTop - 130, behavior: 'smooth' });
  });

  els.btnPrevBlock.addEventListener('click', () => {
    if (typeof state.currentBlock === 'number' && state.currentBlock > 0) {
      state.currentBlock -= 1;
      saveStateToStorage();
      renderStep1();
      window.scrollTo({ top: els.blockTabs.offsetTop - 130, behavior: 'smooth' });
    }
  });

  els.btnNextBlock.addEventListener('click', () => {
    if (typeof state.currentBlock === 'number' && state.currentBlock < TOTAL_BLOCKS - 1) {
      state.currentBlock += 1;
      saveStateToStorage();
      renderStep1();
      window.scrollTo({ top: els.blockTabs.offsetTop - 130, behavior: 'smooth' });
    }
  });

  els.filterUnanswered.addEventListener('change', (e) => {
    state.onlyUnanswered = e.target.checked;
    renderQuestionsList();
  });

  els.btnJumpUnanswered.addEventListener('click', () => {
    jumpToFirstUnanswered();
  });

  els.btnClearStep1Answers.addEventListener('click', handleClearStep1Answers);

  els.btnFinishStep1.addEventListener('click', () => {
    const answered = getAnsweredCount();
    if (answered < TOTAL_QUESTIONS) {
      const missing = TOTAL_QUESTIONS - answered;
      openConfirmDialog({
        eyebrow: 'Passo 1 incompleto',
        title: 'Ainda há questões em branco',
        message: `Ainda faltam ${missing} de ${TOTAL_QUESTIONS} ${missing === 1 ? 'afirmação' : 'afirmações'} para completar o Passo 1. Deseja ir diretamente à próxima questão em branco ou visualizar a Tabela de Dons parcial assim mesmo?`,
        confirmLabel: 'Ir para próxima em branco',
        cancelLabel: 'Ver Tabela de Dons parcial',
        variant: 'primary',
        onConfirm: jumpToFirstUnanswered,
        onCancel: () => switchView('step2')
      });
      return;
    }
    ensureTimestampIfComplete();
    switchView('step2');
  });

  // Passo 2
  els.btnReturnUnansweredStep2.addEventListener('click', jumpToFirstUnanswered);
  els.btnReturnUnansweredStep3.addEventListener('click', jumpToFirstUnanswered);

  els.btnSortRow.addEventListener('click', () => {
    state.chartSort = 'row';
    saveStateToStorage();
    renderStep2();
  });

  els.btnSortScore.addEventListener('click', () => {
    state.chartSort = 'score';
    saveStateToStorage();
    renderStep2();
  });

  els.btnGoStep3.addEventListener('click', () => {
    switchView('step3');
  });

  // Abrir definição de qualquer dom clicado no Passo 2, Passo 3 ou Modal da Tabela
  document.addEventListener('click', (e) => {
    const giftBtn = e.target.closest('[data-open-gift]');
    if (giftBtn) {
      openGlossary(giftBtn.dataset.openGift);
      return;
    }
    const chartModalBtn = e.target.closest('[data-open-chart-modal]');
    if (chartModalBtn) {
      openChartModal();
    }
  });

  // Passo 3 — Campos editáveis (Tópicos 2 a 6)
  els.inputTopic2.addEventListener('input', (e) => {
    state.step3.topic2 = e.target.value;
    saveStateToStorage();
    updatePdfButtonAvailability();
  });
  els.inputTopic3.addEventListener('input', (e) => {
    state.step3.topic3 = e.target.value;
    saveStateToStorage();
    updatePdfButtonAvailability();
  });
  els.topic4Options.addEventListener('change', (e) => {
    if (e.target.name === 'vocational-status') {
      state.step3.topic4Status = e.target.value;
      els.topic4Options.querySelectorAll('.radio-card').forEach((card) => {
        const input = card.querySelector('input');
        card.classList.toggle('is-selected', Boolean(input && input.checked));
      });
      saveStateToStorage();
      updatePdfButtonAvailability();
    }
  });
  els.inputTopic4Notes.addEventListener('input', (e) => {
    state.step3.topic4Notes = e.target.value;
    saveStateToStorage();
  });
  els.inputTopic5.addEventListener('input', (e) => {
    state.step3.topic5 = e.target.value;
    saveStateToStorage();
    updatePdfButtonAvailability();
  });
  els.inputTopic6.addEventListener('input', (e) => {
    state.step3.topic6 = e.target.value;
    saveStateToStorage();
    updatePdfButtonAvailability();
  });

  // Exportação e ações finais
  els.btnDownloadPdfBottom.addEventListener('click', handlePdfDownload);
  els.btnResetAll.addEventListener('click', handleResetAll);

  // Glossário e Modal da Tabela de Dons
  els.btnOpenGlossary.addEventListener('click', () => openGlossary());
  els.btnIntroGlossary.addEventListener('click', () => openGlossary());
  els.btnCloseGlossary.addEventListener('click', closeGlossary);
  els.glossaryModal.addEventListener('click', (e) => {
    if (e.target === els.glossaryModal) {
      closeGlossary();
    }
  });
  els.btnCloseChartModal.addEventListener('click', closeChartModal);
  els.chartModal.addEventListener('click', (e) => {
    if (e.target === els.chartModal) {
      closeChartModal();
    }
  });
  els.btnModalSortRow.addEventListener('click', () => {
    state.chartSort = 'row';
    saveStateToStorage();
    renderChartModal();
    if (state.activeView === 'step2') renderStep2();
  });
  els.btnModalSortScore.addEventListener('click', () => {
    state.chartSort = 'score';
    saveStateToStorage();
    renderChartModal();
    if (state.activeView === 'step2') renderStep2();
  });
  els.btnCloseConfirmModal.addEventListener('click', closeConfirmDialog);
  els.confirmModal.addEventListener('click', (e) => {
    if (e.target === els.confirmModal) {
      closeConfirmDialog();
    }
  });
  els.btnConfirmModalCancel.addEventListener('click', () => {
    const cancelCb = activeConfirmDialog ? activeConfirmDialog.onCancel : null;
    closeConfirmDialog();
    if (typeof cancelCb === 'function') {
      cancelCb();
    }
  });
  els.btnConfirmModalOk.addEventListener('click', () => {
    const confirmCb = activeConfirmDialog ? activeConfirmDialog.onConfirm : null;
    closeConfirmDialog();
    if (typeof confirmCb === 'function') {
      confirmCb();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!els.confirmModal.hidden) {
      closeConfirmDialog();
    } else if (!els.glossaryModal.hidden) {
      closeGlossary();
    } else if (!els.chartModal.hidden) {
      closeChartModal();
    }
  });
  els.glossarySearch.addEventListener('input', (e) => {
    renderGlossary(e.target.value);
  });
}

  /* ==================== INICIALIZAÇÃO ==================== */
  initStep3StaticPrompts();
  restoreStateFromStorage();
  updateProgressIndicators();
  updatePdfButtonAvailability();
  if (state.activeView !== 'intro') {
    switchView(state.activeView, { scrollTop: false, persist: false });
  }
  bindEvents();
})(window.GiftsApp = window.GiftsApp || {});
