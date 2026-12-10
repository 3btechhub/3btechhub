import { defaultLanguageByRegion } from './region.js';
import { languageOptions } from './language.js';
import { themeOptions } from './theme.js';
import { colorModeOptions } from './color-mode.js';

export const regions = [
  {code:'GLOBAL',name:'Global',language:'en'},
  {code:'BD',name:'Bangladesh',language:'bn'},
  {code:'SA',name:'Saudi Arabia',language:'ar'}
];
export const languages = languageOptions.map(x=>({
  ...x,
  name:{en:'English',bn:'Bengali',ar:'Arabic'}[x.code]
}));
export const themes = themeOptions;
export const colorModes = colorModeOptions;
export { defaultLanguageByRegion };
