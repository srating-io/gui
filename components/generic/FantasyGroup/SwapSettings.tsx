'use client';

import { Columns, DateInput, Inputs, Switch, TextInput, Typography, useTheme } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import { SwapForm } from '@/components/helpers/FantasySwap';


/** The swap inputs, shared by the create wizard and the edit modal. */
const SwapSettings = (
  {
    form,
    onChange,
    end_date,
    inputHandler,
    triggerValidation,
  }:
  {
    form: SwapForm;
    onChange: (form: SwapForm) => void;
    end_date: string | null;
    inputHandler: Inputs;
    triggerValidation: boolean;
  },
) => {
  const theme = useTheme();

  const toLocal = (value: string) => Dates.format(Dates.parse(value, true), 'Y-m-d H:i:s');

  return (
    <div>
      <Switch
        label = 'Allow player swaps'
        labelPlacement = 'start'
        value = {Boolean(form.swaps)}
        onChange = {(val) => onChange({ ...form, swaps: +val })}
      />
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
        After the draft, a team can drop a player for one from the pool, first come, first served.
      </Typography>
      {
        form.swaps ?
          <>
            <Columns numberOfColumns={2} breakPoint={425}>
              <TextInput
                inputHandler={inputHandler}
                label = 'Swaps per week'
                placeholder='No limit'
                formatter = 'number'
                min={1}
                max={100}
                value={form.swaps_per_week}
                onChange={(val) => onChange({ ...form, swaps_per_week: `${val}` })}
                triggerValidation={triggerValidation}
                transformPlaceholder={false}
              />
              <TextInput
                inputHandler={inputHandler}
                label = 'Swaps per season'
                placeholder='No limit'
                formatter = 'number'
                min={1}
                max={1000}
                value={form.swaps_per_entry}
                onChange={(val) => onChange({ ...form, swaps_per_entry: `${val}` })}
                triggerValidation={triggerValidation}
                transformPlaceholder={false}
              />
            </Columns>
            <Columns numberOfColumns={2} breakPoint={425}>
              <TextInput
                inputHandler={inputHandler}
                label = 'Days a new player has to stay'
                placeholder='None'
                formatter = 'number'
                min={0}
                max={180}
                value={form.swap_hold_days}
                onChange={(val) => onChange({ ...form, swap_hold_days: `${val}` })}
                triggerValidation={triggerValidation}
                transformPlaceholder={false}
              />
              <DateInput
                inputHandler={inputHandler}
                label = 'Swap deadline'
                placeholder='When the league ends'
                enableTime
                clear
                maxDate={end_date ? toLocal(end_date) : undefined}
                value={form.swap_deadline ? toLocal(form.swap_deadline) : undefined}
                onChange={(val) => onChange({ ...form, swap_deadline: val ? Dates.format(Dates.parse(val as string), 'Y-m-d H:i:s', true) : null })}
                triggerValidation={triggerValidation}
                transformPlaceholder={false}
              />
            </Columns>
          </>
          : ''
      }
    </div>
  );
};

export default SwapSettings;
