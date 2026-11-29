import * as Notifications from 'expo-notifications';
import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function inicializarNotificacoes() {
  let canalId = null;

  try {
    if (Platform.OS === 'android' && !isRunningInExpoGo()) {
      canalId = 'reservas-channel';
      await Notifications.setNotificationChannelAsync(canalId, {
        name: 'Reservas e Lembretes ArenaReserve',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1B5E20',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    const permitido = finalStatus === 'granted';
    if (!permitido) {
      console.warn('Permissão de notificações não concedida:', finalStatus);
    }
    return { permitido, canalId };
  } catch (error) {
    console.error('Erro ao inicializar notificações:', error);
    return { permitido: false, canalId: null };
  }
}

export async function agendarNotificacoesReserva(reserva) {
  try {
    const { permitido, canalId } = await inicializarNotificacoes();
    if (!permitido) return false;

    // 1. Notificação imediata de confirmação
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚽ Reserva Confirmada - ArenaReserve',
        body: `${reserva.quadra} • ${reserva.data} às ${reserva.horario} (R$ ${reserva.valorPorPessoa}/pessoa).`,
        sound: true,
      },
      trigger: canalId ? { channelId: canalId } : null,
    });

    // 2. Agendamento de lembrete 1h antes do jogo (ou 10s se for horário próximo para demonstração)
    const [dia, mes, ano] = reserva.data.split('/').map(Number);
    const horaInicio = parseInt(reserva.horario.split(':')[0], 10);

    const dataJogo = new Date(ano, mes - 1, dia, horaInicio, 0, 0);
    const umHoraAntes = new Date(dataJogo.getTime() - 60 * 60 * 1000);
    const agora = new Date();

    const gatilhoSegundos =
      umHoraAntes > agora
        ? Math.floor((umHoraAntes.getTime() - agora.getTime()) / 1000)
        : 10;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Lembrete de Partida - ArenaReserve',
        body: `Falta 1 hora para o seu jogo na ${reserva.quadra} (${reserva.horario})! Confira o rateio Pix.`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(gatilhoSegundos, 5),
        ...(canalId ? { channelId: canalId } : {}),
      },
    });
    return true;
  } catch (error) {
    console.error('Erro ao agendar notificações da reserva:', error);
    return false;
  }
}