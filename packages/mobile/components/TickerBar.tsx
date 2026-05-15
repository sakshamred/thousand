import React, { useEffect, useRef } from 'react';
import { View, Animated as RNAnimated, Dimensions } from 'react-native';
import { C, F, S } from '../lib/theme';

interface Props {
  items: string[];
}

export function TickerBar({ items }: Props) {
  const scrollX = useRef(new RNAnimated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;
  const text = items.join('  ·  ');

  useEffect(() => {
    const animate = () => {
      scrollX.setValue(screenWidth);
      RNAnimated.timing(scrollX, {
        toValue: -screenWidth * 2,
        duration: 15000,
        useNativeDriver: true,
      }).start(() => animate());
    };
    animate();
  }, [screenWidth]);

  return (
    <View style={{ height: 28, overflow: 'hidden', justifyContent: 'center' }}>
      <RNAnimated.Text
        numberOfLines={1}
        style={{
          fontFamily: F.mono,
          fontSize: S.label,
          color: C.dim,
          letterSpacing: 2,
          textTransform: 'uppercase',
          transform: [{ translateX: scrollX }],
        }}
      >
        {text}
      </RNAnimated.Text>
    </View>
  );
}
