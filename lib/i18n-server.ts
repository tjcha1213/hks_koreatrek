import { cookies } from "next/headers";
import { cache } from "react";
import {
  createTranslator,
  loadCatalog,
  localeCookie,
  validLocale,
} from "./i18n";
export const getLanguage = cache(async () => {
  const locale = validLocale((await cookies()).get(localeCookie)?.value);
  return { locale, catalog: await loadCatalog(locale) };
});
export async function getTranslator() {
  return createTranslator((await getLanguage()).catalog);
}
