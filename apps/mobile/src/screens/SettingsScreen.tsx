import { useEffect, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { useTranslation } from "react-i18next";
import { GlassCard } from "../components/ui/GlassCard";
import { GlassScreen } from "../components/ui/GlassScreen";
import { defaultApiBaseUrl, getApiBaseUrl, setApiBaseUrl } from "../config/api";
import { palette } from "../theme/tokens";

export function SettingsScreen({
  onOpenLegal,
}: {
  onOpenLegal: () => void;
}) {
  const { i18n, t } = useTranslation();
  const [apiUrl, setApiUrl] = useState(defaultApiBaseUrl());

  useEffect(() => {
    void getApiBaseUrl().then(setApiUrl);
  }, []);

  return (
    <GlassScreen title={t("settings.title")}>
      <GlassCard>
        <Text style={styles.label}>{t("settings.apiUrl")}</Text>
        <TextInput
          value={apiUrl}
          onChangeText={setApiUrl}
          autoCapitalize="none"
          placeholderTextColor={palette.textMuted}
          style={styles.input}
        />
        <Text style={styles.hint}>{t("settings.apiUrlHint")}</Text>
        <Button
          mode="contained"
          style={styles.btn}
          onPress={() => void setApiBaseUrl(apiUrl)}
        >
          {t("settings.save")}
        </Button>
      </GlassCard>

      <View style={styles.stack}>
        <Button
          mode="outlined"
          textColor={palette.text}
          style={styles.btnOutline}
          onPress={() => i18n.changeLanguage(i18n.language === "en" ? "bg" : "en")}
        >
          {t("settings.language")}: {i18n.language.toUpperCase()}
        </Button>
        <Button mode="contained-tonal" style={styles.btn} onPress={onOpenLegal}>
          {t("settings.legal")}
        </Button>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  label: { color: palette.textMuted, marginBottom: 8, fontSize: 13 },
  input: {
    color: palette.text,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  hint: { color: palette.textMuted, fontSize: 12, marginBottom: 12, lineHeight: 18 },
  stack: { marginTop: 16, gap: 10 },
  btn: { borderRadius: 14 },
  btnOutline: { borderRadius: 14, borderColor: "rgba(255,255,255,0.25)" },
});