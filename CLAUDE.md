# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

```bash
pnpm dev        # Start dev server with hot reload
pnpm build      # Type-check (tsc) then build with Vite
pnpm preview    # Preview production build
pnpm tsc --noEmit  # Type-check only (no test framework exists)
```

Package manager is **pnpm**. No linter or formatter is configured; TypeScript strict mode with `noUnusedLocals` and `noUnusedParameters` serves as the primary code quality check.

## Architecture

React 19 + TypeScript + Vite application for generating melodies and chord progressions.

### Layers

- **`src/model/`** — Pure domain model classes (`Note`, `Scale`, `Chord`) implementing music theory. No browser API dependencies. Frequency calculation uses 12-tone equal temperament (A4=440Hz). Scales and chords are defined as semitone interval patterns in `SCALE_PATTERNS` and `CHORD_PATTERNS` const objects.
- **`src/soundPlayer.ts`** — `SoundPlayer` class wrapping Web Audio API. Lazy-initializes `AudioContext`. Uses triangle wave oscillators with exponential gain envelopes. Depends on `Note` from the model layer.
- **`src/components/`** — React UI components. `PianoRoll` is an interactive grid for melody input.
- **`src/App.tsx`** — Root component managing state (key, scale, chord type, bar count). Instantiates `SoundPlayer` via `useMemo` and passes it to child components as a prop.

### Key patterns

- Model classes use `readonly` properties, static factory methods (`Note.fromMidi()`, `Note.parse()`, `Chord.getDiatonic()`), and getter-based computed properties (`note.frequency`, `chord.notes`).
- `SoundPlayer` is instantiated once in `App` and threaded through props (not a singleton).
- User state (melody notes, bar count) is persisted to `localStorage`.
- Type imports require `import type` due to `verbatimModuleSyntax` in tsconfig.
- UI text and comments are in Japanese.
