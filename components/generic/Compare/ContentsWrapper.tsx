'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { getHeaderHeight } from './Header/ClientWrapper';
import { getNavHeaderHeight } from './NavBar';
import Loading from './Loading';


/** Clears the fixed header and tabs for every view, and stands in while the next one loads. */
const ContentsWrapper = (
  { children }:
  { children: React.JSX.Element },
) => {
  const dispatch = useAppDispatch();

  const loadingView = useAppSelector((state) => state.compareReducer.loadingView);

  useEffect(() => {
    dispatch(setDataKey({ key: 'loadingView', value: false }));
  }, [children]);

  return (
    <div style = {{ paddingTop: getHeaderHeight() + getNavHeaderHeight() + 5 }}>
      {loadingView ? <Loading /> : children}
    </div>
  );
};

export default ContentsWrapper;
