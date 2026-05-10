# Contexto do Projeto - Block Engine MVP

## Data da Sessão
10/05/2026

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
- ✅ Sistema de baús com 3 itens aleatórios (espada, escudo, poção)
- ✅ Atributos de RPG (HP, Ataque, Escudo, poções) com persistência entre fases
- ✅ Dashboard/HUD com barra de HP colorida (verde/amarelo/vermelho), ATK, escudo, botão de poção
- ✅ Sistema de modais assíncronos com Promise (pausa execução até fechar)
- ✅ Feedback visual: damage flash no HUD, heal glow no ator, animação pulsante no baú
- ✅ Tooltip explicativo de baú exibido uma única vez
- ✅ Blocos condicionais: Se, Enquanto, Então (else)
- ✅ Sistema de Expressões: E, OU, NEGAR, &lt;, &gt;
- ✅ Sensores: Sendo Atacado, Tem Escudo, Tem Poção, Espinhos em Pé, Inimigo, Vida Cheia, Vida Herói
- ✅ Validação de sintaxe com tooltip e mensagens de erro detalhadas
- ✅ Bloco Defender com consumo de escudo sob ataque
- ✅ Escudo inicial = 1 (sem defesa passiva)
- ✅ NEGAR aceita E, OU, &lt;, &gt; dentro dele
- ✅ &lt;/&gt; rejeita E, OU, NEGAR no slot esquerdo
- ✅ Limite de 4 níveis de aninhamento para expressões
- ✅ Placeholder visual (`?`) em expr-slots vazios
- ✅ Detecção do slot mais interno no Drag & Drop (bounding rect por área)
- ✅ Proteção contra sobrescrita de condição já preenchida

### Blocos Disponíveis
| Tipo | Label | Ícone | Categoria |
|------|-------|-------|-----------|
| moveUp | Mover Para Cima | ⬆️ | Ação (Azul) |
| moveDown | Mover Para Baixo | ⬇️ | Ação (Azul) |
| moveLeft | Mover Para Esquerda | ⬅️ | Ação (Azul) |
| moveRight | Mover Para Direita | ➡️ | Ação (Azul) |
| attack | Atacar | ⚔️ | Ação (Azul) |
| usar_pocao | Usar Poção | 🧪 | Ação (Azul) |
| defender | Defender | 🛡️ | Ação (Azul) |
| repetir | Repetir | 🔁 | Controle (Laranja) |
| enquanto | Enquanto | 🔄 | Controle (Laranja) |
| se | Se | ❓ | Controle (Laranja) |
| entao | Então | ↩️ | Controle (Laranja) |
| AND | E | — | Expressão (Roxo) |
| OR | OU | — | Expressão (Roxo) |
| NOT | NEGAR | — | Expressão (Roxo) |
| lt | &lt; | — | Expressão (Roxo) |
| gt | &gt; | — | Expressão (Roxo) |
| sensor | (vários) | — | Sensor (Verde) |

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

## Problemas Resolvidos Nesta Sessão (10/05/2026)

### 1. Rejeição de AND/OR/NOT em `<`/`>`
- **Arquivo**: `js/components/dragDrop.js`
- **Problema**: Blocos `E`, `OU` e `NEGAR` podiam ser arrastados para o slot esquerdo de `<`/`>`, mas a comparação numérica não aceita operadores lógicos.
- **Solução**: Adicionado `'AND', 'OR'` à lista de rejeição no `lt`/`gt` handler (linha 146). Também adicionada validação de sintaxe correspondente em `workspace.js`.

### 2. Condição não sobrescreve mais ao dropar sobre bloco existente
- **Arquivo**: `js/components/dragDrop.js`
- **Problema**: Arrastar um sensor (ex: `tem_escudo`) sobre um `NEGAR` dentro do slot de condição substituía o `NEGAR` pelo sensor, porque o drop caía no `condition-slot` (que faz `innerHTML = ''`).
- **Solução**: Adicionado `hasChild` guard no condition-slot handler — se já houver um bloco, o drop é rejeitado.

### 3. Drop no slot mais interno
- **Arquivo**: `js/components/dragDrop.js`
- **Problema**: `e.target.closest('.expr-slot')` encontrava o slot *mais externo* (ex: slot direito do `E`) em vez do slot *mais interno* (ex: slot do `NEGAR`), pois o `NEGAR` está dentro do `E`.
- **Solução**: 
  - Se `closest()` achar um slot não-vazio, ignora e usa fallback por bounding rect.
  - O fallback agora seleciona o slot de **menor área** (o mais profundamente aninhado), tanto no `drop` quanto no `dragover`.

### 4. Placeholder visual em expr-slots vazios
- **Arquivo**: `styles/blocks.css`
- **Problema**: Expr-slots vazios não tinham indicação visual de onde soltar blocos.
- **Solução**: Adicionado `.expr-slot:empty::after` com `content: '?'` translúcido.

### 5. Validação de sintaxe para AND/OR/NOT em `<`/`>`
- **Arquivo**: `js/components/workspace.js`
- **Implementação**: Adicionado check para `['AND', 'OR', 'NOT']` dentro do slot de `<`/`>` no `validateSyntax()`, com mensagem: `'Comparação (< >) não aceita E/OU/NEGAR'`.

### 6. Limite de aninhamento de expressões (4 níveis)
- **Arquivo**: `js/components/workspace.js`
- **Implementação**: Adicionado método `checkDepth(block, depth)` que percorre recursivamente blocos de expressão (AND/OR/NOT/lt/gt). Se `depth > 4`, retorna erro. Integrado em `validateSyntax()` para verificar o condition-slot de todo `Se`/`Enquanto`.

### 7. Light mode syntax-error CSS
- **Arquivo**: `styles/design-system.css`
- **Problema**: Em light mode, `.workspace.syntax-error` era sobrescrito por `html.light .workspace` (maior especificidade).
- **Solução**: Adicionado `html.light .workspace.syntax-error` com borda/bg vermelhos.

### 8. Help modal atualizado
- **Arquivo**: `index.html`
- **Alteração**: Seção de Expressões documenta que `<`/`>` não aceitam E/OU/NEGAR e o limite de 4 níveis. Seção de Erros adiciona as duas novas mensagens.

## Sessões Anteriores

### Sessão 09/05/2026
- Sistema de baús com itens aleatórios (espada/armadura/poção)
- Atributos de RPG (PlayerStats: HP, ATK, DEF, poções)
- Mecânica de dano com absorção de armadura
- Dashboard/HUD com barra de HP
- Sistema de modais assíncronos
- Feedback visual (heal glow, damage flash, chest float)
- Categoria "Blocos" no ranking (substitui "Mortes")

### Sessão 08/05/2026
- Ranking refatorado para tela dedicada
- Mock data sempre visível (Kenji/Mori)
- Sistema de 3 Estrelas
- Bug "userEntries is not iterable"
- Ranking global agregado
- Comparação percentual com BFS benchmark
- Tooltip de estrelas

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
