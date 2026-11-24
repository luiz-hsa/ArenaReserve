import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Modal,
  Image,
  Share,
} from 'react-native';

export default function MinhasReservasScreen({ reservas, onRemoverReserva }) {
  const [reservaPix, setReservaPix] = useState(null);

  const gerarChavePix = (item) => {
    const slugArena = item.quadra.toLowerCase().replace(/[^a-z0-9]/g, '');
    return `pix.${slugArena}@arenareserve.com.br`;
  };

  const compartilharNoWhatsApp = async (item) => {
    const chave = gerarChavePix(item);
    const mensagem =
      `⚽ *RATEIO DO JOGO - ARENARESERVE*\n\n` +
      `🏟️ *Arena:* ${item.quadra}\n` +
      `📅 *Data:* ${item.data} (${item.horario})\n` +
      `👤 *Organizador:* ${item.responsavel}\n` +
      `💰 *Valor Total:* R$ ${item.valorTotal},00\n` +
      `👥 *Jogadores:* ${item.qtdJogadores}\n` +
      `💸 *Valor por pessoa:* R$ ${item.valorPorPessoa}\n\n` +
      `🔑 *Chave Pix:* ${chave}`;

    try {
      await Share.share({ message: mensagem });
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Reservas Salvas ({reservas.length})</Text>

      {reservas.length === 0 ? (
        <Text style={styles.vazio}>Nenhuma partida agendada ainda.</Text>
      ) : (
        <FlatList
          data={reservas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.quadra}>{item.quadra}</Text>
              <Text style={styles.info}>
                📅 {item.data} • ⏰ {item.horario}
              </Text>
              <Text style={styles.info}>👤 Organizador: {item.responsavel}</Text>
              <Text style={styles.pix}>
                💸 R$ {item.valorTotal},00 ({item.qtdJogadores} jog. = R$ {item.valorPorPessoa}/pessoa)
              </Text>
              {item.observacao ? <Text style={styles.obs}>📝 {item.observacao}</Text> : null}

              <View style={styles.acoesRow}>
                <TouchableOpacity
                  style={styles.btnCobrar}
                  onPress={() => setReservaPix(item)}
                >
                  <Text style={styles.btnCobrarTexto}>💠 Abrir Página Pix</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnExcluir}
                  onPress={() => onRemoverReserva(item.id)}
                >
                  <Text style={styles.btnExcluirTexto}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* PÁGINA / MODAL DE PAGAMENTO E RATEIO PIX */}
      <Modal
        visible={!!reservaPix}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setReservaPix(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>💠 Pagamento & Rateio Pix</Text>
              <TouchableOpacity onPress={() => setReservaPix(null)}>
                <Text style={styles.fecharTexto}>✕</Text>
              </TouchableOpacity>
            </View>

            {reservaPix && (
              <>
                <Text style={styles.arenaModal}>{reservaPix.quadra}</Text>
                <Text style={styles.dataModal}>
                  {reservaPix.data} • {reservaPix.horario}
                </Text>

                {/* QR CODE PIX GERADO DINAMICAMENTE */}
                <View style={styles.qrBox}>
                  <Image
                    source={{
                      uri: `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                        `PIX|${reservaPix.quadra}|TOTAL:R$${reservaPix.valorTotal}|COTA:R$${reservaPix.valorPorPessoa}`
                      )}`,
                    }}
                    style={styles.qrImage}
                  />
                  <Text style={styles.qrLegenda}>Escaneie para pagar sua cota</Text>
                </View>

                {/* RESUMO DE VALORES */}
                <View style={styles.resumoBox}>
                  <View style={styles.linhaValor}>
                    <Text style={styles.labelValor}>Valor Total da Quadra:</Text>
                    <Text style={styles.valorNormal}>R$ {reservaPix.valorTotal},00</Text>
                  </View>
                  <View style={styles.linhaValor}>
                    <Text style={styles.labelValor}>Dividido por:</Text>
                    <Text style={styles.valorNormal}>{reservaPix.qtdJogadores} jogadores</Text>
                  </View>
                  <View style={[styles.linhaValor, styles.linhaDestaque]}>
                    <Text style={styles.labelDestaque}>Cota por Jogador:</Text>
                    <Text style={styles.valorDestaque}>R$ {reservaPix.valorPorPessoa}</Text>
                  </View>
                </View>

                {/* CHAVE PIX DA ARENA */}
                <Text style={styles.labelChave}>Chave Pix (E-mail da Arena):</Text>
                <View style={styles.chaveBox}>
                  <Text style={styles.chaveTexto} selectable>
                    {gerarChavePix(reservaPix)}
                  </Text>
                </View>

                {/* BOTÃO COMPARTILHAR NO WHATSAPP / GRUPOS */}
                <TouchableOpacity
                  style={styles.btnCompartilhar}
                  onPress={() => compartilharNoWhatsApp(reservaPix)}
                >
                  <Text style={styles.btnCompartilharTexto}>
                    📲 Enviar Cobrança no WhatsApp
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnFecharModal}
                  onPress={() => setReservaPix(null)}
                >
                  <Text style={styles.btnFecharModalTexto}>Voltar para Reservas</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { fontSize: 17, fontWeight: 'bold', color: '#222', marginBottom: 12 },
  vazio: { textAlign: 'center', color: '#777', marginTop: 40 },
  card: {
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1B5E20',
  },
  quadra: { fontWeight: 'bold', fontSize: 15, color: '#222' },
  info: { fontSize: 13, color: '#555', marginTop: 4 },
  pix: { fontSize: 13, fontWeight: 'bold', color: '#1B5E20', marginTop: 6 },
  obs: { fontSize: 12, color: '#666', fontStyle: 'italic', marginTop: 4 },
  acoesRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btnCobrar: {
    flex: 2,
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  btnCobrarTexto: { color: '#1B5E20', fontWeight: 'bold', fontSize: 13 },
  btnExcluir: {
    flex: 1,
    backgroundColor: '#FFEBEE',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnExcluirTexto: { color: '#C62828', fontWeight: 'bold', fontSize: 13 },

  // Estilos da Página/Modal Pix
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: '#1B5E20' },
  fecharTexto: { fontSize: 20, color: '#666', fontWeight: 'bold', paddingHorizontal: 6 },
  arenaModal: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  dataModal: { fontSize: 13, color: '#666', marginBottom: 14 },
  qrBox: {
    alignItems: 'center',
    backgroundColor: '#F9FBE7',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCEDC8',
    marginBottom: 14,
  },
  qrImage: { width: 150, height: 150 },
  qrLegenda: { fontSize: 12, color: '#555', marginTop: 8 },
  resumoBox: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  linhaValor: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  linhaDestaque: {
    borderTopWidth: 1,
    borderTopColor: '#DDD',
    paddingTop: 6,
    marginTop: 4,
    marginBottom: 0,
  },
  labelValor: { fontSize: 13, color: '#555' },
  valorNormal: { fontSize: 13, fontWeight: '600', color: '#333' },
  labelDestaque: { fontSize: 14, fontWeight: 'bold', color: '#1B5E20' },
  valorDestaque: { fontSize: 16, fontWeight: 'bold', color: '#1B5E20' },
  labelChave: { fontSize: 12, fontWeight: 'bold', color: '#444', marginBottom: 4 },
  chaveBox: {
    backgroundColor: '#FFF8E1',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE082',
    marginBottom: 14,
  },
  chaveTexto: { fontSize: 13, color: '#5D4037', fontWeight: '600', textAlign: 'center' },
  btnCompartilhar: {
    backgroundColor: '#1B5E20',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  btnCompartilharTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  btnFecharModal: {
    padding: 10,
    alignItems: 'center',
  },
  btnFecharModalTexto: { color: '#666', fontWeight: '600', fontSize: 13 },
});