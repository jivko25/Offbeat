import { StyleSheet, TextInput, View } from "react-native";
import { GlassCard } from "./GlassCard";
import { palette } from "../../theme/tokens";

type Props = {
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
};

export function GlassSearchBar({ value, onChangeText, placeholder }: Props) {
  return (
    <GlassCard style={styles.shell} padded={false}>
      <View style={styles.inner}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.textMuted}
          style={styles.input}
        />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  shell: { borderRadius: 16, marginVertical: 10 },
  inner: { paddingHorizontal: 16, paddingVertical: 12 },
  input: {
    color: palette.text,
    fontSize: 16,
  },
});