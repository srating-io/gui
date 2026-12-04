import SportsEsportsIcon from '@esmalley/react-material-icons/SportsEsports';
import StadiumIcon from '@esmalley/react-material-icons/Stadium';
import ShieldIcon from '@esmalley/react-material-icons/Shield';
import { useTheme } from '@esmalley/react-material-ui';
import { FantasyModeCode } from '@/components/helpers/FantasyMode';


const MODE_ICONS = {
  draft: SportsEsportsIcon,
  bracket: StadiumIcon,
  survivor: ShieldIcon,
};

export const getModeIcon = (code: FantasyModeCode | null | undefined) => {
  return (code && MODE_ICONS[code]) || SportsEsportsIcon;
};

/** One color per mode, so a row in the mixed list reads as its mode at a glance. */
export const getModeColor = (theme: ReturnType<typeof useTheme>, code: FantasyModeCode | null | undefined): string => {
  if (code === 'bracket') {
    return theme.purple[500];
  }

  if (code === 'survivor') {
    return theme.success.main;
  }

  return theme.blue[500];
};
