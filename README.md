# Questionário de Dons Espirituais

Página web em português para autoavaliação e discernimento ministerial, livremente inspirada na metodologia de **C. Peter Wagner** no livro *Descubra Seus Dons Espirituais* (*Discover Your Spiritual Gifts*).

**Acesse online:** https://pedroalmeida08.github.io/dons-espirituais/

---

## Como funciona

1. **Passo 1: Questionário.** São 135 afirmações, em 5 blocos de 27. Para cada uma, escolha uma opção da escala:
   - `0` = Nada
   - `1` = Pouco
   - `2` = Moderadamente
   - `3` = Muito (Com frequência)

   Clicar novamente na opção selecionada desmarca a resposta. Há barra de progresso, filtro para mostrar só as perguntas em branco e botão **Apagar respostas** acessível em todos os blocos.
2. **Passo 2: Tabela de Dons.** A plataforma soma automaticamente as respostas entre os 27 dons avaliados (linhas `A` a `AA`, de 0 a 15 pontos cada). A tabela pode ser vista na ordem original ou em ranking por pontuação.
3. **Passo 3: Análise de Dons e Ministérios.**
   - **Tópico 1 (automático):** Dons Dominantes (3 maiores pontuações) e Dons Secundários (3 seguintes). Em caso de empate na pontuação de corte, todos os dons empatados são incluídos.
   - **Tópicos 2 a 6 (preenchimento pessoal):** ministérios/setores atuais, alinhamento entre ministérios e dons, situação atual, papéis possíveis no Corpo de Cristo e confirmação de outras pessoas.
4. **PDF:** ao final, após preencher todas as questões objetivas (Passo 1) e discursivas (Passo 3), é possível baixar um relatório em PDF com **data e horário** da realização, os dons dominantes e secundários (com suas definições) e as respostas do Passo 3. A tabela completa das 27 linhas pode ser conferida na plataforma durante o uso, sem ser impressa no PDF.

O **Dicionário de Dons Espirituais** pode ser consultado a qualquer momento. Ele traz os 28 dons com definição e referências bíblicas. O dom de *Martírio* consta no dicionário, mas não é avaliado nas 135 questões.

---

## Privacidade

- Nenhum dado ou resultado é coletado ou enviado a servidores. Tudo roda diretamente no navegador.
- Um rascunho automático do progresso é salvo apenas localmente no navegador do dispositivo (`localStorage`), permitindo retomar de onde parou sem perder respostas se recarregar ou fechar a página.
- O nome informado é opcional e serve apenas para aparecer no cabeçalho do PDF.
- Você pode apagar as respostas do Passo 1 pelo botão **Apagar respostas** ou remover todo o rascunho local pelo botão **Limpar Tudo e Reiniciar do Zero**.

---

## Créditos e direitos autorais

Esta página foi inspirada na metodologia de avaliação de dons espirituais de **C. Peter Wagner** (*Descubra Seus Dons Espirituais* / *Discover Your Spiritual Gifts*). Os textos foram reescritos e traduzidos para o português para fins de estudo. É uma ferramenta independente e sem fins lucrativos.

Recomendamos a aquisição do livro original para entender o estudo completo.

---

## Tecnologias

- HTML, CSS e JavaScript puros, sem etapa de build e sem dependências de instalação.
- [jsPDF](https://github.com/parallax/jsPDF) e [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) (incluídos em `js/vendor/`) para gerar o PDF.
- Hospedagem estática no GitHub Pages.

## Estrutura do projeto

```text
index.html           Página única com as 4 etapas
favicon.svg          Ícone da página
css/styles.css       Estilos e layout responsivo
js/data-gifts.js     Escala, 27 dons avaliados e dicionário (28 dons)
js/data-questions.js As 135 afirmações e os enunciados do Passo 3
js/scoring.js        Cálculo da Tabela de Dons, dominantes/secundários e datas
js/pdf-export.js     Geração do relatório em PDF
js/app.js            Interface e estado em memória
```

## Executar localmente

Basta abrir o arquivo `index.html` no navegador. Não é necessário instalar nada nem iniciar um servidor.

## Publicação

O deploy é feito pelo GitHub Actions ([pages.yml](.github/workflows/pages.yml)) a cada push na branch `main`. Para ativar, em **Settings → Pages → Source**, selecione **GitHub Actions**.
