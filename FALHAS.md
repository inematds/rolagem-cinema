# FALHAS — rolagem-cinema

| data | o que quebrou | menor correção | tipo |
|---|---|---|---|
| 2026-12-09 | modelo: título sumia no modo sem movimento (opacidade presa ao --p=1) e o verificador dava ok | modelo força opacity:1 sem movimento; verificador falha com h1/h2 invisível nesse modo | prompt |
| 2026-12-09 | verificador dava "ok" medindo outro site (porta ocupada) sem o motor na página; PLAYBOOK só avisava da porta | verificador falha sem `window.Rolagem`; PLAYBOOK acha a porta livre num laço | prompt |
| 2026-12-09 | verificador acusava contraste de botão fora da tela / sob barra fixa embaixo (teste de usuário) | pontos fora da janela ou sem elemento (`elementFromPoint` nulo) não entram na medida | prompt |
| 2026-12-09 | `codex-imagem.sh` escondia a falha do Codex (`|| true`) e aceitava proporção errada | guarda o código de saída, mostra o fim do log e confere a proporção (±8%) | prompt |
| 2026-12-09 | porta 4600 ocupada fazia o teste medir outro site | `servir.mjs` tenta a próxima porta livre e diz qual | infra |
| 2026-12-09 | motor escrevia `transform` em `data-rc-prof` e apagava o transform da página (fruto do hero fora do lugar) | motor passou a usar as propriedades `translate` e `scale` | prompt |
| 2026-12-09 | Chromium sem tela não decodifica H.264: verificador dizia "filme parado" | `codificar.sh` gera também .webm (VP9), primeiro `<source>` | infra |
| 2026-12-09 | contraste falso: linha parcialmente sob a barra fixa, ou cortada por overflow, era medida | verificador mede ponto a ponto, descarta pontos cobertos (`elementFromPoint`) e recorta por overflow dos pais | prompt |
| 2026-12-09 | fundo trocava de cor de uma vez na fronteira e deixava texto escuro no vermelho | faixa de transição em volta da fronteira + regra: transição suave só entre cores com a mesma tinta | prompt |
| 2026-12-09 | `readline/promises` perdia respostas vindas por pipe no `escolher.mjs` | fila de linhas própria | prompt |
