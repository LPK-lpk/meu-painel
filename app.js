// Monta a tela a partir do que está em dados.js.

let categoriaEscolhida = "Todos";

function hoje() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mes + "-" + dia;
}

function dataBR(texto) {
  return texto.split("-").reverse().join("/");
}

function criar(tag, texto) {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  return elemento;
}

// Aviso com data vencida não aparece.
function avisosValidos() {
  return PAINEL.avisos.filter(a => !a.validoAte || a.validoAte >= hoje());
}

function mostrarFiltros() {
  const filtros = document.getElementById("filtros");
  filtros.textContent = "";
  const categorias = ["Todos", ...new Set(avisosValidos().map(a => a.categoria))];
  categorias.forEach(nome => {
    const botao = criar("button", nome);
    if (nome === categoriaEscolhida) botao.className = "ativo";
    botao.onclick = () => {
      categoriaEscolhida = nome;
      mostrarFiltros();
      mostrarAvisos();
    };
    filtros.appendChild(botao);
  });
}

function mostrarAvisos() {
  const procurado = document.getElementById("busca").value.toLowerCase();
  const lista = document.getElementById("lista");
  lista.textContent = "";

  const encontrados = avisosValidos().filter(a =>
    (categoriaEscolhida === "Todos" || a.categoria === categoriaEscolhida) &&
    (a.titulo + " " + a.texto).toLowerCase().includes(procurado)
  );

  encontrados.forEach(a => {
    const cartao = document.createElement("article");
    cartao.appendChild(criar("h2", a.titulo));
    cartao.appendChild(criar("p", a.texto));
    const prazo = a.validoAte ? " · até " + dataBR(a.validoAte) : "";
    cartao.appendChild(criar("small", a.categoria + prazo));
    lista.appendChild(cartao);
  });

  document.getElementById("contagem").textContent =
    encontrados.length === 1 ? "1 aviso" : encontrados.length + " avisos";
}

document.title = PAINEL.titulo;
document.getElementById("titulo").textContent = PAINEL.titulo;
document.getElementById("subtitulo").textContent = PAINEL.subtitulo;
document.getElementById("busca").oninput = mostrarAvisos;
mostrarFiltros();
mostrarAvisos();

// Busca os avisos na planilha (pelo Apps Script).
async function carregarDaPlanilha() {
  const contagem = document.getElementById("contagem");
  document.getElementById("lista").textContent = "";
  contagem.textContent = "Carregando a planilha...";
  try {
    const resposta = await fetch(PAINEL.enderecoPlanilha);
    const dados = await resposta.json();
    PAINEL.avisos = dados.avisos;
    mostrarFiltros();
    mostrarAvisos();
  } catch (erro) {
    mostrarAvisos();
    contagem.textContent += " · sem acesso à planilha (mostrando os exemplos)";
  }
}

// Sem endereço em dados.js, o painel funciona como antes.
if (PAINEL.enderecoPlanilha) carregarDaPlanilha();
