import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './firebaseConfig';

const CHAVE_USUARIO = '@arenareserve_usuario';
const COLECAO_RESERVAS = 'reservas';

// --- LOGIN / SESSÃO (LOCAL NO APARELHO) ---
export async function salvarUsuarioLogado(usuario) {
  await AsyncStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

export async function obterUsuarioLogado() {
  try {
    const dados = await AsyncStorage.getItem(CHAVE_USUARIO);
    return dados ? JSON.parse(dados) : null;
  } catch (e) {
    return null;
  }
}

export async function sairUsuario() {
  await AsyncStorage.removeItem(CHAVE_USUARIO);
}

// --- RESERVAS (BANCO DE DADOS NA NUVEM - FIRESTORE) ---
export async function listarReservas() {
  try {
    const snapshot = await getDocs(collection(db, COLECAO_RESERVAS));
    const lista = snapshot.docs.map((documento) => ({
      id: documento.id,
      ...documento.data(),
    }));

    return lista.sort((a, b) => Number(b.id) - Number(a.id));
  } catch (e) {
    console.log('Erro ao buscar reservas no Firestore:', e);
    return [];
  }
}

export async function salvarReservas(listaAtualizada) {
  try {
    const snapshotAtual = await getDocs(collection(db, COLECAO_RESERVAS));
    const idsNovos = new Set(listaAtualizada.map((item) => String(item.id)));

    for (const docExistente of snapshotAtual.docs) {
      if (!idsNovos.has(docExistente.id)) {
        await deleteDoc(doc(db, COLECAO_RESERVAS, docExistente.id));
      }
    }

    for (const reserva of listaAtualizada) {
      await setDoc(doc(db, COLECAO_RESERVAS, String(reserva.id)), reserva);
    }
  } catch (e) {
    console.log('Erro ao sincronizar reservas no Firestore:', e);
  }
}