/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_AI_API_KEY?: string
  readonly VITE_PROXY_API_URL?: string
  readonly VITE_DEBUG_LOGGING?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
