const API_BASE = "http://localhost:8080";

function irPara(pagina) {
  window.location.href = pagina;
}

function getUsuarioLogado() {
  try {
    return JSON.parse(localStorage.getItem("usuarioLogado"));
  } catch {
    return null;
  }
}

//cadastro
async function cadastrar() {
  const nome = document.getElementById("nome")?.value.trim();
  const sobrenome = document.getElementById("sobrenome")?.value.trim();
  const email = document.getElementById("email")?.value.trim();
  const senha = document.getElementById("senha")?.value.trim();
  const dataNascimento = document.getElementById("dataNascimento")?.value;
  const preferencia = document.getElementById("preferencia")?.value;

  if (!nome || !email || !senha) {
    alert("Preencha todos os campos obrigatórios!");
    return;
  }

  try {
    const resp = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        sobrenome,
        email,
        senha,
        dataNascimento,
        preferencia,
      }),
    });

    if (!resp.ok) {
      const erro = await resp.json().catch(() => ({}));
      console.error("Erro no backend (cadastro):", erro);
      alert(erro.error || "Erro ao cadastrar usuário!");
      return;
    }

    alert("✅ Cadastro realizado com sucesso!");
    irPara("interesses.html");
  } catch (error) {
    console.error("Erro de conexão (cadastro):", error);
    alert(
      "❌ Não foi possível conectar ao servidor. Verifique se o backend está rodando."
    );
  }
}

//login
async function login() {
  const email = document.getElementById("email")?.value.trim();
  const senha = document.getElementById("senha")?.value.trim();

  if (!email || !senha) {
    alert("Preencha e-mail e senha!");
    return;
  }

  try {
    const resp = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });

    if (!resp.ok) {
      const erro = await resp.json().catch(() => ({}));
      console.error("Erro login:", erro);
      alert(erro.error || "E-mail ou senha incorretos!");
      return;
    }

    const usuario = await resp.json();
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));
    alert(`Bem-vindo(a), ${usuario.nome}! 💘`);
    irPara("descobrir.html");
  } catch (error) {
    console.error("Erro ao conectar com o servidor (login):", error);
    alert(
      "❌ Não foi possível conectar ao servidor. Verifique se o backend está rodando."
    );
  }
}

//sair
function sair() {
  localStorage.removeItem("usuarioLogado");
  alert("Você saiu da sua conta 💔");
  irPara("index.html");
}

document.addEventListener("DOMContentLoaded", () => {
  //formulário de cadastro
  const formCadastro = document.getElementById("formCadastro");
  if (formCadastro) {
    formCadastro.addEventListener("submit", (e) => {
      e.preventDefault();
      cadastrar();
    });
  }

 
  const formLogin = document.getElementById("formLogin");
  if (formLogin) {
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      login();
    });
  }

  const interessesContainer = document.querySelector(".interesses-container");
  if (interessesContainer) {
    const botoes = interessesContainer.querySelectorAll(".interesse");
    botoes.forEach((btn) => {
      btn.addEventListener("click", () => btn.classList.toggle("ativo"));
    });

    const btnContinuar = document.getElementById("btnContinuar");
    if (btnContinuar) {
      btnContinuar.addEventListener("click", (ev) => {
        ev.preventDefault();
        const selecionados = Array.from(
          interessesContainer.querySelectorAll(".interesse.ativo")
        ).map((el) => el.textContent.trim());

        //salva no usuario logado (localStorage)
        const u = getUsuarioLogado() || {};
        u.interesses = selecionados;
        localStorage.setItem("usuarioLogado", JSON.stringify(u));

        irPara("descobrir.html");
      });
    }

    const btnPular = document.getElementById("btnPular");
    if (btnPular) {
      btnPular.addEventListener("click", (ev) => {
        ev.preventDefault();
        irPara("descobrir.html");
      });
    }
  }

  //descobrir (carregar perfis)
  const cardContainer = document.getElementById("cardContainer");
  if (cardContainer) {
    carregarPerfis(cardContainer).catch((err) => {
      console.error("Erro carregarPerfis:", err);
      cardContainer.innerHTML = "<p>Erro ao carregar perfis 😢</p>";
    });
  }

  //usuarios (grid)
  const userGrid = document.getElementById("userGrid");
  if (userGrid) {
    carregarUsuarios(userGrid).catch((err) => {
      console.error("Erro carregarUsuarios:", err);
      userGrid.innerHTML = "<p>Erro ao carregar usuários 😢</p>";
    });
  }

  // Conversas
  const listaConversas = document.getElementById("listaConversas");
  if (listaConversas) {
    carregarConversas(listaConversas).catch((err) => {
      console.error("Erro carregarConversas:", err);
      listaConversas.innerHTML = "<p>Erro ao carregar conversas 😢</p>";
    });
  }

  //Barra inferior: adiciona navegação via data-target quando existir
  document.querySelectorAll(".nav-btn").forEach((el) => {
    if (el.getAttribute("onclick")) return; // preserva onclick inline
    const target = el.dataset.target;
    if (target) el.addEventListener("click", () => irPara(target));
  });
});

//carregar perfis
async function carregarPerfis(container) {
  const usuario = getUsuarioLogado();
  if (!usuario || !usuario._id) {
    console.warn("Usuário não logado. Redirecionando para login.");
    irPara("login.html");
    return;
  }

  const resp = await fetch(`${API_BASE}/users/${usuario._id}`);
  if (!resp.ok) throw new Error("Erro ao buscar perfis no backend");
  const usuarios = await resp.json();
  const perfis = Array.isArray(usuarios) ? usuarios.filter(Boolean) : [];

  if (!perfis.length) {
    container.innerHTML = "<p>Nenhum perfil disponível no momento.</p>";
    return;
  }

  let index = 0;

  function mostrarPerfil(i) {
    const u = perfis[i];
    if (!u) return;
    container.innerHTML = `
      <div class="card" style="background-image:none; display:flex; align-items:center; justify-content:center; background: linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.6));">
        <div style="text-align:left; width:100%;">
          <div class="card-info">
            <h2>${u.nome} ${u.sobrenome || ""}</h2>
            <p>${u.email}</p>
            ${
              u.dataNascimento
                ? `<small>Nasceu em: ${u.dataNascimento}</small>`
                : ""
            }
          </div>
          <div style="margin-top:12px; display:flex; gap:24px; justify-content:center;">
            <button id="btnNoLocal" class="btn-action no">❌</button>
            <button id="btnLoveLocal" class="btn-action love">💖</button>
            <button id="btnLikeLocal" class="btn-action like">👍</button>
          </div>
        </div>
      </div>
    `;

    // ligar botões recém-criados
    const btnNoLocal = document.getElementById("btnNoLocal");
    const btnLoveLocal = document.getElementById("btnLoveLocal");
    const btnLikeLocal = document.getElementById("btnLikeLocal");

    btnNoLocal?.addEventListener("click", () => proximoPerfil());
    btnLikeLocal?.addEventListener("click", () => proximoPerfil());

    btnLoveLocal?.addEventListener("click", async () => {
      try {
        const respLike = await fetch(`${API_BASE}/like`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            curtidorId: usuario._id,
            curtidoId: u._id,
          }),
        });

        if (!respLike.ok) {
          const err = await respLike.json().catch(() => null);
          console.error("Erro ao curtir:", err);
          alert(err?.error || "Erro ao registrar curtida.");
          return;
        }

        const resultado = await respLike.json();

        if (resultado.match) {
          localStorage.setItem("ultimoMatch", JSON.stringify(u));
          alert("💘 É um MATCH!");
          irPara("match.html");
        } else {
          alert("Curtida registrada!");
          proximoPerfil();
        }
      } catch (error) {
        console.error("Erro ao enviar curtida:", error);
        alert("Erro ao curtir. Verifique servidor.");
      }
    });
  }

  function proximoPerfil() {
    index++;
    if (index >= perfis.length) {
      container.innerHTML = "<h3>Você viu todos os perfis por hoje 💘</h3>";
    } else {
      mostrarPerfil(index);
    }
  }

  window.proximoPerfil = proximoPerfil;
  mostrarPerfil(index);
}
//carregarusuarios
async function carregarUsuarios(container) {
  const usuario = getUsuarioLogado();
  if (!usuario || !usuario._id) return irPara("login.html");

  try {
    const resp = await fetch(`${API_BASE}/users/${usuario._id}`);
    if (!resp.ok) throw new Error("Erro ao buscar usuários");
    const usuarios = await resp.json();

    const grid =
      typeof container === "string"
        ? document.getElementById(container)
        : container;
    if (!grid) return;

    grid.innerHTML = ""; // limpa antes de renderizar

    if (!Array.isArray(usuarios) || usuarios.length === 0) {
      grid.innerHTML = "<p>Nenhum usuário encontrado.</p>";
      return;
    }

    //Filtra para NÃO mostrar o usuário logado
    const outrosUsuarios = usuarios.filter((u) => u && u._id !== usuario._id);

    if (outrosUsuarios.length === 0) {
      grid.innerHTML = "<p>Nenhum outro usuário encontrado 💔</p>";
      return;
    }

    grid.innerHTML = outrosUsuarios
      .map((u) => {
        const online = Math.random() > 0.5;
        const distancia = (Math.random() * 10 + 1).toFixed(1);
        const likes = Math.floor(Math.random() * 80) + 10;
        return `
          <div class="user-card">
            ${online ? '<div class="online-dot"></div>' : ""}
            <div style="height:100px; background:linear-gradient(135deg,#333,#111); display:flex; align-items:center; justify-content:center; color:#fff; font-size:1.4rem;">
              ${u.nome.charAt(0).toUpperCase() || "U"}
            </div>
            <div class="info">
              <h3>${u.nome} ${u.sobrenome || ""}</h3>
              <p>${distancia} km de distância</p>
              <div class="user-stats">👁️ ${likes}</div>
            </div>
          </div>
        `;
      })
      .join("");
  } catch (error) {
    console.error("Erro ao carregar usuários:", error);
    container.innerHTML = "<p>Erro ao carregar usuários 😢</p>";
  }
}

//conversas
async function carregarConversas(container) {
  const usuario = getUsuarioLogado();
  if (!usuario || !usuario._id) return irPara("login.html");

  try {
    const resp = await fetch(`${API_BASE}/matches/${usuario._id}`);
    if (!resp.ok) throw new Error("Erro ao buscar conversas");
    const matches = await resp.json();

    // Filtros
    const abaTodos = document.getElementById("filtroTodos");
    const abaVoceCurtiu = document.getElementById("filtroVoceCurtiu");
    const abaCurtiramVoce = document.getElementById("filtroCurtiramVoce");
    const abaMatch = document.getElementById("filtroMatch");

    function renderizar(lista) {
      if (!lista || lista.length === 0) {
        container.innerHTML = "<p>Nenhum resultado encontrado 💔</p>";
        return;
      }

      container.innerHTML = lista
        .map((m) => {
          const horario = `${String(
            Math.floor(Math.random() * 12) + 1
          ).padStart(2, "0")}:${String(Math.floor(Math.random() * 59)).padStart(
            2,
            "0"
          )} ${Math.random() > 0.5 ? "AM" : "PM"}`;
          const data = `${String(Math.floor(Math.random() * 28) + 1).padStart(
            2,
            "0"
          )}/10/2025`;

          return `
            <div class="conversa-item">
              <img src="" alt="${m.nome}">
              <div class="conversa-info">
                <h3>${m.nome} ${m.sobrenome || ""}</h3>
                <p>Vocês deram match 💘</p>
              </div>
              <span class="horario">${horario}<br>${data}</span>
            </div>`;
        })
        .join("");
    }

    // Exibe os matches
    renderizar(matches);

    // Ações dos filtros
    abaTodos?.addEventListener("click", () => renderizar(matches));
    abaMatch?.addEventListener("click", () => renderizar(matches));

    // Futuramente: se quiser separar “curtiu” e “curtiram”, basta ter endpoints próprios.
    abaVoceCurtiu?.addEventListener("click", () => {
      const voceCurtiu = matches.filter((m) => m.tipo === "curtiu");
      renderizar(voceCurtiu);
    });

    abaCurtiramVoce?.addEventListener("click", () => {
      const curtiramVoce = matches.filter((m) => m.tipo === "curtiram");
      renderizar(curtiramVoce);
    });
  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Erro ao carregar conversas 😢</p>";
  }
}

window.abrirConversa = function (id, nome) {
  localStorage.setItem("conversaAtiva", JSON.stringify({ id, nome }));
  irPara("conversas.html");
};

//match page rendering
document.addEventListener("DOMContentLoaded", () => {
  const matchPageEl = document.querySelector(".match-page");
  if (matchPageEl) {
    const ultimo = JSON.parse(localStorage.getItem("ultimoMatch") || "null");
    if (ultimo) {
      const h1 = matchPageEl.querySelector("h1");
      if (h1) h1.textContent = `🎉 É um MATCH com ${ultimo.nome}!`;
      const p = matchPageEl.querySelector("p");
      if (p)
        p.textContent = `Vocês se curtiram mutuamente 💕 (${ultimo.email})`;
    }
  }

  // caso páginas que requerem carregamento não tenham sido inicializadas antes
  const listaConversas = document.getElementById("listaConversas");
  if (listaConversas) {
    carregarConversas(listaConversas).catch((err) => {
      console.error(err);
      listaConversas.innerHTML = "<p>Erro ao carregar conversas.</p>";
    });
  }

  const userGrid = document.getElementById("userGrid");
  if (userGrid) {
    carregarUsuarios(userGrid).catch((err) => {
      console.error(err);
      userGrid.innerHTML = "<p>Erro ao carregar usuários.</p>";
    });
  }
});
