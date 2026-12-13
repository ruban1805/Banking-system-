function makeQuestion(id, section, topic, question, options, correctIndex, solution, expectedTime = 30) {
  return {
    id: `prelims-${id}`,
    section,
    topic,
    difficulty: 'Medium',
    question,
    options: options.map((text, index) => ({ id: String.fromCharCode(97 + index), text })),
    correctAnswer: String.fromCharCode(97 + correctIndex),
    solution,
    expectedTime,
    tags: ['IBPS PO Prelims', topic.toLowerCase()],
  }
}

function makeNumericQuestion(id, topic, prompt, answer, solution, unit = '') {
  const step = Math.max(2, Math.round(Math.abs(answer) / 10))
  const distractors = [answer + step, answer - step, answer + 3 * step]
  const correctIndex = (id * 3) % 4
  const values = [...distractors]
  values.splice(correctIndex, 0, answer)
  return makeQuestion(
    `quant-${String(id).padStart(2, '0')}`,
    'Quantitative Aptitude',
    topic,
    prompt,
    values.map(value => `${value}${unit}`),
    correctIndex,
    solution,
  )
}

const quantSpecs = [
  ['Simplification', 'Evaluate 13 × 4 + 8.', 60, 'Multiply first: 13 × 4 = 52. Then add 8 to get 60.'],
  ['Simplification', 'Evaluate 16 × 3 + 7.', 55, 'Multiply first: 16 × 3 = 48. Then add 7 to get 55.'],
  ['Simplification', 'Evaluate 21 × 2 + 9.', 51, 'Multiply first: 21 × 2 = 42. Then add 9 to get 51.'],
  ['Simplification', 'Evaluate 18 × 5 + 6.', 96, 'Multiply first: 18 × 5 = 90. Then add 6 to get 96.'],
  ['Percentage', 'What is 15% of 240?', 36, '10% of 240 is 24 and 5% is 12. Together, 15% is 36.'],
  ['Percentage', 'What is 12% of 350?', 42, '12% of 350 = 0.12 × 350 = 42.'],
  ['Percentage', 'What is 18% of 450?', 81, '18% of 450 = 0.18 × 450 = 81.'],
  ['Percentage', 'What is 8% of 625?', 50, '8% of 625 = 0.08 × 625 = 50.'],
  ['Average', 'Find the average of 18, 24 and 30.', 24, 'The total is 72. Divide by 3: the average is 24.'],
  ['Average', 'Find the average of 32, 38 and 44.', 38, 'The total is 114. Divide by 3 to get 38.'],
  ['Average', 'Find the average of 46, 54 and 62.', 54, 'The total is 162. Divide by 3: the average is 54.'],
  ['Average', 'Find the average of 27, 33 and 42.', 34, 'The total is 102. Divide by 3: the average is 34.'],
  ['Ratio & Proportion', 'A sum of ₹720 is divided in the ratio 5:7. What is the larger share?', 420, 'There are 12 parts. Each part is ₹60, so the larger share is 7 × ₹60 = ₹420.', ''],
  ['Ratio & Proportion', 'A sum of ₹840 is divided in the ratio 3:4. What is the smaller share?', 360, 'There are 7 parts. Each part is ₹120, so the smaller share is 3 × ₹120 = ₹360.', ''],
  ['Ratio & Proportion', 'A sum of ₹1,080 is divided in the ratio 4:5. What is the larger share?', 600, 'There are 9 parts. Each part is ₹120, so the larger share is 5 × ₹120 = ₹600.', ''],
  ['Ratio & Proportion', 'A sum of ₹1,200 is divided in the ratio 7:5. What is the larger share?', 700, 'There are 12 parts. Each part is ₹100, so the larger share is 7 × ₹100 = ₹700.', ''],
  ['Time-Speed-Distance', 'A car travels 180 km in 3 hours. What is its average speed?', 60, 'Average speed = distance ÷ time = 180 ÷ 3 = 60 km/h.', ' km/h'],
  ['Time-Speed-Distance', 'A bus travels 252 km in 4 hours. What is its average speed?', 63, 'Average speed = 252 ÷ 4 = 63 km/h.', ' km/h'],
  ['Time-Speed-Distance', 'A train covers 360 km in 5 hours. What is its average speed?', 72, 'Average speed = 360 ÷ 5 = 72 km/h.', ' km/h'],
  ['Time-Speed-Distance', 'A cyclist covers 96 km in 4 hours. What is the average speed?', 24, 'Average speed = 96 ÷ 4 = 24 km/h.', ' km/h'],
  ['Simple Interest', 'Find the simple interest on ₹2,000 at 5% per year for 3 years.', 300, 'SI = PRT/100 = 2,000 × 5 × 3 ÷ 100 = ₹300.', ''],
  ['Simple Interest', 'Find the simple interest on ₹3,500 at 4% per year for 2 years.', 280, 'SI = 3,500 × 4 × 2 ÷ 100 = ₹280.', ''],
  ['Simple Interest', 'Find the simple interest on ₹1,800 at 10% per year for 2 years.', 360, 'SI = 1,800 × 10 × 2 ÷ 100 = ₹360.', ''],
  ['Simple Interest', 'Find the simple interest on ₹4,000 at 6% per year for 3 years.', 720, 'SI = 4,000 × 6 × 3 ÷ 100 = ₹720.', ''],
  ['Profit & Loss', 'An item costs ₹800 and is sold for ₹920. What is the profit percentage?', 15, 'Profit = ₹120. Profit percentage = 120 ÷ 800 × 100 = 15%.', '%'],
  ['Profit & Loss', 'An item costs ₹1,200 and is sold for ₹1,380. What is the profit percentage?', 15, 'Profit = ₹180. Profit percentage = 180 ÷ 1,200 × 100 = 15%.', '%'],
  ['Profit & Loss', 'An item costs ₹600 and is sold for ₹690. What is the profit percentage?', 15, 'Profit = ₹90. Profit percentage = 90 ÷ 600 × 100 = 15%.', '%'],
  ['Profit & Loss', 'An item costs ₹1,500 and is sold for ₹1,725. What is the profit percentage?', 15, 'Profit = ₹225. Profit percentage = 225 ÷ 1,500 × 100 = 15%.', '%'],
]

const quantQuestions = quantSpecs.map((spec, index) => makeNumericQuestion(index + 1, ...spec))

const reasoningDefinitions = [
  ['Number Series', 'What number comes next? 7, 12, 17, 22, __', ['25', '26', '27', '28'], 2, 'The series increases by 5 each time. The next term is 22 + 5 = 27.'],
  ['Number Series', 'What number comes next? 3, 8, 15, 24, __', ['32', '34', '35', '36'], 1, 'The differences are 5, 7 and 9. The next difference is 11, giving 24 + 11 = 35.'],
  ['Number Series', 'What number comes next? 2, 6, 18, 54, __', ['108', '144', '162', '216'], 2, 'Each term is multiplied by 3. The next term is 54 × 3 = 162.'],
  ['Number Series', 'What number comes next? 81, 72, 63, 54, __', ['36', '45', '46', '47'], 1, 'Each term decreases by 9. The next term is 54 − 9 = 45.'],
  ['Number Series', 'What number comes next? 1, 4, 9, 16, __', ['20', '24', '25', '36'], 2, 'These are consecutive squares: 1², 2², 3², 4². The next is 5² = 25.'],
  ['Coding-Decoding', 'If each letter is moved forward by 2 places, how is BANK coded?', ['DCPM', 'EDOL', 'CBOL', 'DCOL'], 0, 'Move each letter forward by two: B→D, A→C, N→P, K→M. The code is DCPM.', 25],
  ['Coding-Decoding', 'If each letter is moved forward by 1 place, how is MIND coded?', ['NJME', 'NJOF', 'MJOF', 'NJOE'], 3, 'Move each letter forward by one: M→N, I→J, N→O, D→E. The code is NJOE.', 25],
  ['Coding-Decoding', 'If each letter is moved back by 1 place, how is ROSE coded?', ['QNRA', 'QNRD', 'SPTF', 'QOSD'], 1, 'Move each letter back by one: R→Q, O→N, S→R, E→D. The code is QNRD.', 25],
  ['Coding-Decoding', 'In a code, each letter is replaced by the next letter. How is LOAN written?', ['MPBO', 'KNZM', 'MPCO', 'MPAM'], 0, 'Move each letter forward by one: L→M, O→P, A→B, N→O. The code is MPBO.', 25],
  ['Blood Relations', 'Ravi says, “Mina is the daughter of my mother’s only son.” How is Mina related to Ravi?', ['Sister', 'Daughter', 'Niece', 'Mother'], 1, 'Ravi is his mother’s only son, so Mina is Ravi’s daughter.'],
  ['Blood Relations', 'Asha is the sister of Dev. Dev is the son of Leela. How is Leela related to Asha?', ['Aunt', 'Sister', 'Mother', 'Daughter'], 2, 'Asha and Dev are siblings, and Leela is Dev’s mother. Therefore, Leela is Asha’s mother.'],
  ['Blood Relations', 'Pointing to a man, Neha says, “He is the son of my grandfather’s only daughter.” If Neha’s mother is that daughter, how is the man related to Neha?', ['Brother', 'Father', 'Uncle', 'Cousin'], 0, 'Neha’s grandfather’s only daughter is her mother. Her mother’s son is Neha’s brother.'],
  ['Blood Relations', 'Kiran is the father of Ritu. Ritu is the mother of Aman. How is Kiran related to Aman?', ['Uncle', 'Grandfather', 'Brother', 'Father'], 1, 'Kiran is Ritu’s father, and Ritu is Aman’s mother. Kiran is Aman’s grandfather.'],
  ['Direction Sense', 'Mohan walks 6 km east and then 8 km north. How far is he from his starting point?', ['10 km', '12 km', '14 km', '2 km'], 0, 'The paths form a right triangle. Distance = √(6² + 8²) = √100 = 10 km.'],
  ['Direction Sense', 'A person walks 5 km south, then 12 km west. What is the shortest distance to the start?', ['13 km', '15 km', '17 km', '7 km'], 0, 'The shortest distance is √(5² + 12²) = √169 = 13 km.'],
  ['Direction Sense', 'A woman faces north, turns right, then turns left. Which direction is she facing?', ['East', 'West', 'North', 'South'], 2, 'From north, a right turn faces east. A left turn from east faces north.'],
  ['Direction Sense', 'Rohan walks 4 km west, then 4 km south. In which direction is he from his starting point?', ['North-east', 'South-east', 'South-west', 'North-west'], 2, 'Moving west and south places Rohan to the south-west of his starting point.'],
  ['Order & Ranking', 'In a row of 25 students, Tara is 7th from the left. What is her position from the right?', ['17th', '18th', '19th', '20th'], 2, 'Position from the right = 25 − 7 + 1 = 19th.'],
  ['Order & Ranking', 'Aman is 12th from the top and 18th from the bottom. How many students are in the line?', ['28', '29', '30', '31'], 1, 'Total = 12 + 18 − 1 = 29 students.'],
  ['Order & Ranking', 'P is taller than Q, and Q is taller than R. Who is the shortest?', ['P', 'Q', 'R', 'Cannot be determined'], 2, 'The order is P > Q > R, so R is the shortest.'],
  ['Syllogism', 'Statements: All roses are flowers. All flowers are plants. Which conclusion follows?', ['All plants are roses.', 'All roses are plants.', 'No rose is a plant.', 'Some plants are not flowers.'], 1, 'Roses are a subset of flowers, and flowers are a subset of plants. Therefore, all roses are plants.'],
  ['Syllogism', 'Statements: Some books are novels. All novels are fiction. Which conclusion definitely follows?', ['Some books are fiction.', 'All books are fiction.', 'No book is fiction.', 'All fiction is a novel.'], 0, 'The books that are novels belong to fiction, so some books are fiction.'],
  ['Syllogism', 'Statements: No cup is a plate. All plates are utensils. Which conclusion follows?', ['No plate is a cup.', 'All cups are utensils.', 'Some cups are plates.', 'No utensil is a plate.'], 0, '“No cup is a plate” also means no plate is a cup.'],
  ['Analogy', 'Bird is to nest as bee is to ___.', ['Web', 'Hive', 'Stable', 'Den'], 1, 'A bird lives in a nest; a bee lives in a hive.'],
  ['Analogy', 'Doctor is to hospital as teacher is to ___.', ['Library', 'School', 'Court', 'Farm'], 1, 'A doctor commonly works in a hospital; a teacher commonly works in a school.'],
  ['Analogy', 'Book is to author as painting is to ___.', ['Singer', 'Painter', 'Reader', 'Actor'], 1, 'An author creates a book; a painter creates a painting.'],
  ['Alphabet Series', 'Which letter comes next? A, C, F, J, O, __', ['T', 'U', 'V', 'W'], 1, 'The letter gaps are +2, +3, +4 and +5. The next gap is +6: O→U.'],
  ['Alphabet Series', 'If A=1, B=2 and so on, what is the value of CAT?', ['22', '23', '24', '25'], 2, 'C=3, A=1 and T=20. Their sum is 24.'],
  ['Odd One Out', 'Choose the odd one out: 9, 16, 25, 36, 48.', ['9', '25', '36', '48'], 3, '9, 16, 25 and 36 are perfect squares. 48 is not.'],
  ['Odd One Out', 'Choose the odd one out: January, March, May, June.', ['January', 'March', 'May', 'June'], 3, 'January, March and May have 31 days; June has 30.'],
  ['Calendar', 'If today is Monday, what day will it be 10 days from today?', ['Wednesday', 'Thursday', 'Friday', 'Saturday'], 1, 'Ten days is one week plus three days. Monday plus three days is Thursday.'],
]

const reasoningQuestions = reasoningDefinitions.map((definition, index) => makeQuestion(
  `reasoning-${String(index + 1).padStart(2, '0')}`,
  'Reasoning Ability',
  ...definition,
))

const englishDefinitions = [
  ['Subject-Verb Agreement', 'Which option uses the correct verb with the singular subject “list”?', ['The list of items are on the desk.', 'The list of items is on the desk.', 'The lists of item is on the desk.', 'The list of items were on the desk.'], 1, 'The subject is the singular noun “list,” so it takes the singular verb “is.”'],
  ['Tenses', 'By the time the train arrived, the passengers ___ for an hour.', ['wait', 'have waited', 'had been waiting', 'are waiting'], 2, 'The waiting continued up to a past event, so the past perfect continuous is appropriate.'],
  ['Articles', 'She is ___ honest officer who serves the bank.', ['a', 'an', 'the', 'no article'], 1, '“Honest” begins with a vowel sound, so it takes “an.”'],
  ['Prepositions', 'The manager is responsible ___ approving the final report.', ['to', 'at', 'for', 'with'], 2, 'The standard construction is “responsible for” an action.'],
  ['Conjunctions', 'The roads were flooded, ___ the office remained open.', ['because', 'yet', 'unless', 'so that'], 1, '“Yet” introduces a contrast between the flooded roads and the office remaining open.'],
  ['Vocabulary (Synonyms)', 'Choose the word closest in meaning to “diligent.”', ['Careless', 'Hard-working', 'Uncertain', 'Impatient'], 1, '“Diligent” means showing care and steady effort; “hard-working” is closest.'],
  ['Vocabulary (Synonyms)', 'Choose the word closest in meaning to “concise.”', ['Brief', 'Confusing', 'Repeated', 'Delayed'], 0, '“Concise” means brief and clear.'],
  ['Vocabulary (Antonyms)', 'Choose the opposite of “scarce.”', ['Rare', 'Limited', 'Abundant', 'Insufficient'], 2, '“Scarce” means limited in amount; “abundant” is its opposite.'],
  ['Vocabulary (Antonyms)', 'Choose the opposite of “expand.”', ['Enlarge', 'Extend', 'Contract', 'Increase'], 2, '“Contract” means to become smaller, the opposite of “expand.”'],
  ['Idioms & Phrases', 'What does “once in a blue moon” mean?', ['Every evening', 'Very rarely', 'At the right time', 'Unexpectedly soon'], 1, 'The idiom means something happens very rarely.'],
  ['Idioms & Phrases', 'What does “break the ice” mean?', ['End a friendship', 'Begin a conversation comfortably', 'Make a serious mistake', 'Stop working'], 1, '“Break the ice” means to ease tension and start friendly interaction.'],
  ['Error Detection', 'Which sentence correctly uses “neither”?', ['Neither of the answers are correct.', 'Neither of the answers is correct.', 'Neither answers is correct.', 'Neither of answers are correct.'], 1, '“Neither” is singular in this construction and takes “is.”'],
  ['Error Detection', 'Which sentence correctly describes an action continuing for five years?', ['She has lived here since five years.', 'She lived here since five years.', 'She has lived here for five years.', 'She is living here since five years.'], 2, 'Use “for” with a duration and the present perfect for an action continuing to now.'],
  ['Fill in the Blanks', 'The report was so ___ that even new employees understood the procedure.', ['ambiguous', 'clear', 'lengthy', 'casual'], 1, 'The context says the procedure was easy to understand, so “clear” fits.'],
  ['Fill in the Blanks', 'The bank introduced the service to ___ waiting time for customers.', ['reduce', 'refuse', 'repeat', 'remove'], 0, 'A service intended to shorten waiting time is introduced to “reduce” it.'],
  ['Cloze Test', 'The branch adopted digital tokens to ___ queues and improve customer flow.', ['shorten', 'borrow', 'collect', 'divide'], 0, 'Digital tokens can shorten queues by organizing customer service.'],
  ['Cloze Test', 'The team checked every entry to ensure the figures were ___.', ['accurate', 'distant', 'narrow', 'silent'], 0, 'Checking entries helps ensure that figures are accurate.'],
  ['One Word Substitution', 'A person who keeps accounts and financial records is an ___.', ['architect', 'accountant', 'editor', 'auditorium'], 1, 'An accountant maintains or examines financial records.'],
  ['One Word Substitution', 'The official written record of a meeting is called the ___.', ['minutes', 'agenda', 'memo', 'notice'], 0, '“Minutes” are the formal written record of a meeting.'],
  ['Active & Passive Voice', 'Choose the passive form of: “The clerk verified the documents.”', ['The documents verified the clerk.', 'The documents were verified by the clerk.', 'The clerk was verified by the documents.', 'The documents are verifying the clerk.'], 1, 'The object becomes the subject; the past simple passive is “were verified.”'],
  ['Active & Passive Voice', 'Choose the active form of: “The notice was issued by the manager.”', ['The manager issued the notice.', 'The manager was issued the notice.', 'The notice issued the manager.', 'The manager is issuing the notice.'], 0, 'In active voice, the doer becomes the subject: the manager issued the notice.'],
  ['Sentence Improvement', 'Choose the best replacement: “He is senior than me.”', ['senior to me', 'more senior than I am to', 'senior from me', 'most senior than me'], 0, '“Senior” takes the preposition “to,” not “than.”'],
  ['Sentence Improvement', 'Choose the best replacement: “She prefers tea than coffee.”', ['prefer tea over than coffee', 'prefers tea to coffee', 'prefers tea from coffee', 'prefer tea with coffee'], 1, 'The standard construction is “prefer one thing to another.”'],
  ['Para Jumbles', 'Arrange the sentences: P. Finally, submit the form. Q. First, enter your account details. R. Then review the information. Which order is logical?', ['P-Q-R', 'Q-R-P', 'R-P-Q', 'Q-P-R'], 1, 'The sequence markers establish the order: first enter details, then review, finally submit.'],
  ['Match the Columns', 'Choose the correct match: “make” — ___.', ['a decision', 'a mistake away', 'an effort up', 'a promise through'], 0, '“Make a decision” is the standard collocation.'],
  ['Spelling Check', 'Choose the correctly spelled word.', ['Accomodation', 'Acommodation', 'Accommodation', 'Accommadation'], 2, '“Accommodation” is spelled with double c and double m.'],
  ['Sentence Completion', 'Although the task was difficult, the team ___ it before the deadline.', ['completed', 'completing', 'completion', 'completes yesterday'], 0, 'The past-time context calls for the past-tense verb “completed.”'],
]

const englishQuestions = englishDefinitions.map((definition, index) => makeQuestion(
  `english-${String(index + 1).padStart(2, '0')}`,
  'English Language',
  ...definition,
))

export const PRELIMS_QUESTIONS = [...quantQuestions, ...reasoningQuestions, ...englishQuestions]
