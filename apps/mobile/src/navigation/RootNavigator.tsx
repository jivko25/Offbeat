import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  DarkTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { MiniPlayer } from "../components/MiniPlayer";
import { GlassTabBar } from "../components/ui/GlassTabBar";
import { DownloadsScreen } from "../screens/DownloadsScreen";
import { ImportScreen } from "../screens/ImportScreen";
import { LegalScreen } from "../screens/LegalScreen";
import { LibraryScreen } from "../screens/LibraryScreen";
import { NowPlayingScreen } from "../screens/NowPlayingScreen";
import { PlaylistsScreen } from "../screens/PlaylistsScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { palette } from "../theme/tokens";

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: palette.bg0,
    card: "transparent",
    border: "transparent",
  },
};

function MainTabs({
  onOpenPlaylists,
  onOpenLegal,
}: {
  onOpenPlaylists: () => void;
  onOpenLegal: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: "transparent" },
      }}
      tabBar={(props) => <GlassTabBar {...props} />}
    >
      <Tab.Screen name="Library" options={{ title: t("tabs.library") }}>
        {() => <LibraryScreen onOpenPlaylists={onOpenPlaylists} />}
      </Tab.Screen>
      <Tab.Screen
        name="Import"
        component={ImportScreen}
        options={{ title: t("tabs.import") }}
      />
      <Tab.Screen
        name="Downloads"
        component={DownloadsScreen}
        options={{ title: t("tabs.downloads") }}
      />
      <Tab.Screen name="Settings" options={{ title: t("tabs.settings") }}>
        {() => <SettingsScreen onOpenLegal={onOpenLegal} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export function RootNavigator({
  legalAcknowledged,
  onLegalAck,
}: {
  legalAcknowledged: boolean;
  onLegalAck: () => void;
}) {
  const [nowPlaying, setNowPlaying] = useState(false);
  const [playlists, setPlaylists] = useState(false);
  const [legal, setLegal] = useState(false);

  if (!legalAcknowledged) {
    return <LegalScreen onAck={onLegalAck} />;
  }

  if (legal) {
    return <LegalScreen onAck={() => setLegal(false)} />;
  }

  if (playlists) {
    return <PlaylistsScreen onBack={() => setPlaylists(false)} />;
  }

  if (nowPlaying) {
    return <NowPlayingScreen onClose={() => setNowPlaying(false)} />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <View style={{ flex: 1, backgroundColor: palette.bg0 }}>
        <MainTabs
          onOpenPlaylists={() => setPlaylists(true)}
          onOpenLegal={() => setLegal(true)}
        />
        <MiniPlayer onExpand={() => setNowPlaying(true)} />
      </View>
    </NavigationContainer>
  );
}