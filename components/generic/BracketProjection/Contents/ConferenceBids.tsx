'use client';

import { useState } from 'react';
import { Chip, useTheme } from '@esmalley/react-material-ui';

export type ConferenceBid = { conference_id: string; name: string; bids: number; };

/**
 * Bids per conference, as chips that pick one out in the seed list below. The one bid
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

  // neutral outline, so the blue counts are what stands out
  const outline: React.CSSProperties = {
    color: theme.text.primary,
    border: `1px solid ${theme.grey[theme.mode === 'light' ? 400 : 700]}`,
  };

  const getChip = ({ conference_id, name, bids }: ConferenceBid) => {
    const active = selected === conference_id;

    return (
      <Chip
        key = {conference_id}
        title = {name}
        value = {conference_id}
        count = {bids}
        square
        filled = {active}
        style = {active ? {} : outline}
        onClick = {() => onSelect(active ? null : conference_id)}
      />
    );
  };

  const handleToggle = () => {
    // folding them away would leave a highlight with nothing on screen to turn it off
    if (showAll && single.some(({ conference_id }) => conference_id === selected)) {
      onSelect(null);
    }
    setShowAll(!showAll);
  };

  return (
    <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
      {multiple.map(getChip)}
      {showAll ? single.map(getChip) : ''}
      {single.length ? (
        <Chip title = {showAll ? 'Show fewer' : `+${single.length} with one bid`} value = 'toggle' square style = {outline} onClick = {handleToggle} />
      ) : ''}
    </div>
  );
};

export default ConferenceBids;
