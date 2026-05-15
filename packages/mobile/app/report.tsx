import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { C, F, S } from '../lib/theme';
import { useRun } from '../hooks/useHistory';
import { RetentionRing } from '../components/RetentionRing';

function Section({ label, items }: { label: string; items: string[] }) {
  return (
    <View style={{ marginBottom: S.section }}>
      <Text
        style={{
          fontFamily: F.mono,
          fontSize: S.label,
          color: C.dim,
          letterSpacing: 3,
          textTransform: 'uppercase',
          marginBottom: S.gap,
        }}
      >
        {label}
      </Text>
      {items.map((item, i) => (
        <Text
          key={i}
          style={{ fontFamily: F.mono, fontSize: 14, color: C.white, lineHeight: 24, marginBottom: 12 }}
        >
          — {item}
        </Text>
      ))}
    </View>
  );
}

export default function Report() {
  const { runId } = useLocalSearchParams<{ runId: string }>();
  const router = useRouter();
  const { run, loading } = useRun(runId);

  if (loading || !run) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.black }} edges={['top', 'left', 'right']}>
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: S.ph }}>
          <Text style={{ fontFamily: F.mono, fontSize: 13, color: C.dim }}>loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const timestamp = new Date(run.timestamp)
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.black }} edges={['top', 'left', 'right']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: S.ph, paddingTop: S.pt, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
          <Text
            style={{
              fontFamily: F.mono,
              fontSize: S.label,
              color: C.dim,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            launch report
          </Text>
          <Text style={{ fontFamily: F.mono, fontSize: S.label, color: C.dim, letterSpacing: 2 }}>
            {timestamp}
          </Text>
        </View>

        <View style={{ height: 1, backgroundColor: C.line, marginBottom: 24 }} />

        <Text style={{ fontFamily: F.mono, fontSize: 14, color: C.dim, lineHeight: 22, marginBottom: S.section }}>
          "{run.idea}"
        </Text>

        {/* Retention Ring */}
        <View style={{ alignItems: 'center', marginBottom: S.section }}>
          <RetentionRing retention={run.stats.retention} />
        </View>

        {/* Stats */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: S.section }}>
          {[
            { val: `${run.stats.retention}%`, label: 'retention' },
            { val: `${run.stats.rageQuits}`, label: 'rage quits' },
            { val: `${run.stats.fans}`, label: 'fans' },
            { val: `${run.stats.confused}`, label: 'confused' },
          ].map((s, i) => (
            <View key={i} style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontFamily: F.serif, fontSize: 28, color: C.white }}>{s.val}</Text>
              <Text
                style={{
                  fontFamily: F.mono,
                  fontSize: S.label,
                  color: C.dim,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  marginTop: 6,
                }}
              >
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Verdict */}
        <View style={{ marginTop: 16, marginBottom: 16 }}>
          <View style={{ height: 1, backgroundColor: C.line, marginBottom: 48 }} />
          <Text
            style={{
              fontFamily: F.serifReg,
              fontSize: 22,
              color: C.white,
              lineHeight: 34,
              textAlign: 'center',
              paddingHorizontal: 8,
            }}
          >
            "{run.report.verdict}"
          </Text>
          <View style={{ height: 1, backgroundColor: C.line, marginTop: 48 }} />
        </View>

        {/* Breakdowns */}
        <View style={{ marginTop: S.section }}>
          <Section label="what landed" items={run.report.landed} />
          <Section label="what killed it" items={run.report.killed} />
          <Section label="who gets it" items={run.report.getsIt} />
          <Section label="who bounced" items={run.report.bounced} />
        </View>

        {/* New simulation */}
        <View style={{ marginTop: S.gap }}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/');
            }}
            style={({ pressed }) => ({
              borderWidth: 1,
              borderColor: C.white,
              paddingVertical: 18,
              paddingHorizontal: 24,
              opacity: pressed ? 0.6 : 1,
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
              new simulation
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
