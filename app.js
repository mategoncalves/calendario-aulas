import { firebaseConfig, emailsPermitidos } from "./firebase-config.js?v=20261218e";
import { ANOS, MATERIAS, EMENTAS } from "./ementas.js?v=20261218e";

const FB = "https://www.gstatic.com/firebasejs/12.19.0";
const MODO_DEMO = !firebaseConfig.apiKey || firebaseConfig.apiKey === "COLE_AQUI";

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const isoData = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const NOMES_DIA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const brl = (v) => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
// Preço por hora vem da tabela de preços (Fundamental/Médio ou Superior).
// Cada aula guarda o preço/hora do momento em que foi salva (valorHora).
// Cortesia: a aula não tem custo nenhum.
let precos = { basico: 90, superior: 120 };
const horasAula = (a) => (Number(a.duracao) || 60) / 60;
const precoNivel = (a) => (a.ano ? precos.basico : precos.superior);
const valorHoraAula = (a) => (a.cortesia ? 0 : Number(a.valorHora ?? precoNivel(a)) || 0);
const valorAula = (a) => valorHoraAula(a) * horasAula(a);
const totalAula = (a) => (a.cortesia ? 0 : valorAula(a) + (Number(a.deslocamento) || 0));

let mesAtual = new Date(); mesAtual.setDate(1);
let aulas = [];          // aulas do intervalo visível
let cancelarEscuta = null;
let aulaEditando = null; // id da aula aberta no formulário, ou null
let store;               // camada de dados (demo ou Firebase)
let ementas = EMENTAS;   // { materia: { ano: { unidade: [tópicos] } } }, substituída pela do banco
const nomeAno = Object.fromEntries(ANOS);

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
    async carregarEmentas() { return EMENTAS; },
    async lerPrecos() { return JSON.parse(localStorage.getItem("precos-demo") || "null"); },
    async salvarPrecos(p) { localStorage.setItem("precos-demo", JSON.stringify(p)); },
  };
}

async function storeFirebase(user, fs, auth) {
  const { getFirestore, collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDocs, writeBatch, getDoc, setDoc } = fs;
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
    async lerPrecos() { const d = await getDoc(doc(db, "config", "precos")); return d.exists() ? d.data() : null; },
    salvarPrecos: (p) => setDoc(doc(db, "config", "precos"), { ...p, atualizadoPor: user.email, atualizadoEm: serverTimestamp() }),

    // Ementas ficam na coleção "ementas" (um documento por matéria e ano).
    // Se faltar algum documento, copia da ementa base (ementas.js).
    async carregarEmentas() {
      const colE = collection(db, "ementas");
      const snap = await getDocs(colE);
      const existentes = new Set(snap.docs.map((d) => d.id));
      const batch = writeBatch(db);
      let faltando = 0;
      for (const [materia, anos] of Object.entries(EMENTAS)) {
        for (const [ano, unidades] of Object.entries(anos)) {
          const id = idEmenta(materia, ano);
          if (existentes.has(id)) continue;
          batch.set(doc(db, "ementas", id), {
            materia, ano,
            unidades: Object.entries(unidades).map(([nome, topicos]) => ({ nome, topicos })),
          });
          faltando++;
        }
      }
      if (faltando) await batch.commit();
      const todos = faltando ? await getDocs(colE) : snap;
      const mapa = {};
      for (const d of todos.docs) {
        const e = d.data();
        (mapa[e.materia] ??= {})[e.ano] = Object.fromEntries(e.unidades.map((u) => [u.nome, u.topicos]));
      }
      return mapa;
    },
  };
}

const idEmenta = (materia, ano) =>
  `${materia.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()}_${ano}`;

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
  store.lerPrecos().then((p) => {
    if (p) precos = { basico: Number(p.basico) || 90, superior: Number(p.superior) || 120 };
    desenharPrecos(); desenhar();
  }).catch((err) => console.warn("Usando preços padrão:", err));
  desenharPrecos();
  store.carregarEmentas().then((m) => { if (m && Object.keys(m).length) ementas = m; })
    .catch((err) => console.warn("Usando ementa base:", err));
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
  const pend = doMes.filter((a) => !a.pago && !a.cortesia).length;
  $("resumo").textContent = doMes.length
    ? `${doMes.length} aula(s) no mês · ${pend} não paga(s)`
    : "";
  desenharLateral(doMes);
}

/* ---------- Painel lateral: total do mês por professor ---------- */

function desenharLateral(doMes) {
  const mes = mesAtual.toLocaleDateString("pt-BR", { month: "long" });
  $("lat-titulo").textContent = `Resumo de ${mes}`;

  const porProf = new Map();
  for (const a of doMes) {
    const k = a.professor || "Sem professor";
    const r = porProf.get(k) ?? { aluno: k, aulas: 0, minutos: 0, total: 0, pago: 0, deslocamento: 0, cortesias: 0, alunos: new Set() };
    r.aulas++;
    if (a.cortesia) r.cortesias++;
    r.alunos.add(a.aluno);
    r.minutos += Number(a.duracao) || 60;
    r.total += totalAula(a);
    if (!a.cortesia) r.deslocamento += Number(a.deslocamento) || 0;
    if (a.pago) r.pago += totalAula(a);
    porProf.set(k, r);
  }
  const linhas = [...porProf.values()].sort((x, y) => y.total - x.total || x.aluno.localeCompare(y.aluno));
  const total = linhas.reduce((s, r) => s + r.total, 0);
  const pago = linhas.reduce((s, r) => s + r.pago, 0);
  $("lat-total").textContent = brl(total);
  $("lat-recebido").textContent = brl(pago);
  $("lat-receber").textContent = brl(total - pago);
  const horas = doMes.reduce((s, a) => s + (Number(a.duracao) || 60), 0) / 60;
  $("lat-qtd").textContent = doMes.length
    ? `${doMes.length} aula${doMes.length > 1 ? "s" : ""} · ${horas.toLocaleString("pt-BR")} h · ${new Set(doMes.map((a) => a.aluno)).size} aluno(s)`
    : "Nenhuma aula neste mês.";

  $("lat-alunos").replaceChildren(...linhas.map((r) => {
    const li = document.createElement("li");
    const topo = document.createElement("div");
    topo.className = "lat-linha";
    const nome = document.createElement("strong"); nome.textContent = r.aluno;
    const val = document.createElement("strong"); val.textContent = brl(r.total);
    topo.append(nome, val);
    const det = document.createElement("div");
    det.className = "lat-det muted";
    const h = (r.minutos / 60).toLocaleString("pt-BR");
    det.textContent = `${r.aulas} aula${r.aulas > 1 ? "s" : ""} · ${h} h · ${r.alunos.size} aluno${r.alunos.size > 1 ? "s" : ""}` + (r.deslocamento ? ` · desloc. ${brl(r.deslocamento)}` : "") +
      (r.cortesias ? ` · ${r.cortesias} cortesia${r.cortesias > 1 ? "s" : ""}` : "");
    li.append(topo, det);
    const falta = r.total - r.pago;
    const st = document.createElement("div");
    st.className = "lat-status " + (falta > 0.004 ? "pend" : "ok");
    st.textContent = falta > 0.004 ? `${brl(falta)} a receber` : (r.total ? "Tudo pago" : "Sem valor a receber");
    li.append(st);
    return li;
  }));
}

function chipAula(a) {
  const el = document.createElement("div");
  el.className = "aula" + (a.cortesia ? " cortesia" : a.pago ? " pago" : "");
  el.title = [
    `${a.hora} · ${a.aluno} · ${a.materia}`,
    a.professor && `Professor: ${a.professor}`,
    (a.responsavel || a.contato) && `Responsável: ${[a.responsavel, a.contato].filter(Boolean).join(" · ")}`,
    a.ano && nomeAno[a.ano],
    a.cortesia ? "Cortesia (sem custo)"
      : `Valor: ${brl(valorHoraAula(a))}/h × ${horasAula(a)} h = ${brl(valorAula(a))}` + (a.deslocamento ? ` + deslocamento ${brl(Number(a.deslocamento))}` : "") + ` → total ${brl(totalAula(a))}`,
    a.topicos?.length && `\n${a.topicos.map((t) => "• " + t).join("\n")}`,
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

  if (a.cortesia) {
    const c = document.createElement("span");
    c.className = "flag cortesia";
    c.textContent = "Cortesia";
    el.append(txt, c);
    return el;
  }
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
  const horaInicial = aula?.hora ?? "14:00";
  $("f-duracao").value = String(aula?.duracao >= 120 ? 120 : 60);
  const conhecida = MATERIAS.includes(aula?.materia);
  $("f-materia").value = !aula ? "" : conhecida ? aula.materia : "Outra";
  $("f-materia-nome").value = aula && !conhecida ? (aula.materia === "Outra" ? "" : aula.materia) : "";
  $("f-ano").value = aula?.ano ?? "";
  $("f-ementa").value = aula?.ementa ?? "";
  desenharEmenta(aula?.topicos ?? []);
  atualizarPrecoForm();
  $("f-pago").checked = aula?.pago ?? false;
  $("f-cortesia").checked = aula?.cortesia ?? false;
  $("f-professor").value = aula?.professor ?? "";
  $("f-responsavel").value = aula?.responsavel ?? "";
  $("f-contato").value = aula?.contato ?? "";
  $("f-deslocamento").value = aula?.deslocamento ?? "";

  // Sugestões de alunos já cadastrados (preenchem responsável e contato)
  $("lista-alunos").replaceChildren(...[...new Set(aulas.map((x) => x.aluno).filter(Boolean))].map((n) => {
    const o = document.createElement("option"); o.value = n; return o;
  }));


  $("pop-roleta").hidden = true;
  $("btn-hora").setAttribute("aria-expanded", "false");
  $("f-hora").value = horaInicial;
  $("btn-hora").textContent = horaInicial;
  $("dlg-aula").showModal();
  $("f-aluno").focus();
}

$("form-aula").addEventListener("submit", async (e) => {
  e.preventDefault();
  fecharRoleta();
  const dados = {
    aluno: $("f-aluno").value.trim(),
    data: $("f-data").value,
    hora: $("f-hora").value,
    duracao: Number($("f-duracao").value) || 60,
    deslocamento: Number($("f-deslocamento").value) || 0,
    ...dadosMateria(),
    pago: $("f-cortesia").checked ? false : $("f-pago").checked,
    cortesia: $("f-cortesia").checked,
    professor: $("f-professor").value,
    responsavel: $("f-responsavel").value.trim(),
    contato: $("f-contato").value.trim(),
  };
  dados.valorHora = dados.cortesia ? 0 : precoNivel(dados);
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
  if (!$("f-deslocamento").value && ultima.deslocamento) $("f-deslocamento").value = ultima.deslocamento;
  if (!$("f-professor").value) $("f-professor").value = ultima.professor || "";
  if (!$("f-ano").value && ultima.ano) { $("f-ano").value = ultima.ano; desenharEmenta(marcadosAtuais()); }
});

/* ---------- Matéria, ano e ementa ---------- */

/* ---------- Roleta de horário ---------- */
const ITEM = 34;
const HORAS = Array.from({ length: 18 }, (_, i) => pad(6 + i)); // 06 a 23
const MINUTOS = ["00", "30"];

function montarRoleta(col, valores) {
  col.replaceChildren(...valores.map((v, i) => {
    const d = document.createElement("div");
    d.textContent = v;
    d.addEventListener("click", () => col.scrollTo({ top: i * ITEM, behavior: "smooth" }));
    return d;
  }));
  let t;
  col.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { if (!$("pop-roleta").hidden) lerRoleta(); }, 60); marcarRoleta(col); });
  col.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    col.scrollBy({ top: e.key === "ArrowDown" ? ITEM : -ITEM, behavior: "smooth" });
  });
}
const indiceRoleta = (col) => Math.max(0, Math.min(col.children.length - 1, Math.round(col.scrollTop / ITEM)));
function marcarRoleta(col) {
  const i = indiceRoleta(col);
  [...col.children].forEach((d, j) => d.classList.toggle("on", j === i));
}
function lerRoleta() {
  $("f-hora").value = `${HORAS[indiceRoleta($("r-hora"))]}:${MINUTOS[indiceRoleta($("r-min"))]}`;
  $("btn-hora").textContent = $("f-hora").value;
}
function definirRoleta(hora) {
  const [h, m] = (hora || "14:00").split(":");
  const ih = Math.max(0, HORAS.indexOf(h));
  const im = m === "30" ? 1 : 0;
  $("r-hora").scrollTop = ih * ITEM;
  $("r-min").scrollTop = im * ITEM;
  marcarRoleta($("r-hora")); marcarRoleta($("r-min"));
  $("f-hora").value = `${HORAS[ih]}:${MINUTOS[im]}`;
  $("btn-hora").textContent = $("f-hora").value;
}

// A roleta só aparece ao clicar no campo; ao escolher, volta ao campo normal.
function abrirRoleta() {
  $("pop-roleta").hidden = false;
  $("btn-hora").setAttribute("aria-expanded", "true");
  definirRoleta($("f-hora").value);
  $("r-hora").focus();
}
function fecharRoleta() {
  if ($("pop-roleta").hidden) return;
  lerRoleta();
  $("pop-roleta").hidden = true;
  $("btn-hora").setAttribute("aria-expanded", "false");
}
$("btn-hora").addEventListener("click", () => ($("pop-roleta").hidden ? abrirRoleta() : fecharRoleta()));
$("btn-hora-ok").addEventListener("click", fecharRoleta);
// Escolher o minuto (clicando) é o último passo: fecha a roleta
$("r-min").addEventListener("click", (e) => { if (e.target.parentElement === $("r-min")) setTimeout(fecharRoleta, 350); });
$("pop-roleta").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fecharRoleta(); $("btn-hora").focus(); }
});
document.addEventListener("pointerdown", (e) => {
  if (!$("pop-roleta").hidden && !e.target.closest(".campo-roleta")) fecharRoleta();
});
montarRoleta($("r-hora"), HORAS);
montarRoleta($("r-min"), MINUTOS);
$("f-ano").append(...ANOS.map(([v, n]) => new Option(n, v)));

function dadosMateria() {
  const materia = $("f-materia").value;
  if (materia === "Outra") {
    return { materia: $("f-materia-nome").value.trim() || "Outra", ano: "", topicos: [], ementa: $("f-ementa").value.trim() };
  }
  const temCaixas = !$("ementa-caixas").hidden;
  return {
    materia,
    ano: $("f-ano").value,
    topicos: temCaixas ? [...$("ementa-caixas").querySelectorAll("input:checked")].map((c) => c.value) : [],
    ementa: temCaixas ? "" : $("f-ementa").value.trim(),
  };
}

function desenharEmenta(marcados = []) {
  const materia = $("f-materia").value;
  const ano = $("f-ano").value;
  const outra = materia === "Outra";
  $("campo-ano").hidden = outra;
  $("f-ano").required = !outra;
  $("campo-materia-nome").hidden = !outra;
  $("f-materia-nome").required = outra;

  const caixas = $("ementa-caixas");
  const texto = $("f-ementa");
  const dica = $("ementa-dica");
  caixas.replaceChildren();
  $("ementa-contagem").textContent = "";

  if (outra) {
    caixas.hidden = true; texto.hidden = false; dica.hidden = true;
    return;
  }
  const unidades = ementas[materia]?.[ano];
  if (!materia || !ano) {
    caixas.hidden = true; texto.hidden = true; dica.hidden = false;
    dica.textContent = "Escolha a matéria e o ano para ver os conteúdos.";
    return;
  }
  if (!unidades) {
    caixas.hidden = true; texto.hidden = false; dica.hidden = false;
    dica.textContent = `Não há ementa de ${materia} para o ${nomeAno[ano]}. Descreva o conteúdo abaixo.`;
    return;
  }
  dica.hidden = true; texto.hidden = true; caixas.hidden = false;
  const sel = new Set(marcados);
  for (const [nome, topicos] of Object.entries(unidades)) {
    const bloco = document.createElement("div");
    bloco.className = "unidade";
    const h = document.createElement("h4");
    h.textContent = nome;
    bloco.append(h);
    for (const t of topicos) {
      const lab = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.value = t; cb.checked = sel.has(t);
      lab.append(cb, document.createTextNode(t));
      bloco.append(lab);
    }
    caixas.append(bloco);
  }
  // Tópicos marcados que não existem mais na ementa continuam aparecendo
  const extras = marcados.filter((t) => !Object.values(unidades).flat().includes(t));
  if (extras.length) {
    const bloco = document.createElement("div");
    bloco.className = "unidade";
    bloco.innerHTML = "<h4>Outros tópicos marcados</h4>";
    for (const t of extras) {
      const lab = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.value = t; cb.checked = true;
      lab.append(cb, document.createTextNode(t));
      bloco.append(lab);
    }
    caixas.append(bloco);
  }
  atualizarContagem();
}

function atualizarContagem() {
  const n = $("ementa-caixas").querySelectorAll("input:checked").length;
  $("ementa-contagem").textContent = n ? `(${n} selecionado${n > 1 ? "s" : ""})` : "";
}

$("ementa-caixas").addEventListener("change", atualizarContagem);
$("f-materia").addEventListener("change", () => desenharEmenta());
$("f-ano").addEventListener("change", () => desenharEmenta());
const marcadosAtuais = () => [...$("ementa-caixas").querySelectorAll("input:checked")].map((c) => c.value);

/* ---------- Valor da aula no formulário ---------- */

function atualizarPrecoForm() {
  const cort = $("f-cortesia").checked;
  $("f-pago").disabled = cort;
  if (cort) $("f-pago").checked = false;
  $("f-deslocamento").disabled = cort;
  const a = {
    ano: $("f-materia").value === "Outra" ? "" : $("f-ano").value,
    duracao: Number($("f-duracao").value) || 60,
    deslocamento: Number($("f-deslocamento").value) || 0,
    cortesia: cort,
  };
  if (cort) { $("f-preco").textContent = "Cortesia · R$ 0,00"; return; }
  if (!$("f-materia").value) { $("f-preco").textContent = "—"; return; }
  const ph = precoNivel(a);
  $("f-preco").textContent = `${brl(ph)}/h × ${horasAula(a)} h` + (a.deslocamento ? ` + ${brl(a.deslocamento)}` : "") + ` = ${brl(ph * horasAula(a) + a.deslocamento)}`;
}
["f-cortesia", "f-materia", "f-ano", "f-duracao", "f-deslocamento"].forEach((id) => {
  $(id).addEventListener("input", atualizarPrecoForm);
  $(id).addEventListener("change", atualizarPrecoForm);
});

/* ---------- Tabela de preços (painel lateral) ---------- */

function desenharPrecos() {
  $("p-basico-txt").textContent = `${brl(precos.basico)}/h`;
  $("p-superior-txt").textContent = `${brl(precos.superior)}/h`;
}
function editarPrecos(on) {
  for (const k of ["basico", "superior"]) {
    $(`p-${k}`).hidden = !on; $(`p-${k}-txt`).hidden = on;
    $(`p-${k}`).value = precos[k];
  }
  $("btn-precos-salvar").hidden = !on;
  $("btn-precos").textContent = on ? "Cancelar" : "Editar";
}
$("btn-precos").addEventListener("click", () => editarPrecos($("btn-precos-salvar").hidden));
$("form-precos").addEventListener("submit", async (e) => {
  e.preventDefault();
  const novo = { basico: Number($("p-basico").value) || 0, superior: Number($("p-superior").value) || 0 };
  try {
    await store.salvarPrecos(novo);
    precos = novo; desenharPrecos(); editarPrecos(false); desenhar();
  } catch (err) { console.error(err); alertaErro("Não foi possível salvar os preços."); }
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
