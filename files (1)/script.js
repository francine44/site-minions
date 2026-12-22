const perguntas = [
  { texto: "Qual fruta os Minions adoram?", opcoes: ["Maçã", "Banana", "Uva"], certa: "Banana" },
  { texto: "Quem é o chefe deles em Meu Malvado Favorito?", opcoes: ["Gru", "Vector", "Dr. Nefário"], certa: "Gru" },
  { texto: "Qual destes é um Minion?", opcoes: ["Agnes", "Kevin", "Lucy"], certa: "Kevin" }
];

const pergunta = document.getElementById("pergunta");
const opcoes = document.getElementById("opcoes");
const resultado = document.getElementById("resultado");
let atual = 0;
let pontos = 0;

function criarBotao(texto, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = texto;
  botao.addEventListener("click", aoClicar);
  opcoes.appendChild(botao);
}

function mostrar() {
  opcoes.innerHTML = "";

  if (atual === perguntas.length) {
    pergunta.textContent = `Você acertou ${pontos} de ${perguntas.length}.`;
    criarBotao("Jogar de novo", () => {
      atual = 0;
      pontos = 0;
      resultado.textContent = "";
      mostrar();
    });
    return;
  }

  const p = perguntas[atual];
  pergunta.textContent = p.texto;
  p.opcoes.forEach((opcao) => criarBotao(opcao, () => {
    const acertou = opcao === p.certa;
    if (acertou) {
      pontos++;
      festa();
    }
    resultado.textContent = acertou
      ? "Acertou!"
      : `Errou. A resposta certa era ${p.certa}.`;
    atual++;
    mostrar();
  }));
}

mostrar();

function festa() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 40; i++) {
    const c = document.createElement("i");
    c.className = "confete";
    c.style.background = ["#ff3d7f", "#2457ff", "#16c79a", "#fff"][i % 4];
    document.body.appendChild(c);
    const x = (Math.random() - 0.5) * innerWidth;
    const y = (Math.random() - 0.5) * innerHeight;
    c.animate(
      [{ transform: "none", opacity: 1 },
       { transform: `translate(${x}px, ${y}px) rotate(720deg)`, opacity: 0 }],
      { duration: 1200, easing: "ease-out" }
    ).onfinish = () => c.remove();
  }
}

// Cartões surgem ao rolar e inclinam com o mouse
const olho = new IntersectionObserver((itens) => {
  itens.forEach((item) => {
    if (item.isIntersecting) item.target.classList.add("visivel");
  });
});

document.querySelectorAll("section").forEach((secao) => {
  olho.observe(secao);
  secao.addEventListener("mousemove", (e) => {
    if (secao.id) return; // jogo e mural ficam parados
    const r = secao.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    secao.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  });
  secao.addEventListener("mouseleave", () => (secao.style.transform = ""));
});

// Jogo
const campo = document.getElementById("campo");
const placar = document.getElementById("placar");
const comecar = document.getElementById("comecar");

comecar.addEventListener("click", () => {
  let tempo = 20;
  let pegas = 0;
  comecar.disabled = true;

  const alvo = document.createElement("button");
  alvo.type = "button";
  alvo.className = "alvo";
  alvo.textContent = "🍌";
  alvo.setAttribute("aria-label", "Pegar banana");

  const mover = () => {
    alvo.style.left = `${Math.random() * 85}%`;
    alvo.style.top = `${Math.random() * 75}%`;
  };
  const atualizar = () => (placar.textContent = `Bananas: ${pegas}. Tempo: ${tempo}s`);

  alvo.addEventListener("click", () => {
    pegas++;
    mover();
    atualizar();
  });
  campo.replaceChildren(alvo);
  mover();
  atualizar();
  const pulo = setInterval(mover, 1000);

  const relogio = setInterval(() => {
    tempo--;
    atualizar();
    if (tempo === 0) {
      clearInterval(relogio);
      clearInterval(pulo);
      campo.replaceChildren();
      placar.textContent = `Fim! Você pegou ${pegas} bananas.`;
      comecar.disabled = false;
      if (pegas > 0) festa();
    }
  }, 1000);
});

// Mural (Supabase). Cole aqui os dados do seu projeto:
const SUPABASE_URL = "https://dccocufztespmgirxhzy.supabase.co";
const SUPABASE_KEY = "sb_publishable_P9HOKMyr2ME8Ol_Mixtg7A_Bk2qezaE";

const nome = document.getElementById("nome");
const texto = document.getElementById("texto");
const enviar = document.getElementById("enviar");
const lista = document.getElementById("recados");
const aviso = document.getElementById("aviso");
const endereco = `${SUPABASE_URL}/rest/v1/recados`;

async function listar() {
  try {
    const resposta = await fetch(`${endereco}?select=nome,texto&order=criado_em.desc&limit=50`, {
      headers: { apikey: SUPABASE_KEY }
    });
    if (!resposta.ok) throw new Error();
    const recados = await resposta.json();
    lista.replaceChildren(...recados.map((r) => {
      const li = document.createElement("li");
      li.textContent = `${r.nome}: ${r.texto}`;
      return li;
    }));
  } catch {
    aviso.textContent = "Não foi possível carregar os recados.";
  }
}

enviar.addEventListener("click", async () => {
  if (!texto.value.trim()) return texto.focus();
  enviar.disabled = true;
  try {
    const resposta = await fetch(endereco, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ nome: nome.value.trim() || "Fã", texto: texto.value.trim() })
    });
    if (!resposta.ok) throw new Error(`${resposta.status} ${await resposta.text()}`);
    texto.value = "";
    aviso.textContent = "Recado enviado! Ele aparece depois de aprovado.";
  } catch (erro) {
    console.error(erro);
    aviso.textContent = SUPABASE_URL.startsWith("COLE_")
      ? "Falta colar a URL e a chave do Supabase no script.js."
      : `Não foi possível enviar: ${erro.message}`;
  } finally {
    enviar.disabled = false;
  }
});

listar();