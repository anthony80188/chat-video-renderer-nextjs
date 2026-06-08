import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThemeConfig } from '../themeConfig';
import { MessageItem } from '../types';

type Props = {
  message: MessageItem;
  config: ThemeConfig;
  startFrame: number;
  isLastInGroup: boolean;
  isLast: boolean;
  showDelivered: boolean;
};

function formatTime() {
  const now = new Date();
  return `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const TIME_LABEL = formatTime();

// Telegram tail SVG (right side for 'me', left for 'them')
const Tail: React.FC<{ color: string; side: 'left' | 'right' }> = ({ color, side }) => (
  <svg
    width={14}
    height={18}
    viewBox="0 0 14 18"
    style={{
      position: 'absolute',
      bottom: 0,
      ...(side === 'right' ? { right: -13 } : { left: -13, transform: 'scaleX(-1)' }),
    }}
  >
    <path d="M0 18 Q14 18 14 0 L14 18 Z" fill={color} />
  </svg>
);

export const MessageBubble: React.FC<Props> = ({
  message,
  config,
  startFrame,
  isLastInGroup,
  isLast,
  showDelivered,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  const isMe = message.from === 'me';

  const scale = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.8 },
    from: 0.5,
    to: 1,
  });

  const opacity = interpolate(localFrame, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (frame < startFrame) return null;

  const bubbleBg = isMe ? config.meBubbleBg : config.themBubbleBg;
  const bubbleText = isMe ? config.meBubbleText : config.themBubbleText;

  // Delivered label opacity — fades in 10 frames after bubble appears, only if showDelivered
  const deliveredOpacity =
    isLast && isMe && config.showDelivered
      ? interpolate(localFrame, [10, 20], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Checkmarks: shown after bubble appears; blue = "read" after a short delay
  const checkColor = isMe
    ? interpolate(localFrame, [20, 35], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isMe ? 'flex-end' : 'flex-start',
        marginBottom: isLastInGroup ? 16 : 4,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: isMe ? 'bottom right' : 'bottom left',
      }}
    >
      <div style={{ position: 'relative', maxWidth: '72%' }}>
        <div
          style={{
            background: bubbleBg,
            color: bubbleText,
            borderRadius: config.bubbleRadius,
            padding: config.showTimestamp ? '14px 80px 14px 18px' : '14px 18px',
            fontSize: config.fontSize,
            fontFamily: config.fontFamily,
            lineHeight: 1.45,
            wordBreak: 'break-word',
            position: 'relative',
          }}
        >
          {message.text}

          {config.showTimestamp && (
            <span
              style={{
                position: 'absolute',
                bottom: 8,
                right: isMe ? 10 : 10,
                fontSize: 18,
                opacity: 0.65,
                color: bubbleText,
                fontFamily: config.fontFamily,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                whiteSpace: 'nowrap',
              }}
            >
              {TIME_LABEL}
              {isMe && config.showCheckmarks && (
                <span
                  style={{
                    color: `rgb(${Math.round(checkColor * 100 + 155)}, ${Math.round(checkColor * 155 + 100)}, 255)`,
                    fontSize: 18,
                  }}
                >
                  ✓✓
                </span>
              )}
            </span>
          )}
        </div>

        {config.bubbleTail && isLastInGroup && (
          <Tail color={bubbleBg} side={isMe ? 'right' : 'left'} />
        )}
      </div>

      {/* iMessage "Delivered" label */}
      {deliveredOpacity > 0 && (
        <span
          style={{
            fontSize: 20,
            color: '#8e8e93',
            fontFamily: config.fontFamily,
            marginTop: 4,
            opacity: deliveredOpacity,
          }}
        >
          Delivered
        </span>
      )}
    </div>
  );
};
