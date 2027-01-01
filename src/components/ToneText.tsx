import { parsePinyinTokens } from '../utils/pinyin';

interface ToneTextProps {
  text: string;
  className?: string;
}

export function ToneText({ text, className = '' }: ToneTextProps) {
  const tokens = parsePinyinTokens(text);
  return (
    <span className={`tone-text ${className}`}>
      {tokens.map((tok, i) =>
        /^\s+$/.test(tok.text) || /^[，。！？、,.!?…—\-'"’“”():;]+$/.test(tok.text) ? (
          <span key={i}>{tok.text}</span>
        ) : (
          <span key={i} className={`tone-${tok.tone}`}>
            {tok.text}
          </span>
        )
      )}
    </span>
  );
}
