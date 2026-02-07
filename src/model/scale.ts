import { Note, NOTE_NAMES } from "./note";
import type { NoteName } from "./note";

/**
 * スケールの種類
 * 各スケールは、ルートからの半音数の配列で定義
 */
export const SCALE_PATTERNS = {
  // メジャー系
  major: [0, 2, 4, 5, 7, 9, 11], // イオニアン
  majorPentatonic: [0, 2, 4, 7, 9], // メジャーペンタトニック

  // マイナー系
  minor: [0, 2, 3, 5, 7, 8, 10], // ナチュラルマイナー（エオリアン）
  minorPentatonic: [0, 3, 5, 7, 10], // マイナーペンタトニック
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11], // ハーモニックマイナー
  melodicMinor: [0, 2, 3, 5, 7, 9, 11], // メロディックマイナー（上行）

  // モード
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],

  // その他
  blues: [0, 3, 5, 6, 7, 10], // ブルーススケール
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], // クロマチック
} as const;

export type ScaleType = keyof typeof SCALE_PATTERNS;

/**
 * スケールの表示名
 */
export const SCALE_DISPLAY_NAMES: { [key in ScaleType]: string } = {
  major: "メジャー",
  majorPentatonic: "メジャーペンタトニック",
  minor: "マイナー（ナチュラル）",
  minorPentatonic: "マイナーペンタトニック",
  harmonicMinor: "ハーモニックマイナー",
  melodicMinor: "メロディックマイナー",
  dorian: "ドリアン",
  phrygian: "フリジアン",
  lydian: "リディアン",
  mixolydian: "ミクソリディアン",
  locrian: "ロクリアン",
  blues: "ブルース",
  chromatic: "クロマチック",
};

/**
 * スケールを表すクラス
 */
export class Scale {
  readonly root: NoteName;
  readonly type: ScaleType;

  constructor(root: NoteName, type: ScaleType) {
    this.root = root;
    this.type = type;
  }

  /**
   * スケールに含まれる音名
   */
  get notes(): NoteName[] {
    const rootIndex = NOTE_NAMES.indexOf(this.root);
    const pattern = SCALE_PATTERNS[this.type];

    return pattern.map((interval) => {
      const noteIndex = (rootIndex + interval) % 12;
      return NOTE_NAMES[noteIndex];
    });
  }

  /**
   * 指定したオクターブ範囲の音を取得
   */
  getNotesInRange(startOctave: number, endOctave: number): Note[] {
    const notes: Note[] = [];
    const rootIndex = NOTE_NAMES.indexOf(this.root);

    for (let octave = startOctave; octave <= endOctave; octave++) {
      for (const noteName of this.notes) {
        const noteIndex = NOTE_NAMES.indexOf(noteName);
        // ルートより低い音は次のオクターブに含める
        const noteOctave = noteIndex < rootIndex ? octave + 1 : octave;

        // オクターブ範囲内かチェック
        if (noteOctave >= startOctave && noteOctave <= endOctave) {
          notes.push(new Note(noteName, noteOctave));
        }
      }
    }

    // 周波数でソート
    return notes.sort((a, b) => a.frequency - b.frequency);
  }

  /**
   * ある音がスケールに含まれるか判定
   */
  contains(note: Note | NoteName): boolean {
    const noteName = note instanceof Note ? note.name : note;
    return this.notes.includes(noteName);
  }

  /**
   * スケール内で次の音を取得（上行）
   */
  getNextNote(note: Note): Note {
    // 次の半音から探索
    for (let i = 1; i <= 12; i++) {
      const nextNote = Note.fromMidi(note.midiNumber + i);
      if (this.contains(nextNote)) {
        return nextNote;
      }
    }
    return note;
  }

  /**
   * スケール内で前の音を取得（下行）
   */
  getPrevNote(note: Note): Note {
    // 前の半音から探索
    for (let i = 1; i <= 12; i++) {
      const prevNote = Note.fromMidi(note.midiNumber - i);
      if (this.contains(prevNote)) {
        return prevNote;
      }
    }
    return note;
  }

  /**
   * スケールの度数名を取得
   */
  getDegreeNames(): string[] {
    const degreeNames: { [key: number]: string } = {
      0: "1",
      1: "b2",
      2: "2",
      3: "b3",
      4: "3",
      5: "4",
      6: "b5",
      7: "5",
      8: "b6",
      9: "6",
      10: "b7",
      11: "7",
    };

    return SCALE_PATTERNS[this.type].map((interval) => degreeNames[interval]);
  }
}
