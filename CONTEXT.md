# Contexto do Projeto - Block Engine MVP

## Data da Sessão
06/05/2026

## Visão Geral
MVP de um ambiente de programação visual (estilo Blockly simplificado) com mecânicas de jogo e gamificação. O jogador programa ações usando blocos de comandos para guiar um personagem através de fases/labirintos.

## Estado Atual do Projeto

### Funcionalidades Implementadas
- ✅ Sistema de Drag & Drop nativo (HTML5) entre Paleta e Workspace
- ✅ Interpretador (Parser) que converte blocos DOM em comandos lógicos
- ✅ Executor assíncrono (Runner) com async/await e delays
- ✅ Grid 10x10 com renderização de elementos (paredes, buracos, moedas, chaves, inimigos, boss)
- ✅ Sistema de fases com progressão (5 fases: Floresta, Deserto, Masmorra, Tundra, Boss Battle)
- ✅ Coleta de itens (moedas e chaves)
- ✅ Sistema de portas que requerem chaves para destrancar
- ✅ Efeitos sonoros (Web Audio API)
- ✅ Persistência no localStorage (progresso, workspace, ranking)
- ✅ Rankings implementados (3 tipos: pontuação, mortes, movimentos)
- ✅ Mock data para ranking (Kenji - perfeito, Mori)
- ✅ Campo para nome do jogador
- ✅ Bug da porta corrigido (doorUnlocked agora é definido corretamente)
- ✅ Ranking salvo automaticamente a cada fase completada

### Blocos Disponíveis
| Tipo | Label | Ícone | Categoria |
|------|-------|-------|-----------|
| moveUp | Mover Para Cima | ⬆️ | Ação (Azul) |
| moveDown | Mover Para Baixo | ⬇️ | Ação (Azul) |
| moveLeft | Mover Para Esquerda | ⬅️ | Ação (Azul) |
| moveRight | Mover Para Direita | ➡️ | Ação (Azul) |
| attack | Atacar | ⚔️ | Ação (Azul) |
| repeat | Repetir | 🔁 | Controle (Laranja) |

## Estrutura de Arquivos

```
block-engine-mvp/
├── index.html              # Estrutura principal com Paleta, Workspace e Stage
├── server.js               # Servidor HTTP simples para testes (Node.js)
├── CONTEXT.md              # Este arquivo
├── styles/
│   ├── design-system.css   # Variáveis CSS (cores gamificadas, tipografia)
│   ├── blocks.css          # Estilos de blocos, workspace, ranking
│   ├── stage.css           # Grid de execução e ator
│   └── animations.css      # Animações CSS
└── js/
    ├── app.js              # Inicialização e orquestração dos módulos
    ├── engine/
    │   ├── parser.js       # Converte DOM em array de comandos
    │   ├── runner.js       # Executor assíncrono de comandos
    │   └── storage.js      # localStorage (progresso, workspace, ranking)
    └── components/
        ├── dragDrop.js     # Lógica de Drag & Drop
        ├── workspace.js    # Gerencia pilha de blocos
        ├── Stage.js        # Grid, ator, colisões e mecânicas de jogo
        └── palette.js      # Paleta de blocos
```

## Decisões Arquiteturais

### Core Engine vs UI
- **Separação clara**: Lógica de jogo no `Stage.js`, interface no `workspace.js` e `dragDrop.js`
- **Zero frameworks**: Apenas Vanilla JS (ES6+)
- **Event Delegation**: Usado para gerenciar múltiplos blocos

### Sistema de Fases
- Array `levels` em `app.js` define mapas, posição inicial, inimigos e chefes
- Cada fase tem: nome, mapa (10x10), posição do jogador, inimigos (opcional), boss (opcional)
- Progresso salvo no localStorage (fase atual, stats, movimentos)

### Rankings
- **3 tipos**: Pontuação (maior), Mortes (menor), Movimentos (menor)
- **Mock Data**: Kenji (perfeito: 5 fases, 0 mortes, 20 movimentos, 10000 pts) e Mori
- **Salvamento**: Automático ao completar qualquer fase (não apenas no final)
- **Exibição**: Seção fixa na página com tabs para alternar rankings

## Problemas Resolvidos Nesta Sessão

### 1. Texto "Mover Frente" → "Mover Para Cima"
- **Arquivo**: `index.html` e `js/components/workspace.js`
- **Alteração**: Atualizado label e data-label para "Mover Para Cima"

### 2. Bug da Porta (Não passável após pegar chave)
- **Arquivo**: `js/components/Stage.js` (função `unlockDoor()`)
- **Causa**: `this.doorUnlocked = true` não estava sendo definido
- **Solução**: Adicionado `this.doorUnlocked = true;` no início da função

### 3. Ranking não salvo automaticamente
- **Arquivo**: `js/app.js` (função `handleVictory()`)
- **Causa**: `Storage.addRankingEntry()` só era chamado no final (todas as fases)
- **Solução**: Movido para executar em todas as conclusões de fase

### 4. Campo para Nome do Jogador
- **Arquivo**: `index.html` (header), `js/app.js`, `js/engine/storage.js`
- **Implementação**: Input de texto salvo no localStorage e usado no ranking

### 5. Contador de Movimentos (Apenas Blocos de Movimento)
- **Arquivo**: `js/app.js` (função `countMovements()`)
- **Lógica**: Conta apenas `moveUp/Down/Left/Right`, recursivo em blocos `repeat`

## Próximos Passos Sugeridos

### Melhorias no Jogo
- [ ] Adicionar mais fases (biomas: floresta, deserto, vulcão, tundra, masmorra, futurista)
- [ ] Implementar Boss Battles completas (Storm Wyrm, Molten Colossus, etc.)
- [ ] Melhorar IA dos inimigos
- [ ] Adicionar mais tipos de blocos (condicionais, eventos)

### Melhorias Técnicas
- [ ] Deploy (Vercel/Netlify/GitHub Pages)
- [ ] Implementar backend real para ranking global (Firebase/JSONBin.io)
- [ ] Adicionar testes automatizados
- [ ] Melhorar responsividade para mobile

### Melhorias de UX
- [ ] Tutorial para primeiro uso
- [ ] Animações mais elaboradas para o ator
- [ ] Pixel art para personagens e cenários
- [ ] Mais efeitos sonoros e música de fundo

## Como Retomar Esta Sessão

### Links Salvos
- OpenCode Share: _[Execute `/share` na próxima sessão para gerar novo link]_

### Comandos para Nova Sessão
```bash
# Navegar para o projeto
cd C:\block-engine-mvp

# Iniciar servidor de teste
node server.js

# Ou usar Python (se disponível)
# python -m http.server 8080
```

### No OpenCode
1. Digite `@CONTEXT.md` para carregar este contexto
2. Digite `@js/app.js` para ver o arquivo principal
3. Digite `/init` se necessário para recriar o AGENTS.md

## Equipe
- Augusto Wiliton Toso Zinato
- Gian Luccas Pires Medina
- Leonardo Rodrigues da Silva Santos
- Lucas Quintino Alves Cavalcante

## Observações Técnicas
- **Servidor**: Use `node server.js` para testar (porta 8080)
- **CORS**: Arquivos devem ser servidos via HTTP, não abrir direto no browser
- **localStorage**: Dados persistem no navegador, limpar cache apaga progresso
- **Mock Rankings**: Kenji e Mori são inseridos automaticamente se não houver dados
