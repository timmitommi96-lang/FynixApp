import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { Home, Target, Zap, Wallet, User, Music } from 'lucide-react-native';
import { useT } from './i18n';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NAV_ITEMS = [
  { id: 'home', icon: Home, labelKey: 'home' },
  { id: 'habits', icon: Target, labelKey: 'habits' },
  { id: 'feed', icon: Zap, labelKey: 'feed' },
  { id: 'music', icon: Music, labelKey: 'music' },
  { id: 'profile', icon: User, labelKey: 'profile' },
];

export default function BottomNav() {
  const { screen, setScreen, preferences, theme } = useApp();
  const insets = useSafeAreaInsets();
  const accentColor = theme.colors.primary;

  const tHome = useT('home');
  const tHabits = useT('habits');
  const tFeed = useT('feed');
  const tMoney = useT('music');
  const tProfile = useT('profile');
  const labels: Record<string, string> = { home: tHome, habits: tHabits, feed: tFeed, music: 'Music', profile: tProfile };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 6 }]}>
      <View style={styles.navBar}>
        {NAV_ITEMS.map((item) => {
          const isActive = screen === item.id;
          const Icon = item.icon;

          if (item.id === 'feed') {
            return (
              <Pressable
                key="feed"
                onPress={() => setScreen('feed')}
                style={[styles.feedButton, { backgroundColor: accentColor }]}
              >
                <Zap size={26} color="white" fill="white" />
              </Pressable>
            );
          }

          return (
            <Pressable
              key={item.id}
              onPress={() => setScreen(item.id)}
              style={styles.navItem}
            >
              <Icon
                size={20}
                color={isActive ? accentColor : THEME.colors.mutedForeground}
                fill={isActive ? accentColor : 'none'}
              />
              <Text style={[
                styles.navLabel,
                { color: isActive ? accentColor : THEME.colors.mutedForeground }
              ]}>
                {labels[item.labelKey] || item.labelKey}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingHorizontal: 12,
    backgroundColor: THEME.colors.background,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.cardBorder,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    minWidth: 54,
  },
  navLabel: {
    fontSize: 10,
    marginTop: 3,
    fontWeight: '600',
  },
  feedButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -20,
    ...THEME.glow,
  },
});
