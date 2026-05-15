import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { C, F } from '../lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  retention: number;
  size?: number;
}

export function RetentionRing({ retention, size = 200 }: Props) {
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      400,
      withTiming(retention / 100, {
        duration: 1500,
        easing: Easing.out(Easing.quad),
      })
    );
  }, [retention]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size, height: size, position: 'relative' }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={C.line}
            strokeWidth={2}
            fill="none"
          />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={C.white}
            strokeWidth={2}
            fill="none"
            strokeDasharray={`${circumference}`}
            animatedProps={animatedProps}
            strokeLinecap="butt"
            rotation={-90}
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: F.serif, fontSize: 52, color: C.white }}>
            {retention}%
          </Text>
        </View>
      </View>
      <Text
        style={{
          fontFamily: F.mono,
          fontSize: 11,
          color: C.dim,
          letterSpacing: 3,
          textTransform: 'uppercase',
          marginTop: 16,
        }}
      >
        would return
      </Text>
    </View>
  );
}
