import React, { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { C, F, S } from '../lib/theme';

interface Props {
  value: string | number;
  label: string;
  index: number;
  baseDelay?: number;
}

export function StatBlock({ value, label, index, baseDelay = 0 }: Props) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(baseDelay + index * 150, withTiming(1, { duration: 400 }));
  }, [baseDelay, index]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[{ alignItems: 'center', flex: 1 }, animatedStyle]}>
      <Text style={{ fontFamily: F.serif, fontSize: S.large, color: C.white }}>
        {value}
      </Text>
      <Text
        style={{
          fontFamily: F.mono,
          fontSize: S.label,
          color: C.dim,
          letterSpacing: 3,
          textTransform: 'uppercase',
          marginTop: 8,
        }}
      >
        {label}
      </Text>
    </Animated.View>
  );
}
