import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { C, F, S } from '../lib/theme';
import { getHistory, deleteRun, type SimulationRun } from '../lib/storage';

export default function History() {
  const [runs, setRuns] = useState<SimulationRun[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      getHistory().then((h) => {
        setRuns(h);
        setLoading(false);
      });
    }, [])
  );

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Remove this simulation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteRun(id);
          setRuns((prev) => prev.filter((r) => r.id !== id));
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.black }} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1, paddingHorizontal: S.ph, paddingTop: S.pt }}>
        <Pressable onPress={() => router.back()} style={{ marginBottom: S.gap }}>
          <Text
            style={{
              fontFamily: F.mono,
              fontSize: S.label,
              color: C.dim,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            ← back
          </Text>
        </Pressable>

        <Text
          style={{
            fontFamily: F.serif,
            fontSize: S.large,
            color: C.white,
            letterSpacing: -2,
            marginBottom: S.section,
          }}
        >
          past launches
        </Text>

        {!loading && runs.length === 0 && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontFamily: F.mono, fontSize: 14, color: C.dim }}>no launches yet</Text>
          </View>
        )}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
          {runs.map((run) => {
            const date = new Date(run.timestamp)
              .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
              .toUpperCase();
            return (
              <Pressable
                key={run.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push({ pathname: '/report', params: { runId: run.id } });
                }}
                onLongPress={() => handleDelete(run.id)}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <View style={{ height: 1, backgroundColor: C.line, marginBottom: 16 }} />
                <Text
                  numberOfLines={1}
                  style={{ fontFamily: F.mono, fontSize: 14, color: C.white, lineHeight: 22, marginBottom: 8 }}
                >
                  "{run.idea}"
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                  <Text
                    style={{
                      fontFamily: F.mono,
                      fontSize: S.label,
                      color: C.dim,
                      letterSpacing: 2,
                      textTransform: 'uppercase',
                    }}
                  >
                    {run.stats.retention}% retention · {date}
                  </Text>
                  <Text style={{ fontFamily: F.mono, fontSize: S.label, color: C.dim }}>→</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
