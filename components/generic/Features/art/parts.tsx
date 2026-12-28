'use client';

import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * The pieces the pictures are built from. They are pictures: nothing here can be clicked, and each one
 * makes a single point. The real thing is one click away, on the page the button opens.
 */

export type Tone = 'good' | 'bad' | 'plain';

const useTone = () => {
  const theme = useTheme();

  return (tone: Tone = 'plain'): string => ({
    good: theme.success[theme.mode === 'dark' ? 'main' : 'dark'],
    bad: theme.error.main,
    plain: theme.text.primary,
  }[tone]);
};

/** The white card on the stage. `note` says where the numbers are from. */
export const Card = ({ title, note, children }: { title?: string; note?: string; children: React.ReactNode }) => {
  const theme = useTheme();

  return (
    <Paper style = {{ width: '100%', maxWidth: 380, padding: 18, borderRadius: 12, boxSizing: 'border-box' }}>
      {title ? <Typography type = 'subtitle1' style = {{ color: theme.text.primary, fontWeight: 600, marginBottom: 10 }}>{title}</Typography> : ''}
      {children}
      {note ? <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary, marginTop: 12 }}>{note}</Typography> : ''}
    </Paper>
  );
};

export type Row = { label: string; detail?: string; value?: string; tone?: Tone; lead?: string };

/** A short list with one thing to notice on each line. */
export const Rows = ({ rows }: { rows: Row[] }) => {
  const theme = useTheme();
  const getTone = useTone();

  return (
    <div>
      {rows.map((row, i) => (
        <div
          key = {row.label}
          style = {{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '9px 0px',
            borderTop: i ? `1px solid ${theme.mode === 'dark' ? theme.grey[800] : theme.grey[300]}` : 'none',
          }}
        >
          {row.lead ? <Typography type = 'body1' style = {{ color: theme.text.secondary, width: 20, flexShrink: 0 }}>{row.lead}</Typography> : ''}
          <div style = {{ flex: 1, minWidth: 0 }}>
            <Typography type = 'body1' style = {{ color: theme.text.primary }}>{row.label}</Typography>
            {row.detail ? <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary }}>{row.detail}</Typography> : ''}
          </div>
          {row.value ? <Typography type = 'body1' style = {{ color: getTone(row.tone), fontWeight: 700, whiteSpace: 'nowrap' }}>{row.value}</Typography> : ''}
        </div>
      ))}
    </div>
  );
};

/** One number big enough to read from across the room. */
export const Big = ({ value, label, tone = 'plain' }: { value: string; label: string; tone?: Tone }) => {
  const theme = useTheme();
  const getTone = useTone();

  return (
    <div style = {{ textAlign: 'center', padding: '6px 0px' }}>
      <div style = {{ fontFamily: 'inherit', fontSize: 60, fontWeight: 700, lineHeight: 1.1, color: getTone(tone) }}>{value}</div>
      <Typography type = 'body1' style = {{ color: theme.text.secondary, marginTop: 4 }}>{label}</Typography>
    </div>
  );
};

/** Bars that share one scale. `share` is 0 to 1. */
export const Bars = ({ bars, color }: { bars: { label: string; value: string; share: number }[]; color: string }) => {
  const theme = useTheme();

  return (
    <div>
      {bars.map((bar) => (
        <div key = {bar.label} style = {{ margin: '0px 0px 12px 0px' }}>
          <div style = {{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Typography type = 'body2' style = {{ color: theme.text.primary }}>{bar.label}</Typography>
            <Typography type = 'body2' style = {{ color: theme.text.primary, fontWeight: 700 }}>{bar.value}</Typography>
          </div>
          <div style = {{ height: 10, borderRadius: 5, backgroundColor: theme.mode === 'dark' ? theme.grey[800] : theme.grey[300] }}>
            <div style = {{ width: `${bar.share * 100}%`, height: '100%', borderRadius: 5, backgroundColor: color }} />
          </div>
        </div>
      ))}
    </div>
  );
};

/** Two sides and what each has, the better one in green. */
export const Versus = ({ left, right, rows }: { left: string; right: string; rows: { label: string; left: string; right: string; better: 'left' | 'right' }[] }) => {
  const theme = useTheme();
  const getTone = useTone();

  const getCell = (text: string, better: boolean, textAlign: 'left' | 'right') => (
    <Typography type = 'body1' style = {{ flex: 1, textAlign, fontWeight: better ? 700 : 400, color: better ? getTone('good') : theme.text.secondary }}>{text}</Typography>
  );

  return (
    <div>
      <div style = {{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <Typography type = 'subtitle1' style = {{ color: theme.text.primary, fontWeight: 700 }}>{left}</Typography>
        <Typography type = 'subtitle1' style = {{ color: theme.text.primary, fontWeight: 700 }}>{right}</Typography>
      </div>
      {rows.map((row) => (
        <div key = {row.label} style = {{ display: 'flex', alignItems: 'center', padding: '7px 0px' }}>
          {getCell(row.left, row.better === 'left', 'left')}
          <Typography type = 'body2' style = {{ color: theme.text.secondary, textAlign: 'center' }}>{row.label}</Typography>
          {getCell(row.right, row.better === 'right', 'right')}
        </div>
      ))}
    </div>
  );
};

export const Chips = ({ labels }: { labels: string[] }) => {
  const theme = useTheme();

  return (
    <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
      {labels.map((label) => (
        <span key = {label} style = {{ padding: '8px 16px', borderRadius: 20, border: `1px solid ${theme.grey[500]}` }}>
          <Typography type = 'body1' style = {{ color: theme.text.primary }}>{label}</Typography>
        </span>
      ))}
    </div>
  );
};

/** A line, or an area either side of zero, with no axes: the shape is the point. */
export const Line = ({ values, color, below }: { values: number[]; color: string; below?: string }) => {
  const width = 340;
  const height = 110;
  const max = Math.max(...values);
  const min = Math.min(...values, below ? 0 : Infinity);
  const x = (i: number) => (i / (values.length - 1)) * width;
  const y = (value: number) => 4 + ((max - value) / (max - min)) * (height - 8);

  const getPath = (points: number[]) => points.map((value, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join(' ');
  const getArea = (points: number[]) => `${getPath(points)} L${width} ${y(0).toFixed(1)} L0 ${y(0).toFixed(1)} Z`;

  return (
    <svg viewBox = {`0 0 ${width} ${height}`} aria-hidden = 'true' style = {{ display: 'block', width: '100%', height: 'auto' }}>
      {below ?
        <>
          <path d = {getArea(values.map((value) => Math.max(value, 0)))} fill = {color} />
          <path d = {getArea(values.map((value) => Math.min(value, 0)))} fill = {below} />
        </> :
        <path d = {getPath(values)} fill = 'none' stroke = {color} strokeWidth = {4} strokeLinejoin = 'round' strokeLinecap = 'round' />}
    </svg>
  );
};
