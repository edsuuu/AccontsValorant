# Decisões

## Edição de usuário pelo admin

- A tela edita nome, e-mail, login e permissão, e envia só esses campos. A troca de senha fica de fora.
- O login vai de 3 a 20 caracteres: a API aceita até 255, mas a tela de login do front recusa mais de 20.

## Senha fora do navegador

- O `redux-persist` tira a senha ao gravar e ao carregar. Assim, a senha guardada por versões antigas é descartada na primeira abertura.
