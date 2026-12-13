export const IBPS_PO_MAINS = {
  id: 'ibps-po-mains',
  name: 'IBPS PO Mains',
  difficulty: 'Difficult',
  questionDifficulty: 'Hard',
  marking: { correct: 1, incorrect: -0.25, unanswered: 0 },
  sections: [
    { id: 'reasoning-computer', name: 'Reasoning & Computer Aptitude', questions: 45, minutes: 60 },
    { id: 'general-awareness', name: 'General / Economy / Banking Awareness', questions: 35, minutes: 35 },
    { id: 'english', name: 'English Language', questions: 35, minutes: 40 },
    { id: 'data-analysis', name: 'Data Analysis & Interpretation', questions: 35, minutes: 45 },
  ],
}

export const IBPS_PO_PRELIMS = {
  id: 'ibps-po-prelims',
  name: 'IBPS PO Prelims',
  difficulty: 'Easy–Medium',
  marking: { correct: 1, incorrect: -0.25, unanswered: 0 },
  sections: [
    { id: 'English Language', name: 'English Language', questions: 30, minutes: 20 },
    { id: 'Quantitative Aptitude', name: 'Quantitative Aptitude', questions: 35, minutes: 20 },
    { id: 'Reasoning Ability', name: 'Reasoning Ability', questions: 35, minutes: 20 },
  ],
}

export const IBPS_CLERK_PRELIMS = {
  id: 'ibps-clerk-prelims',
  name: 'IBPS Clerk Prelims',
  difficulty: 'Easy–Medium',
  marking: { correct: 1, incorrect: -0.25, unanswered: 0 },
  sections: [
    { id: 'English Language', name: 'English Language', questions: 30, minutes: 20 },
    { id: 'Quantitative Aptitude', name: 'Quantitative Aptitude', questions: 35, minutes: 20 },
    { id: 'Reasoning Ability', name: 'Reasoning Ability', questions: 35, minutes: 20 },
  ],
}

export const IBPS_CLERK_MAINS = {
  id: 'ibps-clerk-mains',
  name: 'IBPS Clerk Mains',
  difficulty: 'Mixed',
  marking: { correct: 1, incorrect: -0.25, unanswered: 0 },
  sections: [
    { id: 'clerk-awareness', sourceSections: ['general-awareness', 'General & Financial Awareness'], name: 'General / Financial Awareness', questions: 40, minutes: 20, marking: { correct: 1.25, incorrect: -0.25, unanswered: 0 } },
    { id: 'clerk-english', sourceSections: ['english', 'English Language'], name: 'English Language', questions: 40, minutes: 35, marking: { correct: 1, incorrect: -0.25, unanswered: 0 } },
    { id: 'clerk-reasoning-computer', sourceSections: ['reasoning-computer', 'Reasoning Ability', 'Computer Awareness'], name: 'Reasoning & Computer Aptitude', questions: 40, minutes: 35, marking: { correct: 1.5, incorrect: -0.25, unanswered: 0 } },
    { id: 'clerk-quantitative', sourceSections: ['data-analysis', 'Quantitative Aptitude'], name: 'Quantitative Aptitude', questions: 40, minutes: 35, marking: { correct: 1.25, incorrect: -0.25, unanswered: 0 } },
  ],
}