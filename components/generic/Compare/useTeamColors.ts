'use client';

import { useAppSelector } from '@/redux/hooks';
import { Color } from '@esmalley/ts-utils';
import { useTheme } from '@esmalley/react-material-ui';

/** Each side's color, told apart from the other and readable on the page. */
const useTeamColors = (): { homeColor: string; awayColor: string } => {
  const theme = useTheme();
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const teams = useAppSelector((state) => state.compareReducer.teams);

  const homeColor = (home_team_id && teams[home_team_id]?.primary_color) || theme.info.main;
  let awayColor = (away_team_id && teams[away_team_id]?.primary_color) || theme.info.main;

  if (Color.areColorsSimilar(homeColor, awayColor)) {
    const different = Color.getAnalogousColors(awayColor).find((color) => !Color.areColorsSimilar(homeColor, color));
    awayColor = different || Color.invertColor(awayColor);
  }

  return {
    homeColor: Color.getTextColor(homeColor, theme.background.main),
    awayColor: Color.getTextColor(awayColor, theme.background.main),
  };
};

export default useTeamColors;
