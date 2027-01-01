'use client';

import HelperGame from '@/components/helpers/Game';
import { Color } from '@esmalley/ts-utils';
import { useTheme } from '@esmalley/react-material-ui';

type Side = 'away' | 'home';

/** The colors the charts draw with, so a side looks the same everywhere. */
const useSideColor = (game, side: Side): string => {
  const theme = useTheme();
  const colors = new HelperGame({ game }).getColors();

  return Color.getTextColor(colors[`${side}Color`], theme.background.main);
};

/** The square beside a team's name that says which part of the bar is theirs. */
export const SideSwatch = ({ game, side, style = {} }: { game: object; side: Side; style?: React.CSSProperties; }) => {
  const backgroundColor = useSideColor(game, side);

  return (
    <span style = {{
      display: 'inline-block', flex: 'none', width: 10, height: 10, borderRadius: 2, backgroundColor, ...style,
    }} />
  );
};

/** The pointer that marks the pre-game win %, on the bar and in its caption. */
export const PregameMarker = ({ width, style = {} }: { width: number; style?: React.CSSProperties; }) => {
  const theme = useTheme();

  return (
    <span aria-hidden style = {{
      display: 'block', flex: 'none', width, height: width * 0.7, backgroundColor: theme.text.primary, clipPath: 'polygon(0 0, 100% 0, 50% 100%)', ...style,
    }} />
  );
};

/**
 * The live win % as one bar, away side on the left, with a marker where the split was before the game.
 * Expects a game that has a live prediction.
 */
const WinBar = ({ game, height, markerWidth }: { game; height: number; markerWidth: number; }) => {
  const awayColor = useSideColor(game, 'away');
  const homeColor = useSideColor(game, 'home');
  const radius = height / 2;

  return (
    <div aria-hidden>
      <PregameMarker
        width = {markerWidth}
        style = {{ margin: `0px 0px 2px clamp(0px, calc(${100 * game.prediction.away_percentage}% - ${markerWidth / 2}px), calc(100% - ${markerWidth}px))` }}
      />
      <div style = {{ display: 'flex', gap: 2, height }}>
        <div style = {{ width: `${100 * game.prediction_live.away_percentage}%`, backgroundColor: awayColor, borderRadius: `${radius}px 0px 0px ${radius}px` }} />
        <div style = {{ flex: 1, backgroundColor: homeColor, borderRadius: `0px ${radius}px ${radius}px 0px` }} />
      </div>
    </div>
  );
};

export default WinBar;
