import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { COLORS } from '../theme/tokens';
import { adsRemoved, BANNER_UNITS, USE_TEST_ADS, useCommerce } from './CommerceProvider';

export function HomeBanner() {
  const { adsReady, owned } = useCommerce();
  const unit = Platform.OS === 'ios' ? BANNER_UNITS.ios : BANNER_UNITS.android;
  if (!adsReady || adsRemoved(owned)) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Publicidade</Text>
      <BannerAd unitId={USE_TEST_ADS ? TestIds.BANNER : unit}
        size={BannerAdSize.BANNER} requestOptions={{ requestNonPersonalizedAdsOnly: true }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 8, gap: 4 },
  label: { color: COLORS.inkMuted, fontSize: 11 },
});
