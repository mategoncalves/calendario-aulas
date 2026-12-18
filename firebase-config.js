// Configuração do Firebase.
// Enquanto apiKey for "COLE_AQUI", o site roda em MODO DEMO:
// sem login, e as aulas ficam salvas só neste navegador (localStorage).
// Depois de criar o projeto no Firebase, cole aqui os valores de
// Console do Firebase > Configurações do projeto > Seus apps > App da Web.
export const firebaseConfig = {
  apiKey: "COLE_AQUI",
  authDomain: "SEU-PROJETO.firebaseapp.com",
  projectId: "SEU-PROJETO",
  appId: "COLE_AQUI",
};

// Apenas estes e-mails conseguem ver e editar o calendário.
// (A regra de verdade está em firestore.rules; esta lista só melhora a mensagem de erro.)
export const emailsPermitidos = [
  "EMAIL_DO_MATEUS@exemplo.com",
  "EMAIL_DO_ABRAAO@exemplo.com",
];
