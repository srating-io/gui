'use client';

import { useState } from 'react';
import InfoOutlinedIcon from '@esmalley/react-material-icons/InfoOutlined';
import Chip from '@/components/generic/Chip';
import { Button, Paper, Skeleton, Typography, useTheme } from '@esmalley/react-material-ui';
import Help from '@/components/generic/Picks/Stats/Help';
import { Color, Dates, Objector } from '@esmalley/ts-utils';
import { CalibrationPoint, ChartCalibration } from '@/components/generic/Chart';
import MarginChart from '@/components/generic/Picks/Stats/MarginChart';


const getCardStyle = () => {
  return { width: 300, minWidth: 200, margin: '5px', padding: 12 };
};

const getOrderedBuckets = () => {
  return ['career', 'season', 'today', 'yesterday', 'week', 'month'];
};

export { getCardStyle, getOrderedBuckets };

/** Lower bound of each miss band in points, matching the api's `margin_${band}_total` keys. */
const marginBands = [0, 3, 7, 10, 15];

const marginBandLabels = {
  0: '0-2 pts:',
  3: '3-6 pts:',
  7: '7-9 pts:',
  10: '10-14 pts:',
  15: '15+ pts:',
};

// an average miss at or past this many points colors fully worst, for every sport
const worstMarginError = 20;


const Client = ({ date, stats, season, organization_id, division_id }) => {
  const theme = useTheme();
  const [mode, setMode] = useState<'win' | 'margin'>('win');
  // the explanations live in a modal so the page leads with the chart and the buckets
  const [helpOpen, setHelpOpen] = useState(false);

  const orderedBuckets = getOrderedBuckets();

  const skeletonContainers: React.JSX.Element[] = [];

  for (let i = 0; i < orderedBuckets.length; i++) {
    skeletonContainers.push(<Skeleton key = {i} animation="wave" style = {Objector.extender({}, getCardStyle(), { height: 185 })}/>);
  }

  const statContainers: React.JSX.Element[] = [];

  /**
   * How far the projected margin landed from the final one: the share of games per miss band and the
   * average miss. Keys read with a fallback, so an api without the margin sums shows `-`, not NaN.
   */
  const getMarginCard = (key: number, label: string | null, bucket, worstColor: string, bestColor: string) => {
    const marginGames = bucket.margin_games || 0;
    const averageError = marginGames ? +((bucket.margin_error || 0) / marginGames).toFixed(1) : null;

    const averageStyle: React.CSSProperties = {
      fontSize: 12,
      minWidth: 60,
      textAlign: 'center',
    };

    if (averageError !== null) {
      averageStyle.color = Color.lerpColor(worstColor, bestColor, 1 - (Math.min(averageError, worstMarginError) / worstMarginError));
    }

    const bandContainers: React.JSX.Element[] = [];

    for (const band of marginBands) {
      const bandGames = bucket[`margin_${band}_total`] || 0;
      const share = marginGames ? +((bandGames / marginGames) * 100).toFixed(2) : 0;

      bandContainers.push(
        <div key = {band} style = {{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>{marginBandLabels[band]}</Typography>
          <Typography style={{ fontSize: 12, minWidth: 60, textAlign: 'center' }} type = 'caption'>{`${share}%`}</Typography>
          <Typography style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }} type = 'caption'>({bandGames})</Typography>
        </div>,
      );
    }

    return (
      <Paper key = {key} elevation={2} style = {getCardStyle()}>
        <Typography style={{ fontSize: 14, textAlign: 'center', color: theme.info.dark }} type = 'h6'>{label}</Typography>
        {
        averageError === null ? <Typography style = {({ textAlign: 'center', ...averageStyle })} type="h5">-</Typography> :
        <>
          <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>Missed by</Typography>
            <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary, textAlign: 'center' }} type = 'caption'>% of games</Typography>
            <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary, textAlign: 'right' }} type = 'caption'># games</Typography>
          </div>
          {bandContainers}
          <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>Avg miss:</Typography>
            <Typography style={averageStyle} type = 'caption'>{`${averageError} pts`}</Typography>
            <Typography style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }} type = 'caption'>({marginGames})</Typography>
          </div>
        </>
        }
      </Paper>
    );
  };

  if (stats) {
    const todayDate = Dates.format(date, 'M jS');
    const yesterdayDate = Dates.format(Dates.subtract(date, 1, 'days'), 'M jS');
    const weekDate = Dates.format(Dates.subtract(date, 7, 'days'), 'M jS');
    const monthDate = Dates.format(Dates.subtract(date, 1, 'months'), 'M jS');

    const bestColor = theme.mode === 'light' ? theme.success.main : theme.success.dark;
    const worstColor = theme.mode === 'light' ? theme.error.main : theme.error.dark;

    for (let i = 0; i < orderedBuckets.length; i++) {
      if (orderedBuckets[i] in stats) {
        let label: string | null = null;

        const subBuckets = [90, 80, 70, 60, 50];

        const subBucketsLabels = {
          90: '90-100%:',
          80: '80-90%:',
          70: '70-80%:',
          60: '60-70%:',
          50: '50-60%:',
        };

        // const totalGames = stats[orderedBuckets[i]].games;
        let totalGames = 0;
        let totalCorrect = 0;

        if (orderedBuckets[i] === 'today') {
          label = todayDate;
        } else if (orderedBuckets[i] === 'yesterday') {
          label = yesterdayDate;
        } else if (orderedBuckets[i] === 'week') {
          label = `${weekDate} - ${todayDate}`;
        } else if (orderedBuckets[i] === 'month') {
          label = `${monthDate} - ${todayDate}`;
        } else if (orderedBuckets[i] === 'season') {
          label = `Season ${season}`;
        } else if (orderedBuckets[i] === 'career') {
          label = 'All time';
        }

        if (mode === 'margin') {
          statContainers.push(getMarginCard(i, label, stats[orderedBuckets[i]], worstColor, bestColor));
          continue;
        }

        const subBucketContainers: React.JSX.Element[] = [];

        for (let s = 0; s < subBuckets.length; s++) {
          const subTotalGames = stats[orderedBuckets[i]][`${subBuckets[s]}_total`];
          const subCorrectGames = stats[orderedBuckets[i]][`${subBuckets[s]}_correct`];

          totalGames += subTotalGames;
          totalCorrect += subCorrectGames;

          const subColorStyle: React.CSSProperties = {
            fontSize: 12,
            minWidth: 60,
            textAlign: 'center',
          };

          let subPercentCorrect: number = 0;
          if (subTotalGames) {
            subPercentCorrect = +((subCorrectGames / subTotalGames) * 100).toFixed(2);
            const color = Color.lerpColor(worstColor, bestColor, (+subPercentCorrect / 100));
            subColorStyle.color = color;
          }

          subBucketContainers.push(
            <div key = {subBuckets[s]} style = {{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>{subBucketsLabels[subBuckets[s]]}</Typography>
              <Typography style={subColorStyle} type = 'caption'>{subTotalGames ? `${subPercentCorrect}%` : '-'}</Typography>
              <Typography style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }} type = 'caption'>({`${subCorrectGames} / ${subTotalGames}`})</Typography>
            </div>,
          );
        }

        const colorStyle: React.CSSProperties = {
          fontSize: 12,
          minWidth: 60,
          textAlign: 'center',
        };

        let percentCorrect: number = 0;
        if (totalGames) {
          percentCorrect = +((totalCorrect / totalGames) * 100).toFixed(2);
          const color = Color.lerpColor(worstColor, bestColor, (+percentCorrect / 100));
          colorStyle.color = color;
        }

        // every pick at or above a confidence, not just its own band: the number a reader asks for
        const tierContainers: React.JSX.Element[] = [];
        for (const floor of [60, 70]) {
          let tierGames = 0;
          let tierCorrect = 0;
          for (const band of subBuckets) {
            if (band >= floor) {
              tierGames += stats[orderedBuckets[i]][`${band}_total`] || 0;
              tierCorrect += stats[orderedBuckets[i]][`${band}_correct`] || 0;
            }
          }

          const tierStyle: React.CSSProperties = { fontSize: 12, minWidth: 60, textAlign: 'center' };
          let tierPercent: number = 0;
          if (tierGames) {
            tierPercent = +((tierCorrect / tierGames) * 100).toFixed(2);
            tierStyle.color = Color.lerpColor(worstColor, bestColor, (tierPercent / 100));
          }

          tierContainers.push(
            <div key = {floor} style = {{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>{`${floor}%+ picks:`}</Typography>
              <Typography style={tierStyle} type = 'caption'>{tierGames ? `${tierPercent}%` : '-'}</Typography>
              <Typography style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }} type = 'caption'>({`${tierCorrect} / ${tierGames}`})</Typography>
            </div>,
          );
        }


        statContainers.push(
          <Paper key = {i} elevation={2} style = {getCardStyle()}>
            <Typography style={{ fontSize: 14, textAlign: 'center', color: theme.info.dark }} type = 'h6'>{label}</Typography>
            {
            totalGames === 0 ? <Typography style = {({ textAlign: 'center', ...colorStyle })} type="h5">-</Typography> :
            <>
              <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>Predicted win %</Typography>
                <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary, textAlign: 'center' }} type = 'caption'>Accuracy</Typography>
                <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary, textAlign: 'right' }} type = 'caption'># games</Typography>
              </div>
              {subBucketContainers}
              <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography style={{ fontSize: 12, minWidth: 60, color: theme.text.secondary }} type = 'caption'>Total:</Typography>
                <Typography style={colorStyle} type = 'caption'>{`${percentCorrect}%`}</Typography>
                <Typography style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }} type = 'caption'>({totalCorrect} / {totalGames})</Typography>
              </div>
              {tierContainers}
            </>
            }
          </Paper>,
        );
      }
    }
  }


  /**
   * The season's bands, read as claimed-against-actual.
   *
   * The season bucket and nothing else: the day and week buckets hold a handful of games each, and
   * a calibration point built on nine games wobbles far enough to say the opposite of the truth.
   */
  const getCalibrationPoints = (): CalibrationPoint[] => {
    const bucket = stats && 'season' in stats ? stats.season : null;

    if (!bucket) {
      return [];
    }

    const points: CalibrationPoint[] = [];

    for (const band of [50, 60, 70, 80, 90]) {
      const total = bucket[`${band}_total`] || 0;
      const correct = bucket[`${band}_correct`] || 0;

      if (!total) {
        continue;
      }

      points.push({
        key: `${band}`,
        // the band's midpoint is what it claims on average, so that is what gets tested
        predicted: band + 5,
        observed: +((correct / total) * 100).toFixed(1),
        total,
        correct,
        label: `${band}-${band + 10}%`,
      });
    }

    return points;
  };

  // calibration tests the win percentages, so the margin view has nothing to put in it
  const calibrationPoints = mode === 'win' ? getCalibrationPoints() : [];

  return (
    <>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', margin: '0px 0px 5px 0px' }}>
        <Chip style = {{ margin: 5 }} filled = {mode === 'win'} value = 'win' title = 'Win %' onClick = {() => setMode('win')} />
        <Chip style = {{ margin: 5 }} filled = {mode === 'margin'} value = 'margin' title = 'Margin' onClick = {() => setMode('margin')} />
        <Button
          ink
          title = 'How to read this'
          value = 'stats-help'
          onClick = {() => setHelpOpen(true)}
          endIcon = {<InfoOutlinedIcon style = {{ fontSize: 20, marginLeft: 5 }} />}
        />
      </div>
      {helpOpen ? <Help open = {helpOpen} onClose = {() => setHelpOpen(false)} /> : ''}
      {mode === 'margin' ? <MarginChart organization_id = {organization_id} division_id = {division_id} season = {season} /> : ''}
      {
        calibrationPoints.length ?
          <div style = {{ maxWidth: 560, margin: '0px auto 10px auto' }}>
            <Typography style={{ fontSize: 14, textAlign: 'center', color: theme.info.dark }} type = 'h6'>{`Season ${season} calibration`}</Typography>
            <ChartCalibration points = {calibrationPoints} />
          </div>
          : ''
      }
      <div style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
        {
          statContainers.length === 0 ? skeletonContainers : statContainers
        }
      </div>
    </>
  );
};

export default Client;
