import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { AvatarConfig } from '../../engine/types';
import { COLORS, FONTS } from '../../theme/tokens';
import { PartyButton } from '../ui/PartyButton';
import { AvatarSvg } from './AvatarSvg';
import { generateAvatarBatch } from './avatarGenerator';

interface AvatarPickerModalProps {
  visible: boolean;
  current: AvatarConfig;
  onSelect: (avatar: AvatarConfig) => void;
  onClose: () => void;
}

const MODAL_HEIGHT = Math.round(Dimensions.get('window').height * 0.82);

export function AvatarPickerModal({
  visible,
  current,
  onSelect,
  onClose,
}: AvatarPickerModalProps) {
  const [options, setOptions] = useState<AvatarConfig[]>([]);

  useEffect(() => {
    if (visible) {
      setOptions(generateAvatarBatch(current, 30));
    }
  }, [visible, current]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerSpacer} />
            <Text style={styles.title}>Personagem</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <FlatList
            data={options}
            keyExtractor={(item, idx) => `${item.seed}-${idx}`}
            numColumns={3}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={styles.row}
            renderItem={({ item, index }) => {
              const isSelected = index === 0 && item.seed === current.seed;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Personagem ${index + 1}`}
                  accessibilityState={{ selected: isSelected }}
                  style={[styles.cell, isSelected && styles.cellSelected]}>
                  <AvatarSvg config={item} size={88} />
                </Pressable>
              );
            }}
          />

          <View style={styles.footer}>
            <PartyButton
              label="Sortear outros"
              variant="yellow"
              size="lg"
              onPress={() => setOptions(generateAvatarBatch(current, 30))}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.66)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: MODAL_HEIGHT,
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerSpacer: {
    width: 44,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 24,
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '700',
  },
  grid: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    gap: 14,
  },
  row: {
    justifyContent: 'space-between',
    gap: 14,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    padding: 4,
  },
  cellSelected: {
    borderWidth: 4,
    borderColor: COLORS.yellow,
  },
  footer: {
    padding: 16,
  },
});

