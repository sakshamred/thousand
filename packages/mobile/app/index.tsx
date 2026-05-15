import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { getApiKey } from '../lib/keyStore';
import { C, F, S } from '../lib/theme';

export default function Home() {
  const [idea, setIdea] = useState('');
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    getApiKey().then((key) => setHasKey(!!key));
  }, []);

  useEffect(() => {
    if (hasKey === false) {
      router.replace('/setup');
    }
  }, [hasKey]);

  const handleSimulate = async () => {
    if (!idea.trim()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: '/simulate', params: { idea } });
  };

  if (hasKey === null) {
    return <View style={{ flex: 1, backgroundColor: C.black }} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.black }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View
          style={{
            flex: 1,
            paddingHorizontal: S.ph,
            paddingTop: S.pt,
            paddingBottom: 40,
            justifyContent: 'space-between',
          }}
        >
          <Text
            style={{
              fontFamily: F.serif,
              fontSize: S.hero,
              color: C.white,
              letterSpacing: -4,
              lineHeight: 88,
            }}
          >
            1000
          </Text>

          <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 48 }}>
            <TextInput
              multiline
              value={idea}
              onChangeText={setIdea}
              placeholder="what are you building?"
              placeholderTextColor={C.ghost}
              style={{
                fontFamily: F.mono,
                fontSize: S.body,
                color: C.white,
                lineHeight: 28,
              }}
            />
          </View>

          <View>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/history');
              }}
              style={{ marginBottom: 24 }}
            >
              <Text
                style={{
                  fontFamily: F.mono,
                  fontSize: S.label,
                  color: C.dim,
                  letterSpacing: 3,
                  textTransform: 'uppercase',
                }}
              >
                past launches →
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSimulate}
              disabled={!idea.trim()}
              style={({ pressed }) => ({
                borderWidth: 1,
                borderColor: idea.trim() ? C.white : C.ghost,
                paddingVertical: 18,
                paddingHorizontal: 24,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: F.monoBold,
                  fontSize: S.label,
                  color: idea.trim() ? C.white : C.ghost,
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  textAlign: 'center',
                }}
              >
                simulate
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
