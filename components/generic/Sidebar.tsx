'use client';

import { useTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { updateTheme } from '../../redux/features/theme-slice';


// import TripleDotsIcon from '@esmalley/react-material-icons/MoreVert';
import { Code as GitHubIcon } from '@esmalley/react-material-icons/Code';
import DarkModeIcon from '@esmalley/react-material-icons/ModeNight';
import LightModeIcon from '@esmalley/react-material-icons/LightMode';
import FormatPaintIcon from '@esmalley/react-material-icons/FormatPaint';
// import BeerIcon from '@esmalley/react-material-icons/SportsBar';
import SettingsIcon from '@esmalley/react-material-icons/Settings';
import RSSFeedIcon from '@esmalley/react-material-icons/RssFeed';
import RankingIcon from '@esmalley/react-material-icons/EmojiEvents';
import BracketIcon from '@esmalley/react-material-icons/AccountTree';
import ScoresIcon from '@esmalley/react-material-icons/Scoreboard';
import PicksIcon from '@esmalley/react-material-icons/Insights';
import ArticleIcon from '@esmalley/react-material-icons/Article';
import QueryStatsIcon from '@esmalley/react-material-icons/QueryStats';
import SmartToyIcon from '@esmalley/react-material-icons/SmartToy';
import InfoIcon from '@esmalley/react-material-icons/Info';
import AppsIcon from '@esmalley/react-material-icons/Apps';
import { reset } from '@/redux/features/compare-slice';
import { setLoading } from '@/redux/features/loading-slice';
import Organization from '../helpers/Organization';
import { useNavigation } from '../hooks/useNavigation';

import sratingLogo from '../../public/favicon-32x32.png';
import { Divider, List, ListItem, useTheme } from '@esmalley/react-material-ui';


const Sidebar = (
  {
    onClick,
  }:
  {
    onClick: () => void,
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const validSession = useAppSelector((state) => state.userReducer.isValidSession);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const path = Organization.getPath({ organizations, organization_id });

  const pathName = usePathname();


  const handleRanking = () => {
    onClick();
    const newPathName = `/${path}/ranking`;

    if (newPathName !== pathName) {
      dispatch(setLoading(true));
      startTransition(() => {
        router.push(newPathName);
      });
    }
  };

  const handleScores = () => {
    onClick();
    const newPathName = `/${path}/games`;

    if (newPathName !== pathName) {
      dispatch(setLoading(true));
      // sessionStorage.removeItem('CBB.GAMES.DATA');
      startTransition(() => {
        router.push(newPathName);
      });
    }
  };

  const handlePicks = () => {
    onClick();
    const newPathName = `/${path}/projections`;

    if (newPathName !== pathName) {
      dispatch(setLoading(true));
      startTransition(() => {
        router.push(newPathName);
      });
    }
  };

  const handleBracket = () => {
    onClick();
    const newPathName = `/${path}/bracket`;

    if (newPathName !== pathName) {
      navigation.bracket(newPathName);
    }
  };

  const handleCompareTool = () => {
    onClick();
    const newPathName = `/${path}/compare`;

    if (newPathName !== pathName) {
      dispatch(setLoading(true));
      startTransition(() => {
        dispatch(reset());
        router.push(newPathName);
      });
    }
  };

  const getItem = ({ onClick, icon, text, path }: { onClick: () => void; icon: React.JSX.Element; text: string; path?: string; }) => (
    <ListItem primary = {text} leading = {icon} selected = {path === pathName} onClick = {onClick} />
  );

  const iconStyle = { fontSize: 24 };


  return (
    <div style = {{ width: 250 }}>
      <List>
        {getItem({
          onClick: () => { router.push('/'); },
          icon: <img src={sratingLogo.src} width = '24' height = '24' />,
          text: 'srating.io',
          path: '/',
        })}

        {validSession && getItem({
          onClick: () => {
            if (pathName !== '/account') {
              navigation.user('/account?view=settings');
            } else if (pathName === '/account') {
              navigation.userView({ view: 'settings' });
            }
          },
          icon: <SettingsIcon style={iconStyle} />,
          text: 'My account',
          path: '/account',
        })}
      </List>

      <Divider />

      <List>
        {getItem({
          onClick: handleRanking,
          icon: <RankingIcon style={iconStyle} />,
          text: 'Ranking',
          path: `/${path}/ranking`,
        })}

        {getItem({
          onClick: handleScores,
          icon: <ScoresIcon style={iconStyle} />,
          text: 'Scores',
          path: `/${path}/games`,
        })}

        {getItem({
          onClick: handlePicks,
          icon: <PicksIcon style={iconStyle} />,
          text: 'Projections',
          path: `/${path}/projections`,
        })}

        {organization_id === Organization.getCBBID() && getItem({
          onClick: handleBracket,
          icon: <BracketIcon style={iconStyle} />,
          text: 'Bracket',
          path: `/${path}/bracket`,
        })}

        {getItem({
          onClick: handleCompareTool,
          icon: <QueryStatsIcon style={iconStyle} />,
          text: 'Compare tool',
          path: `/${path}/compare`,
        })}
      </List>

      <Divider />

      <List>
        {getItem({
          onClick: () => { onClick(); router.push('/features'); },
          icon: <AppsIcon style={iconStyle} />,
          text: 'Features',
          path: '/features',
        })}

        {getItem({
          onClick: () => { onClick(); router.push('/ai'); },
          icon: <SmartToyIcon style={iconStyle} />,
          text: 'AI assistants',
          path: '/ai',
        })}

        {getItem({
          onClick: () => { window.open('https://docs.srating.io', '_blank'); },
          icon: <ArticleIcon style={iconStyle} />,
          text: 'API Docs',
        })}

        {getItem({
          onClick: () => { window.open('https://ux.srating.io', '_blank'); },
          icon: <FormatPaintIcon style={iconStyle} />,
          text: 'UX Docs',
        })}

        {getItem({
          onClick: () => { window.open('https://github.com/srating-io/gui', '_blank'); },
          icon: <GitHubIcon style={iconStyle} />,
          text: 'Github',
        })}

        {getItem({
          onClick: () => { onClick(); router.push('/about'); },
          icon: <InfoIcon style={iconStyle} />,
          text: 'About us',
          path: '/about',
        })}

        {getItem({
          onClick: () => { onClick(); router.push('/blog'); },
          icon: <RSSFeedIcon style={iconStyle} />,
          text: 'Blog',
          path: '/blog',
        })}
      </List>

      <Divider />

      <List>
        {getItem({
          onClick: () => { dispatch(updateTheme(theme.mode === 'dark' ? 'light' : 'dark')); },
          icon: theme.mode === 'dark' ? <LightModeIcon style={iconStyle} /> : <DarkModeIcon style={iconStyle} />,
          text: theme.mode === 'dark' ? 'Light mode' : 'Dark mode',
        })}
      </List>
    </div>
  );
};

export default Sidebar;
