import React, { useState } from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet,Alert,ScrollView,SafeAreaView,StatusBar,KeyboardAvoidingView,Platform} from 'react-native';
import { addProduct } from '../../services/firebaseService';


type Product = {
  id: string;
  nombre: string;
  monto: string;
  categoria: string;
  descripcion: string;
};

const HomeScreen = () => {
  const [producto, setProducto] = useState<Product>({
    id: '',
    nombre: '',
    monto: '',
    categoria: '',
    descripcion: ''
  });
  const [loading, setLoading] = useState(false);

  const categorias = [
    'Alimentos',
    'Electrónicos',
    'Ropa',
    'Hogar',
    'Entretenimiento',
    'Otros'
  ];

  const handleRegistrar = async () => {
 
    if (!producto.id || !producto.nombre || !producto.monto || !producto.categoria) {
      Alert.alert('Error', 'Por favor completa todos los campos obligatorios');
      return;
    }

    if (isNaN(Number(producto.monto)) || Number(producto.monto) <= 0) {
      Alert.alert('Error', 'Ingresa un monto válido');
      return;
    }

    setLoading(true);
    
    try {
      const productData = {
        id: producto.id,
        nombre: producto.nombre,
        monto: parseFloat(producto.monto),
        categoria: producto.categoria,
        descripcion: producto.descripcion || '',
        fechaRegistro: new Date().toISOString()
      };

      const result = await addProduct(productData);
      
      if (result.success) {
        Alert.alert('Éxito', 'Producto registrado correctamente', [
          {
            text: 'OK',
            onPress: () => {
           
              setProducto({
                id: '',
                nombre: '',
                monto: '',
                categoria: '',
                descripcion: ''
              });
            }
          }
        ]);
      } else {
        Alert.alert('Error', result.error || 'Error al registrar producto');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#4CAF50" barStyle="light-content" />
      
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          

          <View style={styles.header}>
            <Text style={styles.title}>Registra tus productos</Text>
            
          </View>

     
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Nuevo Producto</Text>
            
       
            <View style={styles.inputGroup}>
              <Text style={styles.label}>ID del Producto *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: PROD001"
                placeholderTextColor="#999"
                value={producto.id}
                onChangeText={(text) => setProducto({...producto, id: text})}
              />
            </View>

       
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre del Producto *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Laptop Del"
                placeholderTextColor="#999"
                value={producto.nombre}
                onChangeText={(text) => setProducto({...producto, nombre: text})}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Monto ($) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 599.99"
                placeholderTextColor="#999"
                value={producto.monto}
                onChangeText={(text) => setProducto({...producto, monto: text})}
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
                      producto.categoria === cat && styles.categoriaBtnSelected
                    ]}
                    onPress={() => setProducto({...producto, categoria: cat})}
                  >
                    <Text style={[
                      styles.categoriaText,
                      producto.categoria === cat && styles.categoriaTextSelected
                    ]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {producto.categoria ? (
                <Text style={styles.selectedCategory}>
                  Seleccionado: {producto.categoria}
                </Text>
              ) : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descripción (Opcional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe el producto..."
                placeholderTextColor="#999"
                value={producto.descripcion}
                onChangeText={(text) => setProducto({...producto, descripcion: text})}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

          
            <TouchableOpacity
              style={[styles.registrarBtn, loading && styles.registrarBtnDisabled]}
              onPress={handleRegistrar}
              disabled={loading}
            >
              <Text style={styles.registrarText}>
                {loading ? 'REGISTRANDO...' : 'REGISTRAR PRODUCTO'}
              </Text>
            </TouchableOpacity>

       
            <View style={styles.counterContainer}>
              <Text style={styles.counterText}>
                Campos completados: {
                  [producto.id, producto.nombre, producto.monto, producto.categoria]
                    .filter(Boolean).length
                }/4
              </Text>
            </View>
          </View>

        
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>📝 Instrucciones:</Text>
            <Text style={styles.infoText}>
              1. Completa todos los campos obligatorios (*){'\n'}
              2. Selecciona una categoría{'\n'}
              3. El monto debe ser un número válido{'\n'}
              4. Al registrar, los campos se limpiarán automáticamente
            </Text>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    backgroundColor: '#4CAF50',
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
  formContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
  selectedCategory: {
    marginTop: 5,
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  registrarBtn: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  registrarBtnDisabled: {
    backgroundColor: '#ccc',
  },
  registrarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  counterContainer: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
    alignItems: 'center',
  },
  counterText: {
    color: '#2e7d32',
    fontSize: 14,
    fontWeight: '600',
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

export default HomeScreen;