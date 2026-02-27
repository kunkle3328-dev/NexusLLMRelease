## Packages
@mlc-ai/web-llm | True offline mode LLM inference in browser
@google/generative-ai | Cloud inference fallback via Gemini
framer-motion | Fluid animations and page transitions
react-markdown | Rendering markdown in chat responses
remark-gfm | GitHub flavored markdown for tables
react-syntax-highlighter | Code block syntax highlighting
zustand | Lightweight global state management for settings and AI engine

## Notes
- Relying on browser APIs for WebGPU/WebLLM. Requires Chrome 113+ or Edge 113+.
- Chat sessions and messages are persisted to backend DB for cross-device sync, while inference runs client-side.
