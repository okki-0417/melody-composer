import { Note, NOTE_NAMES } from "./note";
import type { NoteName } from "./note";

/**
 * コードタイプの定義
 * 各コードタイプは、ルートからの半音数の配列で定義
 */
export const CHORD_PATTERNS = {
  // 三和音
  major: [0, 4, 7], // メジャー (1, 3, 5)
  minor: [0, 3, 7], // マイナー (1, b3, 5)
  diminished: [0, 3, 6], // ディミニッシュ (1, b3, b5)
  augmented: [0, 4, 8], // オーギュメント (1, 3, #5)
  sus2: [0, 2, 7], // サス2 (1, 2, 5)
  sus4: [0, 5, 7], // サス4 (1, 4, 5)

  // 四和音（セブンス）
  major7: [0, 4, 7, 11], // メジャー7 (1, 3, 5, 7)
  minor7: [0, 3, 7, 10], // マイナー7 (1, b3, 5, b7)
  dominant7: [0, 4, 7, 10], // ドミナント7 (1, 3, 5, b7)
  diminished7: [0, 3, 6, 9], // ディミニッシュ7 (1, b3, b5, bb7)
  halfDiminished7: [0, 3, 6, 10], // ハーフディミニッシュ (1, b3, b5, b7)
  minorMajor7: [0, 3, 7, 11], // マイナーメジャー7 (1, b3, 5, 7)
  augmented7: [0, 4, 8, 10], // オーギュメント7 (1, 3, #5, b7)

  // シックス
  major6: [0, 4, 7, 9], // メジャー6 (1, 3, 5, 6)
  minor6: [0, 3, 7, 9], // マイナー6 (1, b3, 5, 6)

  // アド
  add9: [0, 4, 7, 14], // add9 (1, 3, 5, 9)
  minorAdd9: [0, 3, 7, 14], // minor add9 (1, b3, 5, 9)

  // パワーコード
  power: [0, 7], // パワーコード (1, 5)
} as const;

export type ChordType = keyof typeof CHORD_PATTERNS;

/**
 * コードの表示名
 */
export const CHORD_DISPLAY_NAMES: { [key in ChordType]: string } = {
  major: "",
  minor: "m",
  diminished: "dim",
  augmented: "aug",
  sus2: "sus2",
  sus4: "sus4",
  major7: "M7",
  minor7: "m7",
  dominant7: "7",
  diminished7: "dim7",
  halfDiminished7: "m7(b5)",
  minorMajor7: "mM7",
  augmented7: "aug7",
  major6: "6",
  minor6: "m6",
  add9: "add9",
  minorAdd9: "m(add9)",
  power: "5",
};

/**
 * コードを表すクラス
 */
export class Chord {
  readonly root: NoteName;
  readonly type: ChordType;

  constructor(root: NoteName, type: ChordType) {
    this.root = root;
    this.type = type;
  }

  /**
   * コードに含まれる音名
   */
  get notes(): NoteName[] {
    const rootIndex = NOTE_NAMES.indexOf(this.root);
    const pattern = CHORD_PATTERNS[this.type];

    return pattern.map((interval) => {
      const noteIndex = (rootIndex + interval) % 12;
      return NOTE_NAMES[noteIndex];
    });
  }

  /**
   * 指定したオクターブでコードの音を取得
   */
  getNotesAtOctave(baseOctave: number): Note[] {
    const rootIndex = NOTE_NAMES.indexOf(this.root);
    const pattern = CHORD_PATTERNS[this.type];

    return pattern.map((interval) => {
      const noteIndex = (rootIndex + interval) % 12;
      const noteName = NOTE_NAMES[noteIndex];
      // 音程がルートより低くなる場合は1オクターブ上げる
      const octaveOffset = Math.floor((rootIndex + interval) / 12);
      return new Note(noteName, baseOctave + octaveOffset);
    });
  }

  /**
   * ボイシング（転回形）で取得
   * @param baseOctave 基準オクターブ
   * @param inversion 転回形 (0=基本形, 1=第1転回, 2=第2転回, ...)
   */
  getVoicing(baseOctave: number, inversion: number = 0): Note[] {
    const notes = this.getNotesAtOctave(baseOctave);
    const actualInversion = inversion % notes.length;

    // 転回：下の音を1オクターブ上げる
    for (let i = 0; i < actualInversion; i++) {
      const note = notes.shift()!;
      notes.push(new Note(note.name, note.octave + 1));
    }

    return notes;
  }

  /**
   * 文字列で表現（例: "Cm7", "F#M7"）
   */
  toString(): string {
    return `${this.root}${CHORD_DISPLAY_NAMES[this.type]}`;
  }

  /**
   * ダイアトニックコードを生成
   */
  static getDiatonic(
    root: NoteName,
    scaleType: "major" | "minor",
  ): Chord[] {
    // メジャースケールのダイアトニックコードタイプ
    const majorDiatonicTypes: ChordType[] = [
      "major",
      "minor",
      "minor",
      "major",
      "major",
      "minor",
      "diminished",
    ];

    // マイナースケールのダイアトニックコードタイプ
    const minorDiatonicTypes: ChordType[] = [
      "minor",
      "diminished",
      "major",
      "minor",
      "minor",
      "major",
      "major",
    ];

    const diatonicTypes =
      scaleType === "major" ? majorDiatonicTypes : minorDiatonicTypes;

    // スケールの音程パターン
    const scalePattern =
      scaleType === "major"
        ? [0, 2, 4, 5, 7, 9, 11]
        : [0, 2, 3, 5, 7, 8, 10];

    const rootIndex = NOTE_NAMES.indexOf(root);

    return scalePattern.map((interval, i) => {
      const chordRoot = NOTE_NAMES[(rootIndex + interval) % 12];
      return new Chord(chordRoot, diatonicTypes[i]);
    });
  }

  /**
   * ダイアトニックセブンスコードを生成
   */
  static getDiatonicSeventh(
    root: NoteName,
    scaleType: "major" | "minor",
  ): Chord[] {
    // メジャースケールのダイアトニックセブンスコードタイプ
    const majorDiatonicTypes: ChordType[] = [
      "major7",
      "minor7",
      "minor7",
      "major7",
      "dominant7",
      "minor7",
      "halfDiminished7",
    ];

    // マイナースケールのダイアトニックセブンスコードタイプ
    const minorDiatonicTypes: ChordType[] = [
      "minor7",
      "halfDiminished7",
      "major7",
      "minor7",
      "minor7",
      "major7",
      "dominant7",
    ];

    const diatonicTypes =
      scaleType === "major" ? majorDiatonicTypes : minorDiatonicTypes;

    const scalePattern =
      scaleType === "major"
        ? [0, 2, 4, 5, 7, 9, 11]
        : [0, 2, 3, 5, 7, 8, 10];

    const rootIndex = NOTE_NAMES.indexOf(root);

    return scalePattern.map((interval, i) => {
      const chordRoot = NOTE_NAMES[(rootIndex + interval) % 12];
      return new Chord(chordRoot, diatonicTypes[i]);
    });
  }
}
