import React, { useEffect, useState } from 'react';
import { FlatList, ActivityIndicator, StyleSheet } from 'react-native';

import Header from '@/header/header';
import { Text, View } from '@/components/ui/Themed';
import CardInstagram from '@/components/ui/CardInstagram';
import { useAuth } from '@/context/AuthContext';
import { getLinks, Link } from '@/services/links';

export default function LinksScreen() {
  const { apiFetch, user } = useAuth();

  const [links,   setLinks]   = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const data = await getLinks(apiFetch, user.users_id);
        setLinks(data);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  return (
    <View style={styles.container}>
      <Header />

      {loading && <ActivityIndicator style={styles.center} size="large" />}
      {!!error  && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={links}
        keyExtractor={(item) => String(item.link_id)}
        renderItem={({ item }) => <CardInstagram link={item} />}
        ListEmptyComponent={!loading ? <Text style={styles.empty}>Sin links</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    marginTop: 40,
    alignSelf: 'center',
  },
  error: {
    margin: 16,
    color: '#e74c3c',
    textAlign: 'center',
  },
  empty: {
    marginTop: 40,
    textAlign: 'center',
    opacity: 0.5,
  },
});
