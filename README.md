# TerminalAI — Linux Terminal Chatbot

This project is a terminal-style chatbot focused only on Linux, bash, and DevOps topics.

Instead of building a generic chatbot, I wanted to create something that actually feels useful for developers — like a small assistant you can use when working in the terminal.

---
<img width="1558" height="904" alt="{72CF8125-4CEC-4D61-8CE5-FEA87C960DA0}" src="https://github.com/user-attachments/assets/a49288bc-e2f9-4387-ae18-25dd74e6e50a" />


## What it does

- You type like you're in a terminal (`user@terminalai:~$`)
- It gives:
  - short explanation  
  - correct command  
  - small breakdown if needed  

It also:
- remembers recent context (so follow-up questions make sense)
- avoids answering unrelated stuff
- keeps responses concise unless you ask for detailed explanation

---

## Why I built this

Most AI tools:
- give long, generic answers  
- are not focused  
- don’t feel like real developer tools  

So I tried to build something:
- simple  
- focused  
- and actually usable  

---

## Features

- Terminal-like UI  
- Command + explanation format  
- Context-aware responses  
- Built-in commands:
  - `clear`
  - `history`
  - `help`
- Error handling with terminal-style messages  
- Suggestion prompts  

---

## Tech stack

Frontend:
- React (Vite + TypeScript)

Backend:
- Node.js + Express (TypeScript)

AI:
- Groq API (Llama 3)

Deployment:
- Frontend → Vercel  
- Backend → Render  

---

## How to run locally

### Backend

```bash
cd backend
npm install
npm run dev
