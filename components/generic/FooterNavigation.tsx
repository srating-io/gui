'use client';

import React, { useTransition } from 'react';


import RankingIcon from '@esmalley/react-material-icons/EmojiEvents';
import ScoresIcon from '@esmalley/react-material-icons/Scoreboard';
import PicksIcon from '@esmalley/react-material-icons/Insights';
import SportsEsportsIcon from '@esmalley/react-material-icons/SportsEsports';
import { useAppSelector } from '@/redux/hooks';
import Organization from '@/components/helpers/Organization';
import { usePathname } from 'next/navigation';
import { Color, Style } from '@esmalley/ts-utils';
import { useNavigation } from '../hooks/useNavigation';
import { NavigationBar, useTheme } from '@esmalley/react-material-ui';


export const footerNavigationHeight = 64;

const FooterNavigation = () => {
  const navigation = useNavigation();
  const theme = useTheme();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const [isPending, startTransition] = useTransition();

  const viewingSport = Organization.getPath({ organizations, organization_id });
  let viewingPage: string | null = null;

  // todo when you remove nextjs / this function, when the location changes, this code runs before it is updated, so there is nothing retriggering this
  // probably need a useEffect or something
  const pathName = usePathname();

  // todo the /team page highlights home button, because there is no sport / viewing page

  const pages = [
    'home',
    'ranking',
    'games',
    'projections',
    // 'fantasy',
  ];

  if (organization_id === Organization.getCBBID()) {
    pages.push('fantasy');
  }

  if (pathName) {
    const splat = pathName.split('/');

    if (
      splat &&
      splat.length > 2 &&
      pages.indexOf(splat[2]) > -1
    ) {
      viewingPage = pages[pages.indexOf(splat[2])];
    } else if (
      splat &&
      splat.length === 2 &&
      splat[1] === ''
    ) {
      viewingPage = pages[pages.indexOf('home')];
    }
  }

  const handleHome = () => {
    startTransition(() => {
      // router.push('/'+viewingSport.toLowerCase());
      navigation.getRouter().push('/');
    });
  };

  const handleRanking = () => {
    const newPathName = `/${viewingSport.toLowerCase()}/ranking`;

    if (newPathName !== pathName) {
      navigation.ranking(newPathName);
    }
  };

  const handleScores = () => {
    const newPathName = `/${viewingSport.toLowerCase()}/games`;

    if (newPathName !== pathName) {
      navigation.games(newPathName);
    }
  };

  const handlePicks = () => {
    const newPathName = `/${viewingSport.toLowerCase()}/projections`;

    if (newPathName !== pathName) {
      navigation.picks(newPathName);
    }
  };

  const handleFantasy = () => {
    const newPathName = `/${viewingSport.toLowerCase()}/fantasy`;

    if (newPathName !== pathName) {
      navigation.fantasy(newPathName);
    }
  };


  const options: {
    value: string;
    label: string;
    icon: React.JSX.Element;
    handler: () => void;
  }[] = [
    // {
    //   value: 'home',
    //   label: 'Home',
    //   icon: <HomeIcon style = {{ fontSize: 24 }} />,
    //   handler: handleHome,
    // },
    {
      value: 'ranking',
      label: 'Ranking',
      icon: <RankingIcon style = {{ fontSize: 24 }} />,
      handler: handleRanking,
    },
    {
      value: 'games',
      label: 'Scores',
      icon: <ScoresIcon style = {{ fontSize: 24 }} />,
      handler: handleScores,
    },
    {
      value: 'projections',
      label: 'Projections',
      icon: <PicksIcon style = {{ fontSize: 24 }} />,
      handler: handlePicks,
    },
  ];

  if (organization_id === Organization.getCBBID()) {
    options.splice(1, 0, {
      value: 'fantasy',
      label: 'Fantasy',
      icon: <SportsEsportsIcon style = {{ fontSize: 24 }} />,
      handler: handleFantasy,
    });
  }

  // white in light mode, where a second blue bar would box the page in
  const isLight = theme.mode === 'light';
  // a shade under the header's blue, which is hard to read at this size on the pill
  const pickedColor = isLight ? theme.blue[800] : theme.success.main;
  const pill = { backgroundColor: isLight ? theme.blue[50] : Color.alphaColor('#fff', 0.12) };

  const barStyle = {
    backgroundColor: isLight ? '#fff' : theme.header.main,
    // a shadow rather than a border, which would add to the height the page leaves for the bar
    ...(isLight ? { boxShadow: `0px -1px 0px ${theme.grey[300]}` } : {}),
    '&& button, && [data-pill]': { color: isLight ? theme.grey[800] : '#fff' },
    '&& [aria-current], && [aria-current] [data-pill]': { color: pickedColor },
    [`@media (max-width: ${Style.getBreakpoints().medium - 1}px)`]: { '&& [aria-current] [data-pill]': pill },
    [`@media (min-width: ${Style.getBreakpoints().medium}px)`]: { '&& [aria-current] [data-wide-pill]': pill },
  };

  return (
    <div style = {{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 4 }}>
      <NavigationBar
        options = {options}
        value = {viewingPage}
        style = {barStyle}
        onChange = {(value) => options.find((option) => option.value === value)?.handler()}
      />
    </div>
  );
};

export default FooterNavigation;
