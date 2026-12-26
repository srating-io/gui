'use client';

import OptionPicker from '@/components/generic/OptionPicker';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { updateDataKey } from '@/redux/features/display-slice';

const options = [
  { value: 'pre', label: 'Upcoming' },
  { value: 'live', label: 'Live' },
  { value: 'final', label: 'Final' },
];

const StatusPicker = () => {
  const dispatch = useAppDispatch();
  const statuses = useAppSelector((state) => state.displayReducer.statuses);

  const labels = statuses.map((status) => options.find((option) => option.value === status)?.label);

  let title = 'Status';

  if (labels.length === 1) {
    title = `${labels[0]} only`;
  } else if (labels.length === 2) {
    title = `${labels[0]} & ${labels[1]}`;
  }

  return (
    <OptionPicker
      buttonName = {title}
      options = {options}
      selected = {statuses}
      actionHandler = {(value) => dispatch(updateDataKey({ key: 'statuses', value: value as string }))}
      autoClose = {false}
    />
  );
};

export default StatusPicker;
