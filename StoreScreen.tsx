import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, StatusBar, ScrollView, ActivityIndicator} from 'react-native';
import { 
  getProducts, 
  updateProduct, 
  deleteProduct 
} from '../services/firebaseService';

type Product = {
  id: string;
  nombre: string;
  monto: number;
  categoria: string;
  descripcion?: string;
};

const StoreScreen = () => {

  const [editId, setEditId] = useState('');
  const [editMonto, setEditMonto] = useState('');
  const [editCategoria, setEditCategoria] = useState('');
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editLoading, setEditLoading] = useState(false);


  const [deleteId, setDeleteId] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [productos, setProductos] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const categorias = [
    'Alimentos',
    'Electrónicos',
    'Ropa',
    'Hogar',
    'Entretenimiento',
    'Otros'
  ];

 
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    const result = await getProducts();
    if (result.success) {
      setProductos(result.products as Product[]);
    } else {
      Alert.alert('Error', 'No se pudieron cargar los productos');
    }
    setLoading(false);
  };

  const handleSearchEdit = () => {
    if (!editId.trim()) {
      Alert.alert('Error', 'Ingresa un ID para buscar');
      return;
    }

    const product = productos.find(p => p.id === editId.trim());
    
    if (product) {
      setSelectedProduct(product);
      setEditMonto(product.monto.toString());
      setEditCategoria(product.categoria);
      setEditDescripcion(product.descripcion || '');
      Alert.alert('Producto encontrado', 'Puedes editar los campos');
    } else {
      Alert.alert('No encontrado', `No existe producto con ID: ${editId}`);
      setSelectedProduct(null);
      setEditMonto('');
      setEditCategoria('');
      setEditDescripcion('');
    }
  };

  const handleEdit = async () => {
    if (!selectedProduct) {
      Alert.alert('Error', 'Primero busca un producto para editar');
      return;
    }

    if (!editMonto || !editCategoria) {
      Alert.alert('Error', 'Completa todos los campos obligatorios');
      return;
    }

    if (isNaN(Number(editMonto)) || Number(editMonto) <= 0) {
      Alert.alert('Error', 'Ingresa un monto válido');
      return;
    }

    setEditLoading(true);
    
    const updatedData = {
      monto: parseFloat(editMonto),
      categoria: editCategoria,
      descripcion: editDescripcion || 'No hay usuarios',
      updatedAt: new Date()
    };

    const result = await updateProduct(selectedProduct.id, updatedData);
    
    setEditLoading(false);

    if (result.success) {
      Alert.alert('✅ Éxito', 'El registro se ha editado correctamente', [
        {
          text: 'OK',
          onPress: () => {
          
            setEditId('');
            setEditMonto('');
            setEditCategoria('');
            setEditDescripcion('');
            setSelectedProduct(null);
          
            loadProducts();
          }
        }
      ]);
    } else {
      Alert.alert('❌ Error', result.error || 'Error al editar producto');
    }
  };

  const handleSearchDelete = () => {
    if (!deleteId.trim()) {
      Alert.alert('Error', 'Ingresa un ID para eliminar');
      return;
    }

    const product = productos.find(p => p.id === deleteId.trim());
    
    if (product) {
      Alert.alert(
        '⚠️ Confirmar Eliminación',
        `¿Estás seguro de eliminar el producto?\n\n` +
        `ID: ${product.id}\n` +
        `Nombre: ${product.nombre}\n` +
        `Monto: $${product.monto}\n` +
        `Categoría: ${product.categoria}`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Eliminar', 
            style: 'destructive',
            onPress: () => confirmDelete(product.id)
          }
        ]
      );
    } else {
      Alert.alert('No encontrado', `No existe producto con ID: ${deleteId}`);
    }
  };

  const confirmDelete = async (productId: string) => {
    setDeleteLoading(true);
    
    const result = await deleteProduct(productId);
    
    setDeleteLoading(false);

    if (result.success) {
      Alert.alert('✅ Eliminado', 'El registro se ha eliminado correctamente', [
        {
          text: 'OK',
          onPress: () => {
            setDeleteId('');
            loadProducts();
          }
        }
      ]);
    } else {
      Alert.alert('❌ Error', result.error || 'Error al eliminar producto');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FF9800" barStyle="light-content" />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
    
        <View style={styles.header}>
          <Text style={styles.title}>Gestión de Productos</Text>
          <Text style={styles.subtitle}>Editar y Eliminar Registros</Text>
        </View>

     
        <TouchableOpacity
          style={styles.reloadButton}
          onPress={loadProducts}
          disabled={loading}
        >
          <Text style={styles.reloadButtonText}>
            {loading ? 'CARGANDO...' : '🔄 Actualizar Lista'}
          </Text>
        </TouchableOpacity>

      
        <View style={styles.counterBox}>
          <Text style={styles.counterText}>
            📊 Productos registrados: {productos.length}
          </Text>
        </View>

      
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✏️ Editar Producto</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ingresar ID *</Text>
            <View style={styles.searchRow}>
              <TextInput
                style={[styles.input, styles.searchInput]}
                placeholder="ID del producto a editar"
                placeholderTextColor="#999"
                value={editId}
                onChangeText={setEditId}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.searchBtn}
                onPress={handleSearchEdit}
                disabled={editLoading}
              >
                <Text style={styles.searchBtnText}>🔍 Buscar</Text>
              </TouchableOpacity>
            </View>
          </View>

          {selectedProduct && (
            <>
              <View style={styles.productPreview}>
                <Text style={styles.previewTitle}>Producto a Editar:</Text>
                <Text style={styles.previewText}><Text style={styles.bold}>ID:</Text> {selectedProduct.id}</Text>
                <Text style={styles.previewText}><Text style={styles.bold}>Nombre:</Text> {selectedProduct.nombre}</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Monto ($) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nuevo monto"
                  placeholderTextColor="#999"
                  value={editMonto}
                  onChangeText={setEditMonto}
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Categoría *</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  style={styles.categoriasContainer}
                >
                  {categorias.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoriaBtn,
                        editCategoria === cat && styles.categoriaBtnSelected
                      ]}
                      onPress={() => setEditCategoria(cat)}
                    >
                      <Text style={[
                        styles.categoriaText,
                        editCategoria === cat && styles.categoriaTextSelected
                      ]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Descripción:</Text>
                <Text style={styles.descriptionNote}>
                  Llenar los campos del mes, conectar aplicativo diario, así como enviar correo electrónico a todos los usuarios de la aplicación. Si no hay ningún usuario en la aplicación, escribe "No hay usuarios".
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Escribe la descripción aquí..."
                  placeholderTextColor="#999"
                  value={editDescripcion}
                  onChangeText={setEditDescripcion}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <Text style={styles.charCount}>
                  {editDescripcion.length} caracteres
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.actionButton, styles.editButton, editLoading && styles.buttonDisabled]}
                onPress={handleEdit}
                disabled={editLoading}
              >
                <Text style={styles.actionButtonText}>
                  {editLoading ? 'EDITANDO...' : '💾 GUARDAR CAMBIOS'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>

     
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🗑️ Eliminar Producto</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ingresar ID *</Text>
            <View style={styles.searchRow}>
              <TextInput
                style={[styles.input, styles.searchInput]}
                placeholder="ID del producto a eliminar"
                placeholderTextColor="#999"
                value={deleteId}
                onChangeText={setDeleteId}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={[styles.searchBtn, styles.deleteBtn]}
                onPress={handleSearchDelete}
                disabled={deleteLoading}
              >
                <Text style={styles.searchBtnText}>
                  {deleteLoading ? '...' : '🔍 Buscar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.warningText}>
            ⚠️ Advertencia: Esta acción no se puede deshacer. Se eliminará permanentemente el producto.
          </Text>
        </View>

   
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Productos Disponibles</Text>
          
          {loading ? (
            <ActivityIndicator size="large" color="#FF9800" style={styles.loader} />
          ) : productos.length > 0 ? (
            <View style={styles.productsList}>
              {productos.slice(0, 5).map((product) => (
                <View key={product.id} style={styles.productItem}>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>🛒 {product.nombre}</Text>
                    <Text style={styles.productDetails}>
                      ID: <Text style={styles.bold}>{product.id}</Text> | 
                      ${product.monto} | 
                      {product.categoria}
                    </Text>
                  </View>
                  <View style={styles.productActions}>
                    <Text style={styles.productId}>{product.id}</Text>
                  </View>
                </View>
              ))}
              
              {productos.length > 5 && (
                <Text style={styles.moreProducts}>
                  ... y {productos.length - 5} productos más
                </Text>
              )}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No hay productos registrados</Text>
            </View>
          )}
        </View>

     
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📝 Instrucciones:</Text>
          <Text style={styles.infoText}>
            1. Para editar: Busca por ID, modifica los campos y guarda{'\n'}
            2. Para eliminar: Busca por ID y confirma la eliminación{'\n'}
            3. La descripción debe seguir el formato indicado{'\n'}
            4. Usa "Actualizar Lista" para ver cambios recientes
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
    backgroundColor: '#FF9800',
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 15,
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
  reloadButton: {
    backgroundColor: '#FF9800',
    marginHorizontal: 20,
    marginBottom: 15,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  reloadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  counterBox: {
    backgroundColor: '#FFF3E0',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF9800',
  },
  counterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f9f9f9',
  },
  searchInput: {
    flex: 1,
    marginRight: 10,
  },
  searchBtn: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center',
  },
  deleteBtn: {
    backgroundColor: '#f44336',
  },
  searchBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  productPreview: {
    backgroundColor: '#E8F5E9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  previewText: {
    fontSize: 15,
    color: '#555',
    marginBottom: 5,
  },
  bold: {
    fontWeight: 'bold',
    color: '#333',
  },
  categoriasContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  categoriaBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  categoriaBtnSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  categoriaText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  categoriaTextSelected: {
    color: 'white',
  },
  descriptionNote: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 10,
    lineHeight: 18,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#888',
    marginTop: 5,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  editButton: {
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  warningText: {
    color: '#f44336',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 10,
  },
  productsList: {
    marginTop: 10,
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  productInfo: {
    flex: 3,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  productDetails: {
    fontSize: 13,
    color: '#666',
  },
  productActions: {
    flex: 1,
    alignItems: 'flex-end',
  },
  productId: {
    fontSize: 12,
    color: '#888',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  moreProducts: {
    textAlign: 'center',
    color: '#888',
    fontSize: 14,
    marginTop: 10,
  },
  loader: {
    marginVertical: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
  },
  infoBox: {
    backgroundColor: '#FFF3E0',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },
});

export default StoreScreen;