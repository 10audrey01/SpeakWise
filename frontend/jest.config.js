module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  transformIgnorePatterns: [
    'node_modules/(?!(expo|react-native|@react-native|@expo|@react-navigation|@testing-library|@gluestack-ui|firebase|@react-native-google-signin/google-signin))',
  ],
};
