'use client';

import { Color } from '@esmalley/ts-utils';
import { Chip as BaseChip, useTheme } from '@esmalley/react-material-ui';

/** The library's chip in our colors: a blue outline, filled green when picked. */
const Chip = ({ style = {}, countStyle = {}, ...props }: React.ComponentProps<typeof BaseChip>) => {
  const theme = useTheme();

  const color = theme.mode === 'dark' ? theme.info.light : theme.info.dark;
  const filledColor = Color.getTextColor(theme.text.primary, theme.success.main);

  // the chip sets its own fill after the style it is given, so this has to win on specificity
  const filledStyle = {
    '&&': { backgroundColor: theme.success.main, color: filledColor },
    '&& > *': { color: filledColor },
  };

  return (
    <BaseChip
      {...props}
      style = {{ color, ...style, ...(props.filled ? filledStyle : {}) }}
      countStyle = {{ color: '#fff', backgroundColor: props.filled ? theme.success.dark : theme.blue[700], ...countStyle }}
    />
  );
};

export default Chip;
