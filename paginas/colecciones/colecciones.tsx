import { StyleSheet } from 'react-native';

import Header from '@/header/header';
import { Text, View } from '@/components/ui/Themed';

export default function ColeccionesScreen() {
  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.content}>
        <Text style={styles.title}>Colecciones</Text>
        <Text style={styles.subtitle}>Colecciones de links</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
    opacity: 0.6,
  },
});
