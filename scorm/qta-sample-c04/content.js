/*
 * Scenes, quiz and rendering for "Recovering a difficult service moment".
 * Depends on window.QTAScorm (runtime.js) and window.QTA_C04_STRINGS (strings.en.js, strings.ar.js).
 */
;(() => {
  const TOTAL_STEPS = 6
  const PASS_MARK = 80
  const SCENE_IDS = ['scene-1', 'scene-2', 'scene-3', 'scene-4', 'scene-5', 'scene-6']

  /* ---------- Language ---------- */

  /*
   * One package, two languages. The player passes ?lang=ar|en on the launch URL; without it the
   * package follows the host page's <html lang>, then English. Only the text changes: scene ids,
   * answers, scoring and every cmi value are the same in both languages.
   */
  const STRINGS = window.QTA_C04_STRINGS || {}

  function pickLanguage() {
    const fromQuery = new URLSearchParams(window.location.search).get('lang')
    if (fromQuery && STRINGS[fromQuery]) return fromQuery
    try {
      const hostLang = (window.parent.document.documentElement.lang || '').slice(0, 2)
      if (STRINGS[hostLang]) return hostLang
    } catch {
      // Host on another origin: fall through to English.
    }
    return 'en'
  }

  const S = STRINGS[pickLanguage()] || STRINGS.en

  function fill(template, values) {
    return String(template).replace(/\{(\w+)\}/g, (match, key) =>
      key in values ? String(values[key]) : match,
    )
  }

  /* Static page text in index.html: plain text via data-t, trusted package markup via data-html. */
  function applyPageText() {
    const root = document.documentElement
    root.lang = S.lang
    root.dir = S.dir
    document.title = S.docTitle
    for (const el of document.querySelectorAll('[data-t]')) el.textContent = S[el.dataset.t]
    for (const el of document.querySelectorAll('[data-html]')) el.innerHTML = S[el.dataset.html]
  }

  /* ---------- Content structure (text lives in strings.<lang>.js) ---------- */

  const PRACTICE_ANSWERS = { 'scene-2': 'a', 'scene-3': 'b', 'scene-4': 'c' }
  const PRACTICE = Object.fromEntries(
    Object.keys(PRACTICE_ANSWERS).map((sceneId) => {
      const text = S.practice[sceneId]
      return [
        sceneId,
        {
          eyebrow: text.eyebrow,
          title: text.title,
          context: text.context,
          legend: text.legend,
          options: ['a', 'b', 'c'].map((id) => ({
            id,
            text: text.options[id].text,
            feedback: text.options[id].feedback,
            correct: id === PRACTICE_ANSWERS[sceneId],
          })),
        },
      ]
    }),
  )

  const QUIZ_ANSWERS = { q1: 'b', q2: 'c', q3: 'd', q4: 'a', q5: 'b' }
  const QUIZ = Object.keys(QUIZ_ANSWERS).map((id) => {
    const text = S.quiz.questions[id]
    return {
      id,
      topic: text.topic,
      prompt: text.prompt,
      options: ['a', 'b', 'c', 'd'].map((o) => ({ id: o, text: text.options[o] })),
      answer: QUIZ_ANSWERS[id],
      review: text.review,
    }
  })

  /* ---------- State ---------- */

  const model = {
    scene: 'scene-1',
    choices: {},
    quiz: {},
    score: null,
  }
  let exited = false

  const app = document.getElementById('app')
  const statusLine = document.getElementById('status-line')
  const liveRegion = document.getElementById('live')

  function suspendPayload() {
    return {
      v: 1,
      scene: model.scene,
      choices: model.choices,
      quiz: model.quiz,
      score: model.score,
    }
  }

  function stepNumber(sceneId) {
    return SCENE_IDS.indexOf(sceneId) + 1
  }

  function persist() {
    const progress = (stepNumber(model.scene) - 1) / TOTAL_STEPS
    window.QTAScorm.saveProgress(model.scene, suspendPayload(), progress)
  }

  function announce(text) {
    liveRegion.textContent = ''
    window.setTimeout(() => {
      liveRegion.textContent = text
    }, 30)
  }

  function showError(text) {
    statusLine.textContent = text
    statusLine.hidden = false
  }

  /* ---------- Rendering helpers ---------- */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function progressMarkup(step) {
    let segments = ''
    for (let i = 1; i <= TOTAL_STEPS; i += 1) {
      const cls = i < step ? 'is-done' : i === step ? 'is-current' : ''
      segments += `<span class="progress__seg ${cls}"></span>`
    }
    const label = fill(S.stepLabel, { step, total: TOTAL_STEPS })
    return `
      <div class="progress">
        <p class="progress__label">${escapeHtml(label)}</p>
        <div class="progress__track" role="progressbar" aria-label="${escapeHtml(S.progressAria)}"
          aria-valuemin="1" aria-valuemax="${TOTAL_STEPS}" aria-valuenow="${step}"
          aria-valuetext="${escapeHtml(label)}">${segments}</div>
      </div>`
  }

  function optionMarkup(name, option, checked, extraClass) {
    return `
      <label class="option ${extraClass || ''}">
        <input type="radio" name="${name}" value="${option.id}" ${checked ? 'checked' : ''} />
        <span class="option__dot" aria-hidden="true"></span>
        <span class="option__text">${escapeHtml(option.text)}</span>
      </label>`
  }

  function cardShell(sceneId, eyebrow, title, body, actions) {
    return `
      <article class="card" data-scene="${sceneId}">
        ${progressMarkup(stepNumber(sceneId))}
        <p class="eyebrow">${escapeHtml(eyebrow)}</p>
        <h2 class="scene-title" tabindex="-1">${escapeHtml(title)}</h2>
        ${body}
        <div class="actions">${actions}</div>
      </article>`
  }

  function backButton(target) {
    return `<button type="button" class="btn btn--ghost" data-go="${target}">${escapeHtml(S.back)}</button>`
  }

  function quoteMarkup() {
    return `
      <figure class="quote">
        <blockquote><p>${escapeHtml(S.visitorLine)}</p></blockquote>
        <figcaption>${escapeHtml(S.visitorCaption)}</figcaption>
      </figure>`
  }

  /* ---------- Scenes ---------- */

  function renderIntro() {
    // Goal lines are trusted package markup (<strong> only), so they are not escaped.
    const goals = S.intro.goals
      .map(
        (goal, i) =>
          `<li><span class="goals__num" aria-hidden="true">${i + 1}</span><span>${goal}</span></li>`,
      )
      .join('')
    const body = `
      <p class="lede">${escapeHtml(S.intro.lede)}</p>
      ${quoteMarkup()}
      <h3 class="subhead">${escapeHtml(S.intro.goalsTitle)}</h3>
      <ol class="goals">${goals}</ol>
      <p class="meta">${escapeHtml(fill(S.intro.meta, { pass: PASS_MARK }))}</p>`
    return cardShell(
      'scene-1',
      S.intro.eyebrow,
      S.intro.title,
      body,
      `<span></span><button type="button" class="btn btn--primary" data-go="scene-2">${escapeHtml(S.start)}</button>`,
    )
  }

  function feedbackMarkup(sceneId) {
    const saved = model.choices[sceneId]
    if (!saved?.viewed) return ''
    const option = PRACTICE[sceneId].options.find((o) => o.id === saved.c)
    if (!option) return ''
    const label = option.correct ? S.feedback.good : S.feedback.warn
    const icon = option.correct ? '&#10003;' : '!'
    const retry = option.correct
      ? ''
      : `<p class="feedback__hint">${escapeHtml(S.feedback.retryHint)}</p>`
    return `
      <div class="feedback ${option.correct ? 'feedback--good' : 'feedback--warn'}">
        <p class="feedback__label"><span class="badge-icon" aria-hidden="true">${icon}</span>${escapeHtml(label)}</p>
        <p>${escapeHtml(option.feedback)}</p>
        ${retry}
      </div>`
  }

  function renderPractice(sceneId) {
    const scene = PRACTICE[sceneId]
    const saved = model.choices[sceneId] || {}
    const step = stepNumber(sceneId)
    const options = scene.options.map((o) => optionMarkup(sceneId, o, saved.c === o.id)).join('')
    const body = `
      <p class="lede">${escapeHtml(scene.context)}</p>
      <div class="question" data-practice="${sceneId}">
        <fieldset>
          <legend>${escapeHtml(scene.legend)}</legend>
          <div class="options">${options}</div>
        </fieldset>
        <div class="check-row">
          <button type="button" class="btn btn--secondary" data-check ${saved.c ? '' : 'disabled'}>${escapeHtml(S.checkAnswer)}</button>
        </div>
      </div>
      <div class="feedback-slot" data-feedback>${feedbackMarkup(sceneId)}</div>`
    const next = SCENE_IDS[step]
    const actions = `${backButton(SCENE_IDS[step - 2])}
      <button type="button" class="btn btn--primary" data-go="${next}" ${saved.viewed ? '' : 'disabled'}>${escapeHtml(S.continue)}</button>`
    return cardShell(sceneId, scene.eyebrow, scene.title, body, actions)
  }

  function answeredLabel(answered) {
    return fill(S.quiz.answered, { n: answered, total: QUIZ.length })
  }

  function allAnswered() {
    return QUIZ.every((q) => model.quiz[q.id])
  }

  function renderQuiz() {
    const questions = QUIZ.map((q, index) => {
      const options = q.options
        .map((o) => optionMarkup(q.id, o, model.quiz[q.id] === o.id))
        .join('')
      return `
        <div class="quiz-q">
          <fieldset>
            <legend><span class="quiz-q__num">${escapeHtml(fill(S.quiz.questionOf, { n: index + 1, total: QUIZ.length }))}</span>${escapeHtml(q.prompt)}</legend>
            <div class="options">${options}</div>
          </fieldset>
        </div>`
    }).join('')
    const answered = QUIZ.filter((q) => model.quiz[q.id]).length
    const body = `
      <p class="lede">${escapeHtml(fill(S.quiz.lede, { pass: PASS_MARK }))}</p>
      <div class="quiz" data-quiz>
        ${questions}
        <p class="meta" data-answered>${escapeHtml(answeredLabel(answered))}</p>
      </div>`
    const actions = `${backButton('scene-4')}
      <button type="button" class="btn btn--primary" data-submit-quiz ${allAnswered() ? '' : 'disabled'}>${escapeHtml(S.quiz.submit)}</button>`
    return cardShell('scene-5', S.quiz.eyebrow, S.quiz.title, body, actions)
  }

  function renderResult() {
    const score = model.score ?? 0
    const passed = score >= PASS_MARK
    const wrong = QUIZ.filter((q) => model.quiz[q.id] && model.quiz[q.id] !== q.answer)
    const review = wrong.length
      ? `<h3 class="subhead">${escapeHtml(S.result.reviewTitle)}</h3>
         <ul class="review">${wrong
           .map(
             (q) =>
               `<li><p class="review__topic"><span class="badge-icon badge-icon--muted" aria-hidden="true">!</span>${escapeHtml(fill(S.result.reviewTopic, { n: QUIZ.indexOf(q) + 1, topic: q.topic }))}</p><p>${escapeHtml(q.review)}</p></li>`,
           )
           .join('')}</ul>`
      : `<p class="meta">${escapeHtml(S.result.allCorrect)}</p>`
    const body = `
      <div class="result ${passed ? 'result--pass' : 'result--fail'}">
        <div class="result__score">
          <span class="result__num">${score}</span><span class="result__unit">%</span>
        </div>
        <div>
          <p class="result__status"><span class="result__icon" aria-hidden="true">${passed ? '&#10003;' : '&#8635;'}</span>${escapeHtml(passed ? S.result.passed : S.result.notPassed)}</p>
          <p class="result__note">${escapeHtml(
            passed ? S.result.passedNote : fill(S.result.failedNote, { pass: PASS_MARK }),
          )}</p>
        </div>
      </div>
      ${review}
      <p class="meta">${escapeHtml(S.result.completeNote)}</p>`
    const actions = `<button type="button" class="btn btn--ghost" data-retry>${escapeHtml(S.result.retry)}</button>
      <button type="button" class="btn btn--primary" data-exit>${escapeHtml(S.saveExit)}</button>`
    return cardShell(
      'scene-6',
      S.result.eyebrow,
      passed ? S.result.passedTitle : S.result.failedTitle,
      body,
      actions,
    )
  }

  function renderExited() {
    app.innerHTML = `
      <article class="card card--center">
        <h2 class="scene-title" tabindex="-1">${escapeHtml(S.exited.title)}</h2>
        <p class="lede">${escapeHtml(S.exited.lede)}</p>
      </article>`
    app.querySelector('.scene-title').focus()
  }

  function render(focusHeading) {
    let html
    if (model.scene === 'scene-1') html = renderIntro()
    else if (PRACTICE[model.scene]) html = renderPractice(model.scene)
    else if (model.scene === 'scene-5') html = renderQuiz()
    else html = renderResult()
    app.innerHTML = html
    if (focusHeading) {
      window.scrollTo(0, 0)
      app.querySelector('.scene-title')?.focus({ preventScroll: true })
    }
  }

  function goTo(sceneId) {
    if (!SCENE_IDS.includes(sceneId)) return
    model.scene = sceneId
    render(true)
    persist()
  }

  /* ---------- Events ---------- */

  function onPracticeChange(group, input) {
    const sceneId = group.dataset.practice
    model.choices[sceneId] = { ...(model.choices[sceneId] || {}), c: input.value }
    group.querySelector('[data-check]').disabled = false
  }

  /* Sandboxed iframes without allow-forms block form submission, so no <form> is used. */
  function onPracticeCheck(group) {
    const sceneId = group.dataset.practice
    const saved = model.choices[sceneId]
    if (!saved?.c) return
    const option = PRACTICE[sceneId].options.find((o) => o.id === saved.c)
    model.choices[sceneId] = { c: saved.c, ok: option.correct, n: (saved.n || 0) + 1, viewed: true }
    app.querySelector('[data-feedback]').innerHTML = feedbackMarkup(sceneId)
    app.querySelector('[data-go].btn--primary').disabled = false
    announce(`${option.correct ? S.announce.good : S.announce.warn} ${option.feedback}`)
    persist()
  }

  function onQuizChange(input) {
    model.quiz[input.name] = input.value
    const answered = QUIZ.filter((q) => model.quiz[q.id]).length
    app.querySelector('[data-answered]').textContent = answeredLabel(answered)
    app.querySelector('[data-submit-quiz]').disabled = !allAnswered()
    persist()
  }

  function submitQuiz() {
    if (!allAnswered()) return
    const correct = QUIZ.filter((q) => model.quiz[q.id] === q.answer).length
    model.score = Math.round((correct / QUIZ.length) * 100)
    window.QTAScorm.recordScore(model.score, PASS_MARK)
    goTo('scene-6')
    announce(
      fill(S.announce.score, {
        score: model.score,
        status: model.score >= PASS_MARK ? S.announce.passed : S.announce.notPassed,
      }),
    )
  }

  function retryQuiz() {
    model.quiz = {}
    goTo('scene-5')
  }

  function saveAndExit() {
    if (exited) return
    exited = true
    persist()
    window.QTAScorm.saveAndExit()
    renderExited()
    for (const button of document.querySelectorAll('[data-exit]')) button.disabled = true
  }

  app.addEventListener('change', (event) => {
    const input = event.target
    if (!(input instanceof HTMLInputElement) || input.type !== 'radio') return
    const practice = input.closest('[data-practice]')
    if (practice) onPracticeChange(practice, input)
    else if (input.closest('[data-quiz]')) onQuizChange(input)
  })

  document.addEventListener('click', (event) => {
    if (exited || !(event.target instanceof Element)) return
    const target = event.target.closest('button')
    if (!target || target.disabled) return
    if (target.dataset.go) goTo(target.dataset.go)
    else if (target.hasAttribute('data-check')) onPracticeCheck(target.closest('[data-practice]'))
    else if (target.hasAttribute('data-submit-quiz')) submitQuiz()
    else if (target.hasAttribute('data-retry')) retryQuiz()
    else if (target.hasAttribute('data-exit')) saveAndExit()
  })

  /* ---------- Boot ---------- */

  function restore(saved) {
    if (!saved.suspendData) return
    try {
      const data = JSON.parse(saved.suspendData)
      if (data && typeof data === 'object') {
        model.choices = data.choices && typeof data.choices === 'object' ? data.choices : {}
        model.quiz = data.quiz && typeof data.quiz === 'object' ? data.quiz : {}
        model.score = typeof data.score === 'number' ? data.score : null
        if (SCENE_IDS.includes(data.scene)) model.scene = data.scene
      }
    } catch {
      showError(S.savedUnreadable)
    }
  }

  function boot() {
    applyPageText()
    const saved = window.QTAScorm.initialize({ onError: showError })
    if (!saved.connected) document.getElementById('preview-banner').hidden = false
    const hasSaved = saved.entry === 'resume' || saved.location || saved.suspendData
    if (hasSaved) {
      restore(saved)
      if (SCENE_IDS.includes(saved.location)) model.scene = saved.location
      if (model.scene === 'scene-6' && model.score === null) model.scene = 'scene-5'
    }
    render(false)
    if (hasSaved && model.scene !== 'scene-1') announce(S.announce.welcomeBack)
    persist()
  }

  boot()
})()
