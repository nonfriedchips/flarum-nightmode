/*
    This function is designed to catch invalid theme values
    and handle them before they can break Flarum for users.

    E.g. if a user manually edited their cookies to
    set their theme to an invalid value, this detects and
    removes it so normal backend/default fallback can apply.
*/

import Themes from '../common/Themes';
import { getStored, remove } from './helpers/perDeviceSetting';

export default function fixInvalidThemeSetting() {
  // get array of valid values without duplicate entries
  let validValues = Array.from(new Set(Object.values(Themes)));

  const Theme = getStored();

  if (typeof Theme === 'undefined') {
    return;
  }

  if (isNaN(Theme)) {
    resetTheme('Theme is not a valid integer! Resetting...');
  } else if (!validValues.includes(Theme)) {
    // theme out of bounds
    resetTheme(`Theme is out of bounds! Resetting...`);
  }
}

function resetTheme(reason) {
  console.warn(reason);

  remove();
}
