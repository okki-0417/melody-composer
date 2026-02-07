/**
 * 音名の定義（シャープ表記を基本とする）
 */
export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export type NoteName = (typeof NOTE_NAMES)[number];

/**
 * A4 = 440Hz を基準とした周波数計算
 * 12平均律: f = 440 * 2^((n-69)/12) where n is MIDI number
 */
const A4_FREQUENCY = 440;
const A4_MIDI = 69;

/**
 * 音を表すクラス
 */
export class Note {
  readonly name: NoteName;
  readonly octave: number;

  constructor(name: NoteName, octave: number) {
    this.name = name;
    this.octave = octave;
  }

  /**
   * 周波数 (Hz)
   */
  get frequency(): number {
    return A4_FREQUENCY * Math.pow(2, (this.midiNumber - A4_MIDI) / 12);
  }

  /**
   * MIDI番号
   */
  get midiNumber(): number {
    const semitone = NOTE_NAMES.indexOf(this.name);
    return (this.octave + 1) * 12 + semitone;
  }

  /**
   * 文字列表現（例: "C4", "F#3"）
   */
  toString(): string {
    return `${this.name}${this.octave}`;
  }

  /**
   * 別の音との間隔（半音数）を計算
   */
  intervalTo(other: Note): number {
    return other.midiNumber - this.midiNumber;
  }

  /**
   * MIDI番号からNoteを作成
   */
  static fromMidi(midiNumber: number): Note {
    const octave = Math.floor(midiNumber / 12) - 1;
    const semitone = midiNumber % 12;
    const name = NOTE_NAMES[semitone];
    return new Note(name, octave);
  }

  /**
   * 文字列からNoteを作成（例: "C4", "F#3"）
   */
  static parse(noteStr: string): Note | null {
    const match = noteStr.match(/^([A-G]#?)(-?\d+)$/);
    if (!match) return null;

    const name = match[1] as NoteName;
    const octave = parseInt(match[2], 10);

    if (!NOTE_NAMES.includes(name)) return null;

    return new Note(name, octave);
  }
}

// サポートするオクターブ範囲
export const MIN_OCTAVE = 3;
export const MAX_OCTAVE = 5;

/**
 * サポート範囲の全音階を生成
 */
export function generateAllNotes(): Note[] {
  const notes: Note[] = [];
  for (let octave = MIN_OCTAVE; octave <= MAX_OCTAVE; octave++) {
    for (const name of NOTE_NAMES) {
      notes.push(new Note(name, octave));
    }
  }
  return notes;
}
