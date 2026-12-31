# HL Journal v2

A merged draft of [HL Journal](https://github.com/HwanHeeYOU/HL-Journal) and [Gratitude Lens](https://github.com/sunnypark04/gratitude-lens), built so the team can try the flow before visual design.

![HL Journal v2 screens](docs/v2-screens.png)

All diary entries and replies in the screens are made-up examples.

**What is new:** an emotion check-in that starts with four Mongle cards and opens into 18 specific feelings rated 1 to 5, one note per entry that fits the day (it stays longer with a good moment, or meets a hard one with empathy, another view, and a good moment from the same entry), log in with private entries, Mongle's room, a calendar, and insights.

**Try it locally** (Mac or Linux, Node.js 20.9 or later):

```bash
git clone https://github.com/sunnypark04/HL-Journal_v2.git
cd HL-Journal_v2
bash start-local.sh
```

Then open http://localhost:3002 and choose **Look around with sample entries**. It uses a practice database on your own computer. Without a Gemini key, everything except the replies works.

- [What changed and what the team still needs to decide (Korean)](V2_NOTES.md)
- [All code changes from the original](https://github.com/sunnypark04/HL-Journal_v2/compare/b7c14f7...main)

---

The original README follows.

# HL Journal

## Overview
HL Journal is an AI-assisted journaling application that helps users reflect on their emotions and thoughts through personalized feedback. I developed this project to explore how LLMs can be used for more meaningful and context-aware self-reflection. It combines Cognitive Behavioral Therapy (CBT) concepts with Retrieval-Augmented Generation (RAG) to provide feedback based on journal entries and relevant psychological references.

## Tech Stack
- Frontend: Next.js, React, TypeScript, Tailwind CSS
- AI: Google Gemini API
- RAG: Pinecone, Embedding Models
- Database: PostgreSQL, Prisma

## Key Features
- Mood-based daily journaling and personal entry management.
- RAG-based retrieval of relevant CBT references.
- AI-generated feedback using journal entries and retrieved references.
- Personalized Socratic questions to encourage self-reflection.
- Evidence-based insights connecting journal content with psychological concepts.
- PII masking before sending user content to the AI model.
