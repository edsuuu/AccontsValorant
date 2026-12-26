Página do projeto: https://edsuuu.github.io/AccontsValorant/

### Features do front que falta

- Painel Admin: a página inicial (`/admin`) só tem texto de exemplo
- Admin - Edição de usuário: a tela (`/admin/user/edit/:id`) não troca a senha
- Admin - Deletar usuário: o botão existe, mas apaga o usuário errado
- Editar perfil: o front chama `/users/`, mas a rota da API é `/user/edit/`; o campo de login aparece, mas a alteração não é enviada
- Apagar a própria conta: o front chama `/users`, mas a rota da API é `/user/`
- Login: o link "Esqueceu a senha?" não leva a lugar nenhum

## Backend Repository

[Backend Repository](https://github.com/edsuuu/api_contas_valorant)

# Download repository
```bash
git clone https://github.com/edsuuu/AccontsValorant.git
cd AccontsValorant
npm install
```

## Endereço da API

O endereço fica na variável `VITE_API_URL`, no arquivo `.env`, e termina em `/api`:

```bash
cp .env.example .env
npm run dev
```

- Em desenvolvimento, sem a variável, o app usa `http://localhost:3001/api`. Para combinar, rode a API com `PORT=3001`.
- `npm run build` exige a variável e para com um aviso se ela não existir. O endereço entra no build: para trocar, compile de novo.

## Autores

- [João Victor](https://github.com/joaosouzaa01)
- [edsuuu](https://github.com/edsuuu)
