'use client';

import { useState } from 'react';
import { Style } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';

export type ConferenceBid = { conference_id: string; name: string; bids: number; };

/**
 * Bids per conference, as buttons that pick one out in the seed list below. The one bid
 * conferences start folded, since there are about 25 of them.
 */
const ConferenceBids = (
  { conferences, selected, onSelect }:
  { conferences: ConferenceBid[]; selected: string | null; onSelect: (conference_id: string | null) => void; },
) => {
  const theme = useTheme();
  const [showAll, setShowAll] = useState(false);

  const multiple = conferences.filter(({ bids }) => bids > 1);
  const single = conferences.filter(({ bids }) => bids === 1);

  const getButton = ({ key, name, count, active, onClick }: { key: string; name: string; count?: number; active: boolean; onClick: () => void; }) => {
    const accent = theme.mode === 'light' ? theme.purple[700] : theme.purple[800];

    return (
      <button
        key = {key}
        type = 'button'
        aria-pressed = {active}
        onClick = {onClick}
        className = {Style.getStyleClassName({
          display: 'inline-flex',
          alignItems: 'center',
          height: 32,
          padding: 0,
          overflow: 'hidden',
          font: 'inherit',
          cursor: 'pointer',
          borderRadius: 5,
          border: `1px solid ${active ? accent : theme.grey[theme.mode === 'light' ? 400 : 700]}`,
          backgroundColor: active ? accent : 'transparent',
          color: active ? '#fff' : theme.text.primary,
          '&:hover': active ? {} : { backgroundColor: theme.action.hover },
        })}
      >
        <Typography type = 'body2' style = {{ padding: '0px 10px', color: 'inherit' }}>{name}</Typography>
        {count ? (
          <span
            style = {{
              alignSelf: 'stretch',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 30,
              fontSize: 14,
              fontWeight: 700,
              color: active ? '#fff' : theme.blue[theme.mode === 'light' ? 800 : 300],
              backgroundColor: active ? 'rgba(0, 0, 0, 0.25)' : theme.grey[theme.mode === 'light' ? 300 : 800],
            }}
          >
            {count}
          </span>
        ) : ''}
      </button>
    );
  };

  const getConference = ({ conference_id, name, bids }: ConferenceBid) => getButton({
    key: conference_id,
    name,
    count: bids,
    active: selected === conference_id,
    onClick: () => onSelect(selected === conference_id ? null : conference_id),
  });

  return (
    <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
      {multiple.map(getConference)}
      {showAll ? single.map(getConference) : ''}
      {single.length ? getButton({
        key: 'toggle',
        name: showAll ? 'Show fewer' : `+${single.length} with one bid`,
        active: false,
        onClick: () => {
          // folding them away would leave a highlight with nothing on screen to turn it off
          if (showAll && single.some(({ conference_id }) => conference_id === selected)) {
            onSelect(null);
          }
          setShowAll(!showAll);
        },
      }) : ''}
    </div>
  );
};

export default ConferenceBids;
