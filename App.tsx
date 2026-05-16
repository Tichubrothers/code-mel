import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

type MaterialIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

type AchievementLevel = 'bronze' | 'silver' | 'gold' | 'elite';
type TabName = 'home' | 'stats' | 'custom' | 'profile';

type Tracker = {
  id: string;
  title: string;
  area: string;
  unit: string;
  target: number;
  achievementGoal: number;
  level: AchievementLevel;
  accent: string;
  tint: string;
  icon: MaterialIconName;
  enabled: boolean;
};

type DailyLogs = Record<string, Record<string, number>>;

type PersistedState = {
  trackers: Tracker[];
  logs: DailyLogs;
};

type DraftTracker = {
  title: string;
  area: string;
  unit: string;
  target: string;
  achievementGoal: string;
  level: AchievementLevel;
  accent: string;
};

type LevelDefinition = {
  id: AchievementLevel;
  label: string;
  threshold: number;
  color: string;
};

const STORAGE_KEY = '@zenith-tracker/v2';

const palette = {
  background: '#FAF8FF',
  surface: '#FFFFFF',
  surfaceLow: '#F2F3FF',
  surfaceMid: '#EAEDFF',
  surfaceHigh: '#DAE2FD',
  text: '#131B2E',
  muted: '#464554',
  faint: '#767586',
  outline: '#C7C4D7',
  primary: '#4648D4',
  primaryStrong: '#3437C8',
  primaryContainer: '#6063EE',
  secondary: '#B90538',
  tertiary: '#904900',
  inverse: '#283044',
  inverseText: '#EEF0FF',
  success: '#18B67A',
};

const LEVELS: LevelDefinition[] = [
  { id: 'bronze', label: 'Bronze', threshold: 0.5, color: '#C36A00' },
  { id: 'silver', label: 'Silver', threshold: 0.75, color: '#6F7386' },
  { id: 'gold', label: 'Gold', threshold: 1, color: '#B55D00' },
  { id: 'elite', label: 'Elite', threshold: 1.25, color: palette.primary },
];

const ACCENTS = [
  '#4648D4',
  '#B90538',
  '#904900',
  '#18B67A',
  '#0A74D9',
  '#8A38D6',
  '#C36A00',
  '#0C7C7B',
];

const TINTS = [
  '#ECECFF',
  '#FFE9EF',
  '#FFF1E6',
  '#E6FAF1',
  '#E9F3FF',
  '#F3E9FF',
  '#FFF2DF',
  '#E6F8F7',
];

const DEFAULT_TRACKERS: Tracker[] = [
  {
    id: 'water',
    title: 'Water Intake',
    area: 'Stay hydrated through the day',
    unit: 'glasses',
    target: 8,
    achievementGoal: 30,
    level: 'gold',
    accent: ACCENTS[0],
    tint: TINTS[0],
    icon: 'water-outline',
    enabled: true,
  },
  {
    id: 'fitness',
    title: 'Daily Fitness',
    area: 'Movement and exercise goals',
    unit: 'minutes',
    target: 45,
    achievementGoal: 14,
    level: 'gold',
    accent: ACCENTS[2],
    tint: TINTS[2],
    icon: 'dumbbell',
    enabled: true,
  },
  {
    id: 'nutrition',
    title: 'Nutrition',
    area: 'Balanced meals and energy',
    unit: 'kcal',
    target: 2000,
    achievementGoal: 21,
    level: 'silver',
    accent: palette.success,
    tint: TINTS[3],
    icon: 'food-apple-outline',
    enabled: true,
  },
  {
    id: 'family',
    title: 'Family Time',
    area: 'Connection and check-ins',
    unit: 'check-ins',
    target: 1,
    achievementGoal: 20,
    level: 'silver',
    accent: ACCENTS[0],
    tint: TINTS[0],
    icon: 'account-group-outline',
    enabled: true,
  },
  {
    id: 'money',
    title: 'Savings Goal',
    area: 'Budget and money review',
    unit: 'checks',
    target: 1,
    achievementGoal: 30,
    level: 'gold',
    accent: ACCENTS[2],
    tint: TINTS[2],
    icon: 'cash-multiple',
    enabled: true,
  },
  {
    id: 'books',
    title: 'Reading Habit',
    area: 'Books and learning',
    unit: 'pages',
    target: 20,
    achievementGoal: 30,
    level: 'bronze',
    accent: ACCENTS[1],
    tint: TINTS[1],
    icon: 'book-open-page-variant-outline',
    enabled: true,
  },
  {
    id: 'mindfulness',
    title: 'Mindfulness',
    area: 'Morning breathing and focus',
    unit: 'minutes',
    target: 10,
    achievementGoal: 7,
    level: 'bronze',
    accent: ACCENTS[5],
    tint: TINTS[5],
    icon: 'meditation',
    enabled: false,
  },
  {
    id: 'hobbies',
    title: 'Creative Hobby',
    area: 'Practice something playful',
    unit: 'minutes',
    target: 25,
    achievementGoal: 14,
    level: 'silver',
    accent: ACCENTS[7],
    tint: TINTS[7],
    icon: 'palette-outline',
    enabled: true,
  },
];

const EMPTY_DRAFT: DraftTracker = {
  title: '',
  area: '',
  unit: '',
  target: '1',
  achievementGoal: '14',
  level: 'gold',
  accent: ACCENTS[0],
};

const BADGES: Array<{
  label: string;
  icon: MaterialIconName;
  color: string;
  unlockedAt: number;
}> = [
  { label: 'Early Bird', icon: 'medal-outline', color: palette.primaryContainer, unlockedAt: 1 },
  { label: 'Pro User', icon: 'seal-variant', color: '#FFD3AE', unlockedAt: 2 },
  { label: 'Consistent', icon: 'diamond-stone', color: '#FFD7D7', unlockedAt: 4 },
  { label: 'Launcher', icon: 'rocket-launch-outline', color: palette.primary, unlockedAt: 6 },
  { label: 'Socialite', icon: 'account-group-outline', color: '#ECECFF', unlockedAt: 8 },
  { label: 'Champion', icon: 'trophy-outline', color: '#C36A00', unlockedAt: 12 },
  { label: 'Zen Master', icon: 'meditation', color: '#ECECFF', unlockedAt: 16 },
  { label: 'Victorious', icon: 'trophy-award', color: '#DC2C4F', unlockedAt: 20 },
  { label: 'Night Owl', icon: 'lock-outline', color: '#E4E3EA', unlockedAt: 28 },
  { label: 'Guardian', icon: 'shield-check-outline', color: '#E4E3EA', unlockedAt: 36 },
  { label: 'Stellar', icon: 'auto-fix', color: '#E4E3EA', unlockedAt: 48 },
  { label: 'Explorer', icon: 'map-outline', color: '#E4E3EA', unlockedAt: 60 },
];

export default function App() {
  const [todayKey, setTodayKey] = useState(() => getDateKey(new Date()));
  const [trackers, setTrackers] = useState<Tracker[]>(DEFAULT_TRACKERS);
  const [logs, setLogs] = useState<DailyLogs>({});
  const [hasLoaded, setHasLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [detailTrackerId, setDetailTrackerId] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftTracker>(EMPTY_DRAFT);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!isMounted || stored === null) {
          return;
        }

        const parsed = JSON.parse(stored) as Partial<PersistedState>;
        if (Array.isArray(parsed.trackers)) {
          setTrackers(parsed.trackers.map(normalizeTracker));
        }
        if (parsed.logs && typeof parsed.logs === 'object') {
          setLogs(parsed.logs);
        }
      })
      .catch(() => {
        setTrackers(DEFAULT_TRACKERS);
        setLogs({});
      })
      .finally(() => {
        if (isMounted) {
          setHasLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTodayKey(getDateKey(new Date()));
    }, 60_000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!hasLoaded) {
      return;
    }

    const payload: PersistedState = { trackers, logs };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // The app remains usable if a local write is skipped.
    });
  }, [hasLoaded, logs, trackers]);

  const activeTrackers = useMemo(
    () => trackers.filter((tracker) => tracker.enabled),
    [trackers],
  );
  const todayLog = logs[todayKey] ?? {};
  const completedCount = activeTrackers.filter((tracker) =>
    isTrackerComplete(tracker, todayLog[tracker.id] ?? 0),
  ).length;
  const remainingCount = Math.max(activeTrackers.length - completedCount, 0);
  const totalProgress = activeTrackers.reduce((sum, tracker) => {
    const value = todayLog[tracker.id] ?? 0;
    return sum + Math.min(value / getCompletionTarget(tracker), 1);
  }, 0);
  const dayScore =
    activeTrackers.length === 0
      ? 0
      : Math.round((totalProgress / activeTrackers.length) * 100);
  const streak = useMemo(
    () => calculateStreak(logs, activeTrackers),
    [activeTrackers, logs],
  );
  const weeklyActivity = useMemo(
    () => calculateWeeklyActivity(logs, activeTrackers),
    [activeTrackers, logs],
  );
  const weeklyWins = weeklyActivity.reduce((sum, day) => sum + day.completed, 0);
  const detailTracker = detailTrackerId
    ? trackers.find((tracker) => tracker.id === detailTrackerId) ?? null
    : null;

  const openCreateEditor = () => {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormError('');
    setIsEditorOpen(true);
  };

  const openEditEditor = (tracker: Tracker) => {
    setEditingId(tracker.id);
    setDraft({
      title: tracker.title,
      area: tracker.area,
      unit: tracker.unit,
      target: String(tracker.target),
      achievementGoal: String(tracker.achievementGoal),
      level: tracker.level,
      accent: tracker.accent,
    });
    setFormError('');
    setIsEditorOpen(true);
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setEditingId(null);
    setFormError('');
  };

  const saveTracker = () => {
    const title = draft.title.trim();
    const area = draft.area.trim();
    const unit = draft.unit.trim();
    const target = Number(draft.target);
    const achievementGoal = Number(draft.achievementGoal);
    const accentIndex = Math.max(ACCENTS.indexOf(draft.accent), 0);

    if (title.length < 2) {
      setFormError('Name needs at least 2 characters.');
      return;
    }
    if (unit.length < 1) {
      setFormError('Add a unit, such as minutes, pages, glasses, or check-ins.');
      return;
    }
    if (!Number.isFinite(target) || target < 1) {
      setFormError('Daily target must be 1 or higher.');
      return;
    }
    if (!Number.isFinite(achievementGoal) || achievementGoal < 1) {
      setFormError('Achievement goal must be 1 day or higher.');
      return;
    }

    const tracker: Tracker = {
      id: editingId ?? createId(title),
      title,
      area: area.length > 0 ? area : 'Personal benchmark',
      unit,
      target: Math.round(target),
      achievementGoal: Math.round(achievementGoal),
      level: draft.level,
      accent: draft.accent,
      tint: TINTS[accentIndex] ?? TINTS[0],
      icon: iconForTitle(title),
      enabled: true,
    };

    setTrackers((current) => {
      if (editingId === null) {
        return [tracker, ...current];
      }
      return current.map((item) =>
        item.id === editingId ? { ...tracker, enabled: item.enabled } : item,
      );
    });
    closeEditor();
  };

  const removeTracker = () => {
    if (editingId === null) {
      return;
    }

    const trackerId = editingId;
    setTrackers((current) => current.filter((tracker) => tracker.id !== trackerId));
    setLogs((current) => removeTrackerFromLogs(current, trackerId));
    if (detailTrackerId === trackerId) {
      setDetailTrackerId(null);
    }
    closeEditor();
  };

  const updateProgress = (trackerId: string, delta: number) => {
    setLogs((current) => {
      const dayLog = current[todayKey] ?? {};
      const nextValue = Math.max(0, (dayLog[trackerId] ?? 0) + delta);
      return {
        ...current,
        [todayKey]: {
          ...dayLog,
          [trackerId]: nextValue,
        },
      };
    });
  };

  const setTrackerComplete = (tracker: Tracker) => {
    setLogs((current) => {
      const dayLog = current[todayKey] ?? {};
      return {
        ...current,
        [todayKey]: {
          ...dayLog,
          [tracker.id]: getCompletionTarget(tracker),
        },
      };
    });
  };

  const toggleTracker = (trackerId: string) => {
    setTrackers((current) =>
      current.map((tracker) =>
        tracker.id === trackerId
          ? { ...tracker, enabled: !tracker.enabled }
          : tracker,
      ),
    );
  };

  const navigate = (tab: TabName) => {
    setDetailTrackerId(null);
    setActiveTab(tab);
  };

  const openDetail = (tracker: Tracker) => {
    setDetailTrackerId(tracker.id);
  };

  const renderContent = () => {
    if (detailTracker) {
      return (
        <TrackerDetailScreen
          logs={logs}
          onBack={() => setDetailTrackerId(null)}
          onComplete={() => setTrackerComplete(detailTracker)}
          onEdit={() => openEditEditor(detailTracker)}
          onIncrement={(delta) => updateProgress(detailTracker.id, delta)}
          todayKey={todayKey}
          tracker={detailTracker}
          value={todayLog[detailTracker.id] ?? 0}
        />
      );
    }

    if (activeTab === 'stats') {
      return (
        <StatsScreen
          activeTrackers={activeTrackers}
          dayScore={dayScore}
          streak={streak}
          weeklyActivity={weeklyActivity}
          weeklyWins={weeklyWins}
        />
      );
    }

    if (activeTab === 'custom') {
      return (
        <CustomScreen
          onCreate={openCreateEditor}
          onEditTracker={openEditEditor}
          onToggleTracker={toggleTracker}
          trackers={trackers}
        />
      );
    }

    if (activeTab === 'profile') {
      return (
        <ProfileScreen
          activeCount={activeTrackers.length}
          dayScore={dayScore}
          onCreate={openCreateEditor}
          streak={streak}
        />
      );
    }

    return (
        <HomeScreen
          activeTrackers={activeTrackers}
          dayScore={dayScore}
          onEdit={() => navigate('custom')}
          onIncrement={updateProgress}
          onOpenDetail={openDetail}
          onSetComplete={setTrackerComplete}
        remainingCount={remainingCount}
        todayLog={todayLog}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.appShell}>{renderContent()}</View>
      {!detailTracker && activeTab === 'custom' && (
        <Pressable
          accessibilityLabel="Create tracker"
          accessibilityRole="button"
          onPress={openCreateEditor}
          style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
        >
          <Ionicons color={palette.surface} name="add" size={32} />
        </Pressable>
      )}
      <BottomNav activeTab={detailTracker ? 'stats' : activeTab} onNavigate={navigate} />
      <TrackerEditor
        draft={draft}
        editingId={editingId}
        error={formError}
        isOpen={isEditorOpen}
        onChange={setDraft}
        onClose={closeEditor}
        onRemove={removeTracker}
        onSave={saveTracker}
      />
    </SafeAreaView>
  );
}

function HomeScreen({
  activeTrackers,
  dayScore,
  onEdit,
  onIncrement,
  onOpenDetail,
  onSetComplete,
  remainingCount,
  todayLog,
}: {
  activeTrackers: Tracker[];
  dayScore: number;
  onEdit: () => void;
  onIncrement: (trackerId: string, delta: number) => void;
  onOpenDetail: (tracker: Tracker) => void;
  onSetComplete: (tracker: Tracker) => void;
  remainingCount: number;
  todayLog: Record<string, number>;
}) {
  const orderedTrackers = useMemo(
    () =>
      [...activeTrackers].sort(
        (left, right) => homeTrackerRank(left) - homeTrackerRank(right),
      ),
    [activeTrackers],
  );
  const headline =
    dayScore >= 100
      ? 'Daily Zenith!'
      : dayScore >= 70
        ? 'Excellent Progress!'
        : dayScore >= 35
          ? 'Momentum Building'
          : 'Fresh Start';
  const remainingCopy =
    remainingCount === 0
      ? 'Every active tracker has reached its achievement level today.'
      : `You're only ${remainingCount} ${remainingCount === 1 ? 'task' : 'tasks'} away from achieving your daily zenith.`;

  return (
    <>
      <TopBar title="Zenith" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.ringHero}>
          <ProgressRing
            color={palette.primary}
            progress={dayScore / 100}
            size={260}
            strokeWidth={13}
          >
            <Text style={styles.ringPercent}>{dayScore}%</Text>
            <Text style={styles.ringLabel}>Daily Goal</Text>
          </ProgressRing>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>{headline}</Text>
            <Text style={styles.heroText}>{remainingCopy}</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Trackers</Text>
          <Pressable accessibilityRole="button" onPress={onEdit}>
            <Text style={styles.linkText}>Edit</Text>
          </Pressable>
        </View>
        <View style={styles.trackerStack}>
          {activeTrackers.length === 0 ? (
            <EmptyCard title="No active trackers" text="Add or enable trackers from Custom." />
          ) : (
            orderedTrackers.slice(0, 8).map((tracker) => (
              <ActiveTrackerCard
                key={tracker.id}
                onComplete={() => onSetComplete(tracker)}
                onDecrement={() => onIncrement(tracker.id, -1)}
                onIncrement={() => onIncrement(tracker.id, 1)}
                onPress={() => onOpenDetail(tracker)}
                tracker={tracker}
                value={todayLog[tracker.id] ?? 0}
              />
            ))
          )}
        </View>
      </ScrollView>
    </>
  );
}

function StatsScreen({
  activeTrackers,
  dayScore,
  streak,
  weeklyActivity,
  weeklyWins,
}: {
  activeTrackers: Tracker[];
  dayScore: number;
  streak: number;
  weeklyActivity: Array<{ label: string; score: number; completed: number }>;
  weeklyWins: number;
}) {
  const badgeCount = Math.min(BADGES.length, Math.max(1, Math.floor(weeklyWins / 2)));

  return (
    <>
      <TopBar title="Achievements" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsTitleRow}>
          <View>
            <Text style={styles.overline}>Weekly Activity</Text>
            <Text style={styles.statsHeadline}>Consistency{'\n'}Score</Text>
          </View>
          <Text style={styles.statsScore}>{dayScore}%</Text>
        </View>
        <View style={styles.chartCard}>
          <View style={styles.barRow}>
            {weeklyActivity.map((day) => (
              <View key={day.label} style={styles.barColumn}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(16, day.score)}%`,
                        backgroundColor:
                          day.score >= 80 ? palette.primaryContainer : '#D7DFFF',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{day.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Personal Bests</Text>
        <View style={styles.bestGrid}>
          <BestCard icon="fire" label="Longest Streak" value={`${Math.max(streak, 1)} Days`} />
          <BestCard icon="timer-outline" label="Deep Focus" value={`${Math.max(1.5, activeTrackers.length / 2).toFixed(1)} Hrs`} />
          <BestCard icon="check-circle-outline" label="Daily Tasks" value={`${weeklyWins} Done`} />
          <BestCard icon="star-circle-outline" label="XP Gained" value={`${(weeklyWins * 0.8 + dayScore / 10).toFixed(1)}k`} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Badges Unlocked</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {badgeCount} / {BADGES.length}
            </Text>
          </View>
        </View>
        <View style={styles.badgeGrid}>
          {BADGES.map((badge, index) => (
            <BadgeItem
              badge={badge}
              isUnlocked={index < badgeCount}
              key={badge.label}
            />
          ))}
        </View>

        <LinearGradient
          colors={['#17256E', palette.primary, '#111A4B']}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.rollCard}
        >
          <Text style={styles.rollTitle}>You're on a roll!</Text>
          <Text style={styles.rollText}>
            Keep up the momentum to unlock the Elite tier.
          </Text>
        </LinearGradient>
      </ScrollView>
    </>
  );
}

function CustomScreen({
  onCreate,
  onEditTracker,
  onToggleTracker,
  trackers,
}: {
  onCreate: () => void;
  onEditTracker: (tracker: Tracker) => void;
  onToggleTracker: (trackerId: string) => void;
  trackers: Tracker[];
}) {
  return (
    <>
      <TopBar actionTitle="Customize" title="Zenith" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.customHero}>
          <View style={styles.customHeroCopy}>
            <Text style={styles.customHeroTitle}>Tailor Your Journey</Text>
            <Text style={styles.customHeroText}>
              Enable the habits you want to master and set your personal benchmarks.
            </Text>
          </View>
          <MaterialCommunityIcons
            color="rgba(70, 72, 212, 0.18)"
            name="note-edit-outline"
            size={58}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleLarge}>Your Trackers</Text>
          <Text style={styles.liveLabel}>Live Updates</Text>
        </View>

        <View style={styles.trackerStack}>
          {trackers.map((tracker) => (
            <CustomizeTrackerCard
              key={tracker.id}
              onEdit={() => onEditTracker(tracker)}
              onToggle={() => onToggleTracker(tracker.id)}
              tracker={tracker}
            />
          ))}
        </View>

        <View style={styles.premiumCard}>
          <View style={styles.premiumCopy}>
            <Text style={styles.premiumTitle}>Unlock Custom Metrics</Text>
            <Text style={styles.premiumText}>
              Create your own trackers with custom icons and automated notifications.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onCreate}
              style={({ pressed }) => [styles.premiumButton, pressed && styles.pressed]}
            >
              <Text style={styles.premiumButtonText}>Add Tracker</Text>
            </Pressable>
          </View>
          <MaterialCommunityIcons
            color="rgba(238, 240, 255, 0.12)"
            name="auto-fix"
            size={120}
            style={styles.premiumIcon}
          />
        </View>
      </ScrollView>
    </>
  );
}

function TrackerDetailScreen({
  logs,
  onBack,
  onComplete,
  onEdit,
  onIncrement,
  todayKey,
  tracker,
  value,
}: {
  logs: DailyLogs;
  onBack: () => void;
  onComplete: () => void;
  onEdit: () => void;
  onIncrement: (delta: number) => void;
  todayKey: string;
  tracker: Tracker;
  value: number;
}) {
  const completionTarget = getCompletionTarget(tracker);
  const progress = Math.min(value / completionTarget, 1);
  const remaining = Math.max(completionTarget - value, 0);
  const history = Array.from({ length: 4 }, (_, index) => {
    const offset = -index - 1;
    const key = getOffsetDateKey(offset);
    const dayValue = logs[key]?.[tracker.id] ?? 0;
    return {
      date: key,
      label: index === 0 ? 'Yesterday' : formatShortDate(key),
      value: dayValue,
      status: dayValue >= completionTarget ? 'Optimal' : 'Building',
    };
  });

  return (
    <>
      <DetailTopBar onBack={onBack} onEdit={onEdit} title={tracker.title} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.detailRingWrap}>
          <ProgressRing
            color={tracker.accent}
            progress={progress}
            size={230}
            strokeWidth={12}
          >
            <Text style={styles.detailNumber}>{formatValue(value)}</Text>
            <Text style={styles.ringLabel}>
              of {formatValue(completionTarget)} {tracker.unit}
            </Text>
          </ProgressRing>
          <View style={styles.macroRow}>
            <DetailChip label="Today" value={`${Math.round(progress * 100)}%`} />
            <DetailChip label="Left" value={String(remaining)} />
            <DetailChip label="Goal" value={`${tracker.achievementGoal}d`} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Log</Text>
        <View style={styles.detailLogCard}>
          <View style={styles.detailLogTop}>
            <Text style={styles.detailLogLabel}>Add {tracker.unit}</Text>
            <Text style={[styles.detailLogAmount, { color: tracker.accent }]}>
              {formatValue(value)} {tracker.unit}
            </Text>
          </View>
          <View style={styles.detailStepper}>
            <Pressable
              accessibilityRole="button"
              onPress={() => onIncrement(-1)}
              style={({ pressed }) => [styles.detailStepButton, pressed && styles.pressed]}
            >
              <Ionicons color={palette.surface} name="remove" size={24} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => onIncrement(1)}
              style={({ pressed }) => [styles.detailStepButton, pressed && styles.pressed]}
            >
              <Ionicons color={palette.surface} name="add" size={24} />
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={onComplete}
            style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}
          >
            <Ionicons color={palette.surface} name="add" size={20} />
            <Text style={styles.confirmButtonText}>Confirm Entry</Text>
          </Pressable>
        </View>

        <View style={[styles.achievementCard, { backgroundColor: tracker.accent }]}>
          <View style={styles.achievementMedal}>
            <MaterialCommunityIcons color={palette.surface} name="medal-outline" size={34} />
          </View>
          <View style={styles.achievementCopy}>
            <Text style={styles.achievementOverline}>Next Achievement</Text>
            <Text style={styles.achievementTitle}>
              {getLevel(tracker.level).label} Level
            </Text>
            <Text style={styles.achievementText}>
              Log {remaining} more {tracker.unit} to earn this badge today.
            </Text>
            <View style={styles.achievementTrack}>
              <View
                style={[
                  styles.achievementFill,
                  { width: `${Math.round(progress * 100)}%` },
                ]}
              />
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Weekly History</Text>
          <Text style={styles.linkText}>View All</Text>
        </View>
        <View style={styles.historyStack}>
          {history.map((item) => (
            <View key={item.date} style={styles.historyRow}>
              <View style={styles.historyIcon}>
                <MaterialCommunityIcons color={palette.primary} name="calendar-check-outline" size={22} />
              </View>
              <View style={styles.historyCopy}>
                <Text style={styles.historyTitle}>{item.label}</Text>
                <Text style={styles.historyMeta}>
                  Logged {formatValue(item.value)} {tracker.unit}
                </Text>
              </View>
              <View
                style={[
                  styles.historyStatus,
                  item.status === 'Optimal' ? styles.historyStatusGood : styles.historyStatusWarn,
                ]}
              >
                <Text
                  style={[
                    styles.historyStatusText,
                    item.status === 'Optimal'
                      ? styles.historyStatusTextGood
                      : styles.historyStatusTextWarn,
                  ]}
                >
                  {item.status}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.tipGrid}>
          <View style={styles.recipeCard}>
            <MaterialCommunityIcons color={palette.surface} name={tracker.icon} size={30} />
            <Text style={styles.recipeEyebrow}>Focus Idea</Text>
            <Text style={styles.recipeTitle}>{tracker.title}</Text>
          </View>
          <View style={styles.tipCard}>
            <MaterialCommunityIcons color={palette.primary} name="lightbulb-on-outline" size={22} />
            <Text style={styles.tipText}>
              Pro tip: Smaller entries throughout the day make streaks easier to keep.
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

function ProfileScreen({
  activeCount,
  dayScore,
  onCreate,
  streak,
}: {
  activeCount: number;
  dayScore: number;
  onCreate: () => void;
  streak: number;
}) {
  return (
    <>
      <TopBar title="Profile" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHero}>
          <View style={styles.profileAvatarLarge}>
            <Ionicons color={palette.primary} name="person" size={42} />
          </View>
          <Text style={styles.profileName}>Zenith User</Text>
          <Text style={styles.profileMeta}>Daily achievement tracker</Text>
        </View>
        <View style={styles.bestGrid}>
          <BestCard icon="bolt" label="Daily Score" value={`${dayScore}%`} />
          <BestCard icon="fire" label="Current Streak" value={`${streak} Days`} />
          <BestCard icon="target" label="Active Trackers" value={String(activeCount)} />
          <BestCard icon="trophy-outline" label="Current Tier" value={dayScore >= 100 ? 'Elite' : 'Gold'} />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onCreate}
          style={({ pressed }) => [styles.profileAction, pressed && styles.pressed]}
        >
          <Text style={styles.profileActionText}>Create New Tracker</Text>
        </Pressable>
      </ScrollView>
    </>
  );
}

function TopBar({
  actionTitle,
  title,
}: {
  actionTitle?: string;
  title: string;
}) {
  return (
    <View style={styles.topBar}>
      <View style={styles.brandGroup}>
        <MaterialCommunityIcons color={palette.primary} name="lightning-bolt-outline" size={28} />
        <Text style={styles.brandTitle}>{title}</Text>
      </View>
      <View style={styles.topBarRight}>
        {actionTitle && <Text style={styles.topBarActionTitle}>{actionTitle}</Text>}
        <View style={styles.avatar}>
          <Ionicons color={palette.primary} name="person" size={20} />
        </View>
      </View>
    </View>
  );
}

function DetailTopBar({
  onBack,
  onEdit,
  title,
}: {
  onBack: () => void;
  onEdit: () => void;
  title: string;
}) {
  return (
    <View style={styles.topBar}>
      <View style={styles.brandGroup}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Ionicons color={palette.primary} name="arrow-back" size={24} />
        </Pressable>
        <Text numberOfLines={1} style={styles.brandTitle}>
          {title}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onEdit}
        style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
      >
        <MaterialCommunityIcons color={palette.primary} name="clipboard-edit-outline" size={22} />
      </Pressable>
    </View>
  );
}

function BottomNav({
  activeTab,
  onNavigate,
}: {
  activeTab: TabName;
  onNavigate: (tab: TabName) => void;
}) {
  const items: Array<{ tab: TabName; label: string; icon: IoniconName }> = [
    { tab: 'home', label: 'Home', icon: 'home-outline' },
    { tab: 'stats', label: 'Stats', icon: 'bar-chart-outline' },
    { tab: 'custom', label: 'Custom', icon: 'options-outline' },
    { tab: 'profile', label: 'Profile', icon: 'person-outline' },
  ];

  return (
    <View style={styles.bottomNavOuter}>
      <View style={styles.bottomNav}>
        {items.map((item) => {
          const isActive = activeTab === item.tab;
          return (
            <Pressable
              accessibilityRole="button"
              key={item.tab}
              onPress={() => onNavigate(item.tab)}
              style={({ pressed }) => [
                styles.navItem,
                isActive && styles.navItemActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                color={isActive ? palette.surface : palette.text}
                name={isActive ? activeIcon(item.icon) : item.icon}
                size={24}
              />
              <Text style={[styles.navText, isActive && styles.navTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ProgressRing({
  children,
  color,
  progress,
  size,
  strokeWidth,
}: {
  children: React.ReactNode;
  color: string;
  progress: number;
  size: number;
  strokeWidth: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const clamped = Math.max(0, Math.min(progress, 1));
  const offset = circumference - clamped * circumference;

  return (
    <View style={[styles.ring, { height: size, width: size }]}>
      <Svg height={size} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          stroke={palette.surfaceMid}
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          stroke={color}
          strokeDasharray={[circumference, circumference]}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.ringCenter}>{children}</View>
    </View>
  );
}

function ActiveTrackerCard({
  onComplete,
  onDecrement,
  onIncrement,
  onPress,
  tracker,
  value,
}: {
  onComplete: () => void;
  onDecrement: () => void;
  onIncrement: () => void;
  onPress: () => void;
  tracker: Tracker;
  value: number;
}) {
  const completionTarget = getCompletionTarget(tracker);
  const progress = Math.min(value / completionTarget, 1);
  const progressPercent = Math.round(progress * 100);
  const isComplete = value >= completionTarget;
  const status = getTrackerStatus(tracker, isComplete);

  return (
    <View
      style={[
        styles.activeCard,
        {
          backgroundColor: isComplete ? tracker.tint : palette.surface,
          borderColor: isComplete ? tracker.accent : '#DDE6EF',
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.activeCardTop, pressed && styles.pressed]}
      >
        <View style={[styles.cardIcon, { backgroundColor: tracker.tint }]}>
          <MaterialCommunityIcons color={tracker.accent} name={tracker.icon} size={32} />
        </View>
        <View style={styles.activeCardTitleGroup}>
          <Text numberOfLines={1} style={styles.activeCardTitle}>
            {cleanTrackerTitle(tracker.title)}
          </Text>
          <Text numberOfLines={1} style={styles.activeCardMeta}>
            {formatCompactValue(value)} / {formatCompactValue(completionTarget)} {tracker.unit}
          </Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: tracker.tint }]}>
          <Text style={[styles.statusPillText, { color: tracker.accent }]}>
            {status}
          </Text>
        </View>
      </Pressable>

      <View style={styles.activeCardBody}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: tracker.accent,
                width: `${Math.round(progress * 100)}%`,
              },
            ]}
          />
        </View>
        <View style={styles.activeCardFooter}>
          <Text numberOfLines={1} style={styles.progressPercentText}>
            {progressPercent}%
          </Text>
          <View style={styles.trackerControls}>
            <Pressable
              accessibilityLabel={`Decrease ${tracker.title}`}
              accessibilityRole="button"
              onPress={onDecrement}
              style={({ pressed }) => [
                styles.trackerControlButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.trackerControlText}>-</Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`Increase ${tracker.title}`}
              accessibilityRole="button"
              onPress={onIncrement}
              style={({ pressed }) => [
                styles.trackerControlButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.trackerControlText}>+</Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`${isComplete ? 'Done' : 'Complete'} ${tracker.title}`}
              accessibilityRole="button"
              onPress={onComplete}
              style={({ pressed }) => [
                styles.trackerCompleteButton,
                { backgroundColor: isComplete ? palette.text : tracker.accent },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.trackerCompleteText}>
                {isComplete ? 'Done' : 'Complete'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

function CustomizeTrackerCard({
  onEdit,
  onToggle,
  tracker,
}: {
  onEdit: () => void;
  onToggle: () => void;
  tracker: Tracker;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onEdit}
      style={({ pressed }) => [
        styles.customCard,
        !tracker.enabled && styles.disabledCard,
        pressed && styles.pressedScale,
      ]}
    >
      <View style={styles.customCardHeader}>
        <View style={styles.customTitleGroup}>
          <View style={[styles.cardIcon, { backgroundColor: tracker.tint }]}>
            <MaterialCommunityIcons color={tracker.accent} name={tracker.icon} size={28} />
          </View>
          <View style={styles.customCopy}>
            <Text numberOfLines={1} style={styles.customTitle}>
              {tracker.title}
            </Text>
            <Text numberOfLines={1} style={styles.customMeta}>
              {tracker.area}
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: tracker.enabled }}
          onPress={(event) => {
            event.stopPropagation();
            onToggle();
          }}
          style={({ pressed }) => [
            styles.switchTrack,
            tracker.enabled && styles.switchTrackActive,
            pressed && styles.pressed,
          ]}
        >
          <View style={[styles.switchKnob, tracker.enabled && styles.switchKnobActive]} />
        </Pressable>
      </View>
      <View style={styles.customDivider} />
      <View style={styles.customFormGrid}>
        <MetricInput label="Daily Target" unit={tracker.unit} value={tracker.target} />
        <MetricInput label="Achievement Goal" unit="day streak" value={tracker.achievementGoal} />
      </View>
    </Pressable>
  );
}

function MetricInput({
  label,
  unit,
  value,
}: {
  label: string;
  unit: string;
  value: number;
}) {
  return (
    <View style={styles.metricInputGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.metricInputRow}>
        <View style={styles.metricInputBox}>
          <Text style={styles.metricInputText}>{value}</Text>
        </View>
        <Text style={styles.metricInputUnit}>{unit}</Text>
      </View>
    </View>
  );
}

function BestCard({
  icon,
  label,
  value,
}: {
  icon: MaterialIconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.bestCard}>
      <MaterialCommunityIcons color={palette.tertiary} name={icon} size={24} />
      <Text style={styles.bestLabel}>{label}</Text>
      <Text style={styles.bestValue}>{value}</Text>
    </View>
  );
}

function BadgeItem({
  badge,
  isUnlocked,
}: {
  badge: { label: string; icon: MaterialIconName; color: string };
  isUnlocked: boolean;
}) {
  return (
    <View style={styles.badgeItem}>
      <View
        style={[
          styles.badgeCircle,
          { backgroundColor: isUnlocked ? badge.color : '#E7E5EC' },
          !isUnlocked && styles.badgeLocked,
        ]}
      >
        <MaterialCommunityIcons
          color={isUnlocked ? palette.surface : '#B8B6C0'}
          name={isUnlocked ? badge.icon : 'lock-outline'}
          size={28}
        />
      </View>
      <Text style={[styles.badgeLabel, !isUnlocked && styles.badgeLabelLocked]}>
        {badge.label}
      </Text>
    </View>
  );
}

function DetailChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailChip}>
      <Text style={styles.detailChipLabel}>{label}</Text>
      <Text style={styles.detailChipValue}>{value}</Text>
    </View>
  );
}

function EmptyCard({ text, title }: { text: string; title: string }) {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

function TrackerEditor({
  draft,
  editingId,
  error,
  isOpen,
  onChange,
  onClose,
  onRemove,
  onSave,
}: {
  draft: DraftTracker;
  editingId: string | null;
  error: string;
  isOpen: boolean;
  onChange: (draft: DraftTracker) => void;
  onClose: () => void;
  onRemove: () => void;
  onSave: () => void;
}) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={isOpen}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', default: undefined })}
        style={styles.modalOverlay}
      >
        <View style={styles.editorSheet}>
          <View style={styles.editorHeader}>
            <Text style={styles.editorTitle}>
              {editingId === null ? 'New Tracker' : 'Edit Tracker'}
            </Text>
            <Pressable
              accessibilityLabel="Close editor"
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
            >
              <Ionicons color={palette.text} name="close" size={24} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.editorContent}
            keyboardShouldPersistTaps="handled"
          >
            <LabeledInput
              label="Name"
              onChangeText={(title) => onChange({ ...draft, title })}
              placeholder="Water Intake"
              value={draft.title}
            />
            <LabeledInput
              label="Description"
              onChangeText={(area) => onChange({ ...draft, area })}
              placeholder="Stay hydrated through the day"
              value={draft.area}
            />
            <View style={styles.editorGrid}>
              <LabeledInput
                keyboardType="numeric"
                label="Daily Target"
                onChangeText={(target) =>
                  onChange({ ...draft, target: cleanNumber(target) })
                }
                placeholder="8"
                value={draft.target}
              />
              <LabeledInput
                label="Unit"
                onChangeText={(unit) => onChange({ ...draft, unit })}
                placeholder="glasses"
                value={draft.unit}
              />
            </View>
            <LabeledInput
              keyboardType="numeric"
              label="Achievement Goal"
              onChangeText={(achievementGoal) =>
                onChange({ ...draft, achievementGoal: cleanNumber(achievementGoal) })
              }
              placeholder="30"
              value={draft.achievementGoal}
            />

            <Text style={styles.fieldLabel}>Achievement Level</Text>
            <View style={styles.levelOptions}>
              {LEVELS.map((level) => (
                <Pressable
                  accessibilityRole="button"
                  key={level.id}
                  onPress={() => onChange({ ...draft, level: level.id })}
                  style={({ pressed }) => [
                    styles.levelOption,
                    draft.level === level.id && {
                      backgroundColor: '#ECECFF',
                      borderColor: palette.primary,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.levelDot, { backgroundColor: level.color }]} />
                  <Text style={styles.levelOptionText}>{level.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Color</Text>
            <View style={styles.colorGrid}>
              {ACCENTS.map((accent) => (
                <Pressable
                  accessibilityLabel={`Select color ${accent}`}
                  accessibilityRole="button"
                  key={accent}
                  onPress={() => onChange({ ...draft, accent })}
                  style={({ pressed }) => [
                    styles.colorSwatch,
                    { backgroundColor: accent },
                    draft.accent === accent && styles.colorSwatchSelected,
                    pressed && styles.pressed,
                  ]}
                />
              ))}
            </View>

            {error.length > 0 && <Text style={styles.errorText}>{error}</Text>}
          </ScrollView>

          <View style={styles.editorActions}>
            {editingId !== null && (
              <Pressable
                accessibilityRole="button"
                onPress={onRemove}
                style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            )}
            <View style={styles.editorSpacer} />
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onSave}
              style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function LabeledInput({
  keyboardType,
  label,
  onChangeText,
  placeholder,
  value,
}: {
  keyboardType?: 'default' | 'numeric';
  label: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  value: string;
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.faint}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

function getDateKey(date: Date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function getOffsetDateKey(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return getDateKey(date);
}

function formatShortDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    weekday: 'long',
  }).format(new Date(year, month - 1, day));
}

function normalizeTracker(rawTracker: Tracker): Tracker {
  const tracker = rawTracker as Partial<Tracker>;
  const title = tracker.title ?? 'Tracker';
  const accent = tracker.accent && ACCENTS.includes(tracker.accent)
    ? tracker.accent
    : ACCENTS[0];
  const accentIndex = Math.max(ACCENTS.indexOf(accent), 0);
  const level = LEVELS.some((item) => item.id === tracker.level)
    ? (tracker.level as AchievementLevel)
    : 'gold';

  return {
    id: tracker.id ?? createId(title),
    title,
    area: tracker.area ?? 'Personal benchmark',
    unit: tracker.unit ?? 'times',
    target: Math.max(1, Math.round(Number(tracker.target) || 1)),
    achievementGoal: Math.max(1, Math.round(Number(tracker.achievementGoal) || 14)),
    level,
    accent,
    tint: tracker.tint ?? TINTS[accentIndex] ?? TINTS[0],
    icon: tracker.icon ?? iconForTitle(title),
    enabled: tracker.enabled !== false,
  };
}

function getLevel(levelId: AchievementLevel) {
  return LEVELS.find((level) => level.id === levelId) ?? LEVELS[2];
}

function getCompletionTarget(tracker: Tracker) {
  return Math.max(1, Math.ceil(tracker.target * getLevel(tracker.level).threshold));
}

function isTrackerComplete(tracker: Tracker, value: number) {
  return value >= getCompletionTarget(tracker);
}

function calculateStreak(logs: DailyLogs, trackers: Tracker[]) {
  if (trackers.length === 0) {
    return 0;
  }

  let streak = 0;
  for (let offset = 0; offset > -120; offset -= 1) {
    const dateKey = getOffsetDateKey(offset);
    const dayLog = logs[dateKey] ?? {};
    const didCompleteDay = trackers.every((tracker) =>
      isTrackerComplete(tracker, dayLog[tracker.id] ?? 0),
    );

    if (!didCompleteDay) {
      break;
    }
    streak += 1;
  }

  return streak;
}

function calculateWeeklyActivity(logs: DailyLogs, trackers: Tracker[]) {
  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = getOffsetDateKey(index - 6);
    const [year, month, day] = dateKey.split('-').map(Number);
    const label = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
      .format(new Date(year, month - 1, day))
      .slice(0, 3)
      .toUpperCase();
    const dayLog = logs[dateKey] ?? {};
    const completed = trackers.filter((tracker) =>
      isTrackerComplete(tracker, dayLog[tracker.id] ?? 0),
    ).length;
    const progress = trackers.reduce((sum, tracker) => {
      const value = dayLog[tracker.id] ?? 0;
      return sum + Math.min(value / getCompletionTarget(tracker), 1);
    }, 0);
    const score =
      trackers.length === 0 ? 0 : Math.round((progress / trackers.length) * 100);
    const seededScore = score > 0 ? score : [36, 58, 78, 44, 64, 86, 52][index];

    return { completed, label, score: seededScore };
  });
}

function activeIcon(icon: IoniconName): IoniconName {
  const filled: Partial<Record<IoniconName, IoniconName>> = {
    'home-outline': 'home',
    'bar-chart-outline': 'bar-chart',
    'options-outline': 'options',
    'person-outline': 'person',
  };

  return filled[icon] ?? icon;
}

function iconForTitle(title: string): MaterialIconName {
  const lower = title.toLowerCase();
  if (lower.includes('water')) return 'water-outline';
  if (lower.includes('fit') || lower.includes('exercise')) return 'dumbbell';
  if (lower.includes('food') || lower.includes('nutrition')) return 'food-apple-outline';
  if (lower.includes('family')) return 'account-group-outline';
  if (lower.includes('money') || lower.includes('saving') || lower.includes('budget')) return 'cash-multiple';
  if (lower.includes('book') || lower.includes('read')) return 'book-open-page-variant-outline';
  if (lower.includes('mind') || lower.includes('meditat')) return 'meditation';
  if (lower.includes('hobby') || lower.includes('creative')) return 'palette-outline';
  return 'star-outline';
}

function createId(title: string) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'tracker'}-${Date.now().toString(36)}`;
}

function cleanNumber(value: string) {
  return value.replace(/[^0-9]/g, '').slice(0, 5);
}

function removeTrackerFromLogs(logs: DailyLogs, trackerId: string) {
  return Object.entries(logs).reduce<DailyLogs>((nextLogs, [dateKey, dayLog]) => {
    const { [trackerId]: _removed, ...rest } = dayLog;
    nextLogs[dateKey] = rest;
    return nextLogs;
  }, {});
}

function formatValue(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);
}

function formatCompactValue(value: number) {
  if (value < 1000) {
    return formatValue(value);
  }

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 1,
    notation: 'compact',
  }).format(value);
}

function cleanTrackerTitle(title: string) {
  return title.replace(' Intake', '').replace('Daily ', '').replace(' Habit', '');
}

function getTrackerStatus(tracker: Tracker, isComplete: boolean) {
  if (isComplete) {
    if (tracker.id.includes('family')) return 'Connected';
    if (tracker.id.includes('nutrition')) return 'Nourished';
    if (tracker.id.includes('books')) return 'Reader';
    if (tracker.id.includes('money')) return 'On Track';
    if (tracker.id.includes('fitness')) return 'Strong';
    if (tracker.id.includes('water')) return 'Hydrated';
    return 'Done';
  }

  const level = getLevel(tracker.level).label;
  if (tracker.id.includes('books')) return 'Reader';
  if (tracker.id.includes('money')) return 'On Track';
  return level;
}

function homeTrackerRank(tracker: Tracker) {
  const label = `${tracker.id} ${tracker.title}`.toLowerCase();
  const order = [
    'family',
    'nutrition',
    'book',
    'money',
    'saving',
    'fitness',
    'water',
    'hobby',
    'creative',
  ];
  const index = order.findIndex((term) => label.includes(term));
  return index === -1 ? order.length : index;
}

const cardShadow = Platform.select({
  web: {
    boxShadow: '0 14px 30px rgba(19, 27, 46, 0.06)',
  },
  default: {
    elevation: 3,
    shadowColor: '#131B2E',
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
  },
});

const navShadow = Platform.select({
  web: {
    boxShadow: '0 -10px 24px rgba(19, 27, 46, 0.06)',
  },
  default: {
    elevation: 8,
    shadowColor: '#131B2E',
    shadowOffset: { height: -6, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
  },
});

const fabShadow = Platform.select({
  web: {
    boxShadow: '0 16px 26px rgba(70, 72, 212, 0.34)',
  },
  default: {
    elevation: 10,
    shadowColor: palette.primary,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
  },
});

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: palette.background,
    flex: 1,
  },
  appShell: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: 760,
    paddingBottom: 90,
    width: '100%',
  },
  scrollContent: {
    gap: 28,
    paddingBottom: 38,
    paddingHorizontal: 24,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  brandGroup: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  brandTitle: {
    color: palette.primary,
    flexShrink: 1,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 36,
  },
  topBarRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  topBarActionTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: palette.surfaceHigh,
    borderColor: palette.primaryContainer,
    borderRadius: 20,
    borderWidth: 2,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  backButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 34,
  },
  ringHero: {
    alignItems: 'center',
    gap: 28,
    paddingTop: 12,
  },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  ringPercent: {
    color: palette.text,
    fontSize: 58,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 64,
  },
  ringLabel: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  heroCopy: {
    alignItems: 'center',
    gap: 10,
    maxWidth: 360,
  },
  heroTitle: {
    color: palette.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 38,
    textAlign: 'center',
  },
  heroText: {
    color: palette.muted,
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 28,
    textAlign: 'center',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 30,
  },
  sectionTitleLarge: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 36,
  },
  linkText: {
    color: palette.primary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0,
  },
  liveLabel: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  trackerStack: {
    gap: 16,
  },
  activeCard: {
    borderWidth: 1.5,
    borderRadius: 28,
    gap: 22,
    padding: 18,
    ...cardShadow,
  },
  cardIcon: {
    alignItems: 'center',
    borderRadius: 24,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  activeCardBody: {
    gap: 20,
  },
  activeCardTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'space-between',
    minHeight: 64,
    width: '100%',
  },
  activeCardTitleGroup: {
    flex: 1,
    minWidth: 0,
  },
  activeCardTitle: {
    color: palette.text,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 29,
  },
  activeCardMeta: {
    color: '#6B7280',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 25,
  },
  statusPill: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  statusPillText: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0,
  },
  progressTrack: {
    backgroundColor: '#DDE7F0',
    borderRadius: 999,
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 999,
    height: '100%',
  },
  activeCardFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  progressPercentText: {
    color: '#6B7280',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    minWidth: 76,
  },
  trackerControls: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 8,
    justifyContent: 'flex-end',
  },
  trackerControlButton: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: '#D9E3EC',
    borderRadius: 14,
    borderWidth: 1.5,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  trackerControlText: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 30,
  },
  trackerCompleteButton: {
    alignItems: 'center',
    borderRadius: 14,
    height: 54,
    justifyContent: 'center',
    minWidth: 106,
    paddingHorizontal: 14,
  },
  trackerCompleteText: {
    color: palette.surface,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  customHero: {
    alignItems: 'center',
    backgroundColor: '#E8E5FF',
    borderRadius: 28,
    flexDirection: 'row',
    gap: 18,
    justifyContent: 'space-between',
    padding: 24,
    ...cardShadow,
  },
  customHeroCopy: {
    flex: 1,
    gap: 8,
    minWidth: 0,
  },
  customHeroTitle: {
    color: palette.primary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 34,
  },
  customHeroText: {
    color: palette.muted,
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0,
    lineHeight: 24,
  },
  customCard: {
    backgroundColor: palette.surface,
    borderRadius: 28,
    gap: 16,
    padding: 16,
    ...cardShadow,
  },
  disabledCard: {
    opacity: 0.48,
  },
  customCardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'space-between',
  },
  customTitleGroup: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 14,
    minWidth: 0,
  },
  customCopy: {
    flex: 1,
    minWidth: 0,
  },
  customTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 25,
  },
  customMeta: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0,
  },
  customDivider: {
    backgroundColor: palette.surfaceMid,
    height: 1,
  },
  customFormGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 22,
  },
  metricInputGroup: {
    gap: 8,
    minWidth: 150,
  },
  fieldLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  metricInputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  metricInputBox: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderBottomColor: palette.outline,
    borderBottomWidth: 2,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    justifyContent: 'center',
    minHeight: 46,
    width: 78,
  },
  metricInputText: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0,
  },
  metricInputUnit: {
    color: palette.muted,
    flexShrink: 1,
    fontSize: 16,
    letterSpacing: 0,
  },
  switchTrack: {
    backgroundColor: palette.surfaceHigh,
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 3,
    width: 50,
  },
  switchTrackActive: {
    backgroundColor: palette.primary,
  },
  switchKnob: {
    backgroundColor: palette.surface,
    borderRadius: 11,
    height: 22,
    width: 22,
  },
  switchKnobActive: {
    transform: [{ translateX: 22 }],
  },
  premiumCard: {
    backgroundColor: palette.inverse,
    borderColor: '#101728',
    borderRadius: 28,
    borderWidth: 1,
    minHeight: 212,
    overflow: 'hidden',
    padding: 24,
  },
  premiumCopy: {
    gap: 12,
    maxWidth: 300,
    zIndex: 1,
  },
  premiumTitle: {
    color: palette.inverseText,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 36,
  },
  premiumText: {
    color: palette.inverseText,
    fontSize: 16,
    lineHeight: 24,
  },
  premiumButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: palette.primaryContainer,
    borderRadius: 999,
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 4,
    paddingHorizontal: 18,
  },
  premiumButtonText: {
    color: palette.surface,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  premiumIcon: {
    bottom: -32,
    position: 'absolute',
    right: -16,
    transform: [{ rotate: '-14deg' }],
  },
  statsTitleRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overline: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  statsHeadline: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 36,
    marginTop: 4,
  },
  statsScore: {
    color: palette.primary,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 50,
  },
  chartCard: {
    backgroundColor: palette.surfaceLow,
    borderBottomColor: palette.primary,
    borderBottomWidth: 3,
    borderRadius: 28,
    height: 242,
    justifyContent: 'flex-end',
    padding: 22,
  },
  barRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 12,
    height: 190,
    justifyContent: 'space-between',
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barTrack: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
  },
  barFill: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    width: '100%',
  },
  barLabel: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
  },
  bestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  bestCard: {
    backgroundColor: palette.surface,
    borderRadius: 28,
    flexGrow: 1,
    gap: 8,
    minHeight: 136,
    minWidth: 150,
    padding: 22,
    ...cardShadow,
  },
  bestLabel: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0,
  },
  bestValue: {
    color: palette.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 32,
  },
  countPill: {
    backgroundColor: '#E9E8FF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  countPillText: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  badgeItem: {
    alignItems: 'center',
    gap: 8,
    width: '20%',
    minWidth: 68,
  },
  badgeCircle: {
    alignItems: 'center',
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    width: 60,
    ...cardShadow,
  },
  badgeLocked: {
    shadowOpacity: 0,
  },
  badgeLabel: {
    color: palette.text,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0,
    textAlign: 'center',
  },
  badgeLabelLocked: {
    color: '#B8B6C0',
  },
  rollCard: {
    borderRadius: 28,
    gap: 8,
    minHeight: 150,
    justifyContent: 'center',
    padding: 30,
  },
  rollTitle: {
    color: palette.surface,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 34,
  },
  rollText: {
    color: palette.surface,
    fontSize: 17,
    lineHeight: 25,
    maxWidth: 300,
  },
  detailRingWrap: {
    alignItems: 'center',
    gap: 22,
    paddingTop: 12,
  },
  detailNumber: {
    color: palette.text,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 52,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 12,
  },
  detailChip: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderRadius: 22,
    minWidth: 82,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  detailChipLabel: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0,
  },
  detailChipValue: {
    color: palette.text,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0,
  },
  detailLogCard: {
    backgroundColor: palette.surface,
    borderColor: '#E2E4F8',
    borderRadius: 28,
    borderWidth: 1,
    gap: 22,
    padding: 24,
    ...cardShadow,
  },
  detailLogTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLogLabel: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0,
  },
  detailLogAmount: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0,
  },
  detailStepper: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderRadius: 999,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 44,
    padding: 4,
  },
  detailStepButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    marginHorizontal: 5,
    width: 86,
  },
  confirmButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    minHeight: 56,
  },
  confirmButtonText: {
    color: palette.surface,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0,
  },
  achievementCard: {
    alignItems: 'center',
    borderRadius: 28,
    flexDirection: 'row',
    gap: 20,
    padding: 22,
    ...cardShadow,
  },
  achievementMedal: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    borderColor: 'rgba(255, 255, 255, 0.34)',
    borderRadius: 44,
    borderWidth: 1,
    height: 88,
    justifyContent: 'center',
    width: 88,
  },
  achievementCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  achievementOverline: {
    color: palette.surface,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  achievementTitle: {
    color: palette.surface,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 28,
  },
  achievementText: {
    color: palette.surface,
    fontSize: 15,
    lineHeight: 20,
  },
  achievementTrack: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: 999,
    height: 5,
    marginTop: 10,
    overflow: 'hidden',
  },
  achievementFill: {
    backgroundColor: palette.surface,
    borderRadius: 999,
    height: '100%',
  },
  historyStack: {
    gap: 16,
  },
  historyRow: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderRadius: 28,
    flexDirection: 'row',
    gap: 14,
    minHeight: 78,
    padding: 14,
  },
  historyIcon: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  historyCopy: {
    flex: 1,
    minWidth: 0,
  },
  historyTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
  },
  historyMeta: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0,
  },
  historyStatus: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  historyStatusGood: {
    backgroundColor: '#E5E5FF',
  },
  historyStatusWarn: {
    backgroundColor: '#FFDDE8',
  },
  historyStatusText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
  },
  historyStatusTextGood: {
    color: palette.primary,
  },
  historyStatusTextWarn: {
    color: palette.secondary,
  },
  tipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  recipeCard: {
    backgroundColor: palette.inverse,
    borderRadius: 26,
    flex: 1,
    justifyContent: 'flex-end',
    minHeight: 176,
    minWidth: 150,
    overflow: 'hidden',
    padding: 16,
  },
  recipeEyebrow: {
    color: palette.surface,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    marginTop: 24,
  },
  recipeTitle: {
    color: palette.surface,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    lineHeight: 26,
  },
  tipCard: {
    backgroundColor: '#D7D8FF',
    borderRadius: 26,
    flex: 1,
    gap: 12,
    minHeight: 112,
    minWidth: 150,
    padding: 16,
  },
  tipText: {
    color: '#07006C',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0,
    lineHeight: 18,
  },
  profileHero: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: 28,
    gap: 8,
    padding: 28,
    ...cardShadow,
  },
  profileAvatarLarge: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderColor: palette.primary,
    borderRadius: 42,
    borderWidth: 3,
    height: 84,
    justifyContent: 'center',
    width: 84,
  },
  profileName: {
    color: palette.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0,
  },
  profileMeta: {
    color: palette.muted,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0,
  },
  profileAction: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 999,
    minHeight: 56,
    justifyContent: 'center',
  },
  profileActionText: {
    color: palette.surface,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
  },
  emptyCard: {
    backgroundColor: palette.surface,
    borderRadius: 28,
    gap: 8,
    padding: 24,
    ...cardShadow,
  },
  emptyTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0,
  },
  emptyText: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 28,
    bottom: 78,
    height: 56,
    justifyContent: 'center',
    position: 'absolute',
    right: 24,
    width: 56,
    zIndex: 5,
    ...fabShadow,
  },
  bottomNavOuter: {
    backgroundColor: palette.surface,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    ...navShadow,
  },
  bottomNav: {
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
    maxWidth: 760,
    paddingBottom: Platform.select({ ios: 12, default: 10 }),
    paddingHorizontal: 18,
    paddingTop: 10,
    width: '100%',
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 26,
    gap: 2,
    justifyContent: 'center',
    minHeight: 58,
    minWidth: 72,
    paddingHorizontal: 12,
  },
  navItemActive: {
    backgroundColor: palette.primaryContainer,
  },
  navText: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
  },
  navTextActive: {
    color: palette.surface,
  },
  modalOverlay: {
    backgroundColor: 'rgba(19, 27, 46, 0.34)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  editorSheet: {
    alignSelf: 'center',
    backgroundColor: palette.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '92%',
    maxWidth: 760,
    width: '100%',
  },
  editorHeader: {
    alignItems: 'center',
    borderBottomColor: palette.surfaceMid,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  editorTitle: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
  },
  closeButton: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderRadius: 19,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  editorContent: {
    gap: 18,
    padding: 20,
  },
  editorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  inputGroup: {
    flex: 1,
    gap: 8,
    minWidth: 145,
  },
  input: {
    backgroundColor: palette.surfaceLow,
    borderBottomColor: palette.outline,
    borderBottomWidth: 2,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    color: palette.text,
    fontSize: 16,
    fontWeight: '700',
    minHeight: 52,
    paddingHorizontal: 14,
  },
  levelOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  levelOption: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.surfaceMid,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 12,
  },
  levelDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  levelOptionText: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    borderColor: palette.surface,
    borderRadius: 20,
    borderWidth: 3,
    height: 40,
    width: 40,
  },
  colorSwatchSelected: {
    borderColor: palette.text,
  },
  errorText: {
    color: palette.secondary,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
  },
  editorActions: {
    alignItems: 'center',
    borderTopColor: palette.surfaceMid,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 14,
  },
  editorSpacer: {
    flex: 1,
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: '#FFE3EA',
    borderRadius: 999,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  deleteButtonText: {
    color: palette.secondary,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: palette.surfaceLow,
    borderRadius: 999,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  cancelButtonText: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 999,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  saveButtonText: {
    color: palette.surface,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.72,
  },
  pressedScale: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
});
