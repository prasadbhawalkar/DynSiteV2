/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DYNSITE_GAS_URL: string
  readonly VITE_DYNSITE_FORM_GAS_URL: string
  readonly VITE_DYNSITE_SPREADSHEET_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
