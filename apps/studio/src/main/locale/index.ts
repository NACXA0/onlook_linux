import { app } from 'electron';
import { LOCALES, resolveLocale, setLocale, type Locale } from '@studio/i18n';
import { log } from '../log/index.js';
import { devSwitches } from '../env/dev-switches.js';

function forcedLocale(): Locale | undefined {
  return resolveLocale({ override: devSwitches.locale, preferred: [], supported: LOCALES });
}

/** Before `ready`: Chromium reads `--lang` only at startup, and `pseudo` is no language Chromium has. */
export function applyChromiumLanguage(): void {
  const forced = forcedLocale();
  const lang = forced !== undefined && forced !== 'pseudo' ? forced : 'zh-CN';
  app.commandLine.appendSwitch('lang', lang);
}

/** After `primeFlags` and before the first view: every view reads the choice once, as it loads. */
export function chooseLocale(): void {
  const override = devSwitches.locale;
  const forced = forcedLocale();
  // This fork ships Chinese as the only product language. STUDIO_LOCALE still overrides for development.
  const locale = forced ?? ('zh-CN' as Locale);
  setLocale(locale);
  const logger = log('locale');
  if (override !== undefined && override.trim() !== '' && forced === undefined) {
    logger.warn('STUDIO_LOCALE names no supported language', { supported: LOCALES.join(',') });
  }
  logger.info('language chosen', { locale, source: forced !== undefined ? 'override' : 'zh-CN-default' });
}
