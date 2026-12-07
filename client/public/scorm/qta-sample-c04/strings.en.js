/* "Recovering a difficult service moment": English text. Original demo content. */
window.QTA_C04_STRINGS = window.QTA_C04_STRINGS || {}
window.QTA_C04_STRINGS.en = {
  lang: 'en',
  dir: 'ltr',
  docTitle: 'Recovering a difficult service moment | Qatar Tourism Academy',
  skip: 'Skip to content',
  wordmark: 'Qatar Tourism <span>Academy</span>',
  pill: 'SCORM 2004 sample package',
  saveExit: 'Save and exit',
  previewBanner:
    '<strong>Preview mode: no LMS connection.</strong> Everything works, but progress and scores are not saved.',
  title: 'Recovering a difficult service moment',
  subtitle: 'Interactive package • 10 minutes • SCORM 2004 sample package',

  stepLabel: 'Step {step} of {total}',
  progressAria: 'Module progress',
  back: 'Back',
  start: 'Start',
  continue: 'Continue',
  checkAnswer: 'Check answer',

  visitorLine:
    'I booked this experience for today and now I am told it is unavailable. What can you do?',
  visitorCaption: 'The visitor, at the concierge desk',

  intro: {
    eyebrow: 'Scenario',
    title: 'A changed booking, a disappointed visitor',
    lede: 'A visitor booked a desert experience for this afternoon. This morning the operator moved it, and the visitor has just found out.',
    goalsTitle: 'In this module you will practise how to',
    goals: [
      '<strong>Acknowledge</strong> the impact on the visitor and apologise for the inconvenience.',
      '<strong>Offer feasible options</strong> that you have verified with the operator.',
      '<strong>Escalate correctly</strong> when a need is beyond your authority.',
    ],
    meta: 'Three short practice moments, then a five question check. Pass mark {pass}%.',
  },

  feedback: {
    good: 'Good choice',
    warn: 'Not quite',
    retryHint: 'Choose another response to try again.',
  },

  practice: {
    'scene-2': {
      eyebrow: 'Acknowledge',
      title: 'Choose your first response',
      context:
        'The visitor has just arrived at your desk. Their desert experience was booked for 2:00 pm today, and the operator has moved it. They are visibly frustrated.',
      legend: 'Which response should come first?',
      options: {
        a: {
          text: 'I am so sorry for the inconvenience. I can see how disappointing this is when you planned your day around it. Let me look at what we can do right now.',
          feedback:
            'This acknowledges the impact on the visitor and apologises for the inconvenience without blaming anyone. It also signals that action is coming next.',
        },
        b: {
          text: 'The operator changed it, not us, so there is not much I can do about that.',
          feedback:
            'Shifting blame to the operator does not help the visitor and closes the conversation. Acknowledge the impact first, then focus on what you can do.',
        },
        c: {
          text: 'These things happen with desert trips. Could you come back later when we know more?',
          feedback:
            'This minimises the problem and sends the visitor away without support. Start by recognising how they feel and apologising for the inconvenience.',
        },
      },
    },
    'scene-3': {
      eyebrow: 'Offer options',
      title: 'Choose a feasible pair of options',
      context:
        'You have called the operator. They confirmed two open departures. Now you need to present options the visitor can actually rely on.',
      legend: 'Which pair of options should you offer?',
      options: {
        a: {
          text: 'Keep the original 2:00 pm slot and tell the visitor you will find a way to make it work.',
          feedback:
            'The operator has already moved this slot. Promising it anyway sets up a second, bigger disappointment. Only offer what has been confirmed.',
        },
        b: {
          text: 'Two alternatives confirmed by the operator: a 4:30 pm sunset departure today, or an 8:00 am departure tomorrow with hotel pickup.',
          feedback:
            'Both options are real, verified, and have times confirmed by the operator. Offering a choice gives the visitor back a sense of control.',
        },
        c: {
          text: 'Offer a full refund on the spot, even though refunds of this size need supervisor approval.',
          feedback:
            'A refund may be right later, but promising one outside your authority is an unapproved commitment. Offer verified alternatives first.',
        },
      },
    },
    'scene-4': {
      eyebrow: 'Escalate',
      title: 'Know when and how to escalate',
      context:
        'The visitor thanks you, but explains they fly home at 7:00 am tomorrow and are staying far from the 4:30 pm meeting point. Neither option works for them.',
      legend: 'What should you do now?',
      options: {
        a: {
          text: 'Create an exception yourself, such as promising a free private tour this evening, to keep the visitor happy.',
          feedback:
            'Inventing an exception you cannot guarantee risks another broken promise. Exceptions belong to someone with the authority to approve them.',
        },
        b: {
          text: 'Suggest the visitor post a complaint online so the operator takes the issue seriously.',
          feedback:
            'This hands your responsibility back to the visitor. The issue should be resolved through the right internal channel, not a public review.',
        },
        c: {
          text: "Since the visitor's need cannot be met within your authority, escalate to the duty supervisor with a clear summary, and tell the visitor when they will hear back.",
          feedback:
            'Correct. A clear summary means the supervisor does not have to ask the visitor to repeat everything, and a time to hear back keeps trust intact.',
        },
      },
    },
  },

  quiz: {
    eyebrow: 'Knowledge check',
    title: 'Check your understanding',
    lede: 'Five questions, 20 points each. You need {pass}% to pass. Your answers are saved as you go.',
    questionOf: 'Question {n} of {total}',
    answered: '{n} of {total} answered',
    submit: 'Submit answers',
    questions: {
      q1: {
        topic: 'Acknowledgement',
        prompt:
          'A visitor tells you their booked experience has been moved. What should your first words do?',
        options: {
          a: 'Explain the operator scheduling policy in detail',
          b: 'Acknowledge the impact and apologise for the inconvenience',
          c: 'Make it clear the change was not your decision',
          d: 'Ask them to wait while you check, without saying more',
        },
        review:
          'Open by acknowledging how the change affects the visitor and apologising for the inconvenience, without blaming anyone.',
      },
      q2: {
        topic: 'Verifying availability',
        prompt: 'Before you offer an alternative time, what must you do?',
        options: {
          a: 'Assume the next slot is free, since it usually is',
          b: 'Offer the time the visitor prefers and check later',
          c: 'Confirm availability directly with the operator',
          d: 'Ask the visitor to call the operator themselves',
        },
        review:
          'Only offer times the operator has confirmed. An unverified slot can turn one disappointment into two.',
      },
      q3: {
        topic: 'Feasible options',
        prompt: 'Which of these is the best pair of options to present?',
        options: {
          a: 'The original slot, because you will try to make it work',
          b: 'A full refund now, although refunds need approval',
          c: 'A list of every operator in the city to choose from',
          d: 'Two alternatives with times confirmed by the operator',
        },
        review:
          'Two verified alternatives give the visitor a real choice. Avoid promising cancelled slots or approvals you do not hold.',
      },
      q4: {
        topic: 'Escalation',
        prompt:
          "Neither option meets the visitor's need, and a solution is outside your authority. What next?",
        options: {
          a: 'Escalate to the duty supervisor with a clear summary',
          b: 'Promise a private tour that you cannot arrange yourself',
          c: 'Suggest they leave an online review',
          d: 'Tell them nothing more can be done',
        },
        review:
          'When a need is beyond your authority, escalate to the duty supervisor with a clear summary instead of inventing an exception.',
      },
      q5: {
        topic: 'Confirming follow-up',
        prompt: 'After escalating, how should you close the conversation with the visitor?',
        options: {
          a: 'Say the supervisor will be in touch at some point',
          b: 'Confirm the next step, when they will hear back, and how',
          c: 'Give them your personal mobile number',
          d: 'End the conversation once the case is passed on',
        },
        review:
          'Close by confirming the agreed next step, the time they will hear back, and the contact method. Vague follow-up erodes trust.',
      },
    },
  },

  result: {
    eyebrow: 'Result',
    passedTitle: 'You passed the knowledge check',
    failedTitle: 'Almost there',
    passed: 'Passed',
    notPassed: 'Not yet passed',
    passedNote: 'Well done. You recovered the moment with care and stayed within your authority.',
    failedNote: 'You need {pass}% to pass. Review the notes below and try the quiz again.',
    reviewTitle: 'Worth another look',
    reviewTopic: 'Question {n}: {topic}',
    allCorrect: 'You answered every question correctly.',
    completeNote: 'This module is marked complete. Retrying the quiz updates your score.',
    retry: 'Retry quiz',
  },

  exited: {
    title: 'Progress saved',
    lede: 'Your progress has been saved. You can close this window.',
  },

  announce: {
    good: 'Good choice.',
    warn: 'Not quite.',
    score: 'Score {score} percent. {status}',
    passed: 'Passed.',
    notPassed: 'Not yet passed.',
    welcomeBack: 'Welcome back. You are where you left off.',
  },

  savedUnreadable: 'Saved progress could not be read, so the module starts from the beginning.',
}
