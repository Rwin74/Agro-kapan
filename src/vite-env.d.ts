/// <reference types="vite/client" />

interface Window {
  agroAPI?: {
    getHwid: () => Promise<string>;
  }
}
