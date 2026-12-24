'use client';

import { Dates } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import type { BracketProjectionData } from '../load.server';
import Explainer from '../Explainer';
import Bracket from './Bracket';
import Bubble from './Bubble';
import Field from './Field';

const Client = ({ data, view, path }: { data: BracketProjectionData; view: string; path: string; }) => {
  const theme = useTheme();

  let contents = <Bracket data = {data} path = {path} />;

  if (view === 'bubble') {
    contents = <Bubble data = {data} path = {path} />;
  } else if (view === 'field') {
    contents = <Field data = {data} path = {path} />;
  }

  return (
    <div style = {{ padding: '10px 10px 40px 10px' }}>
      <div style = {{ textAlign: 'center', marginBottom: 10 }}>
        <Typography type = 'h5'>{`${data.season} bracket projection`}</Typography>
        <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
          {`If the season ended on ${Dates.format(Dates.parse(data.date, true), 'F j', true)}`}
        </Typography>
      </div>
      {contents}
      <Explainer number_of_relaxed = {data.projection.relaxed.length} />
    </div>
  );
};

export default Client;
