import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { useCommerce } from '../monetization/CommerceProvider';
import { ownsPack, PACKS, PLUS_ID } from '../monetization/catalog';
import type { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Shop'>;

export function ShopScreen({ navigation }: Props) {
  const { owned, products, connected, buy, restore, message } = useCommerce();
  const [approved, setApproved] = useState(false);
  const [answer, setAnswer] = useState('');
  const [challenge] = useState(() => [21 + Math.floor(Math.random() * 20), 12 + Math.floor(Math.random() * 12)]);
  const items = [
    ...PACKS.map((p) => ({ id: p.id, name: p.name, description: p.description })),
    { id: PLUS_ID, name: 'Festa Plus', description: 'Todos os pacotes extras e jogo sem anúncios.' },
  ];
  return (
    <PartyBackground>
      <ScreenHeader title="Loja da festa" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {!approved ? (
          <View style={styles.card}>
            <Text style={styles.title}>Área de responsáveis</Text>
            <Text style={styles.text}>Peça a um adulto para resolver a conta antes de acessar as compras.</Text>
            <Text style={styles.title}>{challenge[0]} × {challenge[1]} = ?</Text>
            <TextInput value={answer} onChangeText={setAnswer} keyboardType="number-pad"
              accessibilityLabel="Resposta da conta" style={styles.input} />
            <PartyButton label="Continuar" variant="yellow" onPress={() => {
              if (Number(answer) === challenge[0] * challenge[1]) setApproved(true);
              else setAnswer('');
            }} />
          </View>
        ) : (
          <>
            <Text style={styles.text}>Compras únicas para liberar conteúdo neste aparelho.</Text>
            {items.map((item) => {
              const has = item.id === PLUS_ID ? owned.includes(PLUS_ID) : ownsPack(owned, item.id);
              const product = products.find((p) => p.id === item.id);
              return (
                <View key={item.id} style={styles.card}>
                  <Text style={styles.title}>{item.name}</Text>
                  <Text style={styles.text}>{item.description}</Text>
                  <PartyButton label={has ? 'Adquirido' : product ? `Comprar · ${product.displayPrice}` : 'Indisponível na loja'}
                    variant="yellow" disabled={has || !connected || !product}
                    onPress={() => void buy(item.id)} />
                </View>
              );
            })}
            <PartyButton label="Restaurar compras" onPress={() => void restore()} />
            {message ? <Text style={styles.text} accessibilityLiveRegion="polite">{message}</Text> : null}
          </>
        )}
      </ScrollView>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: { padding: 18, gap: 14 },
  card: { backgroundColor: COLORS.white, padding: 18, borderRadius: 24, gap: 10 },
  title: { color: COLORS.ink, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 22 },
  text: { color: COLORS.inkMuted, fontFamily: FONTS.medium, fontSize: 16 },
  input: { color: COLORS.ink, backgroundColor: COLORS.inputBg, borderRadius: 16, padding: 12 },
});
