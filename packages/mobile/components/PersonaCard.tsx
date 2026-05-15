import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { C, F, sentimentBg, sentimentText } from '../lib/theme';
import { initials } from '../lib/avatarColor';

interface Props {
  name: string;
  role: string;
  sentiment: string;
  reaction: string;
  index: number;
}

export function PersonaCard({ name, role, sentiment, reaction, index }: Props) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(16);

  useEffect(() => {
    opacity.value = withDelay(index * 80, withTiming(1, { duration: 300 }));
    translateY.value = withDelay(index * 80, withTiming(0, { duration: 300 }));
  }, [index]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <View style={{ height: 1, backgroundColor: C.line, marginBottom: 16 }} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: C.line,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: F.monoBold, fontSize: 10, color: C.dim }}>
            {initials(name)}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.mono, fontSize: 12, color: C.dim, marginBottom: 6 }}>
            {name} · {role}
          </Text>
          <Text
            style={{
              fontFamily: F.mono,
              fontSize: 14,
              color: C.white,
              lineHeight: 22,
              marginBottom: 10,
            }}
          >
            {reaction}
          </Text>
          <View
            style={{
              alignSelf: 'flex-start',
              paddingHorizontal: 8,
              paddingVertical: 3,
              backgroundColor: sentimentBg[sentiment] || C.ghost,
            }}
          >
            <Text
              style={{
                fontFamily: F.monoBold,
                fontSize: 10,
                color: sentimentText[sentiment] || C.dim,
                letterSpacing: 2,
                textTransform: 'uppercase',
              }}
            >
              {sentiment}
            </Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
