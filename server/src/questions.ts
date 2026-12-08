// Original SAT-style practice items written for this educational clone.
// difficulty: -1 = warm-up, 0 = medium, 1 = hard (used as the item "b" parameter).
export type SectionId = 'math' | 'rw';
export interface Skill { id: string; name: string; section: SectionId; weight: number; emoji: string; color: string }
export interface Question {
  id: string; skill: string; difficulty: -1 | 0 | 1;
  passage?: string; prompt: string; choices: string[]; answer: number; explanation: string;
}

export const SKILLS: Skill[] = [
  { id: 'lin', name: 'Linear equations', section: 'math', weight: 13, emoji: '📈', color: '#6FA8F5' },
  { id: 'sys', name: 'Systems & inequalities', section: 'math', weight: 7, emoji: '🧮', color: '#A99BF0' },
  { id: 'nonlin', name: 'Quadratics & nonlinear', section: 'math', weight: 13, emoji: '🎢', color: '#F26B5B' },
  { id: 'ratio', name: 'Ratios, rates & percents', section: 'math', weight: 7, emoji: '🧁', color: '#F9D65C' },
  { id: 'data', name: 'Data & probability', section: 'math', weight: 5, emoji: '🎲', color: '#BDEFD5' },
  { id: 'geo', name: 'Geometry & trig', section: 'math', weight: 7, emoji: '📐', color: '#F7A8D8' },
  { id: 'words', name: 'Words in context', section: 'rw', weight: 8, emoji: '🔤', color: '#C9F25B' },
  { id: 'central', name: 'Central ideas & evidence', section: 'rw', weight: 8, emoji: '🔎', color: '#6FA8F5' },
  { id: 'transitions', name: 'Transitions', section: 'rw', weight: 6, emoji: '🔀', color: '#F9D65C' },
  { id: 'boundaries', name: 'Sentence boundaries', section: 'rw', weight: 8, emoji: '✂️', color: '#F7A8D8' },
  { id: 'form', name: 'Form, structure & sense', section: 'rw', weight: 6, emoji: '🧩', color: '#BDEFD5' },
];

export const QUESTIONS: Question[] = [
  // ── Linear equations
  { id: 'lin-1', skill: 'lin', difficulty: -1, prompt: 'If 3x + 7 = 22, what is the value of x?', choices: ['3', '5', '7', '15'], answer: 1,
    explanation: 'Subtract 7 from both sides to get 3x = 15, then divide by 3: x = 5.' },
  { id: 'lin-2', skill: 'lin', difficulty: 0, prompt: 'A climbing gym charges a $40 sign-up fee plus $25 for each month of membership. Which function gives the total cost C, in dollars, of m months?', choices: ['C = 25m + 40', 'C = 40m + 25', 'C = 65m', 'C = 25(m + 40)'], answer: 0,
    explanation: 'The $25 is charged every month (the rate, multiplied by m) and the $40 is paid once (the constant): C = 25m + 40.' },
  { id: 'lin-3', skill: 'lin', difficulty: 1, prompt: 'A line in the xy-plane passes through the points (2, 5) and (6, 17). What is the y-intercept of the line?', choices: ['−1', '1', '3', '−3'], answer: 0,
    explanation: 'Slope = (17 − 5) / (6 − 2) = 3. Using (2, 5): 5 = 3(2) + b, so b = −1.' },
  // ── Systems
  { id: 'sys-1', skill: 'sys', difficulty: -1, prompt: 'If x + y = 10 and x − y = 4, what is the value of x?', choices: ['3', '6', '7', '14'], answer: 2,
    explanation: 'Add the equations: 2x = 14, so x = 7.' },
  { id: 'sys-2', skill: 'sys', difficulty: 0, prompt: 'A school play sold 20 tickets for a total of $200. Adult tickets cost $12 and student tickets cost $8. How many adult tickets were sold?', choices: ['5', '10', '12', '15'], answer: 1,
    explanation: 'a + s = 20 and 12a + 8s = 200. Substitute s = 20 − a: 12a + 160 − 8a = 200, so 4a = 40 and a = 10.' },
  { id: 'sys-3', skill: 'sys', difficulty: 1, prompt: 'For what value of k does the system 2x + 3y = 6 and 4x + ky = 5 have no solution?', choices: ['3', '6', '12', '−6'], answer: 1,
    explanation: 'No solution means parallel lines: same slope, different intercept. Doubling the first equation gives 4x + 6y = 12, so k = 6 makes the left sides match while 12 ≠ 5.' },
  // ── Nonlinear
  { id: 'nonlin-1', skill: 'nonlin', difficulty: -1, prompt: 'If f(x) = x² − 4, what is f(3)?', choices: ['2', '5', '9', '13'], answer: 1,
    explanation: 'f(3) = 3² − 4 = 9 − 4 = 5.' },
  { id: 'nonlin-2', skill: 'nonlin', difficulty: 0, prompt: 'What is the sum of the solutions to x² − 5x + 6 = 0?', choices: ['−5', '5', '6', '−6'], answer: 1,
    explanation: 'Factor: (x − 2)(x − 3) = 0, so x = 2 or x = 3, and 2 + 3 = 5.' },
  { id: 'nonlin-3', skill: 'nonlin', difficulty: 1, prompt: 'The height, in feet, of a ball t seconds after it is thrown is h(t) = −16t² + 64t + 5. What is the maximum height of the ball?', choices: ['64 feet', '69 feet', '75 feet', '133 feet'], answer: 1,
    explanation: 'The vertex is at t = −64 / (2 · −16) = 2. h(2) = −64 + 128 + 5 = 69 feet.' },
  // ── Ratios & percents
  { id: 'ratio-1', skill: 'ratio', difficulty: -1, prompt: 'A jacket that normally costs $80 is on sale for 25% off. What is the sale price?', choices: ['$20', '$55', '$60', '$65'], answer: 2,
    explanation: '25% of $80 is $20, and $80 − $20 = $60.' },
  { id: 'ratio-2', skill: 'ratio', difficulty: 0, prompt: 'A recipe uses 3 cups of flour to make 2 dozen cookies. At the same rate, how many cups of flour are needed for 5 dozen cookies?', choices: ['6', '7.5', '8', '10'], answer: 1,
    explanation: 'That is 1.5 cups per dozen, so 5 dozen needs 5 × 1.5 = 7.5 cups.' },
  { id: 'ratio-3', skill: 'ratio', difficulty: 1, prompt: 'The price of a bike is increased by 20% and later the new price is decreased by 20%. Compared with the original price, the final price is:', choices: ['the same', '4% lower', '4% higher', '2% lower'], answer: 1,
    explanation: '1.20 × 0.80 = 0.96, so the final price is 96% of the original: 4% lower.' },
  // ── Data
  { id: 'data-1', skill: 'data', difficulty: -1, prompt: 'What is the mean of the numbers 4, 8, 10 and 14?', choices: ['8', '9', '10', '12'], answer: 1,
    explanation: 'Sum = 36 and there are 4 numbers, so the mean is 36 / 4 = 9.' },
  { id: 'data-2', skill: 'data', difficulty: 0, prompt: 'A bag holds 3 red, 5 blue and 2 green marbles. If one marble is picked at random, what is the probability that it is NOT blue?', choices: ['1/5', '3/10', '1/2', '7/10'], answer: 2,
    explanation: '5 of the 10 marbles are not blue (3 red + 2 green), so the probability is 5/10 = 1/2.' },
  { id: 'data-3', skill: 'data', difficulty: 1, prompt: 'The data set 2, 4, 4, 5, 7, 8 gains one new value, 30. Which statement is true?', choices: ['The mean increases more than the median.', 'The median increases more than the mean.', 'Neither the mean nor the median changes.', 'The median decreases.'], answer: 0,
    explanation: 'The mean jumps from 5 to 60/7 ≈ 8.6, while the median only moves from 4.5 to 5. Outliers pull the mean much more than the median.' },
  // ── Geometry
  { id: 'geo-1', skill: 'geo', difficulty: -1, prompt: 'A rectangle is 7 cm long and 4 cm wide. What is its area?', choices: ['11 cm²', '22 cm²', '28 cm²', '32 cm²'], answer: 2,
    explanation: 'Area = length × width = 7 × 4 = 28 cm².' },
  { id: 'geo-2', skill: 'geo', difficulty: 0, prompt: 'A right triangle has legs of length 6 and 8. What is the length of the hypotenuse?', choices: ['10', '12', '14', '48'], answer: 0,
    explanation: '6² + 8² = 36 + 64 = 100, and √100 = 10.' },
  { id: 'geo-3', skill: 'geo', difficulty: 1, prompt: 'In right triangle ABC, angle C is the right angle and sin A = 3/5. What is cos A?', choices: ['3/4', '4/5', '5/3', '5/4'], answer: 1,
    explanation: 'Opposite = 3 and hypotenuse = 5, so the adjacent side is 4 (a 3-4-5 triangle). cos A = adjacent / hypotenuse = 4/5.' },
  // ── Words in context
  { id: 'words-1', skill: 'words', difficulty: -1, passage: 'The new neighborhood library was designed to be ______: its reading rooms can be rearranged in minutes for lectures, workshops or quiet study.', prompt: 'Which choice completes the text with the most logical and precise word?', choices: ['rigid', 'versatile', 'ancient', 'hidden'], answer: 1,
    explanation: 'Rooms that switch between many uses describe something versatile.' },
  { id: 'words-2', skill: 'words', difficulty: 0, passage: 'Although the first results looked promising, the research team remained ______, insisting on a second trial before announcing anything to the public.', prompt: 'Which choice completes the text with the most logical and precise word?', choices: ['cautious', 'elated', 'indifferent', 'reckless'], answer: 0,
    explanation: '“Although … promising” sets up a contrast, and insisting on a second trial shows the team is cautious.' },
  { id: 'words-3', skill: 'words', difficulty: 1, passage: 'The novelist’s prose is deliberately ______: each sentence is pared down until only the essential words remain.', prompt: 'Which choice completes the text with the most logical and precise word?', choices: ['ornate', 'spare', 'erratic', 'verbose'], answer: 1,
    explanation: 'Prose “pared down” to essentials is spare; ornate and verbose mean the opposite.' },
  // ── Central ideas & evidence
  { id: 'central-1', skill: 'central', difficulty: -1, passage: 'Beekeepers in several large cities report higher honey yields than many rural keepers. Researchers suggest that parks, balcony gardens and street trees give city bees a wider variety of flowers through the whole season.', prompt: 'Which choice best states the main idea of the text?', choices: ['City bees may benefit from a diverse, season-long mix of flowers.', 'Rural beekeeping is disappearing.', 'Bees prefer street trees to gardens.', 'Honey from cities tastes better.'], answer: 0,
    explanation: 'The text links higher city yields to flower variety; the other choices go beyond what it says.' },
  { id: 'central-2', skill: 'central', difficulty: 0, passage: 'A student claims that short walking breaks improve focus during long study sessions.', prompt: 'Which finding, if true, would most directly support the student’s claim?', choices: ['Students who walked for five minutes between study blocks answered more practice questions correctly than students who stayed seated.', 'Most students say they enjoy walking.', 'Walking for five minutes burns a small number of calories.', 'Some students prefer to study in libraries.'], answer: 0,
    explanation: 'Only the first choice connects walking breaks to a measurable improvement in focused work.' },
  { id: 'central-3', skill: 'central', difficulty: 1, passage: 'A historian argues that the spread of public clocks in nineteenth-century towns changed how workers thought about time, making minutes, not hours, the unit that mattered.', prompt: 'Which quotation from a source would best support the historian’s argument?', choices: ['“After the town clock was installed, factory diaries begin recording arrival times to the exact minute.”', '“The town clock was cast from brass and painted green.”', '“Many towns held festivals each summer.”', '“Some workers lived far from the town center.”'], answer: 0,
    explanation: 'Minute-level arrival records after the clock appeared show exactly the shift the historian describes.' },
  // ── Transitions
  { id: 'transitions-1', skill: 'transitions', difficulty: -1, passage: 'Maya practiced the piano every day for a year. ______ she was invited to perform at the city’s spring concert.', prompt: 'Which choice completes the text with the most logical transition?', choices: ['However,', 'As a result,', 'For example,', 'In contrast,'], answer: 1,
    explanation: 'The invitation is a consequence of the practice, so “As a result” fits.' },
  { id: 'transitions-2', skill: 'transitions', difficulty: 0, passage: 'Solar panels have become far cheaper over the last decade. ______ their efficiency has steadily improved.', prompt: 'Which choice completes the text with the most logical transition?', choices: ['Instead,', 'Nevertheless,', 'Additionally,', 'Therefore,'], answer: 2,
    explanation: 'The second sentence adds another advantage; it is not a contrast or a result, so “Additionally” fits.' },
  { id: 'transitions-3', skill: 'transitions', difficulty: 1, passage: 'Early maps of the coastline were remarkably detailed, showing even small coves and sandbars. ______ they placed several islands miles from their true locations.', prompt: 'Which choice completes the text with the most logical transition?', choices: ['Similarly,', 'Still,', 'Thus,', 'Specifically,'], answer: 1,
    explanation: 'The errors contrast with the praise for detail, so a concessive transition like “Still” works.' },
  // ── Boundaries
  { id: 'boundaries-1', skill: 'boundaries', difficulty: -1, passage: 'The science museum opened in ______ now welcomes more than a million visitors each year.', prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', choices: ['1998, it', '1998; it', '1998 it', '1998, and, it'], answer: 1,
    explanation: 'Two complete sentences can be joined with a semicolon. A comma alone creates a comma splice.' },
  { id: 'boundaries-2', skill: 'boundaries', difficulty: 0, passage: 'The hiking team needed three things for the ______ map, a compass and enough water.', prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', choices: ['trip: a', 'trip; a', 'trip, and a', 'trip a'], answer: 0,
    explanation: 'A colon introduces a list that explains what came before it.' },
  { id: 'boundaries-3', skill: 'boundaries', difficulty: 1, passage: 'Dr. ______ speak at the conference on Friday.', prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', choices: ['Okafor, who studies coral reefs, will', 'Okafor who studies coral reefs, will', 'Okafor, who studies coral reefs will', 'Okafor; who studies coral reefs, will'], answer: 0,
    explanation: 'A non-essential clause needs a comma on both sides.' },
  // ── Form, structure & sense
  { id: 'form-1', skill: 'form', difficulty: -1, passage: 'Each of the players ______ a new jersey for the final match.', prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', choices: ['have', 'has', 'are having', 'were having'], answer: 1,
    explanation: 'The subject is “each”, which is singular, so the verb is “has”.' },
  { id: 'form-2', skill: 'form', difficulty: 0, passage: 'The collection of rare stamps ______ displayed in the museum’s east wing.', prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', choices: ['are', 'were', 'is', 'have been'], answer: 2,
    explanation: 'The subject is “collection” (singular); “of rare stamps” is just a prepositional phrase.' },
  { id: 'form-3', skill: 'form', difficulty: 1, passage: 'Walking into the bright gallery, ______', prompt: 'Which choice completes the text so that it conforms to the conventions of Standard English?', choices: ['the paintings amazed Leo.', 'Leo was amazed by the paintings.', 'the paintings were amazing to Leo.', 'amazement filled Leo.'], answer: 1,
    explanation: 'The person doing the walking must come right after the modifier; otherwise the paintings seem to be walking.' },
];
