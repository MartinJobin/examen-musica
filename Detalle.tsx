import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Alert,
  Linking,
  TextInput,
  Dimensions
} from 'react-native';

// Tipo para los datos de la API de música (basado en tu estructura real)
type MusicTrack = {
  id: string;
  name: string;
  artist: string;
  album: string;
  genre: string;
  year: number;
  duration: string;
  rating: number;
  coverImage: string;
  description?: string;
  country?: string;
  language?: string;
  artistYearFormed?: number;
  mediaUrl?: string;
};

// Tu API de música CORREGIDA
const API_URL = 'https://jritsqmet.github.io/web-api/musica.json';

const { width } = Dimensions.get('window');
const itemWidth = (width - 60) / 2;

const DetalleScreen = () => {
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [filteredTracks, setFilteredTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Categorías/genres basados en tu API REAL
  const genres = [
    'all',
    'Rock',
    'Pop',
    'Grunge',
    'Funk'
  ];

  const years = [
    'all',
    '2010s',
    '2000s',
    '1990s',
    '1980s',
    '1970s',
    '1960s'
  ];

  // 🔧 FUNCIÓN CORREGIDA para mapear los datos de tu API
  const mapApiToTracks = (apiData: any): MusicTrack[] => {
    if (!apiData || !apiData.musica) { // ← ¡CORREGIDO! Es "musica" no "products"
      console.log('API data structure:', apiData);
      return [];
    }
    
    return apiData.musica.map((song: any, index: number) => ({
      id: song.id || `song-${index}`,
      name: song.title || 'Canción sin nombre', // ← "title" no "name"
      artist: song.artist?.name || 'Artista desconocido', // ← anidado en artist
      album: song.album || 'Álbum desconocido',
      genre: song.artist?.genre || 'Desconocido', // ← anidado en artist
      year: song.year || 1970,
      duration: song.duration || '3:30',
      rating: Math.floor(Math.random() * 5) + 1, // Tu API no tiene rating
      coverImage: song.media?.cover_image || // ← ¡CORREGIDO! Está en media.cover_image
        `https://picsum.photos/200/200?random=${index}`,
      artistYearFormed: song.artist?.year_formed,
      mediaUrl: song.media?.url
    }));
  };

  // Cargar datos de la API
  const fetchMusicData = async () => {
    try {
      setLoading(true);
      console.log('Fetching from:', API_URL);
      
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API response received, total songs:', data.musica?.length || 0);
      
      const mappedTracks = mapApiToTracks(data);
      console.log('Mapped tracks:', mappedTracks.length);
      
      setTracks(mappedTracks);
      setFilteredTracks(mappedTracks);
      
    } catch (error) {
      console.error('Error fetching music data:', error);
      Alert.alert(
        'Error',
        'No se pudieron cargar los datos de música. Verifica tu conexión.',
        [{ text: 'Reintentar', onPress: fetchMusicData }]
      );
      
      // Datos de ejemplo usando la estructura CORRECTA de tu API
      const exampleTracks: MusicTrack[] = [
        {
          id: "song1",
          name: "Bohemian Rhapsody",
          artist: "Queen",
          album: "A Night at the Opera",
          genre: "Rock",
          year: 1975,
          duration: "5:55",
          rating: 5,
          coverImage: "https://raw.githubusercontent.com/jritsqmet/web-api/main/assets/images/api-musica/Bohemian_Rhapsody.png",
          artistYearFormed: 1970,
          mediaUrl: "https://www.youtube.com/watch?v=fJ9rUzIMcZQ"
        },
        {
          id: "song2",
          name: "Imagine",
          artist: "John Lennon",
          album: "Imagine",
          genre: "Pop",
          year: 1971,
          duration: "3:03",
          rating: 4,
          coverImage: "https://raw.githubusercontent.com/jritsqmet/web-api/main/assets/images/api-musica/ImagineCover.jpg",
          artistYearFormed: 1960,
          mediaUrl: "https://www.youtube.com/watch?v=YkgkThdzX-8"
        }
      ];
      
      setTracks(exampleTracks);
      setFilteredTracks(exampleTracks);
    } finally {
      setLoading(false);
    }
  };

  // Filtros
  useEffect(() => {
    let result = [...tracks];
    
    // Filtrar por búsqueda
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(track =>
        track.name.toLowerCase().includes(query) ||
        track.artist.toLowerCase().includes(query) ||
        track.album.toLowerCase().includes(query) ||
        track.genre.toLowerCase().includes(query)
      );
    }
    
    // Filtrar por género
    if (selectedGenre !== 'all') {
      result = result.filter(track =>
        track.genre.toLowerCase() === selectedGenre.toLowerCase()
      );
    }
    
    // Filtrar por década
    if (selectedYear !== 'all') {
      const decadeStart = parseInt(selectedYear.replace('s', ''));
      result = result.filter(track => {
        const trackYear = track.year;
        return trackYear >= decadeStart && trackYear < decadeStart + 10;
      });
    }
    
    setFilteredTracks(result);
  }, [searchQuery, selectedGenre, selectedYear, tracks]);

  // Cargar datos al inicio
  useEffect(() => {
    fetchMusicData();
  }, []);

  // Refrescar
  const onRefresh = () => {
    setRefreshing(true);
    fetchMusicData().finally(() => setRefreshing(false));
  };

  // Mostrar detalles de una canción
  const showTrackDetails = (track: MusicTrack) => {
    Alert.alert(
      `🎵 ${track.name}`,
      `🎤 Artista: ${track.artist}\n` +
      `💿 Álbum: ${track.album}\n` +
      `🎸 Género: ${track.genre}\n` +
      `📅 Año: ${track.year}\n` +
      `⏱️ Duración: ${track.duration}\n` +
      `⭐ Calificación: ${'⭐'.repeat(track.rating)}\n` +
      (track.artistYearFormed ? `🎤 Formado en: ${track.artistYearFormed}\n` : '') +
      `\n${track.coverImage ? '✅ Tiene imagen de portada' : '❌ Sin imagen'}`,
      [
        { text: 'Cerrar' },
        track.mediaUrl ? {
          text: '🎬 Ver en YouTube',
          onPress: () => Linking.openURL(track.mediaUrl!)
        } : null
      ].filter(Boolean) as any
    );
  };

  // Componente para renderizar cada item de música
  const MusicItem = ({ item }: { item: MusicTrack }) => {
    const [imageError, setImageError] = useState(false);

    return (
      <TouchableOpacity
        style={viewMode === 'list' ? styles.listItem : styles.gridItem}
        onPress={() => showTrackDetails(item)}
        activeOpacity={0.7}
      >
        <Image 
          source={{ uri: imageError ? 'https://via.placeholder.com/200x200/9C27B0/FFFFFF?text=🎵' : item.coverImage }} 
          style={viewMode === 'list' ? styles.listImage : styles.gridImage}
          onError={() => {
            console.log('Error loading image:', item.coverImage);
            setImageError(true);
          }}
          onLoad={() => console.log('Image loaded:', item.name)}
          resizeMode="cover"
        />
        
        <View style={viewMode === 'list' ? styles.listInfo : styles.gridInfo}>
          <Text style={styles.trackName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {item.artist}
          </Text>
          
          <View style={styles.detailsRow}>
            <Text style={styles.trackDetail}>{item.album}</Text>
            <Text style={styles.trackDetail}>• {item.year}</Text>
          </View>
          
          <View style={styles.genreBadge}>
            <Text style={styles.genreText}>{item.genre}</Text>
          </View>
          
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>
              {'⭐'.repeat(item.rating)}
              <Text style={styles.ratingCount}> ({item.rating}/5)</Text>
            </Text>
            <Text style={styles.duration}>{item.duration}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Header con filtros y búsqueda
  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>🎵 Biblioteca Musical</Text>
      <Text style={styles.subtitle}>Explora tu colección de música</Text>
      
      {/* Barra de búsqueda */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar canciones, artistas, álbumes..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Filtros */}
      <View style={styles.filtersContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.genreScroll}
        >
          {genres.map(genre => (
            <TouchableOpacity
              key={genre}
              style={[
                styles.filterButton,
                selectedGenre === genre && styles.filterButtonActive
              ]}
              onPress={() => setSelectedGenre(genre)}
            >
              <Text style={[
                styles.filterButtonText,
                selectedGenre === genre && styles.filterButtonTextActive
              ]}>
                {genre === 'all' ? 'Todos' : genre}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.yearScroll}
        >
          {years.map(year => (
            <TouchableOpacity
              key={year}
              style={[
                styles.filterButton,
                styles.yearButton,
                selectedYear === year && styles.filterButtonActive
              ]}
              onPress={() => setSelectedYear(year)}
            >
              <Text style={[
                styles.filterButtonText,
                selectedYear === year && styles.filterButtonTextActive
              ]}>
                {year === 'all' ? 'Todas' : year}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Controles de vista */}
      <View style={styles.viewControls}>
        <Text style={styles.resultsText}>
          {filteredTracks.length} {filteredTracks.length === 1 ? 'canción' : 'canciones'}
        </Text>
        
        <View style={styles.viewButtons}>
          <TouchableOpacity
            style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
            onPress={() => setViewMode('list')}
          >
            <Text style={[styles.viewButtonText, viewMode === 'list' && styles.viewButtonTextActive]}>
              ☰ Lista
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.viewButton, viewMode === 'grid' && styles.viewButtonActive]}
            onPress={() => setViewMode('grid')}
          >
            <Text style={[styles.viewButtonText, viewMode === 'grid' && styles.viewButtonTextActive]}>
              ▦ Cuadrícula
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#9C27B0" barStyle="light-content" />
      
      {loading && tracks.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#9C27B0" />
          <Text style={styles.loadingText}>Cargando biblioteca musical...</Text>
        </View>
      ) : (
        <>
          {renderHeader()}
          
          <FlatList
            data={filteredTracks}
            renderItem={({ item }) => <MusicItem item={item} />}
            keyExtractor={(item) => item.id}
            key={viewMode}
            numColumns={viewMode === 'grid' ? 2 : 1}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#9C27B0']}
                tintColor="#9C27B0"
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>🎵 No se encontraron canciones</Text>
                <Text style={styles.emptySubtext}>
                  Intenta con otros filtros o términos de búsqueda
                </Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => {
                    setSearchQuery('');
                    setSelectedGenre('all');
                    setSelectedYear('all');
                  }}
                >
                  <Text style={styles.retryButtonText}>Limpiar filtros</Text>
                </TouchableOpacity>
              </View>
            }
          />
        </>
      )}

      {/* Footer informativo */}
      <View style={styles.footer}>
      
       
      </View>
    </SafeAreaView>
  );
};

// Los estilos se mantienen igual...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#9C27B0',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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
    marginBottom: 20,
  },
  searchContainer: {
    marginBottom: 15,
  },
  searchInput: {
    backgroundColor: 'white',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  filtersContainer: {
    marginBottom: 15,
  },
  genreScroll: {
    marginBottom: 10,
  },
  yearScroll: {
    marginBottom: 5,
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: 'white',
  },
  filterButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#9C27B0',
  },
  yearButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  viewControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  resultsText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  viewButtons: {
    flexDirection: 'row',
  },
  viewButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    marginLeft: 10,
  },
  viewButtonActive: {
    backgroundColor: 'white',
  },
  viewButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  viewButtonTextActive: {
    color: '#9C27B0',
  },
  listContent: {
    padding: 15,
    paddingBottom: 100,
  },
  listItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 15,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 15,
  },
  listInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  gridItem: {
    width: itemWidth,
    backgroundColor: 'white',
    borderRadius: 15,
    margin: 7.5,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gridImage: {
    width: '100%',
    height: itemWidth,
    borderRadius: 10,
    marginBottom: 10,
  },
  gridInfo: {
    alignItems: 'center',
  },
  trackName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  trackArtist: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  trackDetail: {
    fontSize: 12,
    color: '#888',
    marginRight: 10,
  },
  genreBadge: {
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  genreText: {
    fontSize: 12,
    color: '#9C27B0',
    fontWeight: '500',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#FF9800',
  },
  ratingCount: {
    fontSize: 12,
    color: '#888',
  },
  duration: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#9C27B0',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    backgroundColor: '#E1BEE7',
    padding: 15,
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footerText: {
    fontSize: 12,
    color: '#7B1FA2',
    marginBottom: 5,
  },
  apiLink: {
    fontSize: 12,
    color: '#9C27B0',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export default DetalleScreen;