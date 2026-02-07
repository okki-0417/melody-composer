import type { Note } from "./model/note";

/**
 * Web Audio APIを使用して音を再生するクラス
 */
export class SoundPlayer {
  private audioContext: AudioContext | null = null;

  /**
   * AudioContextを再開（ユーザーインタラクション後に呼び出す）
   */
  async resume(): Promise<void> {
    const ctx = this.getContext();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
  }

  /**
   * 単音を再生
   */
  playNote(note: Note, duration: number = 0.5, volume: number = 0.3): void {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const oscillator = ctx.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(note.frequency, now);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  /**
   * 複数の音を同時に再生（コード用）
   */
  playChord(notes: Note[], duration: number = 1.0, volume: number = 0.2): void {
    const noteVolume = volume / Math.sqrt(notes.length);
    for (const note of notes) {
      this.playNote(note, duration, noteVolume);
    }
  }

  /**
   * 複数の音を順番に再生（アルペジオ用）
   */
  playArpeggio(
    notes: Note[],
    noteDuration: number = 0.3,
    interval: number = 0.15,
    volume: number = 0.3,
  ): void {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    notes.forEach((note, index) => {
      const startTime = now + index * interval;

      const oscillator = ctx.createOscillator();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(note.frequency, startTime);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        startTime + noteDuration,
      );

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(startTime);
      oscillator.stop(startTime + noteDuration);
    });
  }

  /**
   * AudioContextを取得（遅延初期化）
   */
  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }
}
