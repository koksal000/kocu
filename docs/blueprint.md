# **App Name**: CodeCrafter AI

## Core Features:

- AI HTML Code Generation: Utilizes the Gemini 3 Flash API to generate complete, single-file HTML applications (embedding CSS and JS) based on natural language prompts. An API key input is provided at the start of the code.
- Intelligent Prompt Refinement Tool: An AI-powered tool that refines and expands basic user prompts into more detailed and effective instructions for the main code generation AI, presented as a clear text prompt without formatting tags.
- Interactive Code Editor & Live Preview: A fully mobile-responsive interface featuring a split-panel view to display the generated or edited HTML code and a real-time, functional preview of the application, with separate full-screen toggles for both.
- Code Management & Versioning: Functionality to copy the code to clipboard, download the HTML file (with user-specified name), and 'undo'/'redo' historical changes made in the code editor, ensuring all edits are tracked.
- AI Code Assistant Chatbot: An interactive chatbot with three modes: 'Edit Code' (tool for targeted code modifications without chat memory), 'Enhance Code' (tool for substantial code expansion and feature addition, significantly increasing code size like 3-5 times), and a general conversational mode with chat history for context-aware code assistance, supporting rich text formatting in responses.
- Local Project Persistence: Ability to save, load, and delete user-generated projects to/from IndexedDB. Projects are listed in a side menu, showing the application's name, code size, and associated metadata. Each project entry provides an option to delete it.
- Peer-to-Peer Collaborative Chat: A real-time chat feature built on Peer.js with a fixed 8-character ID saved to IndexedDB. Users can register with a username and upload a profile picture (max 10MB, compressed), add friends (with request/acceptance), see online status, share text, images, and videos (max 50MB, compressed) with message timestamps. Integrated options allow sharing current projects with friends or loading shared projects into the editor.

## Style Guidelines:

- Scheme: Dark. Primary color: `#4D8CE6` (a vibrant blue for emphasis). Background color: `#181C1E` (a deep, desaturated blue-gray). Accent color: `#298CA0` (a subtle, deep teal).
- Headlines: 'Space Grotesk' (sans-serif) for a modern and tech-inspired feel. Body text: 'Inter' (sans-serif) for clean readability. Code blocks: 'Source Code Pro' (monospace) for clarity and programming aesthetics.
- Utilize modern, clean outlined icons to maintain a sophisticated and minimalist interface throughout the application.
- Implement a mobile-first, responsive design with a dynamic split-panel layout for code and preview areas. A collapsible side-drawer navigation provides global access to main sections like settings and saved projects.
- Incorporate subtle, efficient transitions for UI elements and navigation, along with clear loading indicators for AI-driven operations to provide smooth user feedback without distraction.