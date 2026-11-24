import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { QUADRAS } from './HomeScreen';

const HORARIOS = ['18:00 - 19:00', '19:00 - 20:00', '20:00 - 21:00', '21:00 - 22:00'];

export default function AgendarScreen({ quadraInicial, onSalvarReserva }) {
  const [quadra, setQuadra] = useState(quadraInicial || QUADRAS[0]);
  const [responsavel, setResponsavel] = useState('');
  const [data, setData] = useState('');
  const [horario, setHorario] = useState(HORARIOS[0]);
  const [qtdJogadores, setQtdJogadores] = useState('10');
  const [observacao, setObservacao] = useState('');

  const jogadoresNum = parseInt(qtdJogadores, 10) || 1;
  const valorPorPessoa = (quadra.valor / jogadoresNum).toFixed(2);

  const formatarData = (texto) => {
    const numeros = texto.replace(/\D/g, '');

    if (numeros.length <= 2) {
      setData(numeros);
    } else if (numeros.length <= 4) {
      setData(`${numeros.slice(0, 2)}/${numeros.slice(2)}`);
    } else {
      setData(`${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4, 8)}`);
    }
  };

  // Valida se a data existe no calendário e se não é anterior a hoje
  const validarDataFutura = (dataStr) => {
    const partes = dataStr.split('/');
    if (partes.length !== 3) return { valida: false, motivo: 'Use o formato DD/MM/AAAA.' };

    const dia = parseInt(partes[0], 10);
    const mes = parseInt(partes[1], 10) - 1; // Mês no JS começa em 0
    const ano = parseInt(partes[2], 10);

    const dataInformada = new Date(ano, mes, dia);
    // Verifica se o dia/mês existe (ex: evita 31/02/2026)
    if (
      dataInformada.getFullYear() !== ano ||
      dataInformada.getMonth() !== mes ||
      dataInformada.getDate() !== dia
    ) {
      return { valida: false, motivo: 'Esta data não existe no calendário.' };
    }

    // Zera as horas para permitir reservas para o dia de hoje
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    if (dataInformada < hoje) {
      return { valida: false, motivo: 'Não é possível reservar uma data que já passou.' };
    }

    return { valida: true };
  };

  const handleConfirmar = () => {
    if (!responsavel.trim() || data.length < 10) {
      Alert.alert(
        'Campos obrigatórios',
        'Informe o nome do responsável e a data completa (DD/MM/AAAA).'
      );
      return;
    }

    const checagemData = validarDataFutura(data);
    if (!checagemData.valida) {
      Alert.alert('Data inválida', checagemData.motivo);
      return;
    }

    const novaReserva = {
      id: Date.now().toString(),
      quadra: quadra.nome,
      modalidade: quadra.modalidade,
      valorTotal: quadra.valor,
      qtdJogadores: jogadoresNum,
      valorPorPessoa,
      responsavel,
      data,
      horario,
      observacao,
      status: 'Confirmado',
    };

    onSalvarReserva(novaReserva);
    setResponsavel('');
    setData('');
    setObservacao('');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Quadra Selecionada:</Text>
      <View style={styles.boxDestaque}>
        <Text style={styles.quadraTitulo}>{quadra.nome}</Text>
        <Text style={styles.quadraDetalhe}>
          {quadra.modalidade} • Valor Total: R$ {quadra.valor},00
        </Text>
      </View>

      <Text style={styles.label}>Responsável / Nome do Time:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Luiz Henrique - Pelada de Quinta"
        value={responsavel}
        onChangeText={setResponsavel}
      />

      <Text style={styles.label}>Data da Partida:</Text>
      <TextInput
        style={styles.input}
        placeholder="DD/MM/AAAA"
        keyboardType="numeric"
        maxLength={10}
        value={data}
        onChangeText={formatarData}
      />

      <Text style={styles.label}>Bloco de Horário Fixo (1h):</Text>
      <View style={styles.gridHorarios}>
        {HORARIOS.map((h) => (
          <TouchableOpacity
            key={h}
            style={[styles.horaBtn, horario === h && styles.horaBtnAtivo]}
            onPress={() => setHorario(h)}
          >
            <Text style={[styles.horaTexto, horario === h && styles.horaTextoAtivo]}>{h}</Text>
          </TouchableOpacity>
        ))}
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
        style={styles.input}
        placeholder="Ex: Levar coletes e bola society"
        value={observacao}
        onChangeText={setObservacao}
      />

      <TouchableOpacity style={styles.btnConfirmar} onPress={handleConfirmar}>
        <Text style={styles.btnConfirmarTexto}>CONFIRMAR E SALVAR RESERVA</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 6, marginTop: 10 },
  boxDestaque: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1B5E20',
  },
  quadraTitulo: { fontWeight: 'bold', fontSize: 15, color: '#1B5E20' },
  quadraDetalhe: { fontSize: 13, color: '#333', marginTop: 2 },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    padding: 10,
  },
  gridHorarios: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  horaBtn: {
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CCC',
  },
  horaBtnAtivo: { backgroundColor: '#1B5E20', borderColor: '#1B5E20' },
  horaTexto: { fontSize: 13, color: '#333' },
  horaTextoAtivo: { color: '#FFF', fontWeight: 'bold' },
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
    marginBottom: 30,
  },
  btnConfirmarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});