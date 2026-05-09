# Contexto do Projeto - Block Engine MVP

## Data da Sessão
09/05/2026

## Visão Geral
MVP de um ambiente de programação visual (estilo Blockly simplificado) com mecânicas de jogo e gamificação. O jogador programa ações usando blocos de comandos para guiar um personagem através de fases/labirintos.

## Estado Atual do Projeto

### Funcionalidades Implementadas
- ✅ Sistema de Drag & Drop nativo (HTML5) entre Paleta e Workspace
- ✅ Interpretador (Parser) que converte blocos DOM em comandos lógicos
- ✅ Executor assíncrono (Runner) com async/await e delays
- ✅ Grid 10x10 com renderização de elementos (paredes, buracos, moedas, chaves, inimigos, boss)
- ✅ Geração procedural de 50 fases com dificuldade progressiva (levelGenerator.js)
- ✅ Coleta de itens (moedas e chaves)
- ✅ Sistema de portas que requerem chaves para destrancar
- ✅ Efeitos sonoros (Web Audio API)
- ✅ Persistência no localStorage (progresso, workspace, ranking, estrelas)
- ✅ Blocos aninhados (repeat com children, estilo Scratch)
- ✅ Sistema de Kill Switch (emergency stop no Runner)
- ✅ Menu principal com continuação de jogo
- ✅ Sistema de 3 Estrelas por fase (completa, 0 mortes, ≤20 movimentos)
- ✅ Tooltip de estrelas com feedback visual no header
- ✅ Badge "Novo Recorde!" ao bater recorde pessoal
- ✅ Rankings por fase (Score/Blocos/Movements) com seletor de nível
- ✅ Ranking global agregado (soma de todos os níveis por jogador)
- ✅ Mock data sempre visível (Kenji níveis 1-5, Mori níveis 1-3)
- ✅ Comparação percentual com Kenji (benchmark BFS)
- ✅ Campo para nome do jogador
- ✅ Bug da porta corrigido (doorUnlocked definido corretamente)
- ✅ Ranking salvo automaticamente a cada fase completada
- ✅ Contador de movimentos (apenas blocos de movimento, ignorando attack/repeat)
- ✅ Sistema de baús com 3 itens aleatórios (espada, armadura, poção)
- ✅ Atributos de RPG (HP, Ataque, Defesa, poções) com persistência entre fases
- ✅ Mecânica de dano com absorção de armadura (defesa reduz dano antes da vida)
- ✅ Dashboard/HUD com barra de HP colorida (verde/amarelo/vermelho), ATK, DEF, botão de poção
- ✅ Sistema de modais assíncronos com Promise (pausa execução até fechar)
- ✅ Feedback visual: damage flash no HUD, heal glow no ator, animação pulsante no baú
- ✅ Tooltip explicativo de baú exibido uma única vez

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
│   ├── blocks.css          # Estilos de blocos, workspace, ranking, estrelas, tooltip
│   ├── ui.css              # Menu, modal, botões
│   ├── stage.css           # Grid de execução e ator
│   └── animations.css      # Animações CSS
└── js/
    ├── app.js              # Inicialização e orquestração dos módulos
    ├── actors/
    │   └── player.js       # Atributos de RPG (HP, ATK, DEF, poções)
    ├── ui/
    │   ├── modals.js        # Gerenciador de modais assíncronos
    │   └── dashboard.js     # HUD com barra de HP e status
    ├── engine/
    │   ├── parser.js       # Converte DOM em array de comandos (recursivo)
    │   ├── runner.js       # Executor assíncrono de comandos (async/await)
    │   ├── storage.js      # localStorage (progresso, workspace, ranking, estrelas, atributos)
    │   └── levelGenerator.js # Geração procedural de fases (50 níveis)
    └── components/
        ├── dragDrop.js     # Lógica de Drag & Drop (paleta, workspace, repeat)
        ├── workspace.js    # Gerencia pilha de blocos (com aninhamento)
        ├── Stage.js        # Grid, ator, colisões, baús e mecânicas de jogo
        └── palette.js      # Paleta de blocos
```

## Decisões Arquiteturais

### Core Engine vs UI
- **Separação clara**: Lógica de jogo no `Stage.js`, interface no `workspace.js` e `dragDrop.js`
- **Zero frameworks**: Apenas Vanilla JS (ES6+)
- **Event Delegation**: Usado para gerenciar múltiplos blocos

### Sistema de Fases
- Geração procedural: 50 fases via `levelGenerator.js` com seed por sessão
- Dificuldade: `Math.min((level - 1) / 30, 1.5)` escala continuamente
- Boss a cada 5 fases (2×3 células, HP progressivo)
- Conectividade garantida via BFS (player → key → door)

### Rankings
- **3 tipos**: Pontuação (maior), Mortes (menor), Movimentos (menor)
- **Dois modos**: Global (agregado por jogador) e Por Fase (seletor « ‹ N › »)
- **Comparação %**: Benchmark calculado via BFS (caminho ótimo) para cada fase
- **Mock Data**: Kenji (níveis 1-5, perfeito) e Mori (níveis 1-3) sempre visíveis
- **Salvamento**: Automático ao completar qualquer fase
- **Exibição**: Tela dedicada acessada pelo botão "RANKINGS" no menu principal

### Sistema de Estrelas
- 3 estrelas por fase: completar (+1), 0 mortes (+1), ≤20 movimentos (+1)
- Exibidas no header da view do jogo
- Tooltip com condições ao passar o mouse
- Badge "Novo Recorde!" quando supera melhor resultado anterior

## Problemas Resolvidos Nesta Sessão (09/05/2026)

### 1. Sistema de Baús com Itens Aleatórios
- **Arquivos**: `js/components/Stage.js`, `js/app.js`, `index.html`, `styles/stage.css`
- **Implementação**: Baú spawna a cada 3 níveis (1, 4, 7, 13, 16, 19, 22, 28, 31, 34, 37, 43, 46, 49) em célula `path` aleatória, nunca em níveis de boss (5, 10, 15, 20, 25, 30, 35, 40, 45, 50). Ao coletar, modal oferece 1 de 3 itens com 33% de chance: espada (+1 ATK), armadura (+1 DEF), poção (+1 inventário). Coleta usa `await` para pausar runner.

### 2. Atributos de RPG (PlayerStats)
- **Arquivo**: `js/actors/player.js`
- **Implementação**: Classe `PlayerStats` com `hp` (5), `maxHp` (5), `attack` (1), `defense` (1), `potions` (0). `takeDamage(amount)`: defesa absorve primeiro, excesso vai para HP. `heal(amount)`: cura respeitando maxHp. `usePotion()`: consome 1 poção, cura 1 HP. `reset()`: valores padrão. `toJSON()`: serialização.

### 3. Mecânica de Dano com Absorção
- **Arquivo**: `js/actors/player.js`
- **Implementação**: Dano bruto é reduzido pela defesa primeiro. Ex: 3 de dano com 1 defesa → defesa = 0, HP -= 2. Inimigo causa 1 de dano bruto. Boss causa 3 de dano bruto. HP persiste entre fases. Morte reseta todos os atributos.

### 4. Dashboard/HUD com Barra de HP
- **Arquivos**: `js/ui/dashboard.js`, `styles/ui.css`
- **Implementação**: Classe `Dashboard` gera HUD com barra de HP colorida (verde >60%, amarelo 30-60%, vermelho <30%), ATK, DEF, contagem de poções, botão "Usar". `damageFlash()` — flash vermelho no HUD ao sofrer dano. Botão de poção desabilitado durante execução.

### 5. Sistema de Modais Assíncronos
- **Arquivo**: `js/ui/modals.js`
- **Implementação**: Classe `ModalManager` usa Promise para pausar runner até fechamento do modal. Reutiliza `app._modalAction` para evitar conflito com addEventListener. Subtipos: baú, inimigo, boss, poção, HP cheio.

### 6. Feedback Visual e UX
- **Arquivos**: `js/components/Stage.js`, `js/app.js`, `styles/animations.css`, `styles/ui.css`
- **Implementação**: `healGlow()` — animação verde no ator ao usar poção. `chestFloat` — animação pulsante no ícone do baú. `.damage-flash` — flash vermelho no HUD. Tooltip de baú (`showChestTip()`) exibido uma única vez (`agentica_chest_tip_shown`). Legenda 🧰 adicionada ao stage.

### 7. Persistência e Integração
- **Arquivos**: `js/engine/storage.js`, `js/app.js`
- **Implementação**: `playerStats` salvo em `saveProgress()` e carregado em `loadProgress()`. PLAY chama `playerStats.reset()`. `handleDefeat()` reseta stats e atualiza HUD. `btnBackToMenu` salva stats em continueState. `resumeFromContinue()` restaura stats. Prev/Next bloqueados durante execução.

### 8. Categoria "Blocos" no Ranking (substitui "Mortes")
- **Arquivos**: `js/app.js`, `js/engine/storage.js`, `index.html`
- **Implementação**: Categoria "Mortes" removida do ranking; substituída por "Blocos" (número de blocos na workspace ao vencer a fase). Quanto menor, melhor — incentiva soluções eficientes com poucos blocos.
- `getRankingsByBlocks()` / `getRankingsByBlocksForLevel()` / `getAggregatedRankingsByBlocks()` — ordenação ascendente por `blocks`
- `blockCount` capturado via `workspaceManager.getBlockCount()` no início de `handleVictory()` (antes do `clear()`)
- Mock atualizado: Kenji usa 3-6 blocos por fase, Mori usa 6-10 blocos
- Tab e panel `viewRankingDeaths` renomeados para `viewRankingBlocks` no HTML
- Proteção `?? 999` nos sorts para entries antigas sem `blocks`

## Sessões Anteriores

### Sessão 08/05/2026

### 1. Ranking refatorado para tela dedicada
- **Arquivos**: `index.html`, `js/app.js`, `js/engine/storage.js`
- **Alteração**: Ranking removido da view do jogo; movido para tela dedicada com seletor de nível e modo Global

### 2. Mock data sempre visível
- **Arquivo**: `js/engine/storage.js`
- **Causa**: Mock só aparecia se ranking estivesse vazio, e entradas filtradas por nível escondiam Kenji/Mori
- **Solução**: `loadRanking()` sempre mescla `[...MOCK_RANKINGS, ...userEntries]`; `saveRanking()` filtra mock antes de persistir

### 3. Sistema de 3 Estrelas implementado
- **Arquivos**: `js/app.js` (handleVictory), `js/engine/storage.js` (saveStars/loadStars)
- **Implementação**: Estrelas calculadas na vitória, salvas no localStorage, exibidas no header com tooltip

### 4. Bug "userEntries is not iterable"
- **Arquivo**: `js/engine/storage.js`
- **Causa**: `JSON.parse()` retornava objeto não-array se localStorage tivesse dado corrompido
- **Solução**: Adicionado `Array.isArray(parsed)` check em `loadRanking()` e `addRankingEntry()`

### 5. Ranking global agregado
- **Arquivo**: `js/engine/storage.js`
- **Implementação**: `getAggregatedRankingsByScore/Deaths/Movements()` agrupam por nome, somam métricas. (Nota: em 09/05/2026 a categoria "Mortes" foi substituída por "Blocos")

### 6. Comparação percentual com recorde
- **Arquivo**: `js/engine/storage.js` (calculateLevelBenchmark), `js/app.js` (renderRankingList)
- **Implementação**: BFS calcula caminho ótimo e score máximo teórico por fase

### 7. Estrelas com tooltip explicativo
- **Arquivo**: `index.html`, `js/app.js`, `styles/blocks.css`
- **Implementação**: Tooltip aparece no hover com condições de cada estrela e status (★ conquistado / ☆ pendente)

### Sessão 07/05/2026
- Blocos aninhados (repeat com children)
- Drag & Drop para dentro de repeat
- Parser recursivo para comandos aninhados
- Kill Switch (emergency stop)
- Paleta simplificada (repeat em linha única)
- CSS refinado (estrutura C-bracket)

### Sessão 06/05/2026
- Labels traduzidos ("Mover Frente" → "Mover Para Cima")
- Bug da porta corrigido
- Ranking salvo automaticamente
- Campo de nome do jogador
- Contador de movimentos

## Próximos Passos Sugeridos

### Melhorias no Jogo
- [ ] Adicionar blocos condicionais (Se/Se não)
- [ ] Bloco "Virar Esquerda/Direita" (mudar orientação)
- [ ] Bloco "Esperar" (wait por N ms)
- [ ] Inimigos que andam (patrulha 1 célula por turno)
- [ ] Power-ups (ímã, vida extra, velocidade)
- [ ] Speed slider funcional (já existe no HTML)

### Melhorias de RPG
- [ ] Sistema de níveis/experiência para o personagem (XP por coleta de moedas e vitória em fases)
- [ ] Tipos raros de baú (raro: drop garantido, épico: 2 itens simultâneos)
- [ ] Loja entre fases para gastar moedas em upgrades de atributos
- [ ] Inimigos com atributos variados (HP próprio, dano, defesa)
- [ ] Poções especiais (poção grande cura +3, poção de defesa temporária)
- [ ] Sistema de equipment slots (espada, armadura, acessório)

### Melhorias Técnicas
- [ ] Deploy (Vercel/Netlify/GitHub Pages)
- [ ] Implementar backend real para ranking global (Firebase/JSONBin.io)
- [ ] Adicionar testes automatizados
- [ ] Undo/Redo (Ctrl+Z) no workspace

### Melhorias de UX
- [ ] Tutorial interativo para primeiro uso
- [ ] Atalhos de teclado (Enter = Executar, Del = Remover)
- [ ] Editor de fases customizadas
- [ ] Conquistas/achievements

## Como Retomar Esta Sessão

### Comandos para Nova Sessão
```bash
# Navegar para o projeto
cd C:\Users\quint\Desktop\V5\block-engine-mvp

# Iniciar servidor de teste
node server.js

# Abrir http://localhost:8080
```

### No OpenCode
1. Digite `@CONTEXT.md` para carregar este contexto
2. Digite `@AGENTS.md` para ver diretrizes do projeto
3. Digite `@js/app.js` para ver o arquivo principal

## Equipe
- Augusto Wiliton Toso Zinato
- Gian Luccas Pires Medina
- Leonardo Rodrigues da Silva Santos
- Lucas Quintino Alves Cavalcante

## Observações Técnicas
- **Servidor**: Use `node server.js` para testar (porta 8080)
- **CORS**: Arquivos devem ser servidos via HTTP, não abrir direto no browser
- **localStorage**: Dados persistem no navegador, limpar cache apaga progresso
- **Mock Rankings**: Kenji e Mori sempre aparecem, independente de dados do usuário
- **Benchmark**: Cálculo BFS do caminho ótimo start → key → door para métrica de movimentos
