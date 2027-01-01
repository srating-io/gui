'use client';

import OptionPicker from '@/components/generic/OptionPicker';
import useCompareURL from '../useCompareURL';
import { useAppSelector } from '@/redux/hooks';

/** One season for both teams, from the ones they have both played. */
const SeasonPicker = () => {
  const updateURL = useCompareURL();
  const season = useAppSelector((state) => state.compareReducer.season);
  const seasons = useAppSelector((state) => state.compareReducer.seasons);

  if (!season || !seasons.length) {
    return null;
  }

  const handleSeason = (value: string | number | null) => {
    if (value && +value !== season) {
      updateURL({ season: +value });
    }
  };

  return (
    <OptionPicker
      buttonName = {season.toString()}
      options = {seasons.map((value) => ({ value: value.toString(), label: `${value - 1} - ${value}` }))}
      selected = {[season.toString()]}
      actionHandler = {handleSeason}
      isRadio = {true}
    />
  );
};

export default SeasonPicker;
