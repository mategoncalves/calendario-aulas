# Calendário de Aulas

Site de uma página só: um calendário mensal onde Mateus e Abraão marcam aulas particulares.
Cada aula tem aluno, professor, responsável e contato, data, horário, duração, matéria, ementa e a flag **Pago / Não pago**,
que alterna com um clique direto no calendário.

- **Hospedagem:** GitHub Pages (grátis).
- **Login e banco de dados:** Firebase Authentication (e-mail e senha) + Cloud Firestore, no plano gratuito (Spark).
- **Quem entra:** só os dois e-mails listados em `firestore.rules`. Qualquer outra conta é recusada pelo próprio banco.

Enquanto `firebase-config.js` estiver com `COLE_AQUI`, o site roda em **modo demonstração**
(sem login, dados salvos só no navegador), útil para ver como fica.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html`, `style.css`, `app.js` | O site |
| `firebase-config.js` | Chaves do Firebase e lista de e-mails permitidos |
| `firestore.rules` | Regras de segurança do banco (quem pode ler/escrever) |
| `ementas.js` | Ementa base (BNCC) de Matemática, Física e Química por ano. É copiada para a coleção `ementas` do Firestore no primeiro login |

## Como publicar (uma vez só, ~15 minutos)

### 1. Firebase
1. Entre em <https://console.firebase.google.com> e clique em **Criar projeto** (pode desligar o Google Analytics).
2. **Authentication → Começar → Método de login → E-mail/senha → Ativar.**
3. **Authentication → Usuários → Adicionar usuário**: crie a conta do Mateus e a do Abraão (e-mail e senha).
4. **Authentication → Configurações → Ações do usuário**: desmarque **Ativar criação (inscrição)**, para ninguém criar conta pelo site.
5. **Firestore Database → Criar banco de dados** (modo produção, região `southamerica-east1`).
6. **Firestore → Regras**: cole o conteúdo de `firestore.rules`, troque os dois e-mails pelos reais e clique em **Publicar**.
7. **Configurações do projeto (engrenagem) → Seus apps → `</>` (Web)**: registre o app e copie `apiKey`, `authDomain`, `projectId` e `appId` para `firebase-config.js`. Troque também os e-mails ali.

> A `apiKey` do Firebase não é segredo: ela só identifica o projeto. Quem protege os dados são as regras do Firestore.

### 2. GitHub Pages
1. Crie um repositório no GitHub (pode ser privado se sua conta tiver Pages para privados; senão, público, já que não há dados no código).
2. Envie estes arquivos para a branch `main`.
3. **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save.**
4. Em 1 ou 2 minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
5. No Firebase, **Authentication → Configurações → Domínios autorizados → Adicionar domínio**: `SEU-USUARIO.github.io`.

Pronto: os dois entram com e-mail e senha e veem o mesmo calendário, que atualiza em tempo real.

## Uso
- **Marcar aula:** clique num dia (ou em **+ Nova aula**).
- **Editar / excluir:** clique na aula.
- **Pago / Não pago:** clique na etiqueta da própria aula.
- **Resumo do mês:** o painel ao lado mostra, por professor, aulas, horas, valor total (aula + deslocamento), recebido e a receber.
- **Ementa:** escolha a matéria e o ano do aluno e marque os conteúdos. Em **Outra** (ensino superior) a ementa vira texto livre.
- **Horário:** de meia em meia hora. **Duração:** 1 ou 2 horas.
- No celular o mês vira uma lista com só os dias que têm aula.
