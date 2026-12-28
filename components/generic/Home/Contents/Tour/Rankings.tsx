'use client';

import EmojiEventsIcon from '@esmalley/react-material-icons/EmojiEvents';

import { ChartHistogram } from '@/components/generic/Chart';

import RankingExample from './examples/RankingExample';
import Panel from './Panel';
import Section from './Section';
import { marginMarker, marginValues, SEASON } from './data/ranking';
import { useTheme } from '@esmalley/react-material-ui';

/**
 * The ranking table, and a chart that reads it sideways.
 *
 * The table is the product's centre of gravity, so it is shown first and shown working - real
 * columns, real sorting. The chart answers what a sorted column cannot: how close the next team is.
 */
const Rankings = ({ path }: { path: string }) => {
  const theme = useTheme();

  return (
    <Section
      eyebrow = 'The ranking table'
      headline = 'Every team, player, coach and conference, ranked on every metric.'
      body = {
        `Twenty seasons of college basketball and football - the ${SEASON} table is below. Sort on any ` +
        'column, filter to a conference or a position, and search for anyone.'
      }
      bullets = {[
        'Teams, players, coaches, conferences and the transfer portal',
        'Any column, any season',
        'Conference, position and class filters',
        'Color the table by rank',
        'CSV downloads with an API plan',
      ]}
      icon = {<EmojiEventsIcon style = {{ fontSize: 22, color: theme.warning.dark }} />}
      href = {`/${path}/ranking`}
      cta = 'Open the rankings'
      feature = 'rankings'
    >
      <Panel
        span = {2}
        reserve = {288}
        paper = {false}
      >
        <RankingExample showCta = {false} />
      </Panel>

      <Panel
        span = {1}
        reserve = {260}
        caption = 'Is twentieth good? Where the league bunches up, and where it spreads out.'
      >
        <ChartHistogram
          values = {marginValues}
          marker = {marginMarker}
          xLabel = 'Efficiency margin'
          noun = 'teams'
          height = {240}
        />
      </Panel>
    </Section>
  );
};

export default Rankings;
