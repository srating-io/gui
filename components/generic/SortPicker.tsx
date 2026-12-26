'use client';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/display-slice';
import RadioModal from './RadioModal';


/**
 * SortPicker
 * @param  {Object} props
 * @param  {Boolean} props.open
 * @param  {Function} props.closeHandler
 * @return {<Dialog>}
 */
const SortPicker = ({ open, closeHandler }) => {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((state) => state.displayReducer.picksSort);

  const options = [
    {
      value: 'start_time',
      label: 'Start time',
    },
    {
      value: 'win_percentage',
      label: 'Highest win percentage',
    },
    {
      value: 'best_value',
      label: 'Largest edge',
    },
  ];

  return (
    <RadioModal
      open = {open}
      title = 'Sort order'
      options = {options}
      value = {selected}
      onChange = {(value) => dispatch(setDataKey({ key: 'picksSort', value }))}
      onClose = {closeHandler}
    />
  );
};

export default SortPicker;
