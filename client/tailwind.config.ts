import path from 'path';
import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    path.resolve(__dirname, 'index.html'),
    path.resolve(__dirname, 'src/**/*.{ts,tsx}'),
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Noto Sans Devanagari"', 'sans-serif'],
        sans: ['Inter', '"Noto Sans Devanagari"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        script: ['Caveat', 'cursive'],
      },
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        lavender: 'var(--lavender)',
        pink: 'var(--pink)',
        periwinkle: 'var(--periwinkle)',
        sand: 'var(--sand)',
        chip: 'var(--chip)',
        cobalt: 'var(--cobalt)',
        indigo: 'var(--indigo)',
        orchid: 'var(--orchid)',
        violet: 'var(--violet)',
        success: 'var(--success)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
        accent: 'var(--accent)',
        chrome: 'var(--chrome)',
        'on-accent': 'var(--on-accent)',
        'cta-bg': 'var(--cta-bg)',
        'cta-fg': 'var(--cta-fg)',
        'sticker-bg': 'var(--sticker-bg)',
        'sticker-fg': 'var(--sticker-fg)',
        'sticker-outline': 'var(--sticker-outline)',
      },
    },
  },
  plugins: [],
} satisfies Config;
