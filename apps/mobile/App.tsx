import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./src/i18n";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { getAppMeta, getDb, setAppMeta } from "./src/db/database";
import { offbeatTheme } from "./src/theme/paperTheme";

const LEGAL_KEY = "legal_ack_v1";

export default function App() {
  const [legalAck, setLegalAck] = useState<boolean | null>(null);

  useEffect(() => {
    void (async () => {
      await getDb();
      const v = await getAppMeta(LEGAL_KEY);
      setLegalAck(v === "1");
    })();
  }, []);

  const onLegalAck = async () => {
    await setAppMeta(LEGAL_KEY, "1");
    setLegalAck(true);
  };

  if (legalAck === null) return null;

  return (
    <SafeAreaProvider>
      <PaperProvider theme={offbeatTheme}>
        <StatusBar style="light" />
        <RootNavigator legalAcknowledged={legalAck} onLegalAck={() => void onLegalAck()} />
      </PaperProvider>
    </SafeAreaProvider>
  );
}