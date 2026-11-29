import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getPublicSEO } from '@/lib/seo.functions';
import { resolveSettings, SETTINGS_DEFAULTS, storeThemeVariables } from '@/lib/store-settings';
import { useRouter } from '@tanstack/react-router';

const StoreSettingsContext = createContext(SETTINGS_DEFAULTS);
export const storeSettingsQuery = { queryKey: ['store-settings'], queryFn: () => getPublicSEO(), staleTime: 30000 };
export function StoreSettingsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data } = useQuery(storeSettingsQuery);
  // Hydrate from the exact loader snapshot, not an older persisted browser cache.
  const loaderSettings = router.state.matches.find(match => match.loaderData && typeof match.loaderData === 'object' && 'exchange_rate' in match.loaderData)?.loaderData;
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  const source = hydrated ? data : loaderSettings ?? data;
  const settings = resolveSettings(Object.entries(source ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === 'string').map(([key, value]) => ({ key, value })));
  useEffect(() => {
    const root = document.documentElement;
    for (const [property, value] of Object.entries(storeThemeVariables(settings))) {
      root.style.setProperty(property, value);
    }
  }, [settings.primary_color, settings.secondary_color, settings.accent_color, settings.font_family]);
  useEffect(() => {
    for (const [rel, href] of [['icon', '/favicon.png'], ['apple-touch-icon', '/apple-touch-icon.png']] as const) {
      let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.href = href;
    }
  }, []);
  return <StoreSettingsContext.Provider value={settings}>{children}</StoreSettingsContext.Provider>;
}
export const useStoreSettings = () => useContext(StoreSettingsContext);