import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar, Alert } from 'react-native';
import HomeScreen, { QUADRAS } from './src/screens/HomeScreen';
import AgendarScreen from './src/screens/AgendarScreen';
import MinhasReservasScreen from './src/screens/MinhasReservasScreen';
import { listarReservas, salvarReservas } from './src/services/storage';

export default function App() {
  const [aba, setAba] = useState('inicio'); // 'inicio' | 'agendar' | 'reservas'
  const [quadraParaAgendar, setQuadraParaAgendar] = useState(QUADRAS[0]);
  const [reservas, setReservas] = useState([]);

  useEffect(() => {
    carregarDadosIniciais();
  }, []);

  const carregarDadosIniciais = async () => {
    const salvas = await listarReservas();
    setReservas(salvas);
  };

  const handleSelecionarQuadraNaHome = (quadra) => {
    setQuadraParaAgendar(quadra);
    setAba('agendar');
  };

  const handleAdicionarReserva = async (novaReserva) => {
    const atualizada = [novaReserva, ...reservas];
    await salvarReservas(atualizada);
    setReservas(atualizada);
    Alert.alert('Sucesso', 'Reserva salva permanentemente no aparelho!');
    setAba('reservas');
  };

  const handleRemoverReserva = async (id) => {
    const filtrada = reservas.filter((item) => item.id !== id);
    await salvarReservas(filtrada);
    setReservas(filtrada);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1B5E20" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>ArenaReserve ⚽</Text>
        <Text style={styles.headerSub}>Gestão de Quadras Esportivas</Text>
      </View>

      <View style={styles.body}>
        {aba === 'inicio' && <HomeScreen onSelecionarQuadra={handleSelecionarQuadraNaHome} />}
        {aba === 'agendar' && (
          <AgendarScreen
            quadraInicial={quadraParaAgendar}
            onSalvarReserva={handleAdicionarReserva}
          />
        )}
        {aba === 'reservas' && (
          <MinhasReservasScreen
            reservas={reservas}
            onRemoverReserva={handleRemoverReserva}
          />
        )}
      </View>

      {/* MENU INFERIOR (BOTTOM NAVIGATION) */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => setAba('inicio')}>
          <Text style={[styles.navText, aba === 'inicio' && styles.navAtivo]}>🏟️ Quadras</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setAba('agendar')}>
          <Text style={[styles.navText, aba === 'agendar' && styles.navAtivo]}>➕ Reservar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setAba('reservas')}>
          <Text style={[styles.navText, aba === 'reservas' && styles.navAtivo]}>
            📋 Reservas ({reservas.length})
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8' },
  header: { backgroundColor: '#1B5E20', padding: 16 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  headerSub: { color: '#C8E6C9', fontSize: 12 },
  body: { flex: 1 },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#DDD',
    paddingVertical: 12,
  },
  navItem: { flex: 1, alignItems: 'center' },
  navText: { fontSize: 13, color: '#666', fontWeight: '600' },
  navAtivo: { color: '#1B5E20', fontWeight: 'bold' },
});