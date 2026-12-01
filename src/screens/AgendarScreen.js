import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { QUADRAS } from './HomeScreen';

const HORARIOS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
  '21:00 - 22:00',
  '22:00 - 23:00',
];

export default function AgendarScreen({
  usuarioLogado,
  quadraInicial,
  reservasExistentes = [],
  reservaEmEdicao,
  onCancelarEdicao,
  onSalvarReserva,
}) {
  const [quadra, setQuadra] = useState(quadraInicial || QUADRAS[0]);
  const [responsavel, setResponsavel] = useState('');
  const [dataObj, setDataObj] = useState(new Date());
  const [dataSelecionada, setDataSelecionada] = useState(false);
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const [horario, setHorario] = useState(HORARIOS[0]);
  const [qtdJogadores, setQtdJogadores] = useState('10');
  const [observacao, setObservacao] = useState('');
  const scrollViewRef = useRef(null);
  const observacaoEmFoco = useRef(false);

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      if (observacaoEmFoco.current) {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (reservaEmEdicao) {
      const qEncontrada =
        QUADRAS.find((q) => q.nome === reservaEmEdicao.quadra) || QUADRAS[0];
      setQuadra(qEncontrada);
      setResponsavel(reservaEmEdicao.responsavel);
      const [d, m, a] = reservaEmEdicao.data.split('/').map(Number);
      setDataObj(new Date(a, m - 1, d));
      setDataSelecionada(true);
      setHorario(reservaEmEdicao.horario);
      setQtdJogadores(String(reservaEmEdicao.qtdJogadores));
      setObservacao(reservaEmEdicao.observacao || '');
    } else if (quadraInicial) {
      setQuadra(quadraInicial);
    }
  }, [reservaEmEdicao, quadraInicial]);

  const jogadoresNum = parseInt(qtdJogadores, 10) || 1;
  const valorPorPessoa = (quadra.valor / jogadoresNum).toFixed(2);

  const formatarDataBr = (date) => {
    const dia = String(date.getDate()).padStart(2, '0');
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const ano = date.getFullYear();
    return `${dia}/${mes}/${ano}`;
  };

  const dataFormatadaAtual = formatarDataBr(dataObj);

  const verificarHorarioOcupado = (slotHorario) => {
    if (!dataSelecionada) return false;
    return reservasExistentes.some(
      (r) =>
        r.id !== reservaEmEdicao?.id &&
        r.status?.toLowerCase() !== 'cancelada' &&
        r.quadra === quadra.nome &&
        r.data === dataFormatadaAtual &&
        r.horario === slotHorario
    );
  };

  const verificarHorarioPassado = (slotHorario) => {
    if (!dataSelecionada) return false;
    const [hora, minuto] = slotHorario.split(' - ')[0].split(':').map(Number);
    const inicioHorario = new Date(
      dataObj.getFullYear(),
      dataObj.getMonth(),
      dataObj.getDate(),
      hora,
      minuto
    );
    return inicioHorario <= new Date();
  };

  const aoEscolherData = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setMostrarCalendario(false);
    }
    if (event.type === 'set' && selectedDate) {
      setDataObj(selectedDate);
      setDataSelecionada(true);
    }
  };

  const handleConfirmar = () => {
    if (!usuarioLogado?.email) {
      Alert.alert('Sessão inválida', 'Faça login novamente para criar uma reserva.');
      return;
    }

    if (!responsavel.trim() || !dataSelecionada) {
      Alert.alert(
        'Campos obrigatórios',
        'Informe o nome do responsável e escolha a data no calendário.'
      );
      return;
    }

    if (verificarHorarioPassado(horario)) {
      Alert.alert(
        'Horário encerrado',
        'Não é possível reservar um horário que já começou. Escolha outro horário ou outra data.'
      );
      return;
    }

    if (verificarHorarioOcupado(horario)) {
      Alert.alert(
        'Horário Indisponível',
        `A ${quadra.nome} já possui uma reserva confirmada em ${dataFormatadaAtual} às ${horario}. Escolha outro horário ou outra arena.`
      );
      return;
    }

    const novaReserva = {
      id: reservaEmEdicao ? reservaEmEdicao.id : Date.now().toString(),
      criadoPor: reservaEmEdicao ? reservaEmEdicao.criadoPor : usuarioLogado.email,
      criadoPorNome: reservaEmEdicao
        ? reservaEmEdicao.criadoPorNome
        : usuarioLogado.nome || responsavel.trim(),
      quadra: quadra.nome,
      modalidade: quadra.modalidade,
      valorTotal: quadra.valor,
      qtdJogadores: jogadoresNum,
      valorPorPessoa,
      responsavel: responsavel.trim(),
      data: dataFormatadaAtual,
      horario,
      observacao: observacao.trim(),
      status: 'confirmada',
    };

    onSalvarReserva(novaReserva);
    if (!reservaEmEdicao) {
      setResponsavel('');
      setDataSelecionada(false);
      setObservacao('');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {reservaEmEdicao && (
          <View style={styles.bannerEdicao}>
            <Text style={styles.bannerEdicaoTxt}>✏️ Modo de Edição de Reserva</Text>
            <TouchableOpacity onPress={onCancelarEdicao}>
              <Text style={styles.bannerCancelarTxt}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.label}>Escolha a Arena:</Text>
        <View style={styles.listaArenas}>
          {QUADRAS.map((item) => {
            const selecionada = quadra.id === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.arenaOpcao, selecionada && styles.arenaOpcaoAtiva]}
                onPress={() => setQuadra(item)}
              >
                <View style={styles.arenaOpcaoTopo}>
                  <Text style={[styles.arenaOpcaoNome, selecionada && styles.arenaOpcaoTextoAtivo]}>
                    {selecionada ? '✅ ' : '🏟️ '}
                    {item.nome}
                  </Text>
                  <Text style={[styles.arenaOpcaoValor, selecionada && styles.arenaOpcaoTextoAtivo]}>
                    R$ {item.valor}/h
                  </Text>
                </View>
                <Text style={[styles.arenaOpcaoSub, selecionada && styles.arenaOpcaoSubAtivo]}>
                  {item.modalidade} • {item.coberta ? 'Coberta' : 'Descoberta'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Responsável / Nome do Time:</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Luiz Henrique - Pelada de Quinta"
          value={responsavel}
          onChangeText={setResponsavel}
        />

        <Text style={styles.label}>Data da Partida:</Text>
        <TouchableOpacity
          style={styles.btnCalendario}
          onPress={() => setMostrarCalendario(true)}
        >
          <Text style={[styles.txtCalendario, !dataSelecionada && styles.txtPlaceholder]}>
            {dataSelecionada ? `📅 ${dataFormatadaAtual}` : '📅 Toque para abrir o calendário'}
          </Text>
        </TouchableOpacity>

        {mostrarCalendario && (
          <DateTimePicker
            value={dataObj}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
            minimumDate={new Date()}
            onChange={aoEscolherData}
          />
        )}

        <Text style={styles.label}>Bloco de Horário Fixo (1h):</Text>
        <View style={styles.gridHorarios}>
          {HORARIOS.map((h) => {
            const ocupado = verificarHorarioOcupado(h);
            const passado = verificarHorarioPassado(h);
            const indisponivel = ocupado || passado;
            const ativo = horario === h && !indisponivel;

            return (
              <TouchableOpacity
                key={h}
                disabled={indisponivel}
                style={[
                  styles.horaBtn,
                  ativo && styles.horaBtnAtivo,
                  indisponivel && styles.horaBtnOcupado,
                ]}
                onPress={() => setHorario(h)}
              >
                <Text
                  style={[
                    styles.horaTexto,
                    ativo && styles.horaTextoAtivo,
                    indisponivel && styles.horaTextoOcupado,
                  ]}
                >
                  {ocupado ? `🚫 ${h} (Ocupado)` : passado ? `🚫 ${h} (Encerrado)` : h}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Quantidade de Jogadores (Rateio Pix):</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={qtdJogadores}
          onChangeText={setQtdJogadores}
        />
        <View style={styles.pixBox}>
          <Text style={styles.pixTexto}>
            💸 Rateio automático: <Text style={styles.pixValor}>R$ {valorPorPessoa}</Text> por jogador
          </Text>
        </View>

        <Text style={styles.label}>Anotações do Time (Opcional):</Text>
        <TextInput
          style={[styles.input, styles.inputObservacao]}
          placeholder="Ex: Levar coletes e bola society"
          value={observacao}
          onChangeText={setObservacao}
          multiline
          textAlignVertical="top"
          onFocus={() => {
            observacaoEmFoco.current = true;
          }}
          onBlur={() => {
            observacaoEmFoco.current = false;
          }}
        />

        <TouchableOpacity style={styles.btnConfirmar} onPress={handleConfirmar}>
          <Text style={styles.btnConfirmarTexto}>
            {reservaEmEdicao ? 'SALVAR ALTERAÇÕES DA RESERVA' : 'CONFIRMAR E SALVAR RESERVA'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, padding: 16 },
  scrollContent: { paddingBottom: 60 },
  bannerEdicao: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFB74D',
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bannerEdicaoTxt: { color: '#E65100', fontWeight: 'bold', fontSize: 13 },
  bannerCancelarTxt: { color: '#C62828', fontWeight: 'bold', fontSize: 13 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 6, marginTop: 10 },
  listaArenas: { gap: 8, marginBottom: 4 },
  arenaOpcao: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#DDD',
  },
  arenaOpcaoAtiva: {
    backgroundColor: '#E8F5E9',
    borderColor: '#1B5E20',
  },
  arenaOpcaoTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  arenaOpcaoNome: { fontWeight: 'bold', fontSize: 14, color: '#222', flex: 1 },
  arenaOpcaoValor: { fontWeight: 'bold', fontSize: 14, color: '#1B5E20' },
  arenaOpcaoTextoAtivo: { color: '#1B5E20' },
  arenaOpcaoSub: { fontSize: 12, color: '#666', marginTop: 3 },
  arenaOpcaoSubAtivo: { color: '#2E7D32' },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    padding: 10,
  },
  inputObservacao: { minHeight: 88, paddingTop: 10 },
  btnCalendario: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    padding: 12,
    justifyContent: 'center',
  },
  txtCalendario: { fontSize: 14, color: '#1B5E20', fontWeight: 'bold' },
  txtPlaceholder: { color: '#777', fontWeight: 'normal' },
  gridHorarios: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  horaBtn: {
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CCC',
  },
  horaBtnAtivo: { backgroundColor: '#1B5E20', borderColor: '#1B5E20' },
  horaBtnOcupado: { backgroundColor: '#EEEEEE', borderColor: '#E0E0E0' },
  horaTexto: { fontSize: 13, color: '#333' },
  horaTextoAtivo: { color: '#FFF', fontWeight: 'bold' },
  horaTextoOcupado: { color: '#9E9E9E', textDecorationLine: 'line-through' },
  pixBox: {
    backgroundColor: '#FFF8E1',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  pixTexto: { fontSize: 13, color: '#5D4037' },
  pixValor: { fontWeight: 'bold', color: '#E65100' },
  btnConfirmar: {
    backgroundColor: '#1B5E20',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  btnConfirmarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});