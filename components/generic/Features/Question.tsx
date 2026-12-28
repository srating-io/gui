'use client';

import { Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

import { getColumns, getMaxWidth } from '../Home/ContentsWrapper';
import Heading from './Heading';

/**
 * One question a feature answers: the question, a short answer, then the thing itself. The words are
 * in the server html; anything drawn below goes in a `Panel`, which waits until it is scrolled to.
 */
const Question = (
  { title, body, children }:
  { title: string; body: React.ReactNode; children?: React.ReactNode },
) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  return (
    <section style = {{ width: '100%', maxWidth: getMaxWidth(), margin: '0px auto', padding: '32px 8px 0px 8px' }}>
      <Heading level = {2}>{title}</Heading>
      <Typography type = 'body1' style = {{ color: theme.text.secondary, maxWidth: 700, margin: '0px 0px 14px 0px' }}>{body}</Typography>
      {children ?
        <div style = {{ display: 'grid', gridTemplateColumns: `repeat(${getColumns(width)}, minmax(0, 1fr))`, gap: 10, alignItems: 'start' }}>{children}</div> :
        ''}
    </section>
  );
};

export default Question;
