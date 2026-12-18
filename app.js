import { firebaseConfig, emailsPermitidos } from "./firebase-config.js";

const FB = "https://www.gstatic.com/firebasejs/12.19.0";
const MODO_DEMO = !firebaseConfig.apiKey || firebaseConfig.apiKey === "COLE_AQUI";

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const isoData = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const NOMES_DIA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

let mesAtual = new Date(); mesAtual.setDate(1);
let aulas = [];          // aulas do intervalo visível
let cancelarEscuta = null;
let aulaEditando = null; // id da aula aberta no formulário, ou null
let store;               // camada de dados (demo ou Firebase)

/* ---------- Camada de dados ---------- */

function storeDemo() {
  const CHAVE = "aulas-demo";
  const ler = () => JSON.parse(localStorage.getItem(CHAVE) || "[]");
  const ouvintes = new Set();
  const gravar = (lista) => { localStorage.setItem(CHAVE, JSON.stringify(lista)); ouvintes.forEach((f) => f()); };
  return {
    usuario: "modo demo",
    escutar(inicio, fim, cb) {
      const f = () => cb(ler().filter((a) => a.data >= inicio && a.data <= fim));
      ouvintes.add(f); f();
      return () => ouvintes.delete(f);
    },
    async criar(dados) { gravar([...ler(), { ...dados, id: crypto.randomUUID() }]); },
    async atualizar(id, dados) { gravar(ler().map((a) => (a.id === id ? { ...a, ...dados } : a))); },
    async excluir(id) { gravar(ler().filter((a) => a.id !== id)); },
    async sair() {},
  };
}

async function storeFirebase(user, fs, auth) {
  const { getFirestore, collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } = fs;
  const db = getFirestore();
  const col = collection(db, "aulas");
  return {
    usuario: user.email,
    escutar(inicio, fim, cb, erro) {
      const q = query(col, where("data", ">=", inicio), where("data", "<=", fim));
      return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), erro);
    },
    criar: (dados) => addDoc(col, { ...dados, criadoPor: user.email, atualizadoEm: serverTimestamp() }),
    atualizar: (id, dados) => updateDoc(doc(db, "aulas", id), { ...dados, atualizadoPor: user.email, atualizadoEm: serverTimestamp() }),
    excluir: (id) => deleteDoc(doc(db, "aulas", id)),
    sair: () => auth.signOut(auth.getAuth()),
  };
}

/* ---------- Inicialização ---------- */

async function iniciar() {
  if (MODO_DEMO) {
    store = storeDemo();
    $("aviso-demo").hidden = false;
    $("btn-sair").hidden = true;
    mostrarCalendario();
    return;
  }

  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(`${FB}/firebase-app.js`),
    import(`${FB}/firebase-auth.js`),
    import(`${FB}/firebase-firestore.js`),
  ]);
  initializeApp(firebaseConfig);
  const a = auth.getAuth();

  $("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("login-erro").textContent = "";
    try {
      await auth.signInWithEmailAndPassword(a, $("login-email").value.trim(), $("login-senha").value);
    } catch (err) {
      $("login-erro").textContent = "E-mail ou senha incorretos.";
      console.warn(err);
    }
  });

  auth.onAuthStateChanged(a, async (user) => {
    if (cancelarEscuta) { cancelarEscuta(); cancelarEscuta = null; }
    if (!user) {
      $("tela-cal").hidden = true;
      $("tela-login").hidden = false;
      return;
    }
    const permitidos = emailsPermitidos.map((e) => e.toLowerCase());
    if (!permitidos.includes((user.email || "").toLowerCase())) {
      await auth.signOut(a);
      $("login-erro").textContent = "Este e-mail não tem acesso ao calendário.";
      return;
    }
    store = await storeFirebase(user, fs, auth);
    mostrarCalendario();
  });
}

function mostrarCalendario() {
  $("tela-login").hidden = true;
  $("tela-cal").hidden = false;
  $("usuario").textContent = store.usuario;
  carregarMes();
}

/* ---------- Calendário ---------- */

function intervaloGrade() {
  const inicio = new Date(mesAtual);
  inicio.setDate(1 - inicio.getDay()); // volta até o domingo
  const fim = new Date(inicio);
  fim.setDate(inicio.getDate() + 41);  // 6 semanas
  return [inicio, fim];
}

function carregarMes() {
  if (cancelarEscuta) cancelarEscuta();
  const [inicio, fim] = intervaloGrade();
  aulas = [];
  desenhar();
  cancelarEscuta = store.escutar(isoData(inicio), isoData(fim), (lista) => {
    aulas = lista.sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora));
    desenhar();
  }, (err) => {
    console.error(err);
    alertaErro("Sem permissão para ler o calendário. Confira as regras do Firestore.");
  });
}

function alertaErro(msg) {
  const p = $("aviso-demo");
  p.textContent = msg; p.hidden = false;
}

function desenhar() {
  const mes = mesAtual.toLocaleDateString("pt-BR", { month: "long" });
  $("titulo-mes").textContent = `${mes[0].toUpperCase()}${mes.slice(1)} ${mesAtual.getFullYear()}`;

  const [inicio] = intervaloGrade();
  const hoje = isoData(new Date());
  const porDia = new Map();
  for (const a of aulas) {
    if (!porDia.has(a.data)) porDia.set(a.data, []);
    porDia.get(a.data).push(a);
  }

  const grade = $("grade");
  grade.replaceChildren();
  for (let i = 0; i < 42; i++) {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    const chave = isoData(d);
    const doDia = porDia.get(chave) || [];

    const cel = document.createElement("div");
    cel.className = "dia";
    if (d.getMonth() !== mesAtual.getMonth()) cel.classList.add("fora");
    if (chave === hoje) cel.classList.add("hoje");
    if (!doDia.length) cel.classList.add("vazio");
    cel.title = "Clique para marcar uma aula neste dia";
    cel.addEventListener("click", () => abrirForm(null, chave));

    const num = document.createElement("div");
    num.className = "num";
    num.textContent = d.getDate();
    const ds = document.createElement("span");
    ds.className = "dia-semana";
    ds.textContent = NOMES_DIA[d.getDay()];
    num.append(ds);
    cel.append(num);

    for (const a of doDia) cel.append(chipAula(a));
    grade.append(cel);
  }

  // Resumo do mês visível
  const doMes = aulas.filter((a) => a.data.slice(0, 7) === isoData(mesAtual).slice(0, 7));
  const pend = doMes.filter((a) => !a.pago).length;
  $("resumo").textContent = doMes.length
    ? `${doMes.length} aula(s) no mês · ${pend} não paga(s)`
    : "";
}

function chipAula(a) {
  const el = document.createElement("div");
  el.className = "aula" + (a.pago ? " pago" : "");
  el.title = [
    `${a.hora} · ${a.aluno} · ${a.materia}`,
    a.professor && `Professor: ${a.professor}`,
    (a.responsavel || a.contato) && `Responsável: ${[a.responsavel, a.contato].filter(Boolean).join(" · ")}`,
    a.ementa && `\n${a.ementa}`,
  ].filter(Boolean).join("\n");
  el.addEventListener("click", (e) => { e.stopPropagation(); abrirForm(a); });

  const txt = document.createElement("span");
  txt.className = "txt";
  const h = document.createElement("span"); h.className = "hora"; h.textContent = a.hora + " ";
  const al = document.createTextNode(a.aluno);
  const pr = document.createElement("span"); pr.className = "prof";
  pr.textContent = a.professor ? ` · ${a.professor}` : "";
  const m = document.createElement("span"); m.className = "mat"; m.textContent = a.materia;
  txt.append(h, al, pr, m);

  // Flag pago / não pago: alterna com um clique, direto no calendário.
  const flag = document.createElement("button");
  flag.type = "button";
  flag.className = "flag " + (a.pago ? "pago" : "pend");
  flag.textContent = a.pago ? "Pago" : "Não pago";
  flag.title = a.pago ? "Clique para marcar como não pago" : "Clique para marcar como pago";
  flag.addEventListener("click", async (e) => {
    e.stopPropagation();
    flag.disabled = true;
    try { await store.atualizar(a.id, { pago: !a.pago }); }
    catch (err) { console.error(err); flag.disabled = false; }
  });

  el.append(txt, flag);
  return el;
}

/* ---------- Formulário ---------- */

function abrirForm(aula, data) {
  aulaEditando = aula ? aula.id : null;
  $("dlg-titulo").textContent = aula ? "Editar aula" : "Nova aula";
  $("btn-excluir").hidden = !aula;
  $("aula-erro").textContent = "";
  $("f-aluno").value = aula?.aluno ?? "";
  $("f-data").value = aula?.data ?? data ?? isoData(new Date());
  $("f-hora").value = aula?.hora ?? "";
  $("f-duracao").value = aula?.duracao ?? 60;
  $("f-materia").value = aula?.materia ?? "";
  $("f-ementa").value = aula?.ementa ?? "";
  $("f-pago").checked = aula?.pago ?? false;
  $("f-professor").value = aula?.professor ?? "";
  $("f-responsavel").value = aula?.responsavel ?? "";
  $("f-contato").value = aula?.contato ?? "";

  // Sugestões de alunos já cadastrados (preenchem responsável e contato)
  $("lista-alunos").replaceChildren(...[...new Set(aulas.map((x) => x.aluno).filter(Boolean))].map((n) => {
    const o = document.createElement("option"); o.value = n; return o;
  }));

  // Sugestões de matérias já usadas
  const dl = $("lista-materias");
  dl.replaceChildren(...[...new Set(aulas.map((x) => x.materia).filter(Boolean))].map((m) => {
    const o = document.createElement("option"); o.value = m; return o;
  }));

  $("dlg-aula").showModal();
  $("f-aluno").focus();
}

$("form-aula").addEventListener("submit", async (e) => {
  e.preventDefault();
  const dados = {
    aluno: $("f-aluno").value.trim(),
    data: $("f-data").value,
    hora: $("f-hora").value,
    duracao: Number($("f-duracao").value) || 60,
    materia: $("f-materia").value.trim(),
    ementa: $("f-ementa").value.trim(),
    pago: $("f-pago").checked,
    professor: $("f-professor").value,
    responsavel: $("f-responsavel").value.trim(),
    contato: $("f-contato").value.trim(),
  };
  try {
    if (aulaEditando) await store.atualizar(aulaEditando, dados);
    else await store.criar(dados);
    $("dlg-aula").close();
    // Se a aula foi marcada em outro mês, pula para ele
    const [y, m] = dados.data.split("-").map(Number);
    if (y !== mesAtual.getFullYear() || m - 1 !== mesAtual.getMonth()) {
      mesAtual = new Date(y, m - 1, 1); carregarMes();
    }
  } catch (err) {
    console.error(err);
    $("aula-erro").textContent = "Não foi possível salvar. Tente de novo.";
  }
});

// Ao escolher um aluno já conhecido, completa responsável e contato se estiverem vazios.
$("f-aluno").addEventListener("change", () => {
  const nome = $("f-aluno").value.trim().toLowerCase();
  const ultima = [...aulas].reverse().find((x) => (x.aluno || "").toLowerCase() === nome);
  if (!ultima) return;
  if (!$("f-responsavel").value) $("f-responsavel").value = ultima.responsavel || "";
  if (!$("f-contato").value) $("f-contato").value = ultima.contato || "";
  if (!$("f-professor").value) $("f-professor").value = ultima.professor || "";
});

$("btn-cancelar").addEventListener("click", () => $("dlg-aula").close());
$("btn-excluir").addEventListener("click", async () => {
  if (!aulaEditando) return;
  if (!confirm("Excluir esta aula?")) return;
  try { await store.excluir(aulaEditando); $("dlg-aula").close(); }
  catch (err) { console.error(err); $("aula-erro").textContent = "Não foi possível excluir."; }
});

/* ---------- Navegação ---------- */

const mudarMes = (delta) => { mesAtual = new Date(mesAtual.getFullYear(), mesAtual.getMonth() + delta, 1); carregarMes(); };
$("btn-ant").addEventListener("click", () => mudarMes(-1));
$("btn-prox").addEventListener("click", () => mudarMes(1));
$("btn-hoje").addEventListener("click", () => { const h = new Date(); mesAtual = new Date(h.getFullYear(), h.getMonth(), 1); carregarMes(); });
$("btn-nova").addEventListener("click", () => abrirForm(null));
$("btn-sair").addEventListener("click", () => store.sair());

iniciar().catch((err) => {
  console.error(err);
  document.body.textContent = "Erro ao carregar o site. Veja o console do navegador.";
});
