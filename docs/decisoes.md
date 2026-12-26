# Decisões

## Edição de usuário pelo admin

- A tela edita nome, e-mail, login e permissão, e envia só esses campos. A troca de senha fica de fora.
- O login vai de 3 a 20 caracteres: a API aceita até 255, mas a tela de login do front recusa mais de 20.

## Senha fora do navegador

- O `redux-persist` tira a senha ao gravar e ao carregar. Assim, a senha guardada por versões antigas é descartada na primeira abertura.

## Página do projeto

- A página fica em `page/`, sem build, e gira em torno do gesto do app: copiar sem mostrar. Os botões copiam de verdade e a faixa do rodapé diz o que foi copiado.
- Os prints saem do app compilado, com a API simulada no teste (`tests/app.spec.js`) e contas fictícias. A fonte e as imagens de terceiros são bloqueadas na captura; a Home e a lista de usuários ficam de fora.
- Os prints usam janela de 1120x700 em escala 2, para o texto continuar legível quando a imagem diminui na página.
- Só há tema escuro, porque as telas do app só existem num tema.
- Fontes Syne e Red Hat Mono, licença OFL, reduzidas ao alfabeto latino. As licenças estão em `page/fonts/`.
- Os testes de tela rodam só no GitHub Actions (`telas.yml`). A única dependência nova é o `@playwright/test`.
- A bandeja só aparece na primeira cópia, para não cobrir a abertura no celular. Antes disso ela fica fora da tela, e não com `display: none`, para o leitor de tela já conhecer a região que anuncia a cópia.
- No celular, a tela de cópia aparece em dois recortes do mesmo print: o aviso e o cartão da conta. Num recorte só, o nome da conta ficava de fora.
- "Como rodar" explica o primeiro admin e as variáveis da API, porque ela não tem cadastro aberto e o README dela não avisa.

## Endereço da API

- O endereço é configurável por `VITE_API_URL`. Em desenvolvimento, o padrão é `http://localhost:3001/api`; a porta 3000 ficou livre porque a API já a reserva para um front.
- O `npm run build` não tem padrão: sem a variável, ele para com um aviso. A verificação fica no `vite.config.ts`.
