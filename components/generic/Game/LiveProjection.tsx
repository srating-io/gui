'use client';

import WinBar, { SideSwatch } from '@/components/generic/Game/WinBar';
import General from '@/components/helpers/General';
import HelperGame from '@/components/helpers/Game';
import { Color } from '@esmalley/ts-utils';
import { Divider, Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * Where we have the game now against where we had it before it started. Expects a game that has a live prediction.
 * Compact is for a tile that already names the teams and says which color is whose.
 */
const LiveProjection = ({ game, compact = false }: { game; compact?: boolean; }) => {
  const theme = useTheme();
  const Game = new HelperGame({ game });
  const { prediction, prediction_live } = game;
  const pregamePercentage = 100 * prediction.away_percentage;

  const getSide = (side: 'away' | 'home') => {
    const percentage = prediction_live[`${side}_percentage`];

    return (
      <div style = {{ flex: 1, minWidth: 0, textAlign: side === 'away' ? 'left' : 'right' }}>
        {
          compact ? '' :
            <div style = {{ display: 'flex', alignItems: 'center', gap: 7, flexDirection: side === 'away' ? 'row' : 'row-reverse' }}>
              <SideSwatch game = {game} side = {side} />
              <Typography type = 'caption' style = {{ color: theme.text.secondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{Game.getTeamName(side)}</Typography>
            </div>
        }
        <Typography
          type = 'body1'
          style = {{
            fontSize: compact ? 20 : 30,
            lineHeight: 1.2,
            fontWeight: theme.mode === 'light' ? 700 : 400,
            color: Color.lerpColor(General.getWorstColor(), General.getBestColor(), percentage),
          }}
        >
          {(percentage * 100).toFixed(0)}%
        </Typography>
      </div>
    );
  };

  const getScores = (label: React.JSX.Element, { away_score, home_score }, style: React.CSSProperties) => {
    return (
      <div style = {{ display: 'flex', alignItems: 'baseline', padding: '4px 0px' }}>
        <Typography type = 'body2' style = {{ flex: 1, ...style }}>{away_score}</Typography>
        {label}
        <Typography type = 'body2' style = {{ flex: 1, textAlign: 'right', ...style }}>{home_score}</Typography>
      </div>
    );
  };

  return (
    <>
      <div style = {{ display: 'flex', alignItems: 'flex-end' }}>
        {getSide('away')}
        <Typography type = 'body2' style = {{ color: theme.info.light, padding: `0px 10px ${compact ? 2 : 7}px 10px` }}>Live win %</Typography>
        {getSide('home')}
      </div>
      {/* shifted back by the same share of its own width, so it sits over the marker and never leaves the card */}
      <Typography
        type = 'caption'
        style = {{ color: theme.text.secondary, width: 'max-content', marginTop: 4, position: 'relative', left: `${pregamePercentage}%`, transform: `translateX(-${pregamePercentage}%)` }}
      >
        Pre-game {Game.getPregameFavorite()}
      </Typography>
      <WinBar game = {game} height = {12} markerWidth = {12} />
      {
        prediction_live.home_score !== null ?
          <>
            {compact ? <div style = {{ height: 8 }} /> : <Divider style = {{ margin: '14px 0px 6px 0px', borderColor: theme.mode === 'dark' ? theme.grey[800] : theme.grey[300] }} />}
            {getScores(<Typography type = 'body2' style = {{ color: theme.info.light }}>Projected final</Typography>, prediction_live, { fontSize: 20 })}
            {getScores(<Typography type = 'caption' style = {{ color: theme.text.secondary }}>Pre-game</Typography>, prediction, { color: theme.text.secondary })}
          </>
          : ''
      }
    </>
  );
};

export default LiveProjection;
