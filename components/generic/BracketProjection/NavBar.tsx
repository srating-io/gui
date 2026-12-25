'use client';

import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Style } from '@esmalley/ts-utils';
import { Tab, useTheme } from '@esmalley/react-material-ui';

const getNavHeaderHeight = () => {
  return 48;
};

export { getNavHeaderHeight };

const tabs = [
  { value: 'bracket', title: 'Bracket' },
  { value: 'bubble', title: 'Bubble' },
  { value: 'field', title: 'Field' },
];

/**
 * `view` is the view the server resolved from the url. The store is only ahead of it while a
 * clicked tab is loading, and reading it any sooner would not match the server's markup.
 */
const NavBar = ({ view: serverView }: { view: string }) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const storeView = useAppSelector((state) => state.bracketReducer.view);
  const loadingView = useAppSelector((state) => state.bracketReducer.loadingView);

  const view = loadingView ? storeView : serverView;
  const backgroundColor = theme.background.main;

  return (
    <div className = {Style.getStyleClassName({ ...Style.getNavBar(), backgroundColor })}>
      {tabs.map(({ value, title }) => (
        <Tab
          key = {value}
          value = {value}
          title = {title}
          selected = {value === view}
          containerStyle = {{ backgroundColor }}
          onClick = {() => {
            if (value !== view) {
              navigation.bracketView({ view: value });
            }
          }}
        />
      ))}
    </div>
  );
};

export default NavBar;
