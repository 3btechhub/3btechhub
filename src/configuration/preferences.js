export const regions = [
  {code:'GLOBAL',name:'Global',language:'en'},
  {code:'BD',name:'Bangladesh',language:'bn'},
  {code:'SA',name:'Saudi Arabia',language:'ar'}
];
export const languages = [
  {code:'en',name:'English',direction:'ltr'},
  {code:'bn',name:'Bengali',direction:'ltr'},
  {code:'ar',name:'Arabic',direction:'rtl'}
];
export const themes = ['classic','modern','future'];
export const colorModes = ['system','light','dark'];
export const defaultLanguageByRegion = Object.fromEntries(regions.map(r=>[r.code,r.language]));
