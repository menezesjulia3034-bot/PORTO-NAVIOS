# 🚀 Início Rápido - Draft Monitor

## Como Abrir no VS Code

### Passo 1: Abrir a Pasta no VS Code

1. Abra o **VS Code**
2. Clique em `File` → `Open Folder`
3. Navegue até a pasta `draft-monitor-app` e selecione
4. Clique em `Select Folder`

### Passo 2: Instalar Extensão Live Server (Recomendado)

1. Clique no ícone de **Extensões** (Ctrl+Shift+X)
2. Procure por **"Live Server"** (por Ritwick Dey)
3. Clique em **Install**

### Passo 3: Executar o Servidor

**Opção A: Com Live Server (Recomendado)**
- Clique com botão direito em `index.html`
- Selecione `Open with Live Server`
- A aplicação abrirá automaticamente em `http://localhost:5500`

**Opção B: Usando Terminal do VS Code**
```bash
# Terminal integrado (Ctrl+`)
python3 -m http.server 8000
# Acesse http://localhost:8000
```

**Opção C: Usar http-server (Node.js)**
```bash
npm install -g http-server
http-server
# Acesse http://localhost:8080
```

## 📱 Testar no Navegador

Após abrir a aplicação:

1. **Dashboard**: Veja estatísticas e últimas medições
2. **Registrar Calado**: Teste o formulário de registro
3. **Portos**: Veja os portos pré-cadastrados
4. **Relatórios**: Visualize as medições registradas
5. **Galeria**: Teste o upload de mídia
6. **Sobre**: Conheça o sistema

## 💾 Dados Persistentes

Todos os dados são salvos automaticamente no **localStorage** do navegador:
- Portos cadastrados
- Medições registradas
- Mídia enviada

Para limpar dados, abra o Console (F12) e execute:
```javascript
localStorage.clear()
```

## 📱 Instalar como PWA

1. Abra a aplicação no navegador
2. Clique no ícone de instalação (barra de endereço)
3. Selecione "Instalar"
4. A aplicação estará disponível como app no seu dispositivo

## 🔧 Estrutura de Arquivos

```
draft-monitor-app/
├── index.html          ← Página principal
├── manifest.json       ← Configuração PWA
├── sw.js              ← Service Worker
├── css/
│   └── styles.css     ← Estilos
├── js/
│   ├── app.js         ← Lógica principal
│   └── storage.js     ← Gerenciamento de dados
└── README.md          ← Documentação completa
```

## 🎨 Personalizações

### Mudar Cores
Edite as variáveis CSS em `css/styles.css`:
```css
:root {
    --primary-dark: #0A4D68;  /* Azul escuro */
    --primary-light: #088395; /* Azul claro */
    --accent-cyan: #00D4FF;   /* Ciano */
}
```

### Adicionar Portos Padrão
Edite `js/storage.js` na função `getDefaultPorts()`

### Mudar Título
Edite `index.html` e `manifest.json`

## ❓ Dúvidas Frequentes

**P: Como adicionar mais portos?**
R: Clique em "Gestão de Portos" → "+ Adicionar Porto"

**P: Posso usar offline?**
R: Sim! Instale como PWA e use offline (dados salvos localmente)

**P: Como exportar dados?**
R: Abra o Console (F12) e execute:
```javascript
console.log(JSON.stringify(StorageUtils.exportData()))
```

**P: Como resetar tudo?**
R: Abra o Console (F12) e execute:
```javascript
StorageUtils.clearAll()
location.reload()
```

## 📞 Suporte

Consulte o arquivo `README.md` para documentação completa.

---

**Pronto para usar!** 🎉
