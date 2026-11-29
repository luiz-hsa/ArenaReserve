# ⚽ ArenaReserve - Aplicativo Mobile de Agendamento de Quadras Esportivas

Aplicativo Android desenvolvido em **React Native com Expo (SDK 58)**, pronto para execução e testes instantâneos via **Expo Go** e compilação de APK independente via **Expo (EAS Build)**, projetado para gerenciamento, reserva e rateio financeiro de quadras de **Beach Tennis** e **Futebol Society** em Olinda-PE, integrado com **Sincronização em Nuvem (Firebase Cloud Firestore)**, **Previsão do Tempo Dinâmica**, **Galeria de Infraestrutura**, **Rateio Pix Automatizado** e **Notificações Locais**.

---

## 📱 Telas e Módulos Desenvolvidos

1. **Tela 1 – Login e Autenticação (`LoginScreen.js`)**:
   - Autenticação de jogadores e organizadores com persistência de sessão local via `AsyncStorage` (`@arenareserve_usuario`).
   - Identificação única do usuário (`nome` e `email`) utilizada para vincular a autoria das reservas na nuvem.
   - Redirecionamento automático para o catálogo de arenas caso já exista uma sessão ativa no dispositivo.
   - Encerramento seguro de sessão (**Sair / Logout**) no cabeçalho principal.

2. **Tela 2 – Catálogo de Arenas e Clima (`HomeScreen.js`)**:
   - Listagem completa das arenas esportivas disponíveis em Olinda-PE (`QUADRAS`), exibindo valor/hora, modalidade (Beach Tennis / Futebol Society) e tipo de estrutura (Coberta / Descoberta).
   - **Previsão do Tempo em Tempo Real (`apiWeather.js`)**: Card climático dinâmico exibindo temperatura atual e condições meteorológicas de Olinda para auxiliar na escolha de quadras cobertas ou descobertas.
   - **Modal de Galeria de Fotos**: Visualização interativa da infraestrutura das arenas antes da reserva.
   - Atalho direto para pré-selecionar a arena desejada e avançar para a tela de agendamento.

3. **Tela 3 – Agendamento e Edição de Reservas (`AgendarScreen.js`)**:
   - Seleção rápida da arena com recálculo automático do valor por hora e divisão por jogador.
   - Campo para identificação do responsável / nome do time e observações adicionais da partida.
   - Seletor nativo de data via calendário (`@react-native-community/datetimepicker`) com bloqueio de datas retroativas.
   - **Grade de Horários Fixos (1h) com Bloqueio de Conflito**: Verifica em tempo real as reservas confirmadas no Cloud Firestore para a mesma arena e data, desabilitando visualmente os horários já ocupados (`🚫 Ocupado`).
   - **Rateio Pix Automático**: Cálculo instantâneo da cota individual (`valorTotal / qtdJogadores`) conforme a quantidade de participantes informada.
   - **Modo de Edição**: Preenchimento automático dos dados ao editar uma partida existente, preservando o ID original e validando conflitos sem bloquear o próprio horário.

4. **Tela 4 – Minhas Reservas, Dashboard e Rateio Pix (`MinhasReservasScreen.js`)**:
   - **Painel de Resumo Financeiro**: Contadores em tempo real de partidas **Confirmadas**, **Canceladas** e **Total Ativo (R$)** investido.
   - **Filtros Rápidos**: Alternância instantânea entre **Todas**, **Confirmadas** e **Canceladas**.
   - **Controle de Propriedade Multiusuário**: Reservas criadas pelo usuário logado (`criadoPor === usuarioLogado.email`) exibem controles completos de gestão; reservas de outros usuários exibem apenas o indicador de bloqueio (`🔒 Horário reservado por...`), impedindo alterações ou cancelamentos indevidos por terceiros.
   - **Modal Pix & Checklist de Pagamento**:
     - Geração dinâmica de QR Code Pix e código **Copia e Cola** com cópia em um toque (`expo-clipboard`).
     - Checklist interativo para adicionar jogadores da partida e alternar o status entre **Pago (`✅`)** e **Pendente (`⏳`)**, sincronizado na nuvem.
     - Compartilhamento formatado da cobrança, chave Pix e lista de pagamentos direto no **WhatsApp** (`Share.share`).
   - **Cancelamento e Exclusão**: Opção de cancelar a partida (mantendo o histórico e liberando imediatamente o horário na grade) ou excluir definitivamente do banco de dados.

---

## 📊 Conformidade com os Requisitos Técnicos (UNINASSAU)

| Requisito | Descrição | Status |
| :--- | :--- | :---: |
| **RF01** | Autenticação de usuário e controle de sessão persistente (`AsyncStorage`) | ✅ Concluído |
| **RF02** | Catálogo de quadras com valores, modalidades e galeria de fotos em modal | ✅ Concluído |
| **RF03** | Consulta de previsão do tempo em tempo real para Olinda-PE (`apiWeather.js`) | ✅ Concluído |
| **RF04** | CRUD completo de reservas (Criar, Listar, Editar, Cancelar e Excluir) | ✅ Concluído |
| **RF05** | Validação e bloqueio automático de conflito de horário por arena e data | ✅ Concluído |
| **RF06** | Sincronização em tempo real na nuvem via **Firebase Cloud Firestore** | ✅ Concluído |
| **RF07** | Controle de permissão por organizador (`criadoPor`), bloqueando edição de terceiros | ✅ Concluído |
| **RF08** | Cálculo automático de rateio Pix, geração de QR Code e código Copia e Cola | ✅ Concluído |
| **RF09** | Checklist interativo de pagamento por jogador e compartilhamento no WhatsApp | ✅ Concluído |
| **RF10** | Notificações locais ao confirmar novas reservas (`expo-notifications`) | ✅ Concluído |
| **RNF01** | Interface responsiva com `SafeAreaView`, `KeyboardAvoidingView` e feedback visual | ✅ Concluído |
| **RNF02** | Compatibilidade com Android 8.0+ (API 26+) via Expo Go e EAS Build (APK) | ✅ Concluído |
| **RNF03** | Resiliência de rede com tratamento `try/catch` nas operações assíncronas com Firestore | ✅ Concluído |

---

## 🛠️ Tecnologias Utilizadas

- **Expo (SDK 58)** & **React Native**: Plataforma de desenvolvimento mobile multiplataforma com execução imediata no **Expo Go**.
- **Firebase Cloud Firestore (`firebase/firestore`)**: Banco de dados NoSQL em nuvem para persistência e sincronização multiusuário em tempo real.
- **AsyncStorage (`@react-native-async-storage/async-storage`)**: Persistência local da sessão do usuário autenticado.
- **Expo Notifications (`expo-notifications`)**: Disparo de notificações locais de confirmação de agendamento.
- **Expo Clipboard (`expo-clipboard`)** & **React Native Share**: Cópia rápida de código Pix e integração nativa de compartilhamento com WhatsApp.
- **DateTimePicker (`@react-native-community/datetimepicker`)**: Seleção nativa de datas no calendário Android/iOS.
- **Safe Area Context (`react-native-safe-area-context`)**: Adaptação segura às áreas úteis e barras de status dos dispositivos modernos.

---

## 📂 Estrutura do Projeto

```text
arena-reserve/
├── assets/                          # Ícones, splash screen e imagens das arenas
├── src/
│   ├── components/                  # Componentes visuais reutilizáveis
│   ├── screens/
│   │   ├── LoginScreen.js           # Tela de login e identificação do usuário
│   │   ├── HomeScreen.js            # Catálogo de arenas, clima (Olinda) e galeria
│   │   ├── AgendarScreen.js         # Formulário de reserva, edição e validação de conflito
│   │   └── MinhasReservasScreen.js  # Dashboard financeiro, reservas, Pix e checklist
│   └── services/
│       ├── firebaseConfig.js        # Credenciais e instância do Firebase Firestore
│       ├── storage.js               # Operações CRUD no Firestore e sessão no AsyncStorage
│       ├── apiWeather.js            # Integração com serviço de previsão do tempo
│       └── notificacoes.js          # Permissões e notificações locais
├── App.js                           # Controle de rotas/abas, estado global e autenticação
├── app.json                         # Configurações do aplicativo Expo
├── eas.json                         # Perfis de build (APK preview / produção)
└── package.json                     # Dependências e scripts do projeto