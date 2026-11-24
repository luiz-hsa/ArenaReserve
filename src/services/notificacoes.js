import { Platform, AppState, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { buscarClimaAtual } from './apiWeather';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Pede permissão e cria o canal assim que o app abre
export async function inicializarNotificacoes() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reservas-arena', {
        name: 'Reservas ArenaReserve',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1B5E20',
      });
    }

    const { status: existente } = await Notifications.getPermissionsAsync();
    if (existente !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    }
    return true;
  } catch (error) {
    console.log('Erro ao inicializar notificações:', error);
    return false;
  }
}

// 1. NOTIFICAÇÃO LOCAL AO CONFIRMAR RESERVA
export async function enviarNotificacaoReserva(quadra, data, horario) {
  try {
    const permitido = await inicializarNotificacoes();
    if (!permitido) {
      Alert.alert(
        'Notificações desativadas',
        'Vá em Configurações > Apps > ArenaReserve > Notificações e ative para receber os avisos.'
      );
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚽ Reserva Confirmada - ArenaReserve!',
        body: `${quadra} agendada para ${data} (${horario}).`,
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
    Alert.alert('Erro na Notificação', error.message);
  }
}

// 2. MONITORAMENTO EM SEGUNDO PLANO (AppState)
export function registrarTarefaSegundoPlano() {
  inicializarNotificacoes();

  const subscription = AppState.addEventListener('change', async (proximoEstado) => {
    if (proximoEstado === 'background') {
      try {
        const clima = await buscarClimaAtual();
        if (clima.chanceChuva >= 40) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: '🌧️ Alerta de Chuva - ArenaReserve',
              body: `Chance de chuva em ${clima.chanceChuva}% para quadras abertas.`,
              sound: true,
            },
            trigger: null,
          });
        }
      } catch (e) {
        // Ignora erro silenciosamente
      }
    }
  });

  return () => subscription.remove();
}