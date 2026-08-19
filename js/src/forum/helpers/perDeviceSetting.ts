import * as Cookies from 'es-cookie';
import Themes from '../../common/Themes';

export const KEY = 'flarum_nightmode';

export const getStored = () => {
  const value = Cookies.get(KEY);

  if (!value && value !== '0') {
    return undefined;
  }

  return Number(value);
};

export const get = () => getStored() ?? Themes.DEFAULT();

export const set = (val) =>
  Cookies.set(KEY, val, {
    sameSite: 'lax',
    secure: location.protocol === 'https:' ? true : undefined,
  });

export const remove = () => Cookies.remove(KEY);
