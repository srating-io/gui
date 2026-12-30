'use client';

import { useEffect, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

import { useClientAPI } from '@/components/clientAPI';
import { useAppSelector } from '@/redux/hooks';
import LockedPreview from '@/components/generic/Billing/LockedPreview';
import { ChartTooltip, getChartPalette } from '@/components/generic/Chart';
import { LinearProgress, Typography, useTheme } from '@esmalley/react-material-ui';
import { General, Prediction } from '@srating-io/types';

type PlotRow = {
  time: string;
  /** The home side's chance, 0 to 100, or null for a reading with no prediction. */
  home_win_probability: number | null;
  prediction?: General.Prediction;
};

const plotHeight = 190;

/** Fake, seeded rows for the locked preview; never this game's, since the real ones are paid data. */
const sampleRows: PlotRow[] = (() => {
  const rows: PlotRow[] = [];
  let seed = 11;
  let chance = 60;
  for (let i = 0; i < 120; i++) {
    seed = (seed * 16807) % 2147483647;
    chance = Math.min(95, Math.max(8, chance + (seed / 2147483647 - 0.48) * 12));
    rows.push({ time: `${i}`, home_win_probability: chance });
  }
  return rows;
})();

/**
 * Our win % at every clock reading of the game.
 *
 * Fetched from the browser with the visitor's session. A server component would get the numbers whoever
 * was asking, and put them in a public page.
 */
const WinProbability = (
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
    rows: { time: string; prediction_id: string | null; }[];
    homeColor: string;
    awayColor: string;
    homeName: string;
    awayName: string;
  },
) => {
  const theme = useTheme();
  const palette = getChartPalette(theme);
  const isValidSession = useAppSelector((state) => state.userReducer.isValidSession);
  const gamePrediction = useAppSelector((state) => state.gameReducer.gamePrediction);

  const [predictions, setPredictions] = useState<General.Predictions | null>(null);
  const [failed, setFailed] = useState(false);

  // a new clock reading brings a prediction this has not loaded yet
  const linked = rows.filter((row) => row.prediction_id).length;

  useEffect(() => {
    if (!isValidSession || !linked) {
      return undefined;
    }

    let stale = false;

    useClientAPI({
      class: 'prediction',
      function: 'getLivePredictions',
      arguments: { game_id },
    }).then((response: Prediction.getLivePredictionsResults) => {
      if (stale) {
        return;
      }

      if (!response || 'error' in response) {
        setFailed(true);
        return;
      }

      setFailed(false);
      setPredictions(response);
    });

    return () => {
      stale = true;
    };
  }, [isValidSession, game_id, linked]);

  // a game played before live predictions were saved
  if (!linked) {
    return null;
  }

  // "Michigan 71%, 78-70": the side we favor always leads the projected score, so its points come first
  const describe = (prediction: General.Prediction) => {
    const { home_percentage, away_percentage, home_score, away_score } = prediction;
    const homeFavored = +home_percentage > +away_percentage;
    const favorite = `${homeFavored ? homeName : awayName} ${Math.round(100 * (homeFavored ? home_percentage : away_percentage))}%`;

    if (home_score === null || away_score === null) {
      return favorite;
    }

    return `${favorite}, ${homeFavored ? `${home_score}-${away_score}` : `${away_score}-${home_score}`}`;
  };

  const getPlot = (plotRows: PlotRow[]) => {
    const probabilities = plotRows
      .map((row) => row.home_win_probability)
      .filter((value): value is number => value !== null);

    // the fill runs between the line and the coin flip, so the shape reaches from the furthest the
    // line strayed on one side to the furthest on the other, with 50 always inside it. The gradient
    // is painted across that shape's box rather than the plot's, so the stop goes where 50 falls in
    // it - otherwise the colors swap somewhere other than the halfway line
    const probabilityMax = Math.max(50, ...probabilities);
    const probabilityMin = Math.min(50, ...probabilities);
    const probabilityOffset = probabilityMax === probabilityMin ?
      0.5 :
      (probabilityMax - 50) / (probabilityMax - probabilityMin);

    return (
      <div>
        <div style = {{ height: plotHeight, padding: '0px 5px' }}>
          <ResponsiveContainer width = '100%' height = '100%'>
            <AreaChart data = {plotRows} margin = {{ top: 6, right: 10, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id = 'game-flow-win-probability' x1 = '0' y1 = '0' x2 = '0' y2 = '1'>
                  <stop offset = {probabilityOffset} stopColor = {homeColor} stopOpacity = {0.85} />
                  <stop offset = {probabilityOffset} stopColor = {awayColor} stopOpacity = {0.85} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke = {palette.grid} vertical = {false} />
              {/* the clock is drawn once, under the lower panel, so the two plots stay the
                  same width and a reader can travel straight down between them */}
              <XAxis dataKey = 'time' type = 'category' hide = {true} />
              {/* each half belongs to one side, so both ends read 100% rather than the bottom reading as 0 */}
              <YAxis domain = {[0, 100]} ticks = {[0, 50, 100]} width = {52} tickLine = {false} axisLine = {false} tickFormatter = {(value) => `${50 + Math.abs(value - 50)}%`} />
              {/* a coin flip is the line everything on this panel is read against */}
              <ReferenceLine y = {50} stroke = {palette.ink.secondary} strokeWidth = {1} />
              <Tooltip
                cursor = {{ stroke: theme.warning.main, strokeWidth: 2 }}
                content = {<ChartTooltip formatValue = {(entry, row: PlotRow) => (row.prediction ? describe(row.prediction) : '-')} />}
              />
              <Area
                type = 'monotone'
                name = 'Projection'
                dataKey = 'home_win_probability'
                stroke = {palette.ink.secondary}
                strokeWidth = {1}
                fill = 'url(#game-flow-win-probability)'
                baseValue = {50}
                connectNulls = {true}
                isAnimationActive = {false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style = {{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 2 }}>
          <div style = {{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style = {{
              width: 10, height: 10, borderRadius: 2, backgroundColor: homeColor, display: 'inline-block',
            }} />
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{homeName} favored</Typography>
          </div>
          <div style = {{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style = {{
              width: 10, height: 10, borderRadius: 2, backgroundColor: awayColor, display: 'inline-block',
            }} />
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{awayName} favored</Typography>
          </div>
        </div>
      </div>
    );
  };

  // logged in is not the same as subscribed: the api then answers with the rows but not the numbers
  const locked = !isValidSession || (predictions && Object.values(predictions).some((row) => row.home_percentage === null));
  const pregame: General.Prediction | null = (gamePrediction[game_id] && gamePrediction[game_id].prediction) || null;

  const getContents = () => {
    if (locked) {
      return (
        <LockedPreview text = 'Subscribers see our win % at every point of this game. The one behind this is a sample.'>
          {getPlot(sampleRows)}
        </LockedPreview>
      );
    }

    if (predictions) {
      return getPlot(rows.map(({ time, prediction_id }) => {
        const prediction = prediction_id ? predictions[prediction_id] : undefined;

        return { time, prediction, home_win_probability: prediction ? 100 * prediction.home_percentage : null };
      }));
    }

    return (
      <div style = {{ height: plotHeight, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {
          failed ?
            <Typography type = 'body2' style = {{ color: theme.text.secondary }}>The win probability did not load. Refresh the page to try again.</Typography> :
            <LinearProgress color = {theme.secondary.main} containerStyle = {{ width: '50%' }} />
        }
      </div>
    );
  };

  return (
    <div>
      <Typography type = 'body1' style = {{ textAlign: 'left', padding: '0px 10px' }}>Win probability</Typography>
      {getContents()}
      {
        !locked && pregame && pregame.home_percentage !== null ?
          <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', textAlign: 'center' }}>
            Pre-game projection: {describe(pregame)}
          </Typography>
          : ''
      }
    </div>
  );
};

export default WinProbability;
