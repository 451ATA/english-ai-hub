# English AI Hub

A site for English teachers and students, grades 5–11, levels A1–B2, in English and Kazakh. It marks writing, talks with students, prepares lessons and turns a textbook page into practice. The AI runs on your own computer: free, without keys and without internet.

## Быстрый старт

1. Нажмите **Code → Download ZIP** на GitHub и распакуйте архив (или `git clone`).
2. Откройте папку и дважды щёлкните **`start.bat`** (Windows) или **`start.command`** (macOS, Linux).
3. Через пару минут сайт сам откроется в браузере: http://localhost:3000

При первом запуске файл сам ставит всё нужное. Если на компьютере нет Node.js, он скачает переносную копию прямо в папку проекта, права администратора не нужны. ИИ (3,3 ГБ) докачивается, пока вы уже пользуетесь сайтом; прогресс виден вверху страницы. Загрузку можно прервать, она продолжится с того же места.

В следующий раз тот же файл открывает сайт за несколько секунд. Чтобы выключить сайт, закройте чёрное окно.

- Windows может показать предупреждение о файле из интернета. Нажмите «Подробнее» и «Выполнить в любом случае».
- macOS: в первый раз щёлкните по `start.command` правой кнопкой и выберите «Открыть».
- Говорить с собеседником можно голосом (**Practice → Speaking**): **Enter** включает микрофон, второе нажатие **Enter** выключает его и отправляет ответ.
- Чтобы убрать всё, удалите папку проекта и папку `.english-ai-hub` в домашней папке (там лежит ИИ).

## Quick start

Download the ZIP or clone the repository, then double-click `start.bat` (Windows) or `start.command` (macOS, Linux). It installs everything, opens http://localhost:3000 and downloads the AI in the background. From a terminal it is the same thing:

```bash
npm start              # everything above
npm start -- --no-ai   # without the AI model
```

It needs Windows 10 or newer, macOS or Linux, and 8 GB of memory for the AI. With 4–7 GB it takes a smaller model, with less it works without one.

To talk by voice, open **Practice → Speaking** in Chrome or Edge and press **Enter**. Press it again to turn the microphone off and send the answer.

## Who answers

The site tries these in order and always shows which one answered.

| | What it is | How to turn it on |
| --- | --- | --- |
| On this computer | [Gemma 4 E2B](https://huggingface.co/google/gemma-4-E2B-it-qat-q4_0-gguf) by Google, Apache 2.0, inside the site's own process ([llama.cpp](https://github.com/ggml-org/llama.cpp) through `node-llama-cpp`) | `start.bat` brings it. By hand: `npm run ai:setup`, test: `npm run ai:check` |
| In the cloud | DeepSeek, Gemini or OpenAI | Put a key in `.env.local`, see `.env.example` |
| Built in | Grammar rules, a school dictionary with Kazakh, photo and PDF reading, exercises made from your text, ready templates | Always on |

To use your own GGUF file, set `LOCAL_MODEL_PATH`. On a hosting service such as Vercel only the cloud and built-in modes work: there is no room for a model file.

## How mistakes are kept out

A small model is good at correcting and at writing short texts, and bad at making tests. So it does only the first part:

- **Exercises are built by code.** The model writes words with meanings and correct sentences. The code turns them into questions, so the right answer is known from the start (`src/ai/kit.ts`, `src/ai/grammar-questions.ts`).
- **What cannot be built is checked.** The model answers its own question again without seeing the answer. A true-or-false fact must be confirmed from both sides. An answer about a text must stand in the text. Anything that fails is thrown away.
- **Grammar rules and Kazakh translations are written by hand**, never by the model.
- **A correction that rewrites the student's sentence** is replaced by the careful one from the rules.

Facts in lesson texts are still written by a model, so read a sheet before the lesson. The site says so on every sheet.

## Security

- Requests are accepted only from the site itself, are limited in size and in number (150 answers and 30 files a minute from one address, enough for a class) and get a time limit.
- A file is recognised by its content, not by its name. Broken files and pictures that unpack into something huge are refused.
- The browser runs and loads nothing from other addresses, and other sites cannot show this one in a frame (`next.config.ts`).
- There are no accounts and no database: results and sheets stay in the browser of each person.
- Node.js and the model are checked by their SHA-256 after the download. On your own computer the site opens only for that computer.

If you add a key of a cloud model, put it in `.env.local` or in the settings of the hosting service, never in the code, and set a spending limit at the AI service: the counters above live in memory and do not replace it.

Found a hole? Open an issue without the details and say that it is about security.

## Structure

```
start.bat, start.command   install and open the site
scripts/                   the start script, model download and check
src/
  app/            pages and API routes, thin
  features/       one folder per screen: home, teacher, student, textbook, library, progress, settings
  components/     shared parts: sheet (documents), practice (exercises), marks (red pen), chat, ui, layout
  ai/             what to ask a model and how to check the answer; one file per teacher tool
  server/         who answers: local model, cloud, built-in; reading photos and PDF
  lib/            logic without UI: grammar rules, text difference, exercises from text, export, languages
  content/        dictionary, grammar rules, samples, ready exercises
  state/          class, theme, library and results, saved in the browser
tests/            npm test
```

To add a teacher tool, copy a file in `src/ai/tools`, describe its options, questions to the model, template and sheet, and list it in `src/ai/tools/index.ts`. The form, streaming, answers, PDF, Word and the library work without more code.

## Development

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

- Colours of both themes are variables at the top of `src/app/globals.css`.
- Results and saved sheets live only in the browser (`localStorage`). `supabase/schema.sql` is a draft for accounts and is not connected.
- `stdout-update` is pinned in `package.json` because version 4.1.1 is published without the files `node-llama-cpp` needs.

## License

[MIT](LICENSE): use, change and share the project freely, and keep the copyright notice. Parts made by others keep their own terms: the fonts Geologica, Golos Text and Shantell Sans are under the SIL Open Font License, the Gemma 4 model is under Apache 2.0 and is downloaded separately.
