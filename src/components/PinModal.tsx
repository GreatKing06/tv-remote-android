import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function PinModal() {
  return (
    <Modal transparent visible={false}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>TV PIN</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 280,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    padding: 24,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    textAlign: 'center',
  },
});
