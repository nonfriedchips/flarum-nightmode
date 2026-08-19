import app from 'flarum/forum/app';
import Themes from '../../common/Themes';
import { setTheme } from '../../common/setSelectedTheme';
import getTheme from '../getTheme';
import * as perDevice from '../helpers/perDeviceSetting';

export function getIsLight(theme) {
  return theme === Themes.LIGHT || (theme === Themes.AUTO && !window.matchMedia('(prefers-color-scheme: dark)').matches);
}

function toggleThrough(current) {
  if (current === Themes.AUTO) {
    return Themes.LIGHT;
  }

  if (current === Themes.LIGHT) {
    return Themes.DARK;
  }

  return Themes.AUTO;
}

export function switchTheme() {
  const theme = getTheme();
  const isLight = getIsLight(theme);
  const user = app.session.user;

  if (user) {
    const val = isLight ? Themes.DARK : Themes.LIGHT;

    // Apply the preference locally before starting any request. The cookie is
    // also available to the server if the user navigates while saving.
    perDevice.set(val);
    setTheme();

    if (!user.preferences().fofNightMode_perDevice) {
      user.savePreferences({
        fofNightMode: val,
      });
    }
  } else {
    const newTheme = toggleThrough(theme);

    perDevice.set(newTheme);
    setTheme();
  }
}
