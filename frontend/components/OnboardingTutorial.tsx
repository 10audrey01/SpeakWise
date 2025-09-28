// frontend/components/OnboardingTutorial.tsx
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import PagerView from 'react-native-pager-view';
import { Video, ResizeMode } from 'expo-av';
import { Button, ButtonText } from '@/components/ui/button';
import { setHasSeenOnboarding } from '@/utils/OnboardingStorage';

const { width } = Dimensions.get('window');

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
  const pagerRef = useRef<PagerView>(null);
  const videoRefs = useRef<(Video | null)[]>([]);

  const isLast = page === slides.length - 1;

  const handleFinish = async () => {
    // TODO: swap 'demo-user-id' with actual user.uid once available in this scope.
    await setHasSeenOnboarding('demo-user-id');
    onFinish();
  };

  const playOnly = async (idx: number) => {
    for (let i = 0; i < videoRefs.current.length; i++) {
      try {
        await videoRefs.current[i]?.pauseAsync();
      } catch (_) {}
    }
    try {
      await videoRefs.current[idx]?.playAsync();
    } catch (_) {}
  };

  const handlePageSelected = (pos: number) => {
    setPage(pos);
    void playOnly(pos);
  };

  const goTo = (pos: number) => {
    if (pos < 0 || pos > slides.length - 1) return;
    pagerRef.current?.setPage(pos);
    handlePageSelected(pos);
  };

  const handleNext = () => {
    if (!isLast) goTo(page + 1);
  };

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => handlePageSelected(e.nativeEvent.position)}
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

      {/* Dots indicator */}
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, page === i ? styles.activeDot : null]} />
        ))}
      </View>

      {/* Bottom CTA — styled like AnalysisModal buttons */}
      <View style={styles.bottomBar}>
        <Button
          variant="solid"
          className="h-auto min-h-[56px] w-full rounded-2xl bg-tertiary-500 p-4"
          onPress={isLast ? handleFinish : handleNext}
          testID={isLast ? 'start-practising-cta' : 'next-cta'}
        >
          <ButtonText className="text-center text-lg font-medium text-black">
            {isLast ? 'Start Practising' : 'Next'}
          </ButtonText>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  pager: { flex: 1 },
  slide: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  video: { width: width * 0.86, height: 300, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  description: { fontSize: 16, textAlign: 'center', color: 'gray' },
  dots: { flexDirection: 'row', justifyContent: 'center', marginVertical: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ccc', marginHorizontal: 4 },
  activeDot: { backgroundColor: '#000' },
  bottomBar: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
    backgroundColor: 'white',
  },
});
