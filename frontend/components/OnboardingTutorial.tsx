/**
 * OnboardingTutorial displays a tutorial with short videos explaining app features.
 * Users can navigate through pages, skip, or finish the tutorial at any time.
 */
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, Pressable } from 'react-native';
import PagerView from 'react-native-pager-view';
import { Video, ResizeMode } from 'expo-av';
import { Button, ButtonText } from '@/components/ui/button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import { IconSymbol } from './ui/IconSymbol';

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

/**
 * Props for {@link OnboardingTutorial}.
 *
 * @property onFinish Callback fired when the user finishes or exits the tutorial.
 */
export default function OnboardingTutorial({ onFinish }: { onFinish: () => void }) {
  const [page, setPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const videoRefs = useRef<(Video | null)[]>([]);
  const insets = useSafeAreaInsets();

  const isLast = page === slides.length - 1;

  /**
   * Finalises the tutorial and invokes the provided `onFinish` callback.
   */
  const handleFinish = async () => {
    onFinish();
  };

  /**
   * Shows a confirmation dialog before exiting the tutorial early.
   */
  const exitConfirmationAlert = () =>
    createConfirmationAlert({
      title: 'Are you sure you want to exit?',
      message: 'If you exit now, you will leave the tutorial.',
      onConfirm: handleFinish,
    });

  /**
   * Pauses all videos and plays only the video at the given index.
   * Safely ignores errors from pause/play calls.
   */
  const playOnly = async (idx: number) => {
    for (let i = 0; i < videoRefs.current.length; i++) {
      try {
        await videoRefs.current[i]?.pauseAsync();
      } catch {}
    }
    try {
      await videoRefs.current[idx]?.playAsync();
    } catch {}
  };

  /**
   * Tracks the selected page and ensures only the current page's video is playing.
   */
  const handlePageSelected = (pos: number) => {
    setPage(pos);
    void playOnly(pos);
  };

  /**
   * Programmatically navigates to a given page if within bounds and syncs playback.
   */
  const goTo = (pos: number) => {
    if (pos < 0 || pos > slides.length - 1) return;
    pagerRef.current?.setPage(pos);
    handlePageSelected(pos);
  };

  /** Advances to the next page when not on the last slide. */
  const handleNext = () => {
    if (!isLast) goTo(page + 1);
  };

  return (
    <View style={styles.container}>
      {/* Exit / Close */}
      <Pressable
        android_ripple={{ color: '#e5e5e5' }}
        onPress={exitConfirmationAlert}
       style={{ position: 'absolute', top: insets.top + 12, left: 12, zIndex: 10, padding: 8 }}
        testID="close-modal"
      >
        {({ pressed }) => (
          <View className={pressed ? 'opacity-50' : 'opacity-100'}>
            <IconSymbol size={44} name="xmark.circle" color="black" />
          </View>
        )}
      </Pressable>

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
              isMuted={Platform.OS === 'android'}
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

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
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
        {!isLast && (
          <Pressable onPress={handleFinish} style={{ marginTop: 12, alignSelf: 'center' }}>
            <Text style={{ textDecorationLine: 'underline' }}>Skip tutorial</Text>
          </Pressable>
        )}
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
    paddingTop: 8,
    backgroundColor: 'white',
  },
});
