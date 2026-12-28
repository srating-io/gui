'use client';

import { useEffect, useState } from 'react';
import { useClientAPI } from '@/components/clientAPI';
import { useAppSelector } from '@/redux/hooks';
import LockedPreview from '@/components/generic/Billing/LockedPreview';
import { ChartResidual, ResidualPoint } from '@/components/generic/Chart';
import { Dates } from '@esmalley/ts-utils';
import { LinearProgress, Typography, useTheme } from '@esmalley/react-material-ui';

/** Fake, seeded points for the locked preview; never real games, since the real ones are paid data. */
const samplePoints: ResidualPoint[] = (() => {
  const points: ResidualPoint[] = [];
  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 160; i++) {
    const predicted = Math.round((random() - 0.4) * 36);
    points.push({ key: `${i}`, label: '', predicted, actual: Math.round(predicted + ((random() + random() + random() - 1.5) * 20)) });
  }
  return points;
})();

/** `[start_date, home team, away team, projected home margin, actual home margin]`, as `odds.getMarginPoints` sends it. */
type MarginPoint = [string, string | null, string | null, number, number];

/**
 * The season's projected margins against the finals, the league-wide version of the team page's
 * accuracy chart. From the home side, since a league has no one team to stand behind.
 *
 * Fetched from the browser with the visitor's session, not by the server component: the api only
 * answers a subscriber, and the page around it is public.
 */
const MarginChart = ({ organization_id, division_id, season }: { organization_id: string; division_id: string; season: number }) => {
  const theme = useTheme();
  const isValidSession = useAppSelector((state) => state.userReducer.isValidSession);

  const [points, setPoints] = useState<ResidualPoint[] | null>(null);
  const [loadedSeason, setLoadedSeason] = useState<number | null>(null);
  const [refused, setRefused] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isValidSession || loadedSeason === season) {
      return;
    }

    setLoadedSeason(season);
    setPoints(null);
    setRefused(false);
    setFailed(false);

    useClientAPI({
      class: 'odds',
      function: 'getMarginPoints',
      arguments: { organization_id, division_id, season },
    }).then((response) => {
      // logged in is not the same as subscribed, and only the api knows which this visitor is
      if (response && response.subscription_required) {
        setRefused(true);
        return;
      }

      if (!Array.isArray(response)) {
        setFailed(true);
        return;
      }

      setPoints((response as MarginPoint[]).map((row, index) => ({
        key: `${index}`,
        label: `${Dates.format(row[0], 'M jS')} ${row[2] || 'Unknown'} @ ${row[1] || 'Unknown'}`,
        predicted: row[3],
        actual: row[4],
      })));
    }).catch(() => {
      setFailed(true);
    });
  }, [isValidSession, season, organization_id, division_id, loadedSeason]);

  // narrower than the calibration chart: the scatter is square, and at full width it pushes the cards off screen
  const wrapperStyle: React.CSSProperties = { maxWidth: 460, margin: '0px auto 10px auto' };

  if (!isValidSession || refused) {
    return (
      <div style = {wrapperStyle}>
        <LockedPreview text = 'Subscribers see every game of the season plotted here, projected margin against the final.'>
          <ChartResidual points = {samplePoints} xLabel = 'Projected home margin' yLabel = 'Actual home margin' caption = ' ' />
        </LockedPreview>
      </div>
    );
  }

  if (failed) {
    return (
      <Typography type = 'body2' style = {{ textAlign: 'center', color: theme.text.secondary, padding: '10px 5px' }}>
        The game by game chart did not load. Refresh the page to try again.
      </Typography>
    );
  }

  if (points === null) {
    return (
      <div style = {{ display: 'flex', justifyContent: 'center', padding: '20px 0px' }}>
        <LinearProgress color = {theme.secondary.main} containerStyle = {{ width: '50%' }} />
      </div>
    );
  }

  // the chart declines fewer than five games itself, and a missing chart needs no heading
  if (points.length < 5) {
    return null;
  }

  return (
    <div style = {wrapperStyle}>
      <Typography style={{ fontSize: 14, textAlign: 'center', color: theme.info.dark }} type = 'h6'>{`Season ${season} projected vs final margin`}</Typography>
      <ChartResidual points = {points} xLabel = 'Projected home margin' yLabel = 'Actual home margin' />
    </div>
  );
};

export default MarginChart;
