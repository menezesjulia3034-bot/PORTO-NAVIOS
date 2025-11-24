[README.md](https://github.com/user-attachments/files/23700462/README.md)# Draft Monitor - Sistema de Monitoramento de Calado

Sistema profissional para monitoramento, análise e gestão de calado de navios em tempo real, permitindo registro de medições, comparação automática com limites portuários, upload de mídia e geração de relatórios.

## 🚀 Características

- **Dashboard Inicial**: Estatísticas dinâmicas, últimas medições e cards de status
- **Registro de Calado**: Formulário completo com comparação automática em tempo real
- **Gestão de Portos**: CRUD completo (adicionar, editar, excluir) com localStorage
- **Relatórios**: Filtros por navio/porto/status, tabela de histórico e estatísticas
- **Galeria de Mídia**: Grid de fotos/vídeos com modal de visualização
- **Página Sobre**: Explicação sobre calado, funcionalidades e tecnologias
- **LocalStorage Persistente**: Todos os dados salvos localmente
- **PWA**: Aplicativo instalável no celular e desktop
- **Responsivo**: Design mobile-first com suporte a todos os dispositivos

## 📋 Requisitos

- Navegador moderno com suporte a:
  - ES6+ JavaScript
  - LocalStorage
  - Service Workers
  - CSS Grid e Flexbox

## 🛠️ Instalação e Uso

### Opção 1: Abrir no VS Code

1. Abra o VS Code
2. Vá para `File > Open Folder` e selecione a pasta `draft-monitor-app`
3. Clique com botão direito em `index.html` e selecione `Open with Live Server`
4. A aplicação abrirá em `http://localhost:5500`

### Opção 2: Usar com Python (HTTP Server)

```bash
cd draft-monitor-app
python3 -m http.server 8000
```

Acesse `http://localhost:8000` no navegador.

### Opção 3: Usar com Node.js (http-server)

```bash
npm install -g http-server
cd draft-monitor-app
http-server
```

## 📁 Estrutura do Projeto

```
draft-monitor-app/
├── index.html           # Página principal HTML
├── manifest.json        # Configuração PWA
├── sw.js               # Service Worker
├── README.md           # Este arquivo
├── css/
│   └── styles.css      # Estilos CSS (tema náutico)
├── js/
│   ├── app.js          # Lógica principal da aplicação
│   └── storage.js      # Sistema de armazenamento localStorage
└── icons/              # Ícones PWA (adicionar manualmente)
```

## 🎨 Design System

### Paleta de Cores

- **Azul Oceânico Escuro**: `#0A4D68` (Primário)
- **Azul Oceânico Claro**: `#088395` (Primário Light)
- **Ciano Brilhante**: `#00D4FF` (Destaque)
- **Ciano Claro**: `#90E0EF` (Secundário)
- **Fundo Claro**: `#F8F9FA`
- **Texto Escuro**: `#1A1A1A`

### Componentes

- Cards com backdrop-blur e bordas sutis
- Hover effects e sombras coloridas
- Ícones Lucide React (emojis como fallback)
- Design responsivo mobile-first

## 💾 Armazenamento de Dados

Todos os dados são armazenados localmente no navegador usando **localStorage**:

### Portos

```javascript
{
  id: number,
  name: string,
  location: string,
  depth: number,
  maxDraft: number,
  averageTide: number,
  coordinates: string
}
```

### Medições

```javascript
{
  id: number,
  shipName: string,
  port: string,
  draftFore: number,
  draftMid: number,
  draftAft: number,
  maxAllowed: number,
  status: "ok" | "warning",
  date: string,
  time: string,
  observations: string
}
```

### Galeria

```javascript
{
  id: number,
  title: string,
  ship: string,
  description: string,
  type: "image" | "video",
  thumbnail: string (base64),
  fileSize: number,
  uploadDate: string
}
```

## 🔧 Funcionalidades Detalhadas

### 1. Dashboard Inicial

- Exibe estatísticas em tempo real
- Mostra últimas 5 medições registradas
- Cards com status visual (OK/Aviso)
- Atualiza automaticamente ao registrar nova medição

### 2. Registro de Calado

- Formulário com validação
- Comparação automática com limite do porto
- Exibe resultado em tempo real
- Salva automaticamente no localStorage
- Redirecionamento para dashboard após sucesso

### 3. Gestão de Portos

- Visualizar todos os portos em cards
- Adicionar novo porto via modal
- Editar informações de porto existente
- Deletar porto (com confirmação)
- 5 portos pré-cadastrados (Santos, Rio, Paranaguá, Itajaí, São Luís)

### 4. Relatórios

- Tabela com todas as medições
- Filtros por navio, porto e status
- Estatísticas de conformidade
- Opção de deletar medições individuais
- Cálculo automático de taxa de conformidade

### 5. Galeria de Mídia

- Upload de fotos e vídeos
- Armazenamento em base64 (localStorage)
- Visualização em modal
- Associação com navio específico
- Grid responsivo

### 6. Página Sobre

- Explicação sobre calado
- Lista de funcionalidades
- Stack tecnológico
- Versão do sistema

## 📱 PWA (Progressive Web App)

A aplicação é totalmente instalável como PWA:

1. **Desktop**: Clique no ícone de instalação na barra de endereço
2. **Mobile**: Toque em "Adicionar à tela inicial" no menu do navegador

### Recursos PWA

- ✅ Manifest.json configurado
- ✅ Service Worker para cache e offline
- ✅ Ícones em múltiplas resoluções
- ✅ Tema náutico personalizado
- ✅ Instalável em celular e desktop

## 🔐 Segurança

- Dados armazenados localmente (sem servidor)
- Sem transmissão de dados pela internet
- Sem autenticação necessária (uso local)
- Sem cookies de rastreamento

## 🚀 Melhorias Futuras

### High Priority

- [ ] Upload real de mídia (integração com cloud storage)
- [ ] Gráficos interativos (Chart.js/Recharts)
- [ ] Autenticação de usuários (admin vs operadores)
- [ ] Banco de dados remoto (MongoDB/Firebase)

### Medium Priority

- [ ] Exportação de relatórios (PDF/CSV)
- [ ] Mapa interativo de portos (Google Maps)
- [ ] Sistema de alertas (email/WhatsApp)
- [ ] Validação de coordenadas

### Low Priority

- [ ] Visão computacional (leitura automática de calado)
- [ ] API de marés (integração meteorológica)
- [ ] Dark/Light mode
- [ ] Histórico de edições
- [ ] Busca avançada

## 🐛 Limitações Conhecidas

- Upload de fotos/vídeos armazena em base64 (limite de espaço localStorage)
- Sem sincronização entre dispositivos
- Sem autenticação de usuários
- Sem sistema de alertas por email/WhatsApp
- Sem integração com mapas

## 📝 Licença

© 2024 Draft Monitor. Todos os direitos reservados.

## 👨‍💻 Desenvolvimento

Desenvolvido com:
- HTML5
- CSS3 (Flexbox, Grid, Gradientes)
- JavaScript ES6+
- LocalStorage API
- Service Workers
- PWA Manifest

## 📞 Suporte

Para dúvidas ou sugestões, consulte a página "Sobre" dentro da aplicação.

---

**Versão**: 1.0.0  
**Última atualização**: Novembro 2024

