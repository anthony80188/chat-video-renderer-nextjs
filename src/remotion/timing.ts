import { MessageItem } from './types';

const FPS = 30;

// chars-per-second typing speed for the "they're typing" illusion
const TYPING_CPS = 18;
const READ_PAUSE_S = 0.6; // pause after bubble appears before next starts
const TYPING_BUBBLE_S = 1.2; // iMessage typing bubble duration
const MIN_TYPING_S = 0.4;

export type MessageTiming = {
  /** frame the typing indicator / pre-delay starts */
  typingStart: number;
  /** frame the bubble pops in */
  bubbleStart: number;
  /** frame this message "ends" (next one can start after read pause) */
  end: number;
};

export function computeTimings(messages: MessageItem[], theme: 'imessage' | 'telegram'): MessageTiming[] {
  const timings: MessageTiming[] = [];
  let cursor = 0; // current frame

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const typingSeconds = Math.max(MIN_TYPING_S, msg.text.length / TYPING_CPS);
    const typingFrames = Math.round(typingSeconds * FPS);
    const readFrames = Math.round(READ_PAUSE_S * FPS);

    if (theme === 'imessage' && msg.from === 'them') {
      const indicatorFrames = Math.round(TYPING_BUBBLE_S * FPS);
      timings.push({
        typingStart: cursor,
        bubbleStart: cursor + indicatorFrames,
        end: cursor + indicatorFrames + typingFrames + readFrames,
      });
      cursor += indicatorFrames + typingFrames + readFrames;
    } else {
      // telegram: typing shown in header, no extra pre-delay per bubble
      timings.push({
        typingStart: cursor,
        bubbleStart: cursor + typingFrames,
        end: cursor + typingFrames + readFrames,
      });
      cursor += typingFrames + readFrames;
    }
  }

  return timings;
}

export function totalFrames(timings: MessageTiming[]): number {
  if (timings.length === 0) return FPS * 2;
  return timings[timings.length - 1].end + FPS; // 1s tail
}
