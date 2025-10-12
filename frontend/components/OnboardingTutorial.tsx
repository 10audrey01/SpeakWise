/**
 * OnboardingTutorial displays a tutorial with short videos explaining app features.
 * Users can navigate through pages, skip, or finish the tutorial at any time.
 */
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform, Pressable, Dimensions } from 'react-native';
import PagerView from 'react-native-pager-view';
import { Video, ResizeMode } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import { slidesAndroid, slidesIos } from '@/utils/TutorialUtils';
import CustomButton from './CustomButton';

/**
 * Props for {@link OnboardingTutorial}.
 *
 * @property onFinish Callback fired when the user finishes or exits the tutorial.
 */
export default function OnboardingTutorial({ onFinish }: { onFinish: () => void }) {
  const [page, setPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const insets = useSafeAreaInsets();

  const slides = Platform.OS === 'ios' ? slidesIos : slidesAndroid;

  const isFirst = page === 0;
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
   * Tracks the selected page and ensures only the current page's video is playing.
   */
  const handlePageSelected = (pos: number) => {
    setPage(pos);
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
    <View className="flex-1 bg-white">
      <PagerView
        ref={pagerRef}
        style={{ flex: 1, marginTop: 16 }}
        initialPage={0}
        onPageSelected={(e) => handlePageSelected(e.nativeEvent.position)}
      >
        {slides.map((slide, index) => (
          <View key={index} className="flex-1">
            <View
              className={`w-full pl-8 pr-8 ${isLast || isFirst ? 'flex-1 items-center justify-center' : 'items-start pt-16'}`}
            >
              <Text className={`font-heading text-3xl ${isLast || isFirst ? 'text-center' : 'text-left'}`}>
                {slide.title}
              </Text>
              <Text className={`text-md mt-2 text-lg text-gray-600 ${isLast || isFirst ? 'text-center' : 'text-left'}`}>
                {slide.description}
              </Text>
            </View>
            {!(isFirst || isLast) && (
              <View className="flex-1 items-center justify-center">
                <View className="rounded-xl bg-white" style={styles.videoContainer}>
                  {page === index ? (
                    <Video
                      source={slide.video}
                      style={styles.video}
                      resizeMode={ResizeMode.COVER}
                      isLooping
                      shouldPlay
                      useNativeControls
                      isMuted={Platform.OS === 'android'}
                      onError={(error) => {
                        console.log(`Video ${index} error:`, error);
                      }}
                    />
                  ) : (
                    <View style={styles.video} />
                  )}
                </View>
              </View>
            )}
          </View>
        ))}
      </PagerView>

      {/* Dots indicator */}
      <View className="mb-8 flex flex-row justify-center">
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, page === i ? styles.activeDot : null]} />
        ))}
      </View>

      <View className="bg-white px-8 pt-4" style={{ paddingBottom: insets.bottom + 16 }}>
        <CustomButton
          text={isLast ? 'Start Practising' : 'Next'}
          textClassName="font-medium text-xl text-black"
          onPress={isLast ? handleFinish : handleNext}
          pressedBg="bg-tertiary-600"
          defaultBg="bg-tertiary-500"
          iconName="arrow.forward"
        />
        {!isLast && (
          <Pressable onPress={exitConfirmationAlert} style={{ marginTop: 12, alignSelf: 'center' }}>
            <Text style={{ textDecorationLine: 'underline' }}>Skip tutorial</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// Calculate responsive video dimensions
const { height: screenHeight } = Dimensions.get('window');
const maxVideoHeight = Math.min(screenHeight * 0.54, 550);
const videoWidth = Math.min(240, maxVideoHeight * 0.44);

const styles = StyleSheet.create({
  video: {
    borderRadius: 12,
    width: videoWidth,
    height: maxVideoHeight,
  },
  videoContainer: {
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    // Android elevation
    elevation: 4,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ccc', marginHorizontal: 4 },
  activeDot: { backgroundColor: '#000' },
});
