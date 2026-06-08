import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThemeConfig } from '../themeConfig';

type Props = {
  config: ThemeConfig;
  startFrame: number;
  endFrame: number;
};

// iMessage-style three-dot typing indicator
export const TypingBubble: React.FC<Props> = ({ config, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  const duration = endFrame - startFrame;

  const appear = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 180 } });
  const disappear = interpolate(localFrame, [duration - 8, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const opacity = Math.min(appear, disappear);

  if (frame < startFrame || frame >= endFrame) return null;

  const dotScale = (delay: number) =>
    0.6 +
    0.4 *
      Math.abs(
        Math.sin(((localFrame - delay) / fps) * Math.PI * 2.2)
      );

  return (
    <div
      style={{
        alignSelf: 'flex-start',
        background: config.themBubbleBg,
        borderRadius: config.bubbleRadius,
        padding: '16px 22px',
        display: 'flex',
        gap: 10,
        opacity,
        transform: `scale(${opacity})`,
        transformOrigin: 'bottom left',
        marginBottom: 8,
      }}
    >
      {[0, 5, 10].map((delay, i) => (
        <div
          key={i}
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: '#8e8e93',
            transform: `scale(${dotScale(delay)})`,
          }}
        />
      ))}
    </div>
  );
};
