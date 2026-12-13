'use client';

import React from 'react';
import { Tooltip, useTheme } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import { getQuadTooltip } from '@/components/helpers/Quad';

/** A game's sRating quadrant as a small tag, hardest to easiest from green to grey. */
const QuadTag = ({ game, style }: { game: Team.ResumeGame | null | undefined; style?: React.CSSProperties }) => {
  const theme = useTheme();

  if (!game || !game.quad) {
    return null;
  }

  const colors: {[quad in Team.Quad]: string} = {
    1: theme.success.main,
    2: theme.info.main,
    3: theme.warning.main,
    4: theme.grey[500],
  };

  return (
    <Tooltip text = {getQuadTooltip(game)} position = 'top'>
      <span style = {{
        display: 'inline-block',
        fontSize: 10,
        fontWeight: 600,
        lineHeight: '14px',
        padding: '0px 4px',
        borderRadius: 3,
        border: `1px solid ${colors[game.quad]}`,
        color: colors[game.quad],
        fontStyle: 'normal',
        ...style,
      }}>
        Q{game.quad}
      </span>
    </Tooltip>
  );
};

export default QuadTag;
