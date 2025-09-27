import { useRoute } from '@react-navigation/native';
import { SafeAreaView, ScrollView, Text, View, StyleSheet } from 'react-native';

type OverviewRouteParams = {
  // later you can add props like: feedbackId: string;
};

export default function OverviewScreen() {
  const route = useRoute();
  // const { feedbackId } = route.params as OverviewRouteParams; // if you add params later

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Feedback Overview</Text>
        <Text style={styles.subtitle}>Here you’ll see details for your selected feedback.</Text>

        {/* Example placeholder card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Date: 27 Sept 2025</Text>
          <Text style={styles.cardText}>Score: 85%</Text>
          <Text style={styles.cardText}>Notes: Great progress! Focus on slowing down your pace.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Set static title
export const options = {
  title: 'Feedback Overview', // this will appear in the header
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#222',
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 16,
    marginBottom: 4,
  },
});
