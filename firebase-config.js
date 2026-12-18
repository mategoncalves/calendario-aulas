// Configuração do Firebase.
// Enquanto apiKey for "COLE_AQUI", o site roda em MODO DEMO:
// sem login, e as aulas ficam salvas só neste navegador (localStorage).
// Depois de criar o projeto no Firebase, cole aqui os valores de
// Console do Firebase > Configurações do projeto > Seus apps > App da Web.
export const firebaseConfig = {
  apiKey: "AIzaSyDH4QE-HtB0GTe9aJ4XoGDncMuebqPLoFU",
  authDomain: "calendario-aulas-4b7ee.firebaseapp.com",
  projectId: "calendario-aulas-4b7ee",
  appId: "1:1099089971511:web:262fc5d57df7b11f5532b2",
};

// Apenas estes e-mails conseguem ver e editar o calendário.
// (A regra de verdade está em firestore.rules; esta lista só melhora a mensagem de erro.)
export const emailsPermitidos = [
  "mategoncalves@gmail.com",
  "EMAIL_DO_ABRAAO@exemplo.com",
];
