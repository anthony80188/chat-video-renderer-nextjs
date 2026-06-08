export type MessageItem = {
  from: 'me' | 'them';
  text: string;
};

export type Theme = 'imessage' | 'telegram';

export type ChatProps = {
  messages: MessageItem[];
  theme: Theme;
  contactName: string;
};
