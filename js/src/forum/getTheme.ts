import app from 'flarum/common/app';
import Themes from '../common/Themes';
import { getStored } from './helpers/perDeviceSetting';

export default function getTheme() {
  // The cookie is the local, synchronous source of truth. It is written before
  // an account preference is saved, so navigating while that request is still
  // pending keeps the selected theme on the next page.
  const CookieTheme = getStored();

  if (typeof CookieTheme === 'number' && [Themes.AUTO, Themes.LIGHT, Themes.DARK].includes(CookieTheme)) {
    return CookieTheme;
  }

  const user = app.session.user;
  const SelectedTheme = user && user.preferences().fofNightMode;

  if (typeof SelectedTheme === 'number' && SelectedTheme !== -1) {
    return SelectedTheme;
  }

  return Themes.DEFAULT();
}
