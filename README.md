# Painel de Sorteios de Alunos - Desterro/PB

## Visão Geral

Este é um aplicativo web moderno e interativo, desenvolvido para a Secretaria Municipal de Educação de Desterro, Paraíba. Sua finalidade é realizar sorteios de prêmios para os alunos da rede municipal de forma justa, transparente e flexível.

A plataforma permite que os administradores carreguem uma lista de alunos a partir de um arquivo CSV. O sistema organiza os alunos por escola e categoria, permitindo a realização de múltiplos sorteios simultâneos para cada grupo. Os resultados são exibidos de forma clara, com a possibilidade de resortear vencedores individualmente e, ao final, gerar uma página de impressão com a lista oficial de todos os ganhadores.

## Funcionalidades Principais

- **Upload de Arquivo CSV**: Carregue uma lista de alunos de forma rápida e segura.
- **Organização Automática**: O sistema agrupa os alunos por escola e categoria, exibindo um painel de controle claro e organizado.
- **Sorteios Múltiplos**: Defina quantos alunos serão sorteados por categoria, permitindo flexibilidade total para diferentes tipos de premiação.
- **Resorteio Individual**: Se um aluno sorteado não puder receber o prêmio, é possível resortear apenas aquela vaga, sem afetar os outros vencedores.
- **Limpeza de Categoria**: Reinicie o sorteio de uma categoria inteira com um único clique.
- **Página de Impressão**: Gere uma página formatada com a lista de todos os vencedores, pronta para ser impressa e divulgada.
- **Persistência de Dados**: Os alunos carregados e os vencedores sorteados ficam salvos na sessão do navegador, permitindo que você feche a aba e continue de onde parou.
- **Design Responsivo**: Acesse e utilize a plataforma de qualquer dispositivo, seja um computador, tablet ou smartphone.

## Como Usar

1.  **Prepare o arquivo CSV**: Certifique-se de que sua lista de alunos esteja em um arquivo `.csv` e siga o formato especificado abaixo.
2.  **Acesse a página principal**: Abra o aplicativo no seu navegador.
3.  **Carregue o arquivo**: Clique em "Carregar Alunos" e selecione o arquivo CSV preparado. O sistema irá processar e exibir os alunos organizados por escola e categoria.
4.  **Defina a quantidade**: Em cada categoria, ajuste o campo numérico para definir quantos alunos você deseja sortear.
5.  **Realize o sorteio**: Clique no botão "Sortear" da categoria desejada. Você será levado a uma tela de animação, e os vencedores serão exibidos.
6.  **Gerencie os vencedores**: De volta ao painel, a lista de vencedores aparecerá.
    - Para substituir um vencedor, clique no ícone de "resortear" (duas setas circulares) ao lado do nome dele.
    - Para limpar todos os vencedores de uma categoria, clique em "Limpar Lista".
7.  **Imprima os resultados**: Quando todos os sorteios estiverem concluídos, clique no botão "Imprimir Vencedores" no topo da página para gerar a lista final.

## Formato do Arquivo CSV

Para que o sistema funcione corretamente, o arquivo CSV **deve** conter um cabeçalho e as seguintes colunas, na ordem exata:

| Coluna 1 | Coluna 2 | Coluna 3 | Coluna 4 | Coluna 5  |
| :------- | :------- | :------- | :------- | :-------- |
| `sorteio`| `nome`   | `escola` | `turma`  | `categoria` |

### Requisitos das Colunas:

- **`sorteio`**: Indica se o aluno está apto a participar. O valor deve ser `TRUE`. Alunos com qualquer outro valor (ou sem valor) serão ignorados.
- **`nome`**: O nome completo do aluno.
- **`escola`**: O nome da escola onde o aluno está matriculado.
- **`turma`**: A turma do aluno (ex: "1º Ano A", "2º Ano B", "3º Ano C").
- **`categoria`**: A categoria do sorteio na qual o aluno irá concorrer (ex: "Infantil, Fundamental I", "Fundamental II").

**Atenção**: O nome das colunas no cabeçalho deve ser exatamente como especificado (letras minúsculas). A ordem das colunas é fundamental.

## Exemplo de CSV Válido

```csv
sorteio,nome,escola,turma,categoria
TRUE,MARIA CLARA DA SILVA,ESCOLA MUNICIPAL NOVO HORIZONTE,1º ANO A,Fundamental I
TRUE,JOÃO MIGUEL SANTOS,ESCOLA MUNICIPAL VINICIUS DE MORAES,5º ANO B,Fundamental I
FALSE,ANA BEATRIZ OLIVEIRA,ESCOLA MUNICIPAL NOVO HORIZONTE,7º ANO A,Fundamental II
TRUE,PEDRO HENRIQUE COSTA,ESCOLA MUNICIPAL SABER VIVER,9º ANO C,Fundamental II
```

Neste exemplo, apenas Maria Clara, João Miguel e Pedro Henrique seriam incluídos no sorteio, pois Ana Beatriz está com o status "FALSE".
