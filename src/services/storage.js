import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_RESERVAS = '@arenareserve_reservas';

export async function listarReservas() {
  try {
    const dados = await AsyncStorage.getItem(KEY_RESERVAS);
    return dados ? JSON.parse(dados) : [];
  } catch (error) {
    console.error('Erro ao ler AsyncStorage:', error);
    return [];
  }
}

export async function salvarReservas(lista) {
  try {
    await AsyncStorage.setItem(KEY_RESERVAS, JSON.stringify(lista));
  } catch (error) {
    console.error('Erro ao salvar no AsyncStorage:', error);
    throw error;
  }
}