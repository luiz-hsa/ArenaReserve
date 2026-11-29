import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  Linking,
  Alert,
} from 'react-native';

export default function LoginScreen({
  onLogin,
  onEntrar,
  aoLogar,
  onLoginSucesso,
}) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [modalSuporte, setModalSuporte] = useState(false);

  async function handleEntrar() {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha seu e-mail e senha para entrar.');
      return;
    }

    const usuario = {
      nome: nome.trim() || email.split('@')[0],
      email: email.trim(),
    };

    const callback = onLogin || onEntrar || aoLogar || onLoginSucesso;
    if (typeof callback !== 'function') {
      Alert.alert('Erro ao entrar', 'Não foi possível iniciar a sessão. Tente novamente.');
      return;
    }

    await callback(usuario);
  }

  function abrirWhatsAppSuporte() {
    const msg = encodeURIComponent('Olá! Preciso de suporte no aplicativo ArenaReserve.');
    Linking.openURL(`https://wa.me/5581999999999?text=${msg}`);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.logo}>⚽ ArenaReserve</Text>
          <Text style={styles.subtitulo}>Agendamento Inteligente de Quadras</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.tituloCard}>Acesse sua conta</Text>

          <Text style={styles.label}>Nome (opcional no 1º acesso)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Luiz Henrique"
            placeholderTextColor="#777"
            value={nome}
            onChangeText={setNome}
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seuemail@exemplo.com"
            placeholderTextColor="#777"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Digite sua senha"
            placeholderTextColor="#777"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />

          <TouchableOpacity style={styles.btnEntrar} onPress={handleEntrar}>
            <Text style={styles.txtBtnEntrar}>ENTRAR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSuporte}
            onPress={() => setModalSuporte(true)}
          >
            <Text style={styles.txtBtnSuporte}>🎧 Precisa de ajuda? Suporte</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* MODAL DE SUPORTE NO LOGIN */}
      <Modal visible={modalSuporte} transparent animationType="fade">
        <View style={styles.modalFundo}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>Central de Suporte</Text>
            <Text style={styles.modalTexto}>
              • Problemas com acesso ou senha? Informe qualquer e-mail válido e senha de 4+ dígitos para acesso rápido.{'\n\n'}
              • Dúvidas sobre reservas ou rateio Pix? Fale diretamente com a equipe ArenaReserve.
            </Text>

            <TouchableOpacity style={styles.btnWhats} onPress={abrirWhatsAppSuporte}>
              <Text style={styles.txtBtnEntrar}>Falar no WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnFecharModal}
              onPress={() => setModalSuporte(false)}
            >
              <Text style={styles.txtFecharModal}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1B5E20' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  logo: { fontSize: 30, fontWeight: 'bold', color: '#FFFFFF' },
  subtitulo: { fontSize: 14, color: '#C8E6C9', marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 4,
  },
  tituloCard: { fontSize: 20, fontWeight: 'bold', color: '#1B5E20', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: '#222',
    backgroundColor: '#FAFAFA',
  },
  btnEntrar: {
    backgroundColor: '#1B5E20',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  txtBtnEntrar: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  btnSuporte: { marginTop: 16, alignItems: 'center', padding: 8 },
  txtBtnSuporte: { color: '#2E7D32', fontWeight: '600', fontSize: 14 },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: { backgroundColor: '#FFF', borderRadius: 16, padding: 20 },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: '#1B5E20', marginBottom: 10 },
  modalTexto: { fontSize: 14, color: '#444', lineHeight: 20, marginBottom: 16 },
  btnWhats: {
    backgroundColor: '#25D366',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnFecharModal: { marginTop: 12, alignItems: 'center', padding: 8 },
  txtFecharModal: { color: '#666', fontWeight: '600' },
});