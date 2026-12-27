import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import mobileAds, { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, MaxAdContentRating } from 'react-native-google-mobile-ads';
import { finishTransaction, getAvailablePurchases, useIAP, type Purchase } from 'react-native-iap';
import { PLUS_ID, PRODUCT_IDS } from './catalog';
import { readPreference, writePreference } from './preferences';

// Replace with your AdMob banner unit IDs after creating the app in AdMob.
// Empty values keep the SDK in test-unit mode.
export const BANNER_UNITS = { android: '', ios: '' };
export const USE_TEST_ADS = !Platform.select(BANNER_UNITS);

type Commerce = {
  owned: string[];
  adsReady: boolean;
  privacyRequired: boolean;
  openPrivacy: () => Promise<void>;
  connected: boolean;
  products: ReturnType<typeof useIAP>['products'];
  buy: (id: string) => Promise<void>;
  restore: () => Promise<void>;
  message: string | null;
};

const Context = createContext<Commerce | null>(null);

export function CommerceProvider({ children }: { children: React.ReactNode }) {
  const [owned, setOwned] = useState<string[]>([]);
  const ownedRef = useRef<string[]>([]);
  const [adsReady, setAdsReady] = useState(false);
  const [privacyRequired, setPrivacyRequired] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const saveOwned = useCallback(async (ids: string[]) => {
    const valid = [...new Set(ids.filter((id) => PRODUCT_IDS.includes(id)))];
    ownedRef.current = valid;
    setOwned(valid);
    await writePreference('owned_products', JSON.stringify(valid));
  }, []);

  const onPurchaseSuccess = useCallback((purchase: Purchase) => {
    if (purchase.purchaseState !== 'purchased' || !PRODUCT_IDS.includes(purchase.productId)) return;
    void (async () => {
      try {
        await saveOwned([...ownedRef.current, purchase.productId]);
        await finishTransaction({ purchase, isConsumable: false });
        setMessage('Compra liberada para a turma!');
      } catch {
        setMessage('Não foi possível concluir a compra. Tente restaurar.');
      }
    })();
  }, [saveOwned]);

  const { connected, products, fetchProducts, requestPurchase } = useIAP({
    onPurchaseSuccess,
    onPurchaseError: () => setMessage('Compra cancelada ou indisponível.'),
  });

  useEffect(() => {
    let active = true;
    void readPreference('owned_products').then((value) => {
      if (!active || !value) return;
      try {
        const ids: unknown = JSON.parse(value);
        if (Array.isArray(ids)) {
          const valid = ids.filter((id): id is string => typeof id === 'string' && PRODUCT_IDS.includes(id));
          ownedRef.current = valid;
          setOwned(valid);
        }
      } catch { /* Ignore invalid local preferences. */ }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!connected) return;
    void fetchProducts({ skus: PRODUCT_IDS, type: 'in-app' }).catch(() => {});
  }, [connected, fetchProducts]);

  const restore = useCallback(async () => {
    try {
      if (!connected) throw new Error('Store unavailable');
      const purchases = await getAvailablePurchases();
      const ids = purchases.filter((p) => p.purchaseState === 'purchased').map((p) => p.productId);
      await saveOwned(ids);
      setMessage(ids.length ? 'Compras restauradas.' : 'Nenhuma compra encontrada nesta conta.');
    } catch {
      setMessage('Não foi possível consultar a loja. Tente novamente com internet.');
    }
  }, [connected, saveOwned]);

  const buy = useCallback(async (id: string) => {
    if (!PRODUCT_IDS.includes(id) || !connected) {
      setMessage('A loja está indisponível no momento.');
      return;
    }
    setMessage(null);
    try {
      await requestPurchase({ type: 'in-app', request: { apple: { sku: id }, google: { skus: [id] } } });
    } catch {
      setMessage('Não foi possível iniciar a compra.');
    }
  }, [connected, requestPurchase]);

  const configureAds = useCallback(async () => {
    try {
      await mobileAds().setRequestConfiguration({
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
        maxAdContentRating: MaxAdContentRating.G,
      });
      const info = await AdsConsent.gatherConsent({ tagForUnderAgeOfConsent: true });
      setPrivacyRequired(info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
      if (!info.canRequestAds) { setAdsReady(false); return; }
      await mobileAds().initialize();
      setAdsReady(true);
    } catch {
      setAdsReady(false);
    }
  }, []);

  useEffect(() => { void configureAds(); }, [configureAds]);
  const openPrivacy = useCallback(async () => {
    try {
      await AdsConsent.showPrivacyOptionsForm();
      await configureAds();
    } catch {
      setMessage('Opções de privacidade indisponíveis no momento.');
    }
  }, [configureAds]);

  return <Context.Provider value={{
    owned, adsReady, privacyRequired, openPrivacy, connected, products, buy, restore, message,
  }}>{children}</Context.Provider>;
}

export function useCommerce(): Commerce {
  const value = useContext(Context);
  if (!value) throw new Error('CommerceProvider ausente');
  return value;
}

export function adsRemoved(owned: readonly string[]) {
  return owned.includes(PLUS_ID);
}
