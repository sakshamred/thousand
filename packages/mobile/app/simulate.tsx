import React, { useEffect, useState, useRef } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { C, F, S } from '../lib/theme';
import { useSimulation } from '../hooks/useSimulation';
import { PersonaCard } from '../components/PersonaCard';
import { StatBlock } from '../components/StatBlock';
import { TickerBar } from '../components/TickerBar';

function BootSequence() {
  const lines = ['loading idea...', 'generating personas...', 'running simulation...'];
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const timers = lines.map((_, i) => setTimeout(() => setVisibleLines(i + 1), i * 600));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: S.ph }}>
      {lines.map((line, i) =>
        i < visibleLines ? (
          <Text key={i} style={{ fontFamily: F.mono, fontSize: 13, color: C.dim, marginBottom: 8 }}>
            {line}
          </Text>
        ) : null
      )}
    </View>
  );
}

function Counter({ targetValue }: { targetValue: number }) {
  const [count, setCount] = useState(0);
  const [showLabel, setShowLabel] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const duration = 2500;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.floor(eased * targetValue));
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setShowLabel(true);
      }
    };
    requestAnimationFrame(tick);
  }, [targetValue]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.serif, fontSize: S.hero, color: C.white, letterSpacing: -4 }}>
        {count}
      </Text>
      {showLabel && (
        <Text
          style={{
            fontFamily: F.mono,
            fontSize: S.label,
            color: C.dim,
            letterSpacing: 4,
            textTransform: 'uppercase',
            marginTop: 12,
          }}
        >
          users reached
        </Text>
      )}
    </View>
  );
}

export default function Simulate() {
  const { idea } = useLocalSearchParams<{ idea: string }>();
  const router = useRouter();
  const { run, personas, stats, report, phase, error, savedRun } = useSimulation();
  const scrollRef = useRef<ScrollView>(null);
  const bottomBarOpacity = useSharedValue(0);

  useEffect(() => {
    if (idea) run(idea);
  }, [idea]);

  useEffect(() => {
    if (phase === 'done') {
      bottomBarOpacity.value = withTiming(1, { duration: 400 });
    }
  }, [phase]);

  useEffect(() => {
    if (personas.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [personas.length]);

  const bottomBarStyle = useAnimatedStyle(() => ({ opacity: bottomBarOpacity.value }));

  const tickerItems = stats
    ? [
        `+${stats.fans} fans`,
        `${stats.rageQuits} rage quits`,
        `${stats.confused} confused`,
        `${stats.retention}% retention`,
      ]
    : [];

  if (phase === 'error') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.black }} edges={['top', 'left', 'right']}>
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: S.ph }}>
          <Text style={{ fontFamily: F.mono, fontSize: 13, color: C.bouncedText, marginBottom: 24 }}>
            {error || 'something went wrong'}
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={{ borderWidth: 1, borderColor: C.white, paddingVertical: 14, paddingHorizontal: 24 }}
          >
            <Text
              style={{
                fontFamily: F.monoBold,
                fontSize: S.label,
                color: C.white,
                letterSpacing: 4,
                textTransform: 'uppercase',
                textAlign: 'center',
              }}
            >
              go back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.black }} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1 }}>
        {phase === 'boot' && <BootSequence />}
        {phase === 'counter' && <Counter targetValue={1000} />}

        {(phase === 'streaming' || phase === 'done') && (
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: S.ph, paddingTop: S.pt, paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
          >
            {stats && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: S.section }}>
                <StatBlock value={`${stats.retention}%`} label="retention" index={0} />
                <StatBlock value={stats.rageQuits} label="rage quits" index={1} />
                <StatBlock value={stats.fans} label="fans" index={2} />
                <StatBlock value={stats.confused} label="confused" index={3} />
              </View>
            )}
            {personas.map((p, i) => (
              <PersonaCard
                key={`${p.name}-${i}`}
                name={p.name}
                role={p.role}
                sentiment={p.sentiment}
                reaction={p.reaction}
                index={i}
              />
            ))}
          </ScrollView>
        )}

        {phase === 'done' && (
          <Animated.View
            style={[
              {
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: C.black,
                paddingHorizontal: S.ph,
                paddingBottom: 40,
                paddingTop: 8,
              },
              bottomBarStyle,
            ]}
          >
            <TickerBar items={tickerItems} />
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({ pathname: '/report', params: { runId: savedRun?.id || '' } });
              }}
              style={({ pressed }) => ({
                borderWidth: 1,
                borderColor: C.white,
                paddingVertical: 18,
                paddingHorizontal: 24,
                opacity: pressed ? 0.6 : 1,
                marginTop: 8,
              })}
            >
              <Text
                style={{
                  fontFamily: F.monoBold,
                  fontSize: S.label,
                  color: C.white,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                see full report
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}
