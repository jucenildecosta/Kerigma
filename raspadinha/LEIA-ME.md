# Raspadinha Kerigma Modas

Arquivos:
- `index.html` — a página que o cliente vê (cadastro, raspadinha, confete, botão de WhatsApp).
- `logo.png` — logo usada na página.
- `apps-script/Code.gs` — o "cérebro" que sorteia e registra tudo numa planilha Google.

## Como funciona
1. O cliente informa nome e WhatsApp.
2. O **servidor** (planilha) sorteia o desconto (10%, 12%, 15%, 18% ou 20%) e grava a linha. Cada telefone só entra uma vez.
3. O cliente raspa o cartão, vê o confete e toca em **Enviar meu cupom no WhatsApp**. A mensagem já vai pronta para a loja.
4. Se a mesma pessoa tentar de novo (mesmo aparelho ou mesmo telefone em outro aparelho), ela só vê o cupom que já ganhou. A tentativa fica na aba **Tentativas bloqueadas**.

## Instalar (uns 10 minutos)
**A. Planilha de controle**
1. Crie uma planilha nova no Google Planilhas (ex.: "Raspadinha Kerigma").
2. Menu **Extensões > Apps Script**, apague o conteúdo e cole o `apps-script/Code.gs`. Salve.
3. **Implantar > Nova implantação > tipo "App da Web"**. Executar como: **Eu**. Quem tem acesso: **Qualquer pessoa**. Autorize quando pedir.
4. Copie a URL que termina em `/exec`.

**B. Página**
1. Abra `index.html` e cole a URL em `CONFIG.API_URL`.
2. Hospede a pasta `raspadinha` (Netlify Drop, GitHub Pages, ou qualquer hospedagem). Use o link nos stories, na bio e no site da Kyte.

Sem `API_URL` a página roda em **modo teste** (sorteio no próprio aparelho, sem registro). Serve só para ver como fica.

## Histórico da loja
Na planilha, aba **Participantes**: data/hora, nome, telefone, desconto, código, status (`Não resgatado`) e data de resgate. Quando a cliente usar o cupom, mude o status para `Resgatado`.

## Ajustes
- Chances de cada desconto: `PRIZES` em `Code.gs` (depois, **Implantar > Gerenciar implantações > Editar > Nova versão**).
- Número do WhatsApp: `CONFIG.WHATSAPP` (formato `55` + DDD + número). Foi usado `5566992210696`, com o 9 na frente de 9221-0696. Confirme.

## Limite a saber
O bloqueio é por telefone e por aparelho. Alguém determinado pode usar outro número. Para reduzir, confira na loja o nome e o WhatsApp que chegou na mensagem, e use o código `KER-XXXXXX` uma única vez.

## Cupons da Kyte
A cliente vê o cupom cadastrado na Kyte (lista em `CONFIG.CUPONS`, no `index.html`), copia e vai para a loja. Se mudar um cupom na Kyte, mude também ali. O código `KER-XXXXXX` da planilha passa a ser o protocolo, enviado na mensagem do WhatsApp.
