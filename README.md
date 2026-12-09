# 🎬 rolagem-cinema

[![Rolagem Cinema](guia/assets/banner.jpg)](https://inematds.github.io/rolagem-cinema/guia/)

**🇧🇷 Português · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

🔧 **Construir do zero:** [PLAYBOOK.md](PLAYBOOK.md) (da pasta vazia ao site verificado)

## O que é

Um kit para criar **sites em que a rolagem é o filme**. A pessoa rola e o vídeo anda junto, a abertura ganha profundidade em camadas, seções ficam paradas enquanto o conteúdo muda, faixas correm para o lado, cortinas revelam, o fundo muda de cor. Tudo isso com HTML de verdade por cima e uma verificação automática que rola a página inteira procurando defeitos.

É uma **skill** para Claude Code e Codex (as instruções que o agente segue) mais um **motor** próprio em JavaScript puro, sem dependências. Quem tem dúvida escolhe num **cardápio** de estruturas, estilos, formatos e geradores; quem já sabe pede direto ("site de produto, cinema escuro, vídeo pela Agnes").

## Comece por aqui: cole este pedido na sua IA

Abra o Claude Code ou o Codex numa pasta vazia e cole:

```text
Leia o repositório https://github.com/inematds/rolagem-cinema (o README e a pasta skill/rolagem-cinema, começando pelo SKILL.md) e siga a skill rolagem-cinema para fazer um site para mim. Comece pela conversa de começo: me pergunte o que é, para quem, qual a ação no fim e o momento que a pessoa deve lembrar. Se eu disser que não sei o estilo, me mostre o cardápio (formatos, estruturas, estilos visuais e de onde podem vir as imagens) com a sua sugestão e o porquê, em linguagem simples. Não gere imagem, não gaste crédito em nenhum gerador e não instale nada antes do meu sim. No fim, rode o teste no computador, no celular e sem movimento, me mostre as folhas e me diga o que foi e o que não foi verificado.
```

## 📖 Guia de uso

Guia completo (landing + passo a passo): **https://inematds.github.io/rolagem-cinema/guia/**

<!-- VIDEO: explicavideo do projeto entra aqui quando publicado -->

## Exemplos prontos

| Exemplo | Estrutura | Mídia | Abrir |
|---|---|---|---|
| **Pausa** | pôster tipográfico | nenhuma: só letra | [exemplos/pausa](https://inematds.github.io/rolagem-cinema/exemplos/pausa/) |
| **Fecha Mês** | palco dividido | nenhuma: interface que funciona sobre dados de exemplo | [exemplos/fecha-mes](https://inematds.github.io/rolagem-cinema/exemplos/fecha-mes/) |
| **Mata Funda** | filme contínuo | imagens do Codex, vídeo da Agnes | [exemplos/mata-funda](https://inematds.github.io/rolagem-cinema/exemplos/mata-funda/) |
| **Ateliê Norte** | galeria / catálogo | imagens do Codex; feito por um agente novo só com o kit, como teste | [exemplos/atelie-norte](https://inematds.github.io/rolagem-cinema/exemplos/atelie-norte/) |

Todos são marcas fictícias. Cada um tem um efeito assinatura que só ele tem: o barulho que congela quando a palavra chega (Pausa), o divisor que segue a rolagem e pode ser arrastado (Fecha Mês), o fruto que abre e vira chocolate (Mata Funda).

---

## Instalação técnica

Tudo abaixo é a parte técnica: o que a IA usa por baixo. Para montar do zero, passo a passo, veja o [PLAYBOOK.md](PLAYBOOK.md).

## O cardápio

| Cardápio | Opções |
|---|---|
| **Estruturas** | filme contínuo · editorial em capítulos · superfície viva · mundo contínuo · pôster tipográfico · galeria/catálogo · palco dividido · corte rítmico |
| **Formatos** | produto físico · app/software · serviço · manifesto · portfólio · cardápio · história de origem · viagem/processo · evento · comparação · curso · página pessoal |
| **Mundos visuais** | cinema escuro · editorial claro · documental · luz dura · macro · arquitetônico · noturno · desenho técnico · sem imagem |
| **Geradores** | só código · suas fotos · Codex · Agnes · Seedance · Kling · Veo · outro (mesmo contrato) |

Detalhes em [`skill/rolagem-cinema/cardapio/`](skill/rolagem-cinema/cardapio/).

## O processo, do início ao fim

Quem faz: 🧠 você conversando com o agente · ⚙️ script · 🤖 o agente sozinho

| # | Passo | Comando | Quem |
|---|---|---|---|
| 1 | Instalar a skill | copie `skill/rolagem-cinema/` para `~/.claude/skills/` (Claude Code) ou `.agents/skills/` (Codex) | 🧠 |
| 2 | Instalar o verificador (uma vez) | `cd skill/rolagem-cinema && npm install` | ⚙️ |
| 3 | Conversa de começo: o que é, para quem, a ação, o momento para lembrar; quem tem dúvida recebe o cardápio | peça ao agente "quero um site com rolagem para …" ou rode `node scripts/escolher.mjs` | 🧠 |
| 4 | Jornada, estrutura, efeito assinatura, curva de sentimento e roteiro de efeitos | o agente escreve no `BRIEF.md` e no `plano.json` | 🤖 |
| 5 | Trava contra repetição (4 de 6 diferentes de cada site já feito) | `node scripts/impressao.mjs --plano <site>/plano.json --registro impressoes.json` | ⚙️ |
| 6 | Imagens e vídeos com o gerador escolhido | `codex-imagem.sh`, o gerador da sua escolha, ou `foto-em-filme.sh`; depois `codificar.sh` | 🤖 / ⚙️ |
| 7 | Página HTML sobre o motor | `index.html` + `motor/` | 🤖 |
| 8 | Verificação em desktop, celular e sem movimento | `node scripts/verificar.mjs --url … [--largura 390 --altura 844] [--sem-movimento]` | ⚙️ |
| 9 | Olhar a folha de contato e conferir o sentimento | abrir `conferencia/*/folha.png` | 🧠 / 🤖 |
| 10 | Registrar o site na trava e publicar | `impressao.mjs --registrar`; subir a pasta em qualquer hospedagem estática | 🧠 |

## Estrutura do repositório

```
skill/rolagem-cinema/
  SKILL.md                 o roteiro que o agente segue
  cardapio/                estruturas, efeitos, estilos, formatos, geradores (+ cardapio.json)
  regras/                  acabamento e sentimento
  motor/rolagem.js|css     o motor (data-rc-*, variáveis --p --q --v)
  modelos/pagina.html      página de partida
  scripts/                 escolher, impressao, servir, verificar, codificar, codex-imagem, foto-em-filme
exemplos/                  pausa, fecha-mes, mata-funda (+ impressoes.json)
guia/                      guia de uso (PT/EN/ES)
PLAYBOOK.md                da pasta vazia ao kit funcionando
```

## Requisitos

- Node 18 ou mais novo.
- `ffmpeg` para vídeo (`codificar.sh`, `foto-em-filme.sh`).
- Um navegador Chromium para o verificador (o `npm install` traz o controlador; se não houver Chromium na máquina, rode `npx playwright-core install chromium`).
- Gerador de imagem/vídeo é opcional.

## Licença

MIT. Feito pelo [INEMA.CLUB](https://inema.club).

## Self-learning

Quando um agente errar ou for corrigido neste projeto, a lição entra em uma linha no topo de [`LESSONS.md`](LESSONS.md).
