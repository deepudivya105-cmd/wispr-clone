# Wispr Clone – Tauri + React + Typescript

This project is a simple Wispr-like voice-to-text app built with Tauri, React, TypeScript, and Vite.  
It listens to your microphone, streams audio to Deepgram, and shows real-time transcription in the browser. [web:17][web:123]

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/)
- [Tauri VS Code extension](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode)
- [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer) [web:252][web:260]

## Tech Stack

- React + TypeScript + Vite for the UI
- Tauri for the desktop wrapper (optional during development)
- Deepgram Streaming API (`nova-3` model) for speech-to-text [web:17][web:221]

## Features

- Press-and-hold button to start recording from the microphone.
- Live transcription appears in a text area while you speak.
- “Copy Transcript” button copies the full text to the clipboard for use in other apps. [web:17][web:127]

## Environment Variables

Create a `.env` file in the project root:


You can generate an API key from your Deepgram account dashboard. [web:17][web:263]

## How to Run (Dev)

1. Install [Node.js](https://nodejs.org/) (which includes npm). [web:178]
2. Open a terminal in the project folder.
3. Install dependencies:


4. Start the dev server:


5. Open the printed `http://localhost:xxxx` URL in your browser. [web:170][web:254]

## How It Works

- When the user holds the button, the app requests mic access (`getUserMedia`), creates a `MediaRecorder`, and opens a WebSocket to Deepgram. [web:17][web:127]
- It sends small audio chunks (`audio/webm`) every few milliseconds over the WebSocket.
- Deepgram streams back partial transcripts, which are appended into the transcript state and shown in the UI. [web:17][web:221]
