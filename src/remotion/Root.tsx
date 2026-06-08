import React from 'react';
import { Composition, staticFile } from 'remotion';
import { ChatComposition } from './ChatComposition';
import { computeTimings, totalFrames } from './timing';
import { ChatProps } from './types';

const DEFAULT_MESSAGES: ChatProps['messages'] = [
  { from: 'them', text: 'Hey! Did you watch the game last night?' },
  { from: 'me', text: 'Yes!! That last-minute goal was insane 🔥' },
  { from: 'them', text: 'I literally screamed, my neighbors must hate me lol' },
  { from: 'me', text: 'Same honestly 😂 are you watching the next one?' },
  { from: 'them', text: 'Obviously. My place, bring chips?' },
  { from: 'me', text: 'Deal. See you Saturday 🙌' },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ChatAnimation-iMessage"
        component={ChatComposition}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          messages: DEFAULT_MESSAGES,
          theme: 'imessage' as const,
          contactName: 'Alex',
        }}
        calculateMetadata={({ props }) => {
          const timings = computeTimings(props.messages, props.theme);
          return { durationInFrames: totalFrames(timings) };
        }}
      />

      <Composition
        id="ChatAnimation-Telegram"
        component={ChatComposition}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          messages: DEFAULT_MESSAGES,
          theme: 'telegram' as const,
          contactName: 'Alex',
        }}
        calculateMetadata={({ props }) => {
          const timings = computeTimings(props.messages, props.theme);
          return { durationInFrames: totalFrames(timings) };
        }}
      />
    </>
  );
};
