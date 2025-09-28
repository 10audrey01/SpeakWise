import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import PagerView from 'react-native-pager-view';
import { Video, ResizeMode } from 'expo-av';
import { Button, ButtonText } from '@/components/ui/button';
import { setHasSeenOnboarding } from '@/utils/OnboardingStorage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Replace these with your real videos
const slides = [
  {
    title: 'Welcome!',
    description: 'We will be showing you how to use our application.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'Home Screen',
    description: 'On the home screen, click on a set to start practising.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'Record yourself',
    description: 'Press the "Record" button when you’re ready to begin.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'Listen & re-record',
    description: 'Tap "Play" to listen, or "Re-record" if not happy.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'Send for feedback',
    description: 'Tap "Confirm & get feedback" to receive feedback.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'Get feedback',
    description: 'See your analysis results and tips for improvement.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'Analytics Screen',
    description: 'Check your performance trends and improvements.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
  {
    title: 'That’s it!',
    description: 'You can always revisit this tutorial in your Profile.',
    video: require('@/assets/videos/placeholder.mp4'),
  },
];

export default function OnboardingTutorial({ onFinish }: { onFinish: () => void }) {
  const [page, setPage] = useState(0);
  const videoRefs = useRef<(Video | null)[]>([]);
  const insets = useSafeAreaInsets();

  // Rough height of bottom tab bar to keep CTA above it
  const TAB_BAR_GUESS = Platform.select({ ios: 84, android: 88, default: 88 });
  const CTA_BOTTOM = (insets.bottom || 16) + (TAB_BAR_GUESS ?? 88); // CTA sits above tab bar
  const DOTS_BOTTOM = CTA_BOTTOM + 56; // dots just above the CTA

  const handleFinish = async () => {
    // TODO: replace with the real user id (e.g., from useAuth().user.uid)
    await setHasSeenOnboarding('demo-user-id');
    onFinish();
  };

  const handlePageChange = async (position: number) => {
    setPage(position);
    // Pause all videos
    for (let i = 0; i < videoRefs.current.length; i++) {
      try {
        await videoRefs.current[i]?.pauseAsync();
      } catch {}
    }
    // Play the current video
    try {
      await videoRefs.current[position]?.playAsync();
    } catch {}
  };

  return (
    <View style={styles.container}>
      <PagerView
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => handlePageChange(e.nativeEvent.position)}
      >
        {slides.map((slide, index) => (
          <View key={index} style={styles.slide}>
            <Video
              ref={(ref) => {
                videoRefs.current[index] = ref;
              }}
              source={slide.video}
              style={styles.video}
              resizeMode={ResizeMode.CONTAIN}
              isLooping
              useNativeControls
            />
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.description}</Text>
          </View>
        ))}
      </PagerView>

      {/* Dots indicator (floats above tab bar) */}
      <View style={[styles.dots, { bottom: DOTS_BOTTOM }]}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, page === i && styles.activeDot]} />
        ))}
      </View>

      {/* CTA (floats above tab bar) */}
      <View style={[styles.buttonContainer, { bottom: CTA_BOTTOM }]}>
        {page === slides.length - 1 ? (
          <Button
            size="md"
            variant="solid"
            className="bg-tertiary-500"
            style={{ borderRadius: 12 }}
            onPress={handleFinish}
          >
            <ButtonText className="text-black font-medium">Start Practising</ButtonText>
          </Button>
        ) : (
          <Button
            size="md"
            variant="solid"
            className="bg-tertiary-500"
            style={{ borderRadius: 12 }}
            onPress={() => handlePageChange(page + 1)}
          >
            <ButtonText className="text-black font-medium">Next</ButtonText>
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  pager: { flex: 1 },
  slide: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  video: { width: width * 0.8, height: 300, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  description: { fontSize: 16, textAlign: 'center', color: 'gray' },

  dots: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ccc', marginHorizontal: 4 },
  activeDot: { backgroundColor: '#000' },

  buttonContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
});
