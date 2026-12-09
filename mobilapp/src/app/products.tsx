import { StyleSheet, Text, View, FlatList, Image, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
//import Constants from 'expo-constants';
import { useState, useEffect } from 'react';
import axios from 'axios';

const Products_URL = 'https://dummyjson.com/products?limit=20';

type Product = {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  description: string;
};

export default function ProductsScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(Products_URL);
        setProducts(response.data.products);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? '#000000' : '#ffffff' },
        ]}
        >
      <Text style={[styles.title, { color: isDark ? '#ffffff' : '#000000', fontSize: 30, marginBottom: 20 }]}>
        Termékek
      </Text>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 10,
              borderBottomWidth: 1,
              borderBottomColor: isDark ? '#ffffff' : '#000000',
            }}
          >
            <Text style={{ color: isDark ? '#ffffff' : '#000000', fontSize: 18, fontWeight: 'bold' }}>  
              {item.title}
            </Text>
            <Text style={{ color: isDark ? '#ffffff' : '#000000', fontSize: 14, marginBottom: 5 }}>
              {item.description}
            </Text>
            <Image
              source={{ uri: item.thumbnail }}
              alt={item.title}
              style={{ width: 150, height: 150, alignSelf: 'center', marginBottom: 5 }}
            />
            <Text style={{ color: isDark ? '#ffffff' : '#000000', fontSize: 16 }}>
              Ár: ${item.price}
            </Text>
          </View>
        )}
      />
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});