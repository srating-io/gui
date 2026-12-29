
import { getStore } from '@/app/StoreProvider';
import { MultiPickerOption } from '@esmalley/react-material-ui';
import { Theme } from '@esmalley/ts-utils';


class General {
  /**
   * Green for the good end of a scale. It is for text, so in dark mode it is a light shade that
   * white text can not sit on.
   */
  public static getBestColor(): string {
    const store = getStore();

    const { mode } = store.getState().themeReducer;

    const theme = new Theme(mode).getTheme();

    return mode === 'light' ? theme.success.main : theme.success.light;
  }

  /**
   * Red for the bad end, for text like the green above.
   */
  public static getWorstColor(): string {
    const store = getStore();

    const { mode } = store.getState().themeReducer;

    const theme = new Theme(mode).getTheme();

    return mode === 'light' ? theme.error.main : theme.error.light;
  }

  public static getWeakerColor(): string {
    const store = getStore();

    const { mode } = store.getState().themeReducer;

    const theme = new Theme(mode).getTheme();

    // todo might need to adjust for mode

    return mode === 'light' ? theme.blue[500] : theme.blue[500];
  }

  public static getStrongerColor(): string {
    const store = getStore();

    const { mode } = store.getState().themeReducer;

    const theme = new Theme(mode).getTheme();

    // todo might need to adjust for mode

    return mode === 'light' ? theme.orange[500] : theme.orange[500];
  }

  public static getLogoColorPrimary(): string {
    const store = getStore();

    const { mode } = store.getState().themeReducer;

    const theme = new Theme(mode).getTheme();

    return mode === 'light' ? theme.warning.light : '#FDD835';
  }

  public static getLogoColorSecondary(): string {
    const store = getStore();

    const { mode } = store.getState().themeReducer;

    // const theme = new Theme(mode).getTheme();

    return mode === 'light' ? '#482ab9' : '#2ab92a';
  }

  public static getTerminologyOptions = (type: string) => {
    const store = getStore();

    const terminologies = store.getState().dictionaryReducer.terminology || {};

    const options: MultiPickerOption[] = [];

    for (const terminology_id in terminologies) {
      const row = terminologies[terminology_id];

      if (row.inactive) {
        continue;
      }

      if (row.type === type) {
        options.push({
          label: row.name,
          value: row.terminology_id,
        });
      }
    }

    return options;
  };
}

export default General;
