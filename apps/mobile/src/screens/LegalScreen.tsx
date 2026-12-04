import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "react-native-paper";
import { useTranslation } from "react-i18next";
import { GlassCard } from "../components/ui/GlassCard";
import { GlassScreen } from "../components/ui/GlassScreen";
import { palette } from "../theme/tokens";

export function LegalScreen({ onAck }: { onAck: () => void }) {
  const { t } = useTranslation();
  const blocks = [
    t("legal.local"),
    t("legal.youtube"),
    t("legal.worker"),
  ];

  return (
    <GlassScreen title={t("legal.title")} subtitle="Offbeat">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {blocks.map((text, i) => (
          <GlassCard key={i} style={styles.card}>
            <Text style={styles.paragraph}>{text}</Text>
          </GlassCard>
        ))}
        <View style={styles.cta}>
          <Button mode="contained" style={styles.btn} onPress={onAck}>
            {t("legal.ack")}
          </Button>
        </View>
      </ScrollView>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 40 },
  card: { marginBottom: 12 },
  paragraph: { color: palette.text, lineHeight: 22, fontSize: 15 },
  cta: { marginTop: 8 },
  btn: { borderRadius: 16 },
});