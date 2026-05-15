import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { setApiKey } from '../lib/keyStore';
import { C, F, S } from '../lib/theme';

export default function Setup() {
  const [key, setKey] = useState('');
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const handleContinue = async () => {
    if (!key.trim()) return;
    setSaving(true);
    await setApiKey(key.trim());
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaving(false);
    router.replace('/');
  };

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
          <View>
            <Text
              style={{
                fontFamily: F.serif,
                fontSize: S.hero,
                color: C.white,
                letterSpacing: -4,
                lineHeight: 88,
                marginBottom: S.section,
              }}
            >
              1000
            </Text>
            <Text
              style={{
                fontFamily: F.mono,
                fontSize: S.body,
                color: C.dim,
                lineHeight: 28,
                marginBottom: 32,
              }}
            >
              {'enter your anthropic api key\nto get started.'}
            </Text>
            <TextInput
              value={key}
              onChangeText={setKey}
              placeholder="sk-ant-..."
              placeholderTextColor={C.ghost}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                fontFamily: F.mono,
                fontSize: S.body,
                color: C.white,
                lineHeight: 28,
                borderBottomWidth: 1,
                borderBottomColor: C.line,
                paddingBottom: 12,
              }}
            />
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={!key.trim() || saving}
            style={({ pressed }) => ({
              borderWidth: 1,
              borderColor: key.trim() ? C.white : C.ghost,
              paddingVertical: 18,
              paddingHorizontal: 24,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text
              style={{
                fontFamily: F.monoBold,
                fontSize: S.label,
                color: key.trim() ? C.white : C.ghost,
                letterSpacing: 4,
                textTransform: 'uppercase',
                textAlign: 'center',
              }}
            >
              {saving ? 'saving...' : 'continue'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
