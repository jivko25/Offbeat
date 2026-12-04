import { StyleSheet, Text } from "react-native";
import { GlassCard } from "../components/ui/GlassCard";
import { GlassScreen } from "../components/ui/GlassScreen";
import { useTranslation } from "react-i18next";
import { palette } from "../theme/tokens";

export function DownloadsScreen() {
  const { t } = useTranslation();
  return (
    <GlassScreen title={t("downloads.title")} subtitle={t("tabs.import")}>
      <GlassCard>
        <Text style={styles.body}>{t("downloads.hint")}</Text>
      </GlassCard>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  body: { color: palette.textMuted, lineHeight: 22, fontSize: 15 },
});