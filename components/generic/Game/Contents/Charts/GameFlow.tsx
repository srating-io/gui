'use client';

import { ChartDivergingArea } from '@/components/generic/Chart';
import WinProbability from './WinProbability';
import { Typography } from '@esmalley/react-material-ui';

export type GameFlowRow = {
  time: string;
  /** Home score minus away score. Positive means the home side is ahead. */
  margin: number;
  /** Our live prediction at this reading, or null where there was none. */
  prediction_id: string | null;
};

/**
 * The two readings a finished or running game is actually about, on one clock.
 *
 * The scoreboard says who won. What it does not say is whether the game was ever in doubt, and
 * those are different questions - a six point win that was a nineteen point lead with eight
 * minutes left is not the same game as a six point win that was level throughout. The margin
 * panel answers the second question, and the win probability panel answers it again with our own
 * prediction at the time, which also knows how good the teams are and how long was left.
 *
 * They are stacked rather than overlaid because they are different measures - points and a
 * percentage - and putting a percentage on a second y axis beside points would invent a
 * correspondence between the two scales that nothing in the data supports. Stacked on a shared
 * clock, a reader can still drop a vertical line through both.
 */
const GameFlow = (
  {
    game_id,
    rows,
    homeColor,
    awayColor,
    homeName,
    awayName,
  }:
  {
    game_id: string;
    rows: GameFlowRow[];
    homeColor: string;
    awayColor: string;
    homeName: string;
    awayName: string;
  },
) => {
  return (
    <div>
      <WinProbability
        game_id = {game_id}
        rows = {rows}
        homeColor = {homeColor}
        awayColor = {awayColor}
        homeName = {homeName}
        awayName = {awayName}
      />
      <Typography type = 'body1' style = {{ textAlign: 'left', padding: '10px 10px 0px 10px' }}>Scoring margin</Typography>
      <ChartDivergingArea
        rows = {rows}
        dataKey = 'margin'
        xAxisDataKey = 'time'
        positiveColor = {homeColor}
        negativeColor = {awayColor}
        positiveLabel = {homeName}
        negativeLabel = {awayName}
        yAxisLabel = 'Margin'
      />
    </div>
  );
};

export default GameFlow;
