import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import AgendarScreen from './src/screens/AgendarScreen';
import MinhasReservasScreen from './src/screens/MinhasReservasScreen';

import {
  obterUsuarioLogado,
  salvarUsuarioLogado,
  sairUsuario,
  listarReservas,
  salvarReservas,
} from './src/services/storage';
import {
  inicializarNotificacoes,
  agendarNotificacoesReserva,
} from './src/services/notificacoes';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [abaAtiva, setAbaAtiva] = useState('home'); // 'home' | 'agendar' | 'reservas'
  const [quadraSelecionada, setQuadraSelecionada] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [reservaEmEdicao, setReservaEmEdicao] = useState(null);

  useEffect(() => {
    inicializarApp();
  }, []);

  const inicializarApp = async () => {
    try {
      const userSalvo = await obterUsuarioLogado();
      if (userSalvo) {
        setUsuario(userSalvo);
        const listaNuvem = await listarReservas();
        setReservas(listaNuvem);
      }
      await inicializarNotificacoes();
    } catch (error) {
      console.log('Erro ao inicializar app:', error);
    } finally {
      setCarregando(false);
    }
  };

  const handleLogin = async (dadosUsuario) => {
    await salvarUsuarioLogado(dadosUsuario);
    setUsuario(dadosUsuario);
    const listaNuvem = await listarReservas();
    setReservas(listaNuvem);
  };

  const handleLogout = async () => {
    await sairUsuario();
    setUsuario(null);
    setAbaAtiva('home');
    setReservaEmEdicao(null);
  };

  const recarregarReservas = async () => {
    const listaAtualizada = await listarReservas();
    setReservas(listaAtualizada);
  };

  const handleMudarAba = async (novaAba) => {
    if (novaAba !== 'agendar') {
      setReservaEmEdicao(null);
    }
    setAbaAtiva(novaAba);
    await recarregarReservas();
  };

  const handleSelecionarQuadra = (quadra) => {
    setReservaEmEdicao(null);
    setQuadraSelecionada(quadra);
    setAbaAtiva('agendar');
  };

  const handleSalvarReserva = async (novaReserva) => {
    const existeEdicao = reservas.some((r) => r.id === novaReserva.id);
    const reservaExistente = reservas.find((r) => r.id === novaReserva.id);

    if (!usuario?.email) {
      Alert.alert('Não foi possível salvar', 'Faça login novamente para continuar.');
      return;
    }

    if (reservaExistente && reservaExistente.criadoPor !== usuario.email) {
      Alert.alert('Ação não permitida', 'Você só pode editar suas próprias reservas.');
      return;
    }

    const reservaParaSalvar = reservaExistente
      ? {
          ...novaReserva,
          criadoPor: reservaExistente.criadoPor,
          criadoPorNome: reservaExistente.criadoPorNome,
        }
      : {
          ...novaReserva,
          criadoPor: usuario.email,
          criadoPorNome: usuario.nome || novaReserva.criadoPorNome,
        };

    let listaAtualizada;

    if (existeEdicao) {
      listaAtualizada = reservas.map((r) =>
        r.id === novaReserva.id ? { ...r, ...reservaParaSalvar } : r
      );
    } else {
      listaAtualizada = [reservaParaSalvar, ...reservas];
    }

    setReservas(listaAtualizada);
    await salvarReservas(listaAtualizada);

    if (!existeEdicao) {
      const notificacoesAgendadas = await agendarNotificacoesReserva(reservaParaSalvar);
      Alert.alert(
        'Reserva Confirmada! ⚽',
        `Partida agendada na ${reservaParaSalvar.quadra} para ${reservaParaSalvar.data} às ${reservaParaSalvar.horario}.${
          notificacoesAgendadas
            ? ''
            : '\n\nA reserva foi salva, mas as notificações não foram agendadas. Verifique a permissão nas configurações do aparelho.'
        }`
      );
    } else {
      Alert.alert('Reserva Atualizada! ✅', 'As alterações foram salvas na nuvem.');
    }

    setReservaEmEdicao(null);
    setAbaAtiva('reservas');
  };

  const handleEditarReserva = (reserva) => {
    if (!usuario?.email || reserva?.criadoPor !== usuario.email) {
      Alert.alert('Ação não permitida', 'Você só pode editar suas próprias reservas.');
      return;
    }

    setReservaEmEdicao(reserva);
    setAbaAtiva('agendar');
  };

  const handleCancelarReserva = async (idReserva) => {
    const reserva = reservas.find((r) => r.id === idReserva);
    if (!usuario?.email || reserva?.criadoPor !== usuario.email) {
      Alert.alert('Ação não permitida', 'Você só pode cancelar suas próprias reservas.');
      return;
    }

    const listaAtualizada = reservas.map((r) =>
      r.id === idReserva ? { ...r, status: 'cancelada' } : r
    );
    setReservas(listaAtualizada);
    await salvarReservas(listaAtualizada);
  };

  const handleExcluirReserva = async (idReserva) => {
    const reserva = reservas.find((r) => r.id === idReserva);
    if (!usuario?.email || reserva?.criadoPor !== usuario.email) {
      Alert.alert('Ação não permitida', 'Você só pode excluir suas próprias reservas.');
      return;
    }

    const listaAtualizada = reservas.filter((r) => r.id !== idReserva);
    setReservas(listaAtualizada);
    await salvarReservas(listaAtualizada);
  };

  const handleAtualizarJogadores = async (idReserva, novaListaJogadores) => {
    const reserva = reservas.find((r) => r.id === idReserva);
    if (!usuario?.email || reserva?.criadoPor !== usuario.email) {
      Alert.alert('Ação não permitida', 'Você só pode atualizar a lista das suas reservas.');
      return;
    }

    const listaAtualizada = reservas.map((r) =>
      r.id === idReserva ? { ...r, jogadoresLista: novaListaJogadores } : r
    );
    setReservas(listaAtualizada);
    await salvarReservas(listaAtualizada);
  };

  if (carregando) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1B5E20" />
        <Text style={styles.loadingTexto}>Carregando ArenaReserve...</Text>
      </View>
    );
  }

  if (!usuario) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#1B5E20" />
        <LoginScreen onLogin={handleLogin} />
      </SafeAreaProvider>
    );
  }

  const totalConfirmadas = reservas.filter(
    (r) => r.status?.toLowerCase() !== 'cancelada'
  ).length;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#1B5E20" />

        {/* CABEÇALHO SUPERIOR */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitulo}>⚽ ArenaReserve</Text>
            <Text style={styles.headerSub}>Olá, {usuario.nome}</Text>
          </View>
          <TouchableOpacity style={styles.btnSair} onPress={handleLogout}>
            <Text style={styles.btnSairTexto}>Sair</Text>
          </TouchableOpacity>
        </View>

        {/* CONTEÚDO DA ABA ATIVA */}
        <View style={styles.conteudo}>
          {abaAtiva === 'home' && (
            <HomeScreen onSelecionarQuadra={handleSelecionarQuadra} />
          )}

          {abaAtiva === 'agendar' && (
            <AgendarScreen
              usuarioLogado={usuario}
              quadraInicial={quadraSelecionada}
              reservasExistentes={reservas}
              reservaEmEdicao={reservaEmEdicao}
              onCancelarEdicao={() => {
                setReservaEmEdicao(null);
                setAbaAtiva('reservas');
              }}
              onSalvarReserva={handleSalvarReserva}
            />
          )}

          {abaAtiva === 'reservas' && (
            <MinhasReservasScreen
              usuarioLogado={usuario}
              reservas={reservas}
              onEditarReserva={handleEditarReserva}
              onCancelarReserva={handleCancelarReserva}
              onExcluirReserva={handleExcluirReserva}
              onAtualizarJogadores={handleAtualizarJogadores}
            />
          )}
        </View>

        {/* BARRA DE NAVEGAÇÃO INFERIOR */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, abaAtiva === 'home' && styles.tabItemAtivo]}
            onPress={() => handleMudarAba('home')}
          >
            <Text style={styles.tabIcon}>🏟️</Text>
            <Text style={[styles.tabTexto, abaAtiva === 'home' && styles.tabTextoAtivo]}>
              Arenas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, abaAtiva === 'agendar' && styles.tabItemAtivo]}
            onPress={() => handleMudarAba('agendar')}
          >
            <Text style={styles.tabIcon}>📅</Text>
            <Text style={[styles.tabTexto, abaAtiva === 'agendar' && styles.tabTextoAtivo]}>
              {reservaEmEdicao ? 'Editando' : 'Reservar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, abaAtiva === 'reservas' && styles.tabItemAtivo]}
            onPress={() => handleMudarAba('reservas')}
          >
            <Text style={styles.tabIcon}>📋</Text>
            <Text style={[styles.tabTexto, abaAtiva === 'reservas' && styles.tabTextoAtivo]}>
              Reservas ({totalConfirmadas})
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingTexto: {
    marginTop: 10,
    color: '#1B5E20',
    fontWeight: 'bold',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#1B5E20',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitulo: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSub: {
    color: '#C8E6C9',
    fontSize: 12,
    marginTop: 2,
  },
  btnSair: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnSairTexto: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  conteudo: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingVertical: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  tabItemAtivo: {
    borderTopWidth: 2,
    borderTopColor: '#1B5E20',
  },
  tabIcon: {
    fontSize: 18,
  },
  tabTexto: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  tabTextoAtivo: {
    color: '#1B5E20',
    fontWeight: 'bold',
  },
});