# English AI Hub — Smart Teaching & Learning

A modern, AI-powered educational platform for English language teachers and students (Grades 5–11, CEFR A1–B2), built with **Next.js**, **React**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

## Key Features

- **AI Living Textbook (Signature Showcase)**: Upload a textbook page (JPG, PNG, PDF), paste a passage, or load a sample unit to generate an 8-tab interactive lesson (**Overview**, **Vocabulary** with Kazakh translations, **Grammar**, **Reading** in Original/Simplified/Advanced tiers, **Speaking**, **Exercises** with instant grading & explanations, **Games**, and **Listening** with TTS).
- **Teacher AI Workspace**: Lesson Planner, Grammar Generator, Printable Worksheet Generator, 3-Tier Differentiation, Test Generator, Reading Generator, Classroom Game Generator, AI Assessment Rubrics, and real **PDF / DOCX** export.
- **Student Personal Learning Space**: AI Speaking Partner (text & Web Speech API voice), Grammar Zone, Vocabulary Zone (flashcards & matching), Writing Assistant, leveled Reading Zone (`A1`–`B2`), Listening Zone, Game Zone, and Progress Analytics.
- **Bilingual UI**: Switch between English (`EN`) and Kazakh (`ҚАЗ`).
- **Transparent AI & Supabase Layer**: Runs out of the box in Studio Demo Mode and automatically switches to Live AI Mode when `GEMINI_API_KEY` or `OPENAI_API_KEY` is configured on the server. Includes [supabase/schema.sql](supabase/schema.sql) for auth & persistence.

## Getting Started

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` to connect live LLM providers and Supabase.
