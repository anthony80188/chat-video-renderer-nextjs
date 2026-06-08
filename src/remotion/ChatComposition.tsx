import React, { useRef } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Header } from './components/Header';
import { MessageBubble } from './components/MessageBubble';
import { TypingBubble } from './components/TypingBubble';
import { Wallpaper } from './components/Wallpaper';
import { THEME_CONFIGS } from './themeConfig';
import { computeTimings } from './timing';
import { ChatProps } from './types';

const HEADER_H = 120;
const PADDING = 32;

export const ChatComposition: React.FC<ChatProps> = ({
  messages,
  theme,
  contactName,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const config = THEME_CONFIGS[theme];
  const timings = computeTimings(messages, theme);

  // Measure bubble heights to drive auto-scroll translateY
  // We estimate ~80px per line + 52px padding; close enough for layout
  const estimatedBubbleH = (text: string) =>
    Math.ceil(text.length / 28) * (config.fontSize * 1.45) + 52;

  // Accumulate positions from top
  let stackH = 0;
  const bubblePositions: number[] = [];
  for (const msg of messages) {
    bubblePositions.push(stackH);
    stackH += estimatedBubbleH(msg.text) + 20;
    // add typing bubble height for iMessage 'them' messages
    if (theme === 'imessage' && msg.from === 'them') {
      stackH += 64; // typing bubble
    }
  }

  // Visible area below header
  const viewH = height - HEADER_H - PADDING * 2;

  // As each bubble becomes visible, scroll so newest stays near bottom
  const targetY = () => {
    // Find the last visible bubble
    let lastVisible = -1;
    for (let i = 0; i < messages.length; i++) {
      if (frame >= timings[i].bubbleStart) lastVisible = i;
    }
    if (lastVisible < 0) return 0;

    const lastBottom = bubblePositions[lastVisible] + estimatedBubbleH(messages[lastVisible].text);
    const overflow = lastBottom - viewH;
    return overflow > 0 ? -overflow : 0;
  };

  const scrollY = targetY();

  // Smooth the scroll with interpolation from previous frame value
  // (Remotion renders frames independently so we use a simple spring approximation
  //  by lerp-ing scroll based on the bubbleStart frame)
  const lastVisibleIdx = messages.reduce(
    (acc, _, i) => (frame >= timings[i].bubbleStart ? i : acc),
    -1
  );

  const scrollStart = lastVisibleIdx >= 0 ? timings[lastVisibleIdx].bubbleStart : 0;
  const animatedScroll = interpolate(frame, [scrollStart, scrollStart + 20], [
    lastVisibleIdx > 0
      ? (() => {
          const prevBottom =
            bubblePositions[lastVisibleIdx - 1] +
            estimatedBubbleH(messages[lastVisibleIdx - 1]?.text ?? '');
          const prevOverflow = prevBottom - viewH;
          return prevOverflow > 0 ? -prevOverflow : 0;
        })()
      : 0,
    scrollY,
  ], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Is a 'them' message currently in its typing window?
  const activeTypingIdx = messages.findIndex(
    (m, i) => m.from === 'them' && frame >= timings[i].typingStart && frame < timings[i].bubbleStart
  );

  return (
    <AbsoluteFill style={{ background: config.bg, fontFamily: config.fontFamily }}>
      {config.wallpaper && <Wallpaper width={width} height={height} />}

      <Header
        config={config}
        contactName={contactName}
        messages={messages}
        timings={timings}
      />

      {/* Message list container */}
      <div
        style={{
          position: 'absolute',
          top: HEADER_H,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: PADDING,
            right: PADDING,
            top: PADDING,
            transform: `translateY(${animatedScroll}px)`,
          }}
        >
          {messages.map((msg, i) => {
            const isLastInGroup =
              i === messages.length - 1 || messages[i + 1].from !== msg.from;

            return (
              <React.Fragment key={i}>
                {/* iMessage typing bubble before 'them' message */}
                {theme === 'imessage' && msg.from === 'them' && (
                  <TypingBubble
                    config={config}
                    startFrame={timings[i].typingStart}
                    endFrame={timings[i].bubbleStart}
                  />
                )}

                <MessageBubble
                  message={msg}
                  config={config}
                  startFrame={timings[i].bubbleStart}
                  isLastInGroup={isLastInGroup}
                  isLast={i === messages.length - 1}
                  showDelivered={
                    config.showDelivered &&
                    msg.from === 'me' &&
                    i === messages.length - 1
                  }
                />
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
