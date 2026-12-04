// ===== 1. DADOS =====
// "contem" lista o que pode ser barrado por uma restrição
const receitas = [
  { nome: "Panqueca de banana", emoji: "🥞", refeicao: "cafe", tempo: 15,
    ingredientes: ["Banana", "Ovo", "Aveia"], contem: ["ovo", "gluten"],
    preparo: "Amasse a banana, misture o ovo e a aveia e doure dos dois lados em frigideira antiaderente." },
  { nome: "Vitamina verde", emoji: "🥤", refeicao: "cafe", tempo: 5,
    ingredientes: ["Banana", "Maçã", "Couve"], contem: [],
    preparo: "Bata a banana, a maçã e a couve com água gelada." },
  { nome: "Omelete de legumes", emoji: "🍳", refeicao: "cafe", tempo: 10,
    ingredientes: ["Ovo", "Tomate", "Espinafre"], contem: ["ovo"],
    preparo: "Bata os ovos, junte o tomate e o espinafre picados e cozinhe em fogo baixo." },
  { nome: "Frango com batata-doce", emoji: "🍗", refeicao: "principal", tempo: 40,
    ingredientes: ["Frango", "Batata-doce", "Brócolis"], contem: ["carne"],
    preparo: "Asse a batata-doce, grelhe o frango temperado e cozinhe o brócolis no vapor." },
  { nome: "Bowl de grão-de-bico", emoji: "🥙", refeicao: "principal", tempo: 20,
    ingredientes: ["Grão-de-bico", "Arroz integral", "Tomate", "Cenoura"], contem: [],
    preparo: "Monte a tigela com arroz, grão-de-bico cozido, tomate e cenoura ralada. Tempere com limão e azeite." },
  { nome: "Peixe com legumes", emoji: "🐟", refeicao: "principal", tempo: 30,
    ingredientes: ["Peixe", "Abobrinha", "Cenoura"], contem: ["carne"],
    preparo: "Coloque o peixe e os legumes fatiados em uma assadeira, tempere e asse até o peixe cozinhar." },
  { nome: "Iogurte com frutas", emoji: "🍓", refeicao: "lanche", tempo: 5,
    ingredientes: ["Iogurte", "Morango", "Castanhas"], contem: ["lactose", "castanhas"],
    preparo: "Em um pote, faça camadas de iogurte natural, morangos e castanhas picadas." },
  { nome: "Maçã com canela", emoji: "🍎", refeicao: "lanche", tempo: 5,
    ingredientes: ["Maçã"], contem: [],
    preparo: "Fatie a maçã, polvilhe canela e aqueça no micro-ondas até amaciar." }
];

const restricoes = {
  vegetariano: { rotulo: "Vegetariano", bloqueia: ["carne"] },
  vegano:      { rotulo: "Vegano",      bloqueia: ["carne", "ovo", "lactose"] },
  semLactose:  { rotulo: "Sem lactose", bloqueia: ["lactose"] },
  semGluten:   { rotulo: "Sem glúten",  bloqueia: ["gluten"] },
  semOvo:      { rotulo: "Sem ovo",     bloqueia: ["ovo"] },
  semCastanha: { rotulo: "Sem castanhas", bloqueia: ["castanhas"] }
};

const grupos = {
  "Frutas": ["Banana", "Maçã", "Morango"],
  "Legumes e verduras": ["Tomate", "Cenoura", "Abobrinha", "Brócolis", "Couve", "Espinafre"],
  "Proteínas": ["Frango", "Peixe", "Ovo", "Grão-de-bico", "Iogurte"],
  "Outros": ["Aveia", "Arroz integral", "Batata-doce", "Castanhas"]
};

// ===== 2. MONTAR OS FILTROS =====
const form = document.querySelector("#filtros");

function criarOpcao(grupo, valor, texto) {
  return `<label><input type="checkbox" name="${grupo}" value="${valor}"><span>${texto}</span></label>`;
}

document.querySelector("#restricoes").innerHTML = Object.entries(restricoes)
  .map(([chave, r]) => criarOpcao("restricao", chave, r.rotulo))
  .join("");

document.querySelector("#ingredientes").innerHTML = Object.entries(grupos)
  .map(([titulo, itens]) => `
    <fieldset>
      <legend>${titulo}</legend>
      <div class="opcoes">${itens.map(i => criarOpcao("ingrediente", i, i)).join("")}</div>
    </fieldset>`)
  .join("");

// ===== 3. FILTRAR =====
function marcados(nome) {
  return [...form.querySelectorAll(`input[name="${nome}"]:checked`)].map(i => i.value);
}

function filtrar() {
  const bloqueados = marcados("restricao").flatMap(r => restricoes[r].bloqueia);
  const escolhidos = marcados("ingrediente");
  const refeicao = document.querySelector("#refeicao").value;

  return receitas
    // restrição é regra obrigatória
    .filter(r => !r.contem.some(item => bloqueados.includes(item)))
    .filter(r => !refeicao || r.refeicao === refeicao)
    // conta quantos ingredientes escolhidos a receita usa
    .map(r => ({ ...r, combina: r.ingredientes.filter(i => escolhidos.includes(i)) }))
    .filter(r => escolhidos.length === 0 || r.combina.length > 0)
    // as que mais combinam aparecem primeiro
    .sort((a, b) => b.combina.length - a.combina.length);
}

// ===== 4. MOSTRAR NA TELA =====
const lista = document.querySelector("#receitas");

function mostrar() {
  const resultado = filtrar();

  document.querySelector("#contador").textContent = resultado.length
    ? `${resultado.length} sugestão(ões) para você`
    : "Nenhuma receita encontrada. Tente marcar outros ingredientes.";

  lista.innerHTML = resultado.map(r => `
    <article class="card">
      <div class="emoji">${r.emoji}</div>
      <h2>${r.nome}</h2>
      <p class="info">⏱️ ${r.tempo} min · ${r.ingredientes.join(", ")}</p>
      ${r.combina.length ? `<p class="combina">Você tem: ${r.combina.join(", ")}</p>` : ""}
      <button class="botao" data-nome="${r.nome}">Ver receita</button>
    </article>`).join("");
}

// ===== 5. EVENTOS =====
form.addEventListener("change", mostrar);
// o reset limpa os campos depois do evento, por isso o setTimeout
form.addEventListener("reset", () => setTimeout(mostrar));

lista.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-nome]");
  if (!botao) return;

  const receita = receitas.find(r => r.nome === botao.dataset.nome);
  document.querySelector("#d-nome").textContent = receita.nome;
  document.querySelector("#d-ingredientes").innerHTML =
    receita.ingredientes.map(i => `<li>${i}</li>`).join("");
  document.querySelector("#d-preparo").textContent = receita.preparo;
  document.querySelector("#detalhes").showModal();
});

mostrar();
