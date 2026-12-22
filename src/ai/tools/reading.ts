import { arr, obj, section, str, strings } from "../../lib/doc.ts";
import { list, object, text } from "../../lib/schema.ts";
import { lookUp, splitSentences, wordCount } from "../../lib/text-tools.ts";
import { exerciseBlocks } from "../exercises.ts";
import { formIn, readingQuestions } from "../kit.ts";
import { classMeta, systemPrompt, type Tool } from "./types.ts";

export const reading: Tool = {
  id: "reading",
  options: [
    {
      key: "length",
      type: "select",
      label: "Text length",
      initial: "About 120 words",
      choices: ["About 80 words", "About 120 words", "About 200 words"],
    },
  ],
  async compose(request, ask, show) {
    const system = systemPrompt(request);
    const { topic, options } = request;
    const article = await ask<{ title: string; paragraphs: string[] }>({
      system,
      prompt: `Write a reading text on “${topic}”. ${options.length} in two or three paragraphs. Use true, well-known facts only: no invented names, numbers or dates.`,
      schema: object({ title: text, paragraphs: list(text, 2, 3) }),
      maxTokens: 480,
    });
    const passage = article.paragraphs.join("\n\n");
    show(article);
    const about = `Text:\n${passage}\n\n`;

    const { vocabulary, discussion } = await ask<{
      vocabulary: { word: string; partOfSpeech: string; definition: string }[];
      discussion: string[];
    }>({
      system,
      prompt: `${about}“vocabulary”: choose six words from the text that are worth learning, not basic ones such as make or work. Explain each one in 4–10 simple words. “discussion”: three questions about the topic for a class talk.`,
      schema: object({ vocabulary: list(object({ word: text, partOfSpeech: text, definition: text }), 6), discussion: list(text, 3) }),
      maxTokens: 420,
    });
    const words = vocabulary.flatMap((v) => {
      const example = splitSentences(passage).find((s) => formIn(s, v.word));
      return example ? [{ ...v, example }] : [];
    });
    show({ ...article, vocabulary: words, discussion });

    return { ...article, vocabulary: words, discussion, questions: await readingQuestions(ask, system, passage, 4) };
  },
  template: () => ({
    title: "From the Silk Road to today",
    paragraphs: [
      "For centuries, caravans crossed Central Asia along the Silk Road. Merchants carried silk, spices and paper. They also carried ideas: books on astronomy and medicine travelled from city to city together with the goods.",
      "Today people in the same cities exchange knowledge in a different way. Students take part in online projects and work with partners in other countries. The journey is much faster now, but the reason is the same. Curiosity still connects people.",
    ],
    vocabulary: [
      {
        word: "caravan",
        partOfSpeech: "noun",
        definition: "a group of people travelling together across a desert",
        example: "The caravan stopped near a river.",
      },
      {
        word: "merchant",
        partOfSpeech: "noun",
        definition: "a person who buys and sells goods",
        example: "The merchant sold silk and tea.",
      },
      {
        word: "exchange",
        partOfSpeech: "verb",
        definition: "to give something and get something back",
        example: "We exchange letters with a school in Turkey.",
      },
      {
        word: "curiosity",
        partOfSpeech: "noun",
        definition: "the wish to know or learn something",
        example: "Her curiosity helped her learn fast.",
      },
    ],
    questions: [
      {
        question: "What travelled along the Silk Road besides goods?",
        correct: "Ideas and books",
        wrong: ["Only animals", "Computers", "School uniforms"],
        why: "Paragraph 1: “They also carried ideas”.",
      },
      {
        question: "How do students exchange knowledge today?",
        correct: "In online projects",
        wrong: ["By caravan", "Only in museums", "They do not"],
        why: "Paragraph 2.",
      },
      {
        question: "What has not changed, according to the text?",
        correct: "People are still curious",
        wrong: ["The speed of travel", "The price of silk", "The number of cities"],
        why: "The last sentence.",
      },
    ],
    discussion: [
      "What would you put in your bag for a long journey on the Silk Road?",
      "Which is more valuable: goods or ideas? Why?",
      "Which country would you like to work with on a school project?",
    ],
  }),
  toDoc(data, request) {
    const d = obj(data);
    const passage = strings(d.paragraphs).join("\n\n");
    return {
      title: str(d.title) || request.topic,
      meta: classMeta(request, `${wordCount(passage)} words`),
      blocks: [
        { t: "passage", text: passage },
        ...section("Words", {
          t: "words",
          items: arr(d.vocabulary)
            .map(obj)
            .filter((v) => str(v.word))
            .map((v) => {
              const known = lookUp(str(v.word));
              return {
                word: str(v.word),
                pos: str(v.partOfSpeech),
                definition: str(v.definition),
                example: str(v.example),
                kz: known?.kz,
                kzChecked: Boolean(known),
              };
            }),
        }),
        ...exerciseBlocks({ choice: d.questions }),
        ...section("Talk about it", { t: "list", ordered: true, items: strings(d.discussion) }),
      ],
    };
  },
};
