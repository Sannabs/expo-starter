import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';
import { Spacing } from '@/constants/theme';
import { toast } from '@/lib/toast';

export default function Home() {
  return (
    <ThemedView style={styles.screen}>
      <ThemedText type="subtitle">Home</ThemedText>
      <Pressable onPress={() => toast.success('Toaster is wired up')}>
        <ThemedView type="backgroundElement" style={styles.button}>
          <ThemedText type="smallBold">Test toast</ThemedText>
        </ThemedView>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  button: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.five, borderRadius: Spacing.five },
});
