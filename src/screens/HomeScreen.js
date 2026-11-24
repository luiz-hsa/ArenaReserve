import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Linking,
} from 'react-native';
import { buscarClimaAtual } from '../services/apiWeather';

export const QUADRAS = [
  {
    id: '1',
    nome: 'Arena Olinda Praia',
    bairro: 'Bairro Novo, Olinda - PE',
    modalidade: 'Futebol Society',
    valor: 120,
    coberta: false,
    logo: require('../../assets/ArenaOlindaPraia.png'),
    fotoLocal: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=600&q=80',
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Arena+Olinda+Praia+Olinda+PE',
  },
  {
    id: '2',
    nome: 'Seven Beach Club',
    bairro: 'Casa Caiada, Olinda - PE',
    modalidade: 'Beach Tennis',
    valor: 85,
    coberta: false,
    logo: require('../../assets/ArenaSevenBeachClub.png'),
    fotoLocal: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=600&q=80',
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Seven+Beach+Club+Olinda+PE',
  },
  {
    id: '3',
    nome: 'Arena Society Portal do Gol',
    bairro: 'Olinda / Região Metropolitana - PE',
    modalidade: 'Futebol Society',
    valor: 110,
    coberta: false,
    logo: require('../../assets/ArenaPortalDoGol.png'),
    fotoLocal: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=600&q=80',
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Arena+Society+Portal+do+Gol+Olinda+PE',
  },
];

export default function HomeScreen({ onSelecionarQuadra }) {
  const [filtro, setFiltro] = useState('Todas');
  const [clima, setClima] = useState(null);
  const [carregandoClima, setCarregandoClima] = useState(true);
  const [erroClima, setErroClima] = useState(false);

  const modalidades = ['Todas', 'Futebol Society', 'Beach Tennis'];

  useEffect(() => {
    carregarClima();
  }, []);

  const carregarClima = async () => {
    setCarregandoClima(true);
    setErroClima(false);
    try {
      const dados = await buscarClimaAtual();
      setClima(dados);
    } catch (error) {
      setErroClima(true);
    } finally {
      setCarregandoClima(false);
    }
  };

  const abrirMapa = (url) => {
    Linking.openURL(url);
  };

  const quadrasFiltradas =
    filtro === 'Todas' ? QUADRAS : QUADRAS.filter((q) => q.modalidade === filtro);

  const riscoChuvaAlto = clima && (clima.chanceChuva >= 40 || clima.precipitacaoMm > 0);

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.climaCard, riscoChuvaAlto && styles.climaCardChuva]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.climaTitulo, riscoChuvaAlto && { color: '#0D47A1' }]}>
            {riscoChuvaAlto ? '🌧️ Atenção: Risco de Chuva' : '☀️ Tempo Firme para Jogo'}
          </Text>
          <Text style={styles.climaLocal}>
            Olinda / Recife • Chance de chuva: {clima ? `${clima.chanceChuva}%` : '--'}
          </Text>
        </View>

        <TouchableOpacity onPress={carregarClima} style={styles.climaBadge}>
          {carregandoClima ? (
            <ActivityIndicator color="#1B5E20" />
          ) : erroClima ? (
            <Text style={styles.climaErro}>Offline</Text>
          ) : (
            <Text style={styles.climaTemp}>
              {riscoChuvaAlto ? '🌧️' : '☀️'} {clima?.temperature}°C
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.tituloSecao}>Filtrar por Modalidade</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtrosRow}>
        {modalidades.map((mod) => (
          <TouchableOpacity
            key={mod}
            style={[styles.chip, filtro === mod && styles.chipAtivo]}
            onPress={() => setFiltro(mod)}
          >
            <Text style={[styles.chipTexto, filtro === mod && styles.chipTextoAtivo]}>{mod}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.tituloSecao}>Arenas Parceiras</Text>
      {quadrasFiltradas.map((quadra) => (
        <View key={quadra.id} style={styles.cardQuadra}>
          <Image source={{ uri: quadra.fotoLocal }} style={styles.cardImagem} />

          <View style={styles.cardBody}>
            <View style={styles.arenaHeader}>
              <Image source={quadra.logo} style={styles.logoArena} />
              <View style={{ flex: 1 }}>
                <Text style={styles.quadraNome}>{quadra.nome}</Text>
                <Text style={styles.quadraLocal}>📍 {quadra.bairro}</Text>
              </View>
              <Text style={styles.quadraPreco}>R$ {quadra.valor}/h</Text>
            </View>

            <Text style={styles.quadraSub}>
              {quadra.modalidade} • {quadra.coberta ? 'Quadra Coberta' : 'Área Aberta'}
            </Text>

            {!quadra.coberta && riscoChuvaAlto && (
              <Text style={styles.avisoChuvaQuadra}>
                ⚠️ Quadra descoberta: {clima.chanceChuva}% de chance de chuva agora.
              </Text>
            )}

            <View style={styles.botoesRow}>
              <TouchableOpacity
                style={styles.btnMapa}
                onPress={() => abrirMapa(quadra.mapaUrl)}
              >
                <Text style={styles.btnMapaTexto}>🗺️ Ver no Maps</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnReservar}
                onPress={() => onSelecionarQuadra(quadra)}
              >
                <Text style={styles.btnReservarTexto}>Reservar Horário</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  climaCard: {
    backgroundColor: '#E8F5E9',
    padding: 14,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  climaCardChuva: { backgroundColor: '#E3F2FD', borderColor: '#90CAF9' },
  climaTitulo: { fontWeight: 'bold', fontSize: 15, color: '#1B5E20' },
  climaLocal: { fontSize: 12, color: '#444', marginTop: 2 },
  climaBadge: { backgroundColor: '#FFF', padding: 10, borderRadius: 8 },
  climaTemp: { fontWeight: 'bold', fontSize: 16, color: '#1B5E20' },
  climaErro: { color: '#C62828', fontSize: 12, fontWeight: 'bold' },
  tituloSecao: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 8 },
  filtrosRow: { flexDirection: 'row', marginBottom: 16 },
  chip: {
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  chipAtivo: { backgroundColor: '#1B5E20', borderColor: '#1B5E20' },
  chipTexto: { color: '#444', fontSize: 13 },
  chipTextoAtivo: { color: '#FFF', fontWeight: 'bold' },
  cardQuadra: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  cardImagem: {
    width: '100%',
    height: 135,
    backgroundColor: '#DDD',
  },
  cardBody: { padding: 14 },
  arenaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  logoArena: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  quadraNome: { fontWeight: 'bold', fontSize: 15, color: '#222' },
  quadraLocal: { fontSize: 12, color: '#388E3C', fontWeight: '600', marginTop: 2 },
  quadraPreco: { fontWeight: 'bold', fontSize: 15, color: '#1B5E20' },
  quadraSub: { fontSize: 13, color: '#666', marginTop: 2, marginBottom: 10 },
  avisoChuvaQuadra: {
    backgroundColor: '#FFF3E0',
    color: '#E65100',
    fontSize: 12,
    fontWeight: 'bold',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  botoesRow: { flexDirection: 'row', gap: 8 },
  btnMapa: {
    flex: 1,
    backgroundColor: '#E8F5E9',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  btnMapaTexto: { color: '#1B5E20', fontWeight: 'bold', fontSize: 13 },
  btnReservar: {
    flex: 2,
    backgroundColor: '#1B5E20',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnReservarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
});