import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';

interface ShimmerPlaceholderProps {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: object;
}

export const ShimmerPlaceholder = React.memo(function ShimmerPlaceholder({
  width,
  height,
  borderRadius = 8,
  style,
}: ShimmerPlaceholderProps) {
  const shimmerValue = useSharedValue(0);

  useEffect(() => {
    shimmerValue.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true);
  }, [shimmerValue]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmerValue.value, [0, 1], [0.3, 0.7]),
  }));

  return (
    <View style={[{ width: width as any, height, borderRadius }, style]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Colors.shimmer, borderRadius },
          animatedStyle,
        ]}
      />
    </View>
  );
});

export function ProductCardSkeleton() {
  return (
    <View style={skeletonStyles.card}>
      <ShimmerPlaceholder width="100%" height={180} borderRadius={12} />
      <View style={skeletonStyles.content}>
        <ShimmerPlaceholder width="60%" height={12} borderRadius={4} />
        <ShimmerPlaceholder width="80%" height={14} borderRadius={4} style={{ marginTop: 6 }} />
        <View style={skeletonStyles.row}>
          <ShimmerPlaceholder width="40%" height={14} borderRadius={4} />
          <ShimmerPlaceholder width={50} height={14} borderRadius={4} />
        </View>
      </View>
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    borderRadius: 16,
    backgroundColor: Colors.white,
    overflow: 'hidden',
  },
  content: {
    padding: 10,
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
});
