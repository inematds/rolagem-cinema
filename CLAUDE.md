# CLAUDE.md — rolagem-cinema

Kit INEMA para criar sites em que a rolagem é o filme: motor próprio (`skill/rolagem-cinema/motor/`), skill com cardápio de estruturas, estilos, formatos e geradores, verificador por navegador, exemplos e guia PT/EN/ES.

## Regras do projeto
- **Sem fonte (Nei, 08/12/2026):** nenhuma menção ao repositório, autor ou sites que inspiraram o kit. Nada copiado: motor, scripts e textos são nossos. Antes do push: `grep -riEf .fonte-proibida.txt . --exclude-dir=node_modules --exclude-dir=.git --exclude=.fonte-proibida.txt` tem de sair vazio (a lista fica fora do git, de propósito). `longrun/`, `handoffs/` e logs do Codex são locais (gitignore).
- **Gerador livre:** o kit não prende a um gerador. Agnes, Seedance, Kling, Veo, Codex image_gen, fotos próprias ou só código; a pessoa escolhe ou pede estilo/formato.
- **Publicação:** portal inema.club + tópico no INEMA.VIBE (pedido do Nei em 08/12/2026).
- Autor dos commits: `inematds <inematds@gmail.com>`.
- Acompanhamento: `longrun/2026-12-08-kit/` (goal, state, canal).

## Self-learning
Quando eu errar ou for corrigido, gravar a lição em uma linha no topo de `LESSONS.md` antes de seguir.

## Lessons
Ver `LESSONS.md`.
