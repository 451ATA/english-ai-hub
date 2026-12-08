import {
  AssessmentOutput,
  DifferentiationOutput,
  DifficultyLevel,
  EnglishLevel,
  ExerciseType,
  GameOutput,
  GradeLevel,
  GrammarOutput,
  LessonPlanOutput,
  LivingTextbookLesson,
  ReadingOutput,
  TestOutput,
  WorksheetOutput,
} from "@/types";

const levelDescriptor: Record<EnglishLevel, { label: string; vocabStyle: string; sentenceStyle: string }> = {
  A1: {
    label: "Beginner (A1)",
    vocabStyle: "high-frequency concrete nouns and everyday verbs",
    sentenceStyle: "short, clear simple sentences",
  },
  A2: {
    label: "Elementary (A2)",
    vocabStyle: "everyday school, travel, and community vocabulary",
    sentenceStyle: "simple and compound sentences with basic connectors",
  },
  B1: {
    label: "Intermediate (B1)",
    vocabStyle: "academic, environmental, and analytical expressions",
    sentenceStyle: "complex clauses, conditionals, and passive constructions",
  },
  B2: {
    label: "Upper-Intermediate (B2)",
    vocabStyle: "nuanced academic collocations and abstract terminology",
    sentenceStyle: "multi-clause argumentative and cohesive discourse",
  },
};

export function generateDemoLessonPlan(params: {
  grade: GradeLevel;
  level: EnglishLevel;
  topic: string;
  duration: string;
  objectives: string;
  format: string;
}): LessonPlanOutput {
  const topic = params.topic.trim() || "Sustainable Cities & Future Energy";
  const customObj = params.objectives.trim()
    ? params.objectives.split(/\n|;/).map((s) => s.trim()).filter(Boolean)
    : [
        `Identify and use 8–10 target vocabulary items related to ${topic} at ${params.level} level.`,
        `Apply key grammatical structures accurately in guided speaking and writing tasks.`,
        `Collaborate in ${params.format.toLowerCase()} tasks to analyze and present ideas on ${topic}.`,
      ];

  return {
    title: `${topic} — Grade ${params.grade} Interactive Lesson`,
    grade: params.grade,
    level: params.level,
    duration: params.duration || "45 minutes",
    format: params.format || "Communicative Task-Based",
    objectives: customObj,
    introduction: `Students enter the lesson through a visual prompt connected to ${topic}, activating prior knowledge suited for Grade ${params.grade} (${levelDescriptor[params.level].label}). The teacher frames the real-world relevance and introduces the success criteria.`,
    warmUp: {
      title: "Emerald Pulse Hook & Word Association",
      duration: "6 min",
      instructions: `Display 3 headline prompts about ${topic}. In pairs, learners predict 5 English words they expect to encounter and share one quick personal connection.`,
    },
    mainActivities: [
      {
        step: "1. Contextual Input & Vocabulary Discovery",
        duration: "12 min",
        description: `Introduce a short ${params.level}-calibrated micro-text on ${topic}. Students highlight unfamiliar words, infer meaning from context, and verify with concise definitions.`,
        teacherTip: `Encourage peer guessing before revealing definitions; reinforce pronunciation with choral drilling.`,
      },
      {
        step: "2. Guided Structure & Collaborative Analysis",
        duration: "14 min",
        description: `Model the target language pattern in context (${levelDescriptor[params.level].sentenceStyle}). Groups complete a structured organizer comparing causes, solutions, or viewpoints on ${topic}.`,
        teacherTip: `Circulate and prompt quieter students using sentence starters on the board.`,
      },
    ],
    practiceTasks: [
      `Complete 5 contextual gap-fill sentences using target ${topic} collocations.`,
      `Conduct a 3-minute structured mini-interview with a partner using at least 3 target phrases.`,
      `Draft a concise 4–6 sentence takeaway summary tailored to ${params.level} accuracy criteria.`,
    ],
    assessment: `Formative exit check: 3-question quick diagnostic + peer rubric check focusing on vocabulary precision and grammatical control.`,
    reflection: `3-2-1 Reflection: 3 new words mastered, 2 ideas discovered about ${topic}, 1 question still open for next class.`,
    homework: `Prepare a 60-second voice reflection or short paragraph extending ${topic} to your local community in Kazakhstan, using 5 target expressions.`,
  };
}

export function generateDemoGrammar(params: {
  topic: string;
  level: EnglishLevel;
}): GrammarOutput {
  const topic = params.topic.trim() || "Present Perfect vs. Past Simple";
  const isConditional = /conditional|if/i.test(topic);
  const isPassive = /passive/i.test(topic);

  if (isConditional) {
    return {
      topic,
      level: params.level,
      overview: `Conditionals express cause-and-effect relationships, real possibilities, and hypothetical scenarios at ${params.level} proficiency.`,
      rules: [
        {
          title: "First Conditional (Real Future Possibility)",
          formula: "If + Present Simple, will + Base Verb",
          note: "Used for realistic situations likely to happen in the present or future.",
        },
        {
          title: "Second Conditional (Imaginary / Unlikely Present)",
          formula: "If + Past Simple, would + Base Verb",
          note: "Used for hypothetical situations, advice ('If I were you...'), or dreams.",
        },
      ],
      examples: [
        {
          sentence: "If schools adopt AI tools responsibly, students will receive faster feedback.",
          explanation: "Real future outcome using Present Simple in the if-clause and will in the result clause.",
        },
        {
          sentence: "If we had solar roofs on every campus, we would cut energy costs dramatically.",
          explanation: "Hypothetical present scenario using Past Simple + would.",
        },
      ],
      comparisonTable: [
        { aspect: "Time & Reality", formA: "First: Real / Possible Future", formB: "Second: Hypothetical / Unlikely" },
        { aspect: "If-Clause Verb", formA: "Present Simple (study / uses)", formB: "Past Simple (studied / used)" },
        { aspect: "Main Clause Modal", formA: "will / can / may + verb", formB: "would / could / might + verb" },
      ],
      commonMistakes: [
        {
          incorrect: "If it will rain tomorrow, we will stay inside.",
          correct: "If it rains tomorrow, we will stay inside.",
          reason: "Do not use 'will' inside the standard 'if' condition clause.",
        },
        {
          incorrect: "If I would have more time, I would read more books.",
          correct: "If I had more time, I would read more books.",
          reason: "Use Past Simple in the if-clause, not 'would'.",
        },
      ],
      exercises: [
        {
          id: "g1",
          prompt: "If she ___ (practice) speaking every day, her fluency will improve quickly.",
          options: ["practices", "will practice", "practiced", "would practice"],
          answer: "practices",
          explanation: "First conditional uses Present Simple in the if-clause.",
        },
        {
          id: "g2",
          prompt: "If I ___ (live) near the mountains, I would go hiking every weekend.",
          options: ["live", "lived", "will live", "have lived"],
          answer: "lived",
          explanation: "Second conditional pairs Past Simple ('lived') with 'would go'.",
        },
        {
          id: "g3",
          prompt: "They ___ (finish) the project on time if the internet works well.",
          options: ["finished", "would finish", "will finish", "finishes"],
          answer: "will finish",
          explanation: "Real condition ('works') triggers 'will finish' in the main clause.",
        },
      ],
    };
  }

  if (isPassive) {
    return {
      topic,
      level: params.level,
      overview: `The Passive Voice shifts focus from the doer of an action to the action or object itself—essential in academic and scientific English at ${params.level}.`,
      rules: [
        {
          title: "Present Simple Passive",
          formula: "am / is / are + Past Participle (V3)",
          note: "Used for general facts, processes, and routines.",
        },
        {
          title: "Past Simple Passive",
          formula: "was / were + Past Participle (V3)",
          note: "Used for completed historical events or inventions.",
        },
      ],
      examples: [
        {
          sentence: "Interactive lessons are generated in seconds by the platform.",
          explanation: "Focuses on 'interactive lessons' rather than who performs the action.",
        },
        {
          sentence: "The national library was renovated in 2024.",
          explanation: "Past event where the receiver ('library') is the subject.",
        },
      ],
      comparisonTable: [
        { aspect: "Focus", formA: "Active: Who performs the action", formB: "Passive: What receives the action" },
        { aspect: "Structure", formA: "Subject + Verb + Object", formB: "Object + be + V3 (+ by agent)" },
        { aspect: "Best Context", formA: "Stories & direct speech", formB: "Reports, science, formal notices" },
      ],
      commonMistakes: [
        {
          incorrect: "The textbook was wrote by a team of teachers.",
          correct: "The textbook was written by a team of teachers.",
          reason: "Always use the Past Participle (V3: written), not Past Simple (wrote).",
        },
      ],
      exercises: [
        {
          id: "g1",
          prompt: "English ___ (speak) in classrooms around the world.",
          options: ["speaks", "is spoken", "was spoke", "speaking"],
          answer: "is spoken",
          explanation: "Present general fact in passive requires 'is + spoken (V3)'.",
        },
        {
          id: "g2",
          prompt: "The new digital lab ___ (open) last September.",
          options: ["was opened", "is opened", "opened", "were opened"],
          answer: "was opened",
          explanation: "Specific past time ('last September') with singular subject uses 'was opened'.",
        },
      ],
    };
  }

  return {
    topic,
    level: params.level,
    overview: `${topic} helps learners connect events accurately across time and context, calibrated for ${params.level} precision.`,
    rules: [
      {
        title: "Core Structure & Meaning",
        formula: "have / has + Past Participle (V3) vs. Verb-ed / V2",
        note: "Present Perfect links past experience to the present; Past Simple places an action in a finished past time.",
      },
      {
        title: "Time Markers",
        formula: "already, yet, ever, since, for  |  yesterday, ago, in 2022",
        note: "Time expressions signal whether the timeframe is open or closed.",
      },
    ],
    examples: [
      {
        sentence: "Our class has created three digital portfolios this term.",
        explanation: "'This term' is still ongoing, so Present Perfect fits naturally.",
      },
      {
        sentence: "Last Friday, students presented their projects at the seminar.",
        explanation: "'Last Friday' is a finished point in time, requiring Past Simple.",
      },
    ],
    comparisonTable: [
      { aspect: "Timeframe", formA: "Present Perfect: Open / Connected to now", formB: "Past Simple: Finished / Specific past" },
      { aspect: "Key Signal Words", formA: "since, for, yet, already, just", formB: "yesterday, last week, in 2023, ago" },
      { aspect: "Auxiliary", formA: "have / has + V3", formB: "did (questions/negatives) + V1" },
    ],
    commonMistakes: [
      {
        incorrect: "I have visited Astana two years ago.",
        correct: "I visited Astana two years ago.",
        reason: "'Two years ago' marks a finished past time, so Past Simple must be used.",
      },
      {
        incorrect: "She didn't finished the worksheet yet.",
        correct: "She hasn't finished the worksheet yet.",
        reason: "With 'yet' and current relevance, use Present Perfect ('hasn't finished').",
      },
    ],
    exercises: [
      {
        id: "g1",
        prompt: "We ___ (use) this interactive textbook since October.",
        options: ["used", "have used", "are using", "use"],
        answer: "have used",
        explanation: "'Since October' indicates a period continuing up to now -> Present Perfect.",
      },
      {
        id: "g2",
        prompt: "Aigerim ___ (win) the regional English debate last month.",
        options: ["has won", "won", "wins", "have won"],
        answer: "won",
        explanation: "'Last month' is a finished past time -> Past Simple.",
      },
      {
        id: "g3",
        prompt: "Have you ___ (read) the new article on renewable energy yet?",
        options: ["read", "reading", "reads", "was read"],
        answer: "read",
        explanation: "Present Perfect question requires Past Participle 'read' (pronounced /red/).",
      },
    ],
  };
}

export function generateDemoWorksheet(params: {
  topic: string;
  grade: GradeLevel;
  level: EnglishLevel;
  exerciseType: ExerciseType;
  questionCount: number;
}): WorksheetOutput {
  const topic = params.topic.trim() || "Technology in Daily Life";
  const count = Math.max(3, Math.min(10, params.questionCount || 5));
  const pool: WorksheetOutput["questions"] = [
    {
      id: "w1",
      number: 1,
      type: params.exerciseType,
      prompt: `Which word best completes the sentence about ${topic}: "Modern tools help learners ___ complex ideas faster."`,
      options: ["comprehend", "forget", "ignore", "delay"],
      answer: "comprehend",
      explanation: "'Comprehend' means to understand clearly, fitting academic context.",
    },
    {
      id: "w2",
      number: 2,
      type: params.exerciseType,
      prompt: `Complete the sentence: "Students in Grade ${params.grade} ___ (collaborate) on digital projects every week."`,
      options: ["collaborate", "collaborating", "collaborated", "is collaborate"],
      answer: "collaborate",
      explanation: "'Every week' signals a routine, requiring Present Simple plural 'collaborate'.",
    },
    {
      id: "w3",
      number: 3,
      type: params.exerciseType,
      prompt: `Identify the best transition word in a paragraph on ${topic}: "AI offers instant feedback; ___, teachers guide critical thinking."`,
      options: ["moreover", "yesterday", "unless", "nevertheless"],
      answer: "moreover",
      explanation: "'Moreover' adds supporting information smoothly.",
    },
    {
      id: "w4",
      number: 4,
      type: params.exerciseType,
      prompt: `Choose the grammatically accurate sentence related to ${topic}:`,
      options: [
        "Effective learning requires both curiosity and consistent practice.",
        "Effective learning require both curiosity and consistent practice.",
        "Effective learning requiring both curiosity and consistent practice.",
        "Effective learning are require curiosity and practice.",
      ],
      answer: "Effective learning requires both curiosity and consistent practice.",
      explanation: "Singular gerund subject 'Effective learning' takes singular verb 'requires'.",
    },
    {
      id: "w5",
      number: 5,
      type: params.exerciseType,
      prompt: `Rewrite or select the closest meaning to "sustainable" in the context of ${topic}:`,
      options: [
        "able to continue long-term without harming resources",
        "only lasting for a single afternoon",
        "impossible to explain to others",
        "expensive and difficult to access",
      ],
      answer: "able to continue long-term without harming resources",
      explanation: "'Sustainable' refers to long-term balance and responsible use of resources.",
    },
    {
      id: "w6",
      number: 6,
      type: params.exerciseType,
      prompt: `Select the correct preposition: "Our class focuses ___ building clear communication skills during ${topic} lessons."`,
      options: ["on", "at", "between", "into"],
      answer: "on",
      explanation: "The verb 'focus' collocates with the preposition 'on'.",
    },
    {
      id: "w7",
      number: 7,
      type: params.exerciseType,
      prompt: `Which question is correctly formed for a peer interview on ${topic}?`,
      options: [
        "How has technology changed the way you prepare for lessons?",
        "How technology has changed the way you prepare for lessons?",
        "How did changed technology the way you prepare?",
        "How does technology changed your preparation?",
      ],
      answer: "How has technology changed the way you prepare for lessons?",
      explanation: "Present Perfect question order places auxiliary 'has' before the subject.",
    },
    {
      id: "w8",
      number: 8,
      type: params.exerciseType,
      prompt: `True or False: Critical reading involves checking evidence rather than memorizing sentences word for word.`,
      options: ["True", "False"],
      answer: "True",
      explanation: "Active comprehension relies on analyzing evidence, main ideas, and inference.",
    },
  ];

  return {
    title: `${topic} — Printable Practice Worksheet`,
    grade: params.grade,
    level: params.level,
    exerciseType: params.exerciseType,
    instructions: `Read each item carefully and complete all ${count} tasks focused on ${topic} (${params.level} standard).`,
    questions: pool.slice(0, count).map((q, idx) => ({ ...q, number: idx + 1 })),
  };
}

export function generateDemoDifferentiation(params: {
  topic: string;
  grade: GradeLevel;
}): DifferentiationOutput {
  const topic = params.topic.trim() || "Protecting Our Ecosystems";
  return {
    topic,
    grade: params.grade,
    tiers: [
      {
        tier: "Level 1 — Beginner",
        cefr: "A1",
        focus: "Core vocabulary, present simple facts, guided sentence frames",
        instructions: "Read the short text and choose the correct word to complete each sentence.",
        passage: `People can help ${topic.toLowerCase()} every day. We can save water, plant trees, and recycle paper at school. Small actions make our city clean and green.`,
        tasks: [
          { prompt: "1. We can ___ (plant / drive) trees near our school.", answer: "plant" },
          { prompt: "2. Small actions make our city ___ (clean / noisy).", answer: "clean" },
          { prompt: "3. Write 1 thing you do to help: I can ___.", answer: "Sample: I can save water and recycle paper." },
        ],
      },
      {
        tier: "Level 2 — Intermediate",
        cefr: "B1",
        focus: "Cause-and-effect clauses, modal verbs (should, must), short evidence-based answers",
        instructions: "Read the passage and answer using complete sentences with connecting words (because, therefore).",
        passage: `Modern communities face serious questions regarding ${topic}. When students monitor local energy use and reduce single-use plastics, schools lower waste significantly. Therefore, education plays a central role in shaping responsible habits.`,
        tasks: [
          {
            prompt: "1. Why does the passage say education plays a central role?",
            answer: "Because it shapes responsible habits such as monitoring energy and reducing waste.",
          },
          {
            prompt: "2. Complete: If schools reduce plastic waste, ___.",
            answer: "Sample: ...local ecosystems will stay healthier.",
          },
        ],
      },
      {
        tier: "Level 3 — Advanced",
        cefr: "B2",
        focus: "Academic synthesis, nuanced evaluation, complex subordination",
        instructions: "Analyze the excerpt critically and formulate an evidence-backed argument.",
        passage: `Addressing ${topic} requires more than isolated individual gestures; it demands systemic policy paired with civic literacy. While technological innovation accelerates sustainable solutions, long-term resilience depends on communities evaluating trade-offs thoughtfully.`,
        tasks: [
          {
            prompt: "1. Contrast individual gestures with systemic policy in two cohesive sentences.",
            answer: "Individual actions build awareness, whereas systemic policy scales impact across entire institutions.",
          },
          {
            prompt: "2. Propose one measurable school initiative and justify its feasibility.",
            answer: "Sample: Establishing a student-led audit of electricity consumption reduces waste while teaching data literacy.",
          },
        ],
      },
    ],
  };
}

export function generateDemoTest(params: {
  topic: string;
  grade: GradeLevel;
  level: EnglishLevel;
}): TestOutput {
  const topic = params.topic.trim() || "Global Communication & Media";
  return {
    title: `${topic} — Summative Assessment`,
    grade: params.grade,
    level: params.level,
    totalPoints: 20,
    duration: "35 minutes",
    sections: [
      {
        sectionTitle: "Part A: Multiple Choice",
        type: "mcq",
        pointsPerItem: 2,
        items: [
          {
            id: "t1",
            prompt: `In the context of ${topic}, what does "verify a source" mean?`,
            options: [
              "Confirm that information is accurate and trustworthy",
              "Delete an article immediately",
              "Translate a headline into another font",
              "Share a post without reading it",
            ],
            answer: "Confirm that information is accurate and trustworthy",
            explanation: "Verifying a source means checking credibility and supporting evidence.",
          },
          {
            id: "t2",
            prompt: "Choose the sentence with accurate passive construction:",
            options: [
              "Digital articles are reviewed by editors before publication.",
              "Digital articles are review by editors before publication.",
              "Digital articles reviewing by editors before publication.",
              "Digital articles was reviewed by editors every day.",
            ],
            answer: "Digital articles are reviewed by editors before publication.",
            explanation: "Plural present passive requires 'are + past participle (reviewed)'.",
          },
        ],
      },
      {
        sectionTitle: "Part B: True / False",
        type: "true_false",
        pointsPerItem: 2,
        items: [
          {
            id: "t3",
            prompt: "Effective summaries include main arguments in your own words rather than copying full paragraphs.",
            options: ["True", "False"],
            answer: "True",
            explanation: "Paraphrasing main ideas demonstrates genuine comprehension.",
          },
          {
            id: "t4",
            prompt: "Context clues are unhelpful when encountering unfamiliar academic vocabulary.",
            options: ["True", "False"],
            answer: "False",
            explanation: "Surrounding sentences often reveal meaning, part of speech, and tone.",
          },
        ],
      },
      {
        sectionTitle: "Part C: Fill in the Gap",
        type: "gap_fill",
        pointsPerItem: 2,
        items: [
          {
            id: "t5",
            prompt: `Clear communication ___ (require) active listening as well as confident speaking.`,
            answer: "requires",
            explanation: "Singular uncountable subject 'Clear communication' takes 'requires'.",
          },
          {
            id: "t6",
            prompt: `Students ___ (develop) stronger analytical skills since starting media literacy workshops.`,
            answer: "have developed",
            explanation: "'Since starting...' links past start to present progress -> Present Perfect.",
          },
        ],
      },
      {
        sectionTitle: "Part D: Matching & Short Answer",
        type: "short_answer",
        pointsPerItem: 4,
        items: [
          {
            id: "t7",
            prompt: `Explain in 2–3 sentences why critical thinking matters when learning about ${topic}.`,
            answer: "Critical thinking helps learners distinguish reliable evidence from bias and communicate clearer arguments.",
            explanation: "Award full points for a clear claim, supporting reason, and accurate grammar.",
          },
        ],
      },
    ],
    scoringGuide: [
      { band: "Exemplary", range: "18–20 pts", descriptor: "Consistent accuracy, rich vocabulary, clear analytical expression." },
      { band: "Proficient", range: "14–17 pts", descriptor: "Solid comprehension with minor grammatical slips that do not obscure meaning." },
      { band: "Developing", range: "10–13 pts", descriptor: "Understands core ideas; needs guided review of target structures." },
    ],
  };
}

export function generateDemoReading(params: {
  topic: string;
  grade: GradeLevel;
  level: EnglishLevel;
}): ReadingOutput {
  const topic = params.topic.trim() || "The Silk Road & Modern Innovation";
  const passage = `Across Kazakhstan and Central Asia, cities that once connected ancient Silk Road caravans are now becoming hubs of clean technology, digital education, and international dialogue. While travelers centuries ago exchanged silk, spices, and astronomical manuscripts, today's students exchange research, code, and environmental solutions across continents.\n\nExploring ${topic} invites learners in Grade ${params.grade} to examine how heritage and innovation reinforce one another. When young people study historical routes alongside modern sustainability projects, they discover that curiosity has always linked communities together. Reading critically about ${topic} not only expands academic vocabulary, but also sharpens our ability to compare perspectives thoughtfully.`;

  return {
    title: `${topic}: Bridge Between Heritage and Future`,
    grade: params.grade,
    level: params.level,
    wordCount: passage.split(/\s+/).length,
    passage,
    vocabulary: [
      {
        word: "reinforce",
        partOfSpeech: "verb",
        definition: "to strengthen or support an idea, connection, or structure",
        example: "Visual examples reinforce new vocabulary in memory.",
      },
      {
        word: "dialogue",
        partOfSpeech: "noun",
        definition: "a constructive exchange of ideas between people or groups",
        example: "Classroom dialogue builds confidence in speaking English.",
      },
      {
        word: "heritage",
        partOfSpeech: "noun",
        definition: "cultural traditions, history, and achievements passed across generations",
        example: "Preserving cultural heritage inspires modern architecture.",
      },
      {
        word: "perspective",
        partOfSpeech: "noun",
        definition: "a particular attitude toward or way of considering something",
        example: "Reading diverse articles broadens our perspective.",
      },
    ],
    comprehensionQuestions: [
      {
        id: "r1",
        question: "What contrast does the first paragraph highlight?",
        options: [
          "Ancient trade of goods versus modern exchange of knowledge and technology",
          "Winter weather versus summer weather",
          "Paper books versus handwritten letters",
          "Rural farming versus ocean navigation",
        ],
        answer: "Ancient trade of goods versus modern exchange of knowledge and technology",
        explanation: "Paragraph 1 contrasts silk/spices/manuscripts with research, code, and environmental solutions.",
      },
      {
        id: "r2",
        question: `According to the text, what benefit does studying ${topic} provide beyond vocabulary?`,
        options: [
          "It sharpens the ability to compare perspectives thoughtfully.",
          "It replaces the need for speaking practice.",
          "It eliminates historical research.",
          "It focuses only on memorizing dates.",
        ],
        answer: "It sharpens the ability to compare perspectives thoughtfully.",
        explanation: "The final sentence explicitly notes sharpening the ability to compare perspectives.",
      },
    ],
    discussionQuestions: [
      `How does ${topic} connect to everyday life in your region?`,
      "Which skill—curiosity, collaboration, or digital literacy—matters most for modern learners, and why?",
      "If you could design one international student project inspired by this passage, what would it focus on?",
    ],
  };
}

export function generateDemoGame(params: {
  topic: string;
  gameType: GameOutput["gameType"];
  level: EnglishLevel;
}): GameOutput {
  const topic = params.topic.trim() || "Space & Exploration";
  return {
    title: `${topic} — ${params.gameType}`,
    gameType: params.gameType,
    level: params.level,
    rules: `Play individually or in classroom teams. Answer each challenge accurately to build your emerald streak.`,
    items: [
      {
        id: "gm1",
        prompt: `Choose the precise synonym for "innovative" when discussing ${topic}:`,
        options: ["groundbreaking", "outdated", "ordinary", "fragile"],
        answer: "groundbreaking",
        explanation: "'Groundbreaking' means introducing original, forward-looking ideas.",
      },
      {
        id: "gm2",
        prompt: "Build the correct sentence: [have / students / designed / a smart / prototype]",
        options: [
          "Students have designed a smart prototype.",
          "Students designed have a smart prototype.",
          "A smart prototype students have designed.",
          "Have students a smart prototype designed.",
        ],
        answer: "Students have designed a smart prototype.",
        explanation: "Standard Subject + have + Past Participle + Object order.",
      },
      {
        id: "gm3",
        prompt: "Guess the Word: A natural or artificial body that orbits a planet (9 letters, starts with S).",
        hint: "Starts with 'S', essential for GPS and weather forecasting.",
        options: ["Satellite", "Strategy", "Statement", "Sculpture"],
        answer: "Satellite",
        explanation: "A satellite orbits a planet and relays communication or Earth observation data.",
      },
      {
        id: "gm4",
        prompt: "Grammar Challenge: If our team ___ the data carefully, we will spot the pattern.",
        options: ["analyzes", "analyzed", "will analyze", "analyzing"],
        answer: "analyzes",
        explanation: "Singular subject 'team' in First Conditional uses 'analyzes'.",
      },
    ],
  };
}

export function generateDemoAssessment(params: {
  topic: string;
  grade: GradeLevel;
  level: EnglishLevel;
}): AssessmentOutput {
  const topic = params.topic.trim() || "Argumentative Speaking & Writing";
  return {
    title: `${topic} — Analytic Rubric & Evaluation Framework`,
    grade: params.grade,
    level: params.level,
    learningObjectives: [
      `Articulate clear, well-supported ideas on ${topic} aligned with ${params.level} descriptors.`,
      `Demonstrate accurate control of target grammar and topic-specific collocations.`,
      `Organize spoken or written responses logically with cohesive transitions.`,
    ],
    criteria: [
      {
        criterion: "Task Achievement & Ideas",
        weight: "30%",
        descriptors: {
          excellent: "Fully addresses all parts of the prompt with insightful examples and clear stance.",
          proficient: "Addresses main prompt clearly with relevant supporting points.",
          developing: "Addresses topic generally; examples are brief or partly repetitive.",
          beginning: "Limited response with minimal connection to the prompt.",
        },
      },
      {
        criterion: "Vocabulary & Collocation",
        weight: "25%",
        descriptors: {
          excellent: `Uses a wide range of ${params.level} vocabulary naturally and precisely.`,
          proficient: "Uses appropriate topic vocabulary with occasional imprecision.",
          developing: "Relies on basic high-frequency words; occasional repetition.",
          beginning: "Very limited vocabulary restricts clear expression.",
        },
      },
      {
        criterion: "Grammatical Range & Accuracy",
        weight: "25%",
        descriptors: {
          excellent: "Uses simple and complex structures accurately with rare minor slips.",
          proficient: "Good control of core structures; errors rarely impede understanding.",
          developing: "Frequent errors in complex forms, though main message remains clear.",
          beginning: "Persistent grammatical errors make meaning difficult to follow.",
        },
      },
      {
        criterion: "Coherence & Delivery",
        weight: "20%",
        descriptors: {
          excellent: "Logical progression, effective connectors, clear pronunciation/formatting.",
          proficient: "Organized clearly with standard linking phrases.",
          developing: "Ideas occasionally jump without smooth transitions.",
          beginning: "Lacks clear structure or connecting markers.",
        },
      },
    ],
    evaluationTemplate: {
      fields: ["Student Name", "Grade & Group", "Task Title", "Total Score (/100)", "CEFR Alignment"],
      feedbackPrompts: [
        "Strength observed today:",
        "One specific language target for next week:",
        "Recommended English AI Hub practice module:",
      ],
    },
  };
}

export function generateLivingTextbookDemo(params: {
  sourceText: string;
  sourceTitle: string;
  sourceType: LivingTextbookLesson["sourceType"];
  grade: GradeLevel;
  level: EnglishLevel;
}): LivingTextbookLesson {
  const cleanText = params.sourceText.trim();
  const baseText =
    cleanText.length > 40
      ? cleanText
      : `Cities of the Future: Smart Green Neighborhoods\n\nAround the world, architects and students are reimagining how neighborhoods work. Instead of relying solely on fossil fuels, modern eco-districts combine solar rooftops, vertical gardens, and intelligent public transit. In Astana and Almaty, young engineers have begun testing energy-efficient school buildings that monitor air quality and reduce electricity waste by thirty percent.\n\nIf urban planners design walkable streets alongside clean energy networks, residents will enjoy healthier air and stronger community spaces. However, technology alone cannot create a sustainable city. Citizens must also adopt mindful habits—recycling materials, conserving water, and sharing green spaces responsibly.`;

  const sentences = baseText
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 15);

  const firstSentence = sentences[0] || "Modern communities are transforming how people learn and live sustainably.";
  const inferredTopic =
    params.sourceTitle && params.sourceTitle !== "Uploaded Textbook Page"
      ? params.sourceTitle
      : baseText.split("\n")[0].slice(0, 64) || "Smart Green Neighborhoods & Innovation";

  const wordTokens = Array.from(
    new Set(
      baseText
        .toLowerCase()
        .replace(/[^a-z\s-]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 7)
    )
  ).slice(0, 6);

  const defaultVocab = [
    {
      word: "sustainable",
      phonetic: "/səˈsteɪ.nə.bəl/",
      partOfSpeech: "adjective",
      definition: "able to continue over a long period without damaging the environment or exhausting resources",
      translationKz: "тұрақты, экологиялық теңгерімді",
      example: "Solar power is a sustainable choice for modern schools.",
    },
    {
      word: "efficient",
      phonetic: "/ɪˈfɪʃ.ənt/",
      partOfSpeech: "adjective",
      definition: "achieving maximum productivity with minimum wasted time, energy, or effort",
      translationKz: "тиімді, үнемді",
      example: "Energy-efficient classrooms lower electricity consumption significantly.",
    },
    {
      word: "reimagine",
      phonetic: "/ˌriː.ɪˈmædʒ.ɪn/",
      partOfSpeech: "verb",
      definition: "to rethink or form a fresh, creative vision of something familiar",
      translationKz: "қайта ойластыру, жаңаша елестету",
      example: "Students were asked to reimagine their neighborhood library.",
    },
    {
      word: "conserve",
      phonetic: "/kənˈsɜːv/",
      partOfSpeech: "verb",
      definition: "to protect and use valuable resources carefully so they are not wasted",
      translationKz: "үнемдеу, сақтау",
      example: "Turning off unused lights helps conserve energy every day.",
    },
    {
      word: "combine",
      phonetic: "/kəmˈbaɪn/",
      partOfSpeech: "verb",
      definition: "to join or bring two or more elements together into one effective system",
      translationKz: "біріктіру, ұштастыру",
      example: "Eco-districts combine clean energy with green parks.",
    },
  ];

  // Blend extracted words if user provided custom text
  const vocabList =
    cleanText.length > 60 && wordTokens.length >= 3
      ? [
          ...wordTokens.slice(0, 3).map((w) => ({
            word: w,
            phonetic: `/${w.slice(0, 4)}…/`,
            partOfSpeech: "key term",
            definition: `Key academic term extracted directly from your textbook passage on "${inferredTopic}".`,
            translationKz: "мәтіннен алынған негізгі термин",
            example: `Learners should practice using "${w}" accurately in context.`,
          })),
          ...defaultVocab.slice(0, 3),
        ]
      : defaultVocab;

  const simplifiedText =
    params.level === "A1" || params.level === "A2"
      ? `Many cities today want to be clean and green. People put solar panels on roofs and plant gardens on tall buildings. In modern schools, smart sensors check the air and save electricity. When people walk more, recycle paper, and save water, the whole city becomes healthier and happier.`
      : `Modern cities are adopting clean energy and smart building design. Engineers in schools are testing sensors that keep air fresh and cut electricity waste by 30%. Clean technology works best when citizens also practice daily eco-friendly habits like recycling and saving water.`;

  const advancedText = `Contemporary urban transformation hinges on the convergence of decentralized renewable infrastructure and civic ecological literacy. As municipalities integrate photovoltaic architecture, biophilic corridors, and real-time environmental telemetry, measurable reductions in carbon intensity emerge. Nevertheless, technological optimization remains insufficient unless accompanied by sustained behavioral stewardship across educational and civic institutions.`;

  return {
    id: `lt-${Date.now()}`,
    sourceTitle: inferredTopic,
    sourceType: params.sourceType,
    mode: "demo",
    grade: params.grade,
    level: params.level,
    analysis: {
      mainTopic: inferredTopic,
      complexity: `${params.level} CEFR • Grade ${params.grade} Calibrated`,
      estimatedMinutes: 35,
      keyStructuresCount: 3,
      vocabularyCount: vocabList.length,
      objectives: [
        `Extract main arguments and supporting evidence from "${inferredTopic}".`,
        `Master ${vocabList.length} high-value vocabulary items with definitions and Kazakh equivalents.`,
        `Practice target grammar structures and articulate reasoned spoken opinions.`,
      ],
    },
    overview: {
      summary: `This interactive Living Textbook unit transforms "${inferredTopic}" into a multi-sensory ${params.level} lesson for Grade ${params.grade}. Starting from "${firstSentence}", learners explore core concepts, adapt text difficulty across CEFR tiers, test comprehension with instant feedback, and practice speaking and listening.`,
      mainIdeas: [
        "Innovation and clean design work together to solve real-world community challenges.",
        "Measurable progress comes from combining smart tools with everyday human responsibility.",
        "Active English mastery connects reading comprehension directly to speaking and writing.",
      ],
      objectives: [
        `Understand and summarize the core message of "${inferredTopic}".`,
        "Use extracted target vocabulary in gap-fill, matching, and spoken tasks.",
        "Apply First Conditional and Present Perfect structures accurately.",
      ],
    },
    vocabulary: vocabList,
    grammar: [
      {
        structure: "First Conditional (Real Future Impact)",
        explanation:
          "Used in the lesson to show realistic cause-and-effect outcomes: If + Present Simple, will + Base Verb.",
        examples: [
          "If urban planners design walkable streets, residents will enjoy healthier air.",
          "If students practice daily, their English confidence will grow.",
        ],
        practice: [
          {
            id: "ltg1",
            prompt: "If our school ___ (install) smart sensors, electricity waste will drop.",
            options: ["installs", "will install", "installed", "installing"],
            answer: "installs",
            explanation: "First conditional uses Present Simple ('installs') in the if-clause.",
          },
          {
            id: "ltg2",
            prompt: "Communities ___ (become) cleaner if everyone recycles responsibly.",
            options: ["will become", "became", "become would", "has become"],
            answer: "will become",
            explanation: "The result clause takes 'will + base verb' ('will become').",
          },
        ],
      },
      {
        structure: "Present Perfect (Ongoing Progress)",
        explanation:
          "Highlights innovations that started recently and continue impacting the present: have / has + Past Participle.",
        examples: [
          "Young engineers have begun testing energy-efficient school buildings.",
          "Our class has analyzed three sustainable design ideas this week.",
        ],
        practice: [
          {
            id: "ltg3",
            prompt: "Local architects ___ (create) several green community spaces this year.",
            options: ["have created", "created", "creates", "are create"],
            answer: "have created",
            explanation: "'This year' is an unfinished period, pairing naturally with Present Perfect.",
          },
        ],
      },
    ],
    reading: {
      original: baseText,
      simplified: simplifiedText,
      advanced: advancedText,
    },
    speaking: {
      discussionQuestions: [
        `What is the most inspiring idea presented in "${inferredTopic}"?`,
        "Why is technology alone not enough without everyday citizen habits?",
        "What one change would make your school or city more sustainable and modern?",
      ],
      conversationPrompts: [
        {
          scenario: "School Eco-Council Proposal",
          roleA: "Student Proposer: Pitch one smart change for your school using 'If we..., we will...'.",
          roleB: "Principal / Reviewer: Ask two follow-up questions about cost, habits, and student participation.",
        },
        {
          scenario: "News Interview",
          roleA: "Reporter: Interview a young engineer about what projects they have tested recently.",
          roleB: "Engineer: Explain the results using 3 target vocabulary words from this lesson.",
        },
      ],
      retellingKeywords: vocabList.map((v) => v.word).concat(["community", "impact", "future"]),
    },
    exercises: {
      mcq: [
        {
          id: "ex1",
          prompt: `What is the central message of "${inferredTopic}"?`,
          options: [
            "Smart innovation and responsible daily habits work together for lasting progress.",
            "Only large corporations can influence city life.",
            "Traditional schools do not need clean energy.",
            "Technology replaces the need for human cooperation.",
          ],
          answer: "Smart innovation and responsible daily habits work together for lasting progress.",
          explanation: "The passage emphasizes pairing modern design/technology with mindful citizen habits.",
        },
        {
          id: "ex2",
          prompt: "Which phrase best matches the meaning of 'conserve'?",
          options: ["use carefully without waste", "replace immediately", "measure loudly", "ignore completely"],
          answer: "use carefully without waste",
          explanation: "'Conserve' means protecting and saving valuable resources.",
        },
      ],
      gapFill: [
        {
          id: "gf1",
          sentence: "Smart buildings monitor air quality and ___ electricity waste.",
          blankHint: "verb meaning 'make smaller'",
          answer: "reduce",
          explanation: "'Reduce' collocates directly with 'waste' and means to lower or decrease.",
        },
        {
          id: "gf2",
          sentence: "Solar panels provide ___ energy that does not run out.",
          blankHint: "adjective from Vocabulary tab",
          answer: "sustainable",
          explanation: "'Sustainable' describes long-term, environmentally balanced energy.",
        },
      ],
      matching: vocabList.slice(0, 4).map((v, idx) => ({
        id: `m-${idx}`,
        term: v.word,
        definition: v.definition,
      })),
      trueFalse: [
        {
          id: "tf1",
          statement: "Technology alone guarantees a sustainable community without citizen participation.",
          answer: "False",
          explanation: "The text clearly states that technology alone is not enough—citizens must adopt mindful habits.",
        },
        {
          id: "tf2",
          statement: "Combining clean energy with walkable streets improves community health.",
          answer: "True",
          explanation: "Walkable streets and clean energy networks contribute to healthier air and stronger spaces.",
        },
      ],
      shortAnswer: [
        {
          id: "sa1",
          prompt: "In 1–2 sentences, explain why both smart design and daily habits matter in this lesson.",
          sampleAnswer:
            "Smart design reduces energy waste automatically, while daily habits like recycling ensure long-term community care.",
          keywords: ["habit", "energy", "design", "community", "recycle", "sustain", "clean"],
          explanation: "Strong answers mention both technological/design solutions and human responsibility.",
        },
      ],
    },
    games: {
      matchingPairs: vocabList.slice(0, 4).map((v, i) => ({
        id: `gp-${i}`,
        word: v.word,
        clue: v.definition,
      })),
      grammarChallenge: [
        {
          id: "gc1",
          prompt: "If students ___ water at school, the city will save thousands of liters.",
          options: ["conserve", "conserved", "will conserve", "conserving"],
          answer: "conserve",
          explanation: "First conditional uses Present Simple ('conserve') in the if-clause.",
        },
        {
          id: "gc2",
          prompt: "Engineers ___ (test) new air-quality sensors in three classrooms so far.",
          options: ["have tested", "tested", "testing", "has tested"],
          answer: "have tested",
          explanation: "Plural subject 'Engineers' + 'so far' -> 'have tested'.",
        },
      ],
      rapidQuiz: [
        {
          id: "rq1",
          question: "Which Kazakh translation corresponds to 'sustainable'?",
          options: ["тұрақты, экологиялық теңгерімді", "күрделі тапсырма", "жылдам сапар", "ескі оқулық"],
          answer: "тұрақты, экологиялық теңгерімді",
          explanation: "Sustainable translates to тұрақты / экологиялық теңгерімді.",
        },
        {
          id: "rq2",
          question: "Which sentence uses 'efficient' accurately?",
          options: [
            "An efficient study plan saves time and improves focus.",
            "An efficient rain fell on Tuesday.",
            "She efficient walked to the library.",
            "We need to efficient the classroom.",
          ],
          answer: "An efficient study plan saves time and improves focus.",
          explanation: "'Efficient' is an adjective modifying a noun ('study plan').",
        },
      ],
    },
    listening: {
      title: `Audio Briefing: ${inferredTopic}`,
      transcript: `Welcome to the English AI Hub audio lesson on ${inferredTopic}. Listen carefully to the main ideas. Around the world, schools and cities are combining clean technology with thoughtful human habits. When communities monitor energy, conserve water, and design walkable spaces, everyone benefits from cleaner air and stronger learning environments. Now answer the listening check questions below.`,
      questions: [
        {
          id: "lq1",
          question: "What two things must be combined according to the audio briefing?",
          options: [
            "Clean technology and thoughtful human habits",
            "Longer exams and extra textbooks",
            "Taller highways and more factories",
            "Silent rooms and paper maps",
          ],
          answer: "Clean technology and thoughtful human habits",
          explanation: "The speaker highlights combining clean technology with thoughtful human habits.",
        },
        {
          id: "lq2",
          question: "What two benefits do communities gain?",
          options: [
            "Cleaner air and stronger learning environments",
            "Shorter weekends and louder streets",
            "More homework and older computers",
            "Fewer parks and higher bills",
          ],
          answer: "Cleaner air and stronger learning environments",
          explanation: "Mentioned directly at the end of the audio briefing.",
        },
      ],
    },
  };
}
