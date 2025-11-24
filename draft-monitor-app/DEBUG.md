# 🧪 Guia de Debug - Draft Monitor

## Como Testar a Aplicação

### 1. Abrir o Console do Navegador

- **Windows/Linux**: Pressione `F12` ou `Ctrl + Shift + I`
- **Mac**: Pressione `Cmd + Option + I`
- Selecione a aba **Console**

### 2. Página de Teste

Acesse `test-storage.html` para testar o localStorage:

1. Clique com botão direito em `test-storage.html`
2. Selecione `Open with Live Server`
3. Use os botões para testar:
   - ✅ Testar Storage
   - 🏗️ Listar Portos
   - 📊 Listar Medições
   - ➕ Adicionar Porto Teste
   - ➕ Adicionar Medição Teste

### 3. Verificar Logs no Console

Quando você:

**Abre a aplicação:**
```
🚀 Aplicação iniciando...
📍 Links de navegação encontrados: 6
💾 [Storage] Portos obtidos: 5 [...]
✅ Aplicação carregada com sucesso!
```

**Clica em um botão de navegação:**
```
🔗 Navegando para: register
📄 Navegando para página: register
✅ Página exibida: register
```

**Adiciona um novo porto:**
```
➕ [Storage] Adicionando novo porto: {...}
💾 [Storage] Salvando portos: [...]
✅ [Storage] Portos salvos com sucesso
✅ [Storage] Porto adicionado com ID: 1700000000000
```

**Registra uma medição:**
```
📊 Medição registrada: {...}
➕ [Storage] Adicionando nova medição: {...}
💾 [Storage] Salvando medições: 1
✅ [Storage] Medição adicionada com ID: 1700000000001
```

## Verificar LocalStorage

No Console, execute:

```javascript
// Ver todos os dados
console.log(localStorage);

// Ver portos
console.log(JSON.parse(localStorage.getItem('draft_monitor_ports')));

// Ver medições
console.log(JSON.parse(localStorage.getItem('draft_monitor_measurements')));

// Ver galeria
console.log(JSON.parse(localStorage.getItem('draft_monitor_gallery')));

// Limpar tudo
localStorage.clear();
```

## Testar Navegação

No Console, execute:

```javascript
// Ir para página de portos
navigateTo('ports');

// Ir para página de registro
navigateTo('register');

// Ir para home
navigateTo('home');

// Listar todos os portos
console.log(PortsStorage.getAll());

// Listar todas as medições
console.log(MeasurementsStorage.getAll());
```

## Adicionar Dados Manualmente

No Console, execute:

```javascript
// Adicionar um novo porto
PortsStorage.add({
    name: 'Porto Manual',
    location: 'Cidade, Estado',
    depth: 15.0,
    maxDraft: 14.0,
    averageTide: 1.2,
    coordinates: '-23.5505, -46.6333'
});

// Adicionar uma medição
MeasurementsStorage.add({
    shipName: 'Navio Manual',
    port: 'Porto de Santos',
    draftFore: 8.5,
    draftMid: 8.7,
    draftAft: 8.6,
    maxAllowed: 14.0,
    status: 'ok',
    date: '2024-11-23',
    time: '14:30',
    observations: 'Medição manual'
});
```

## Problemas Comuns

### Botões de navegação não funcionam

1. Abra o Console (F12)
2. Procure por erros em vermelho
3. Verifique se há mensagens como:
   - `🔗 Navegando para: register`
   - `✅ Página exibida: register`

Se não houver, execute:
```javascript
// Verificar se os links existem
console.log(document.querySelectorAll('[data-page]'));

// Verificar se a página existe
console.log(document.getElementById('register'));
```

### Dados não salvam

1. Verifique se o localStorage está habilitado
2. No Console, execute:
```javascript
// Testar localStorage
localStorage.setItem('test', 'value');
console.log(localStorage.getItem('test'));
localStorage.removeItem('test');
```

3. Se retornar `null`, o localStorage está desabilitado
4. Verifique as configurações de privacidade do navegador

### Portos não aparecem no select

1. Abra o Console (F12)
2. Execute:
```javascript
// Ver portos
const ports = PortsStorage.getAll();
console.log('Portos:', ports);

// Recarregar selects
loadPortsInSelects();
```

3. Se não houver portos, execute:
```javascript
// Resetar portos padrão
localStorage.removeItem('draft_monitor_ports');
location.reload();
```

## Exportar/Importar Dados

### Exportar

No Console:
```javascript
const data = StorageUtils.exportData();
console.log(JSON.stringify(data, null, 2));
// Copie o resultado e salve em um arquivo .json
```

### Importar

No Console:
```javascript
// Cole os dados aqui
const data = {
  // ... dados do arquivo
};

StorageUtils.importData(data);
location.reload();
```

## Resetar Aplicação

Para voltar ao estado inicial:

```javascript
// Limpar todos os dados
localStorage.clear();

// Recarregar página
location.reload();
```

## Verificar Tamanho do Storage

No Console:
```javascript
// Ver tamanho total
let total = 0;
for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
    }
}
console.log('Tamanho total:', (total / 1024).toFixed(2), 'KB');
```

## Monitorar Mudanças

No Console:
```javascript
// Monitorar mudanças no localStorage
window.addEventListener('storage', (e) => {
    console.log('Storage mudou:', e.key, e.newValue);
});
```

---

**Dica**: Mantenha o Console aberto enquanto testa para ver todos os logs em tempo real! 🚀
