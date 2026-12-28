import AccountTreeIcon from '@esmalley/react-material-icons/AccountTree';
import EmojiEventsIcon from '@esmalley/react-material-icons/EmojiEvents';
import EventIcon from '@esmalley/react-material-icons/Event';
import GroupsIcon from '@esmalley/react-material-icons/Groups';
import InsightsIcon from '@esmalley/react-material-icons/Insights';
import QueryStatsIcon from '@esmalley/react-material-icons/QueryStats';
import ScoreboardIcon from '@esmalley/react-material-icons/Scoreboard';
import SportsEsportsIcon from '@esmalley/react-material-icons/SportsEsports';
import { useTheme } from '@esmalley/react-material-ui';

import type { FeatureSlug } from './features';

/** The glyph the rest of the app already uses for each area. */
export const featureIcons = {
  staff: GroupsIcon,
  rankings: EmojiEventsIcon,
  projections: InsightsIcon,
  compare: QueryStatsIcon,
  teams: EventIcon,
  games: ScoreboardIcon,
  bracket: AccountTreeIcon,
  fantasy: SportsEsportsIcon,
};

export const getFeatureColor = (theme: ReturnType<typeof useTheme>, slug: FeatureSlug): string => ({
  staff: theme.primary.main,
  rankings: theme.warning.dark,
  projections: theme.success.dark,
  compare: theme.info.main,
  teams: theme.secondary.main,
  games: theme.error.main,
  bracket: theme.info.dark,
  fantasy: theme.success.main,
}[slug]);
