# Game Hub - Real-time Gaming Platform

A high-performance gaming platform built with **Next.js 14**, **Pusher**, and **Framer Motion**.

## 🚀 One-Click Deployment to Vercel

1.  **Fork this repository** to your GitHub account.
2.  **Import to Vercel**:
    *   Connect your GitHub account to Vercel.
    *   Select this repository.
    *   **CRITICAL**: Set the **Root Directory** to `client` in the project settings (or use the included `vercel.json`).
3.  **Environment Variables**: Add these in Vercel Dashboard > Settings > Environment Variables:
    *   `NEXT_PUBLIC_PUSHER_KEY`
    *   `NEXT_PUBLIC_PUSHER_CLUSTER`
    *   `PUSHER_APP_ID`
    *   `PUSHER_SECRET`

## 🕹️ Included Games
- **Tic Tac Toe**: Real-time multiplayer (Pusher) or single-player vs AI.
- **Snake Pro**: High-speed arcade action with high-score tracking.
- **Word Guess**: Unscramble over 1,000 different words.

## 🛠️ Tech Stack
- **Frontend**: React (Next.js App Router), Tailwind CSS, Framer Motion.
- **Real-time**: Pusher (Serverless WebSockets).
- **Icons**: Lucide React.
- **ID Generation**: Nanoid.

## 📦 Local Setup
1. `cd client`
2. `npm install`
3. `npm run dev`
