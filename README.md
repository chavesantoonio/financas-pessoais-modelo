# Finanças Pessoais

Painel de finanças para o celular. Ele lê uma planilha **sua** do Google Sheets e mostra renda, despesas, categorias e rendimentos. O app não escreve na planilha.

## Antes de começar: privacidade

Para o app ler a planilha, ela precisa ser acessível por link, **sem senha**, e o app também não pede login. Quem tiver um dos dois links vê os seus dados. Não coloque CPF, número de conta ou senhas na planilha, e não compartilhe os links.

## Como usar

1. **Copie o projeto:** no GitHub, clique em **Use this template > Create a new repository** e escolha **Private**.
2. **Crie sua planilha:** no Google Sheets, crie uma planilha em branco e vá em **Arquivo > Importar > Upload** com o arquivo [`public/modelo.csv`](public/modelo.csv). Apague as linhas de exemplo quando quiser.
3. **Gere o link:** em **Arquivo > Compartilhar > Publicar na web**, escolha a aba dos lançamentos e o formato **.csv**. Copie o link.
4. **Publique o app:** em [vercel.com](https://vercel.com), clique em **Add New > Project**, escolha seu repositório e, em **Environment Variables**, crie `VITE_SHEET_CSV_URL` com o link do passo 3. Clique em **Deploy**.
5. **Instale no celular:** abra o endereço do app e use **Compartilhar > Adicionar à Tela de Início** (iPhone) ou o menu **Instalar app** (Android).

Sem a variável `VITE_SHEET_CSV_URL`, o app abre com os dados de exemplo.

## Colunas da planilha

| Coluna | Como preencher |
|---|---|
| Data | `AAAA-MM-DD`, por exemplo `2026-12-05` |
| Mes | `AAAA-MM`, por exemplo `2026-12` |
| Tipo | `renda` ou `despesa` |
| Natureza | `fixa` ou `variavel` para despesa; `passiva` para renda |
| Categoria | texto livre: `Moradia`, `Alimentação`, `Transporte`... |
| Nome | nome curto do lançamento. Use `Rendimentos` para aparecer em Investimentos |
| Descrição | opcional |
| Valor | `99.9` ou `R$ 99,90` |
| Origem | banco ou instituição |
| Forma de Pagamento | `Pix`, `Crédito`, `Débito` ou `Dinheiro Físico` |

Se o Google Sheets transformar a data em outro formato, selecione as colunas Data e Mes e use **Formatar > Número > Data e hora personalizadas** (`aaaa-mm-dd` e `aaaa-mm`).

## Rodando no computador

```bash
npm install
npm run dev
```

Para usar sua planilha localmente, copie `.env.example` para `.env.local` e preencha o link.
