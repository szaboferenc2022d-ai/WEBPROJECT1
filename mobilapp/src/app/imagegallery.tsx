import React from 'react';
import { FlatList, Image, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ImageGallery() {
  const { width } = useWindowDimensions();
  const galleryItems = [
    { id: 1, source: require('../../assets/images/christman/kep1.jpg') },
    { id: 2, source: require('../../assets/images/christman/kep2.jpg') },
    { id: 3, source: require('../../assets/images/christman/kep3.jpg') },
    { id: 4, source: require('../../assets/images/christman/kep4.jpg') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Képgaléria</Text>
      <FlatList
        style={styles.list}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        data={galleryItems}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Image
            source={item.source}
            resizeMode="contain"
            style={[styles.image, { width }]}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  list: {
    flex: 1,
  },
  image: {
    height: '100%',
  },
});