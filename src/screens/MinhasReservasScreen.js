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
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';

export default function MinhasReservasScreen({
  usuarioLogado,
  reservas,
  onEditarReserva,
  onCancelarReserva,
  onExcluirReserva,
  onAtualizarJogadores,
}) {
  const [filtroStatus, setFiltroStatus] = useState('Todas'); // 'Todas' | 'Confirmadas' | 'Canceladas'
  const [reservaPixId, setReservaPixId] = useState(null);
  const [novoJogador, setNovoJogador] = useState('');
  const [copiado, setCopiado] = useState(false);

  // Busca sempre a versão mais atual da reserva selecionada no modal
  const reservaPix = reservas.find((r) => r.id === reservaPixId) || null;

  const confirmadas = reservas.filter((r) => r.status?.toLowerCase() !== 'cancelada');
  const canceladas = reservas.filter((r) => r.status?.toLowerCase() === 'cancelada');
  const totalInvestido = confirmadas.reduce((acc, r) => acc + Number(r.valorTotal || 0), 0);

  const reservasFiltradas = reservas.filter((item) => {
    const isCanc = item.status?.toLowerCase() === 'cancelada';
    if (filtroStatus === 'Confirmadas') return !isCanc;
    if (filtroStatus === 'Canceladas') return isCanc;
    return true;
  });

  const gerarChavePix = (item) => {
    const slugArena = item.quadra.toLowerCase().replace(/[^a-z0-9]/g, '');
    return `pix.${slugArena}@arenareserve.com.br`;
  };

  const gerarCodigoCopiaECola = (item) => {
    const chave = gerarChavePix(item);
    return `00020126580014BR.GOV.BCB.PIX0136${chave}5204000053039865406${Number(
      item.valorPorPessoa
    ).toFixed(2)}5802BR5912ARENARESERVE6006OLINDA62070503***6304`;
  };

  const copiarCodigoPix = async (item) => {
    const codigo = gerarCodigoCopiaECola(item);
    await Clipboard.setStringAsync(codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 3000);
  };

  // --- CHECKLIST DE JOGADORES E PAGAMENTO ---
  const adicionarJogadorChecklist = () => {
    if (!novoJogador.trim() || !reservaPix) return;
    const listaAtual = reservaPix.jogadoresLista || [];
    const atualizado = [
      ...listaAtual,
      { id: Date.now().toString(), nome: novoJogador.trim(), pago: false },
    ];
    onAtualizarJogadores(reservaPix.id, atualizado);
    setNovoJogador('');
  };

  const alternarPagamentoJogador = (jogadorId) => {
    if (!reservaPix) return;
    const listaAtual = reservaPix.jogadoresLista || [];
    const atualizado = listaAtual.map((j) =>
      j.id === jogadorId ? { ...j, pago: !j.pago } : j
    );
    onAtualizarJogadores(reservaPix.id, atualizado);
  };

  const removerJogadorChecklist = (jogadorId) => {
    if (!reservaPix) return;
    const listaAtual = reservaPix.jogadoresLista || [];
    const atualizado = listaAtual.filter((j) => j.id !== jogadorId);
    onAtualizarJogadores(reservaPix.id, atualizado);
  };

  const confirmarCancelamento = (item) => {
    Alert.alert(
      'Cancelar Reserva',
      `Deseja marcar a partida em "${item.quadra}" como CANCELADA? Ela continuará visível no histórico.`,
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Sim, Cancelar',
          style: 'destructive',
          onPress: () => onCancelarReserva(item.id),
        },
      ]
    );
  };

  const confirmarExclusao = (item) => {
    Alert.alert(
      'Excluir do Histórico',
      `Deseja excluir definitivamente esta reserva de "${item.quadra}"? Essa ação não pode ser desfeita.`,
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => onExcluirReserva(item.id),
        },
      ]
    );
  };

  const compartilharNoWhatsApp = async (item) => {
    const chave = gerarChavePix(item);
    const lista = item.jogadoresLista || [];
    const listaTexto =
      lista.length > 0
        ? `\n\n📋 *Lista de Pagamento:*\n` +
          lista.map((j) => `${j.pago ? '✅' : '⏳'} ${j.nome}`).join('\n')
        : '';

    const mensagem =
      `⚽ *RATEIO DO JOGO - ARENARESERVE*\n\n` +
      `🏟️ *Arena:* ${item.quadra}\n` +
      `📅 *Data:* ${item.data} (${item.horario})\n` +
      `👤 *Organizador:* ${item.responsavel}\n` +
      `💰 *Valor Total:* R$ ${item.valorTotal},00\n` +
      `👥 *Jogadores:* ${item.qtdJogadores}\n` +
      `💸 *Valor por pessoa:* R$ ${item.valorPorPessoa}\n\n` +
      `🔑 *Chave Pix:* ${chave}` +
      listaTexto;

    try {
      await Share.share({ message: mensagem });
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* PAINEL DE RESUMO FINANCEIRO */}
      <View style={styles.resumoDashboard}>
        <View style={styles.dashItem}>
          <Text style={styles.dashNum}>{confirmadas.length}</Text>
          <Text style={styles.dashLabel}>Confirmadas</Text>
        </View>
        <View style={styles.dashDivisor} />
        <View style={styles.dashItem}>
          <Text style={[styles.dashNum, { color: '#C62828' }]}>{canceladas.length}</Text>
          <Text style={styles.dashLabel}>Canceladas</Text>
        </View>
        <View style={styles.dashDivisor} />
        <View style={styles.dashItem}>
          <Text style={styles.dashNum}>R$ {totalInvestido}</Text>
          <Text style={styles.dashLabel}>Total Ativo</Text>
        </View>
      </View>

      {/* FILTROS RÁPIDOS */}
      <View style={styles.filtrosRow}>
        {['Todas', 'Confirmadas', 'Canceladas'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.filtroChip, filtroStatus === tab && styles.filtroChipAtivo]}
            onPress={() => setFiltroStatus(tab)}
          >
            <Text
              style={[styles.filtroTexto, filtroStatus === tab && styles.filtroTextoAtivo]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {reservasFiltradas.length === 0 ? (
        <Text style={styles.vazio}>Nenhuma reserva encontrada neste filtro.</Text>
      ) : (
        <FlatList
          data={reservasFiltradas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isCancelada = item.status?.toLowerCase() === 'cancelada';
            const lista = item.jogadoresLista || [];
            const qtdPagos = lista.filter((j) => j.pago).length;

            // Verifica se a reserva pertence ao usuário logado
            const ehMinhaReserva =
              Boolean(usuarioLogado?.email) && item.criadoPor === usuarioLogado.email;

            return (
              <View style={[styles.card, isCancelada && styles.cardCancelado]}>
                <View style={styles.cardTopo}>
                  <Text style={[styles.quadra, isCancelada && styles.textoCancelado]}>
                    {item.quadra}
                  </Text>
                  <View
                    style={[
                      styles.badgeStatus,
                      isCancelada ? styles.badgeCancelada : styles.badgeConfirmada,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeTexto,
                        isCancelada ? styles.badgeTextoCancelada : styles.badgeTextoConfirmada,
                      ]}
                    >
                      {isCancelada ? 'CANCELADA' : 'CONFIRMADA'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.info}>
                  📅 {item.data} • ⏰ {item.horario}
                </Text>
                <Text style={styles.info}>👤 Organizador: {item.responsavel}</Text>
                <Text style={[styles.pix, isCancelada && styles.textoCancelado]}>
                  💸 R$ {item.valorTotal},00 ({item.qtdJogadores} jog. = R$ {item.valorPorPessoa}/pessoa)
                </Text>

                {lista.length > 0 && !isCancelada && (
                  <Text style={styles.checklistResumo}>
                    ✅ Pagamentos confirmados: {qtdPagos}/{lista.length} jogadores
                  </Text>
                )}

                {item.observacao ? <Text style={styles.obs}>📝 {item.observacao}</Text> : null}

                {ehMinhaReserva ? (
                  <View style={styles.acoesRow}>
                    {!isCancelada && (
                      <>
                        <TouchableOpacity
                          style={styles.btnCobrar}
                          onPress={() => {
                            setCopiado(false);
                            setReservaPixId(item.id);
                          }}
                        >
                          <Text style={styles.btnCobrarTexto}>💠 Pix / Lista</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.btnEditar}
                          onPress={() => onEditarReserva(item)}
                        >
                          <Text style={styles.btnEditarTexto}>✏️ Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.btnCancelar}
                          onPress={() => confirmarCancelamento(item)}
                        >
                          <Text style={styles.btnCancelarTexto}>Cancelar</Text>
                        </TouchableOpacity>
                      </>
                    )}

                    <TouchableOpacity
                      style={[styles.btnExcluir, isCancelada && { flex: 1 }]}
                      onPress={() => confirmarExclusao(item)}
                    >
                      <Text style={styles.btnExcluirTexto}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.bloqueadoBox}>
                    <Text style={styles.bloqueadoTexto}>
                      🔒 Horário reservado por {item.criadoPorNome || item.responsavel}
                    </Text>
                  </View>
                )}
              </View>
            );
          }}
        />
      )}

      {/* MODAL PIX + CHECKLIST DE PAGAMENTO */}
      <Modal
        visible={!!reservaPix}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setReservaPixId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>💠 Pix & Controle de Rateio</Text>
                <TouchableOpacity onPress={() => setReservaPixId(null)}>
                  <Text style={styles.fecharTexto}>✕</Text>
                </TouchableOpacity>
              </View>

              {reservaPix && (
                <>
                  <Text style={styles.arenaModal}>{reservaPix.quadra}</Text>
                  <Text style={styles.dataModal}>
                    {reservaPix.data} • {reservaPix.horario} • Cota: R$ {reservaPix.valorPorPessoa}
                  </Text>

                  {/* QR CODE PIX */}
                  <View style={styles.qrBox}>
                    <Image
                      source={{
                        uri: `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                          gerarCodigoCopiaECola(reservaPix)
                        )}`,
                      }}
                      style={styles.qrImage}
                    />
                    <TouchableOpacity
                      style={[styles.btnCopiarPix, copiado && styles.btnCopiarPixSucesso]}
                      onPress={() => copiarCodigoPix(reservaPix)}
                    >
                      <Text style={styles.btnCopiarPixTexto}>
                        {copiado ? '✅ Código QR Pix Copiado!' : '📋 Copiar Código QR Pix'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* CHECKLIST DE PAGAMENTO DOS JOGADORES */}
                  <Text style={styles.secaoChecklist}>
                    👥 Checklist de Pagamento ({(reservaPix.jogadoresLista || []).filter((j) => j.pago).length} pagos)
                  </Text>

                  <View style={styles.addJogadorRow}>
                    <TextInput
                      style={styles.inputJogador}
                      placeholder="Nome do jogador (ex: Cauã)"
                      value={novoJogador}
                      onChangeText={setNovoJogador}
                    />
                    <TouchableOpacity
                      style={styles.btnAddJogador}
                      onPress={adicionarJogadorChecklist}
                    >
                      <Text style={styles.btnAddJogadorTxt}>+ Add</Text>
                    </TouchableOpacity>
                  </View>

                  {(reservaPix.jogadoresLista || []).map((jog) => (
                    <View key={jog.id} style={styles.jogadorRow}>
                      <TouchableOpacity
                        style={styles.jogadorToggle}
                        onPress={() => alternarPagamentoJogador(jog.id)}
                      >
                        <Text style={styles.jogadorStatusIcon}>{jog.pago ? '✅' : '⏳'}</Text>
                        <Text
                          style={[
                            styles.jogadorNome,
                            jog.pago && { color: '#1B5E20', fontWeight: 'bold' },
                          ]}
                        >
                          {jog.nome} — {jog.pago ? 'Pago' : 'Pendente'}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => removerJogadorChecklist(jog.id)}>
                        <Text style={styles.removerJogTxt}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ))}

                  {/* CHAVE PIX DA ARENA */}
                  <Text style={styles.labelChave}>Chave Pix (E-mail da Arena):</Text>
                  <View style={styles.chaveBox}>
                    <Text style={styles.chaveTexto} selectable>
                      {gerarChavePix(reservaPix)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.btnCompartilhar}
                    onPress={() => compartilharNoWhatsApp(reservaPix)}
                  >
                    <Text style={styles.btnCompartilharTexto}>
                      📲 Enviar Cobrança e Lista no WhatsApp
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.btnFecharModal}
                    onPress={() => setReservaPixId(null)}
                  >
                    <Text style={styles.btnFecharModalTexto}>Voltar para Reservas</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  resumoDashboard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    alignItems: 'center',
  },
  dashItem: { flex: 1, alignItems: 'center' },
  dashNum: { fontSize: 16, fontWeight: 'bold', color: '#1B5E20' },
  dashLabel: { fontSize: 11, color: '#666', marginTop: 2 },
  dashDivisor: { width: 1, height: 28, backgroundColor: '#E0E0E0' },
  filtrosRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filtroChip: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  filtroChipAtivo: { backgroundColor: '#1B5E20', borderColor: '#1B5E20' },
  filtroTexto: { fontSize: 12, color: '#555', fontWeight: '600' },
  filtroTextoAtivo: { color: '#FFF', fontWeight: 'bold' },
  vazio: { textAlign: 'center', color: '#777', marginTop: 40 },
  card: {
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1B5E20',
  },
  cardCancelado: {
    borderLeftColor: '#C62828',
    backgroundColor: '#FAFAFA',
    opacity: 0.9,
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  quadra: { fontWeight: 'bold', fontSize: 15, color: '#222', flex: 1 },
  textoCancelado: { textDecorationLine: 'line-through', color: '#888' },
  badgeStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeConfirmada: { backgroundColor: '#E8F5E9' },
  badgeCancelada: { backgroundColor: '#FFEBEE' },
  badgeTexto: { fontSize: 10, fontWeight: 'bold' },
  badgeTextoConfirmada: { color: '#1B5E20' },
  badgeTextoCancelada: { color: '#C62828' },
  info: { fontSize: 13, color: '#555', marginTop: 4 },
  pix: { fontSize: 13, fontWeight: 'bold', color: '#1B5E20', marginTop: 6 },
  checklistResumo: { fontSize: 12, color: '#1565C0', fontWeight: '600', marginTop: 4 },
  obs: { fontSize: 12, color: '#666', fontStyle: 'italic', marginTop: 4 },
  acoesRow: { flexDirection: 'row', gap: 6, marginTop: 12 },
  btnCobrar: {
    flex: 1.4,
    backgroundColor: '#E8F5E9',
    padding: 9,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  btnCobrarTexto: { color: '#1B5E20', fontWeight: 'bold', fontSize: 12 },
  btnEditar: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    padding: 9,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  btnEditarTexto: { color: '#1565C0', fontWeight: 'bold', fontSize: 12 },
  btnCancelar: {
    flex: 1,
    backgroundColor: '#FFF3E0',
    padding: 9,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  btnCancelarTexto: { color: '#E65100', fontWeight: 'bold', fontSize: 12 },
  btnExcluir: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnExcluirTexto: { color: '#C62828', fontWeight: 'bold', fontSize: 12 },
  bloqueadoBox: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  bloqueadoTexto: {
    fontSize: 12,
    color: '#616161',
    fontWeight: '600',
    textAlign: 'center',
  },

  // Modal Pix & Checklist
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 18,
    elevation: 5,
    maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: '#1B5E20' },
  fecharTexto: { fontSize: 20, color: '#666', fontWeight: 'bold', paddingHorizontal: 6 },
  arenaModal: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  dataModal: { fontSize: 13, color: '#666', marginBottom: 10 },
  qrBox: {
    alignItems: 'center',
    backgroundColor: '#F9FBE7',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCEDC8',
    marginBottom: 12,
  },
  qrImage: { width: 130, height: 130, marginBottom: 10 },
  btnCopiarPix: {
    backgroundColor: '#2E7D32',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  btnCopiarPixSucesso: { backgroundColor: '#1565C0' },
  btnCopiarPixTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  secaoChecklist: { fontSize: 13, fontWeight: 'bold', color: '#222', marginBottom: 6 },
  addJogadorRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  inputJogador: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  btnAddJogador: {
    backgroundColor: '#1B5E20',
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
  },
  btnAddJogadorTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  jogadorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  jogadorToggle: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 8 },
  jogadorStatusIcon: { fontSize: 15 },
  jogadorNome: { fontSize: 13, color: '#333' },
  removerJogTxt: { color: '#C62828', fontWeight: 'bold', paddingHorizontal: 8 },
  labelChave: { fontSize: 12, fontWeight: 'bold', color: '#444', marginTop: 8, marginBottom: 4 },
  chaveBox: {
    backgroundColor: '#FFF8E1',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE082',
    marginBottom: 12,
  },
  chaveTexto: { fontSize: 12, color: '#5D4037', fontWeight: '600', textAlign: 'center' },
  btnCompartilhar: {
    backgroundColor: '#1B5E20',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 6,
  },
  btnCompartilharTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  btnFecharModal: { padding: 8, alignItems: 'center' },
  btnFecharModalTexto: { color: '#666', fontWeight: '600', fontSize: 13 },
});