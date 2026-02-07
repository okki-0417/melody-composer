import { useEffect, useMemo, useState } from "react";
import { NOTE_NAMES } from "./model/note";
import type { NoteName } from "./model/note";
import { SCALE_PATTERNS, SCALE_DISPLAY_NAMES, Scale } from "./model/scale";
import type { ScaleType } from "./model/scale";
import { Chord } from "./model/chord";
import { SoundPlayer } from "./soundPlayer";
import { PianoRoll } from "./components/PianoRoll";

const DEGREE_LABELS = {
  major: ["I", "II", "III", "IV", "V", "VI", "VII"],
  minor: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
};

export function App() {
  const [root, setRoot] = useState<NoteName>("C");
  const [scaleType, setScaleType] = useState<ScaleType>("major");
  const [chordType, setChordType] = useState<"triad" | "seventh">("triad");
  const [playingChord, setPlayingChord] = useState<number | null>(null);
  const [barCount, setBarCount] = useState(() => {
    const saved = localStorage.getItem("melody-generator-bar-count");
    return saved ? Number(saved) : 4;
  });

  useEffect(() => {
    localStorage.setItem("melody-generator-bar-count", String(barCount));
  }, [barCount]);

  const soundPlayer = useMemo(() => new SoundPlayer(), []);

  const hasDiatonicChords = scaleType === "major" || scaleType === "minor";
  const chords = hasDiatonicChords
    ? chordType === "seventh"
      ? Chord.getDiatonicSeventh(root, scaleType)
      : Chord.getDiatonic(root, scaleType)
    : [];

  // ピアノロール用のスケール音（1オクターブ分）
  const scale = new Scale(root, scaleType);
  const scaleNotes = scale.getNotesInRange(4, 5);

  const handleChordClick = async (chord: Chord, index: number) => {
    await soundPlayer.resume();
    const notes = chord.getNotesAtOctave(4);
    soundPlayer.playChord(notes);
    setPlayingChord(index);
    setTimeout(() => setPlayingChord(null), 500);
  };

  return (
    <div id="app">
      <h1>Melody Generator</h1>

      <div className="controls">
        <div className="control-group">
          <label htmlFor="root-select">キー</label>
          <select
            id="root-select"
            value={root}
            onChange={(e) => setRoot(e.target.value as NoteName)}
          >
            {NOTE_NAMES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="scale-select">スケール</label>
          <select
            id="scale-select"
            value={scaleType}
            onChange={(e) => setScaleType(e.target.value as ScaleType)}
          >
            {(Object.keys(SCALE_PATTERNS) as ScaleType[]).map((s) => (
              <option key={s} value={s}>
                {SCALE_DISPLAY_NAMES[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="chord-type-select">コード</label>
          <select
            id="chord-type-select"
            value={chordType}
            onChange={(e) =>
              setChordType(e.target.value as "triad" | "seventh")
            }
          >
            <option value="triad">三和音</option>
            <option value="seventh">四和音</option>
          </select>
        </div>
      </div>

      <h2>ダイアトニックコード</h2>
      {hasDiatonicChords ? (
        <div className="chord-grid">
          {chords.map((chord, i) => (
            <button
              key={i}
              className={`chord-item ${playingChord === i ? "playing" : ""}`}
              onClick={() => handleChordClick(chord, i)}
            >
              {chord.toString()}
              <span className="degree">{DEGREE_LABELS[scaleType][i]}</span>
            </button>
          ))}
        </div>
      ) : (
        <p style={{ color: "#888" }}>
          メジャーまたはマイナースケールを選択してください
        </p>
      )}

      <h2>メロディー</h2>
      <div className="melody-controls">
        <label htmlFor="bar-count-select">小節数</label>
        <select
          id="bar-count-select"
          value={barCount}
          onChange={(e) => setBarCount(Number(e.target.value))}
        >
          <option value={4}>4</option>
          <option value={8}>8</option>
          <option value={16}>16</option>
          <option value={32}>32</option>
        </select>
      </div>
      <PianoRoll
        scaleNotes={scaleNotes}
        barCount={barCount}
        soundPlayer={soundPlayer}
      />
    </div>
  );
}
