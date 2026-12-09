import { useState } from 'react';

import EntityOptions from '@/components/generic/EntityOptions';
import RankPicker from '@/components/generic/RankPicker';
import { TechnicalDetail } from '@/components/generic/TechnicalDetails';
import { MenuOption } from '@esmalley/react-material-ui';

const AdditionalOptions = ({ details }: { details: TechnicalDetail[]; }) => {
  const [rankPickerOpen, setRankPickerOpen] = useState(false);

  const options: MenuOption[] = [
    {
      value: 'rank-display',
      label: 'Rank display',
      selectable: true,
      onSelect: () => {
        setRankPickerOpen(true);
      },
    },
  ];

  return (
    <div>
      <EntityOptions details = {details} options = {options} />
      <RankPicker open = {rankPickerOpen} openHandler = {() => { setRankPickerOpen(true); }} closeHandler = {() => { setRankPickerOpen(false); }} />
    </div>
  );
};

export default AdditionalOptions;
