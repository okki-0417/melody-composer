import { useEffect, useState } from "react";
import { Note } from "../model/note";
import type { SoundPlayer } from "../soundPlayer";

const STORAGE_KEY = "melody-generator-notes";

type Props = {
  scaleNotes: Note[];
  barCount: number;
  stepsPerBar?: number;
  soundPlayer: SoundPlayer;
};

// ノートの位置を表す型
type NotePosition = {
  noteIndex: number; // scaleNotes内のインデックス
  step: number; // 何ステップ目か
};

export function PianoRoll({
  scaleNotes,
  barCount,
  stepsPerBar = 4,
  soundPlayer,
}: Props) {
  const [notes, setNotes] = useState<NotePosition[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    try {
      return JSON.parse(saved) as NotePosition[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const totalSteps = barCount * stepsPerBar;
  // 高い音を上に表示するため逆順
  const reversedNotes = [...scaleNotes].reverse();

  const toggleNote = async (noteIndex: number, step: number, note: Note) => {
    const existingIndex = notes.findIndex(
      (n) => n.noteIndex === noteIndex && n.step === step,
    );

    if (existingIndex >= 0) {
      // 既存のノートを削除
      setNotes(notes.filter((_, i) => i !== existingIndex));
    } else {
      // 新しいノートを追加
      setNotes([...notes, { noteIndex, step }]);
      // 音を鳴らす
      await soundPlayer.resume();
      soundPlayer.playNote(note, 0.3);
    }
  };

  const hasNote = (noteIndex: number, step: number) => {
    return notes.some((n) => n.noteIndex === noteIndex && n.step === step);
  };

  const playMelody = async () => {
    await soundPlayer.resume();
    const stepDuration = 200; // ms per step

    for (let step = 0; step < totalSteps; step++) {
      const notesAtStep = notes.filter((n) => n.step === step);
      for (const n of notesAtStep) {
        const note = scaleNotes[n.noteIndex];
        soundPlayer.playNote(note, 0.25);
      }
      await new Promise((resolve) => setTimeout(resolve, stepDuration));
    }
  };

  const clearAll = () => {
    setNotes([]);
  };

  return (
    <div className="piano-roll-container">
      <div className="piano-roll">
        <div className="piano-roll-labels">
          {reversedNotes.map((note, i) => (
            <div key={i} className="piano-roll-label">
              {note.toString()}
            </div>
          ))}
        </div>
        <div className="piano-roll-grid">
          {reversedNotes.map((note, rowIndex) => {
            const actualNoteIndex = scaleNotes.length - 1 - rowIndex;
            return (
              <div key={rowIndex} className="piano-roll-row">
                {Array.from({ length: totalSteps }).map((_, step) => {
                  const isBarStart = step % stepsPerBar === 0;
                  const active = hasNote(actualNoteIndex, step);
                  return (
                    <div
                      key={step}
                      className={`piano-roll-cell ${isBarStart ? "bar-start" : ""} ${active ? "active" : ""}`}
                      onClick={() => toggleNote(actualNoteIndex, step, note)}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="piano-roll-actions">
        <button className="play-all-btn" onClick={playMelody}>
          メロディー再生
        </button>
        <button className="clear-btn" onClick={clearAll}>
          クリア
        </button>
      </div>
    </div>
  );
}
