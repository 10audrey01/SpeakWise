/**
 * Tutorial slides data for Android and iOS platforms.
 * Each slide contains a title, description, and optionally a video.
 */
const slidesAndroid = [
  {
    title: 'Welcome!',
    description: 'We will be showing you how to use our application.',
  },
  {
    title: 'Home Screen',
    description: 'On the home screen, click on a set to start practising.',
    video: require('@/assets/videos/android/home-screen.mp4'),
  },
  {
    title: 'Record yourself',
    description: 'Press the "Record" button when you’re ready to begin. Press the "Stop" button when done.',
    video: require('@/assets/videos/android/record-yourself.mp4'),
  },
  {
    title: 'Listen & re-record',
    description: 'Tap "Play" to listen, or "Re-record" if you’re not happy with your recording.',
    video: require('@/assets/videos/android/listen-re-record.mp4'),
  },
  {
    title: 'Send for feedback',
    description: 'Tap "Get feedback" to receive feedback.',
    video: require('@/assets/videos/android/send-for-feedback.mp4'),
  },
  {
    title: 'Get feedback',
    description: 'See your analysis results and tips for improvement.',
    video: require('@/assets/videos/android/get-feedback.mp4'),
  },
  {
    title: 'Analytics Screen',
    description: 'Check your performance trends and improvements.',
    video: require('@/assets/videos/android/analytics-screen.mp4'),
  },
  {
    title: 'That’s it!',
    description: 'You can always revisit this tutorial in your Profile.',
  },
];

const slidesIos = [
  {
    title: 'Welcome!',
    description: 'We will be showing you how to use our application.',
  },
  {
    title: 'Home Screen',
    description: 'On the home screen, click on a set to start practising.',
    video: require('@/assets/videos/ios/home-screen.mp4'),
  },
  {
    title: 'Record yourself',
    description: 'Press the "Record" button when you’re ready to begin. Press the "Stop" button when done.',
    video: require('@/assets/videos/ios/record-yourself.mp4'),
  },
  {
    title: 'Listen & re-record',
    description: 'Tap "Play" to listen, or "Re-record" if you’re not happy with your recording.',
    video: require('@/assets/videos/ios/listen-re-record.mp4'),
  },
  {
    title: 'Send for feedback',
    description: 'Tap "Get feedback" to receive feedback.',
    video: require('@/assets/videos/ios/send-for-feedback.mp4'),
  },
  {
    title: 'Get feedback',
    description: 'See your analysis results and tips for improvement.',
    video: require('@/assets/videos/ios/get-feedback.mp4'),
  },
  {
    title: 'Analytics Screen',
    description: 'Check your performance trends and improvements.',
    video: require('@/assets/videos/ios/analytics-screen.mp4'),
  },
  {
    title: 'That’s it!',
    description: 'You can always revisit this tutorial in your Profile.',
  },
];

export { slidesAndroid, slidesIos };
