import React, { useState, useEffect } from 'react';
import {View, Text,TextInput,TouchableOpacity,StyleSheet,Alert,FlatList,SafeAreaView,StatusBar,ActivityIndicator,ScrollView} from 'react-native';
import { getProducts } from '../services/firebaseService';
import Informacion from '../components/Informacion';


type Product = {
  id: string;
  nombre: string;
  monto: number;
  categoria: string;
  descripcion?: string;
  fechaRegistro?: string;
};

const CartScreen = () => {
  const [productos, setProductos] = useState<Product[]>([]);
  const [filteredProduct, setFilteredProduct] = useState<Product | null>(null);
  const [searchId, setSearchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedField, setSelectedField] = useState<'nombre' | 'monto' | 'categoria'>('nombre');

 
  useEffect(() => {
    loadAllProducts();
  }, []);

  const loadAllProducts = async () => {
    setLoadingList(true);
    const result = await getProducts();
    if (result.success) {
      setProductos(result.products as Product[]);
    } else {
      Alert.alert('Error', 'No se pudieron cargar los productos');
    }
    setLoadingList(false);
  };

  const handleSearchById = async () => {
    if (!searchId.trim()) {
      Alert.alert('Error', 'Ingresa un ID para buscar');
      return;
    }

    setLoading(true);
    
  
    const foundProduct = productos.find(p => p.id === searchId.trim());
    
    if (foundProduct) {
      setFilteredProduct(foundProduct);
    } else {
      Alert.alert('No encontrado', `No se encontró producto con ID: ${searchId}`);
      setFilteredProduct(null);
    }
    
    setLoading(false);
  };

  const handleProductPress = (product: Product) => {
    Alert.alert(
      'Información Completa',
      `ID: ${product.id}\n` +
      `Nombre: ${product.nombre}\n` +
      `Monto: $${product.monto}\n` +
      `Categoría: ${product.categoria}\n` +
      `Descripción: ${product.descripcion || 'Sin descripción'}\n` +
      `Fecha: ${product.fechaRegistro ? new Date(product.fechaRegistro).toLocaleDateString() : 'No disponible'}`,
      [{ text: 'OK' }]
    );
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productItem}
      onPress={() => handleProductPress(item)}
    >
      <Informacion 
        field={selectedField}
        value={item[selectedField]}
        productId={item.id}
      />
      <Text style={styles.itemId}>ID: {item.id}</Text>
    </TouchableOpacity>
  );

  const renderFieldSelector = () => (
    <View style={styles.fieldSelector}>
      <Text style={styles.selectorTitle}>Mostrar campo:</Text>
      <View style={styles.selectorButtons}>
        {(['nombre', 'monto', 'categoria'] as const).map((field) => (
          <TouchableOpacity
            key={field}
            style={[
              styles.fieldButton,
              selectedField === field && styles.fieldButtonSelected
            ]}
            onPress={() => setSelectedField(field)}
          >
            <Text style={[
              styles.fieldButtonText,
              selectedField === field && styles.fieldButtonTextSelected
            ]}>
              {field === 'nombre' ? 'Nombre' : 
               field === 'monto' ? 'Precio' : 'Categoría'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#2196F3" barStyle="light-content" />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
     
        <View style={styles.header}>
          <Text style={styles.title}>Gestión de Productos</Text>
          <Text style={styles.subtitle}>Consulta y visualiza registros</Text>
        </View>

      
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔍 Buscar Producto por ID</Text>
          
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Ingresa el ID del producto"
              placeholderTextColor="#999"
              value={searchId}
              onChangeText={setSearchId}
              autoCapitalize="none"
            />
            
            <TouchableOpacity
              style={styles.searchButton}
              onPress={handleSearchById}
              disabled={loading}
            >
              <Text style={styles.searchButtonText}>
                {loading ? 'BUSCANDO...' : 'BUSCAR'}
              </Text>
            </TouchableOpacity>
          </View>

          {filteredProduct && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultTitle}>Producto Encontrado:</Text>
              <View style={styles.productCard}>
                <Text style={styles.productText}><Text style={styles.bold}>ID:</Text> {filteredProduct.id}</Text>
                <Text style={styles.productText}><Text style={styles.bold}>Nombre:</Text> {filteredProduct.nombre}</Text>
                <Text style={styles.productText}><Text style={styles.bold}>Monto:</Text> ${filteredProduct.monto}</Text>
                <Text style={styles.productText}><Text style={styles.bold}>Categoría:</Text> {filteredProduct.categoria}</Text>
                {filteredProduct.descripcion && (
                  <Text style={styles.productText}><Text style={styles.bold}>Descripción:</Text> {filteredProduct.descripcion}</Text>
                )}
              </View>
              
              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => handleProductPress(filteredProduct)}
              >
                <Text style={styles.detailsButtonText}>Ver detalles completos</Text>
              </TouchableOpacity>
            </View>
          )}

          {!filteredProduct && searchId && !loading && (
            <Text style={styles.noResults}>No se encontraron resultados</Text>
          )}
        </View>

        {/* SECCIÓN 2: Lista de productos */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 Lista de Productos</Text>
            <TouchableOpacity
              style={styles.refreshButton}
              onPress={loadAllProducts}
              disabled={loadingList}
            >
              <Text style={styles.refreshButtonText}>🔄 Actualizar</Text>
            </TouchableOpacity>
          </View>

          {renderFieldSelector()}

          {loadingList ? (
            <ActivityIndicator size="large" color="#2196F3" style={styles.loader} />
          ) : productos.length > 0 ? (
            <View style={styles.listContainer}>
              <Text style={styles.listCount}>
                Total de productos: {productos.length}
              </Text>
              
              <FlatList
                data={productos}
                renderItem={renderProductItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false} 
                ListEmptyComponent={
                  <Text style={styles.emptyList}>No hay productos registrados</Text>
                }
              />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No hay productos registrados</Text>
              <TouchableOpacity
                style={styles.refreshButton}
                onPress={loadAllProducts}
              >
                <Text style={styles.refreshButtonText}>Intentar de nuevo</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

    
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ Instrucciones:</Text>
          <Text style={styles.infoText}>
            1. Busca un producto específico por su ID{'\n'}
            2. Selecciona qué campo quieres ver en la lista{'\n'}
            3. Toca cualquier producto para ver detalles completos{'\n'}
            4. Usa el botón actualizar para refrescar la lista
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    backgroundColor: '#2196F3',
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  section: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f9f9f9',
    marginRight: 10,
  },
  searchButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultContainer: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#e8f5e9',
    borderRadius: 10,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 10,
  },
  productCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  productText: {
    fontSize: 15,
    color: '#555',
    marginBottom: 5,
  },
  bold: {
    fontWeight: 'bold',
    color: '#333',
  },
  detailsButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noResults: {
    textAlign: 'center',
    color: '#f44336',
    marginTop: 10,
    fontSize: 14,
  },
  fieldSelector: {
    marginBottom: 15,
  },
  selectorTitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 10,
  },
  selectorButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fieldButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  fieldButtonSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  fieldButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  fieldButtonTextSelected: {
    color: 'white',
  },
  listContainer: {
    marginTop: 10,
  },
  listCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  productItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemId: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
  },
  loader: {
    marginVertical: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
  },
  emptyList: {
    textAlign: 'center',
    color: '#888',
    fontSize: 16,
    marginVertical: 20,
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
    marginBottom: 15,
  },
  refreshButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoBox: {
    backgroundColor: '#e3f2fd',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },
});

export default CartScreen;