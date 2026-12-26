'use client';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import Organization from '@/components/helpers/Organization';
import { setDataKey } from '@/redux/features/display-slice';
import RadioModal from './RadioModal';


/**
 * RankPicker
 */
const RankPicker = (
  { open, closeHandler } :
  { open: boolean; closeHandler: () => void; },
) => {
  const dispatch = useAppDispatch();

  const selected = useAppSelector((state) => state.displayReducer.rank);
  const isCBB = Organization.isCBB();

  let rankDisplayOptions = [
    {
      value: 'rank',
      label: 'sRating',
    },
    {
      value: 'ap_rank',
      label: 'AP',
    },
    {
      value: 'elo_rank',
      label: 'sRating Elo',
    },
  ];

  // if (isCBB) {
  //   rankDisplayOptions = rankDisplayOptions.concat([
  //     {
  //       value: 'kenpom_rank',
  //       label: 'Kenpom',
  //     },
  //     {
  //       value: 'srs_rank',
  //       label: 'SRS',
  //     },
  //     {
  //       value: 'net_rank',
  //       label: 'NET',
  //     },
  //   ]);
  // }

  rankDisplayOptions = rankDisplayOptions.concat([
    {
      value: 'coaches_rank',
      label: 'Coaches Poll',
    },
  ]);

  return (
    <RadioModal
      open = {open}
      title = 'Rank metric'
      description = 'Pick which ranking # to display next to a team.'
      options = {rankDisplayOptions}
      value = {selected}
      onChange = {(value) => dispatch(setDataKey({ key: 'rank', value }))}
      onClose = {closeHandler}
    />
  );
};

export default RankPicker;
