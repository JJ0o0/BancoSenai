const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const login = document.getElementById("login").value;
    const senha = document.getElementById("senha").value;

    loginError.textContent = "";

    try {
        const response = await fetch(`${API_URL}/Auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                login: login,
                senha: senha
            })
        });

        console.log("Status:", response.status);

        const data = await response.json();

        console.log("Resposta:", data);

        if (!response.ok) {
            loginError.textContent =
                data.message ??
                data.mensagem ??
                "Login ou senha inválidos.";
            return;
        }

        localStorage.setItem("token", data.token);

        console.log("Token salvo:", localStorage.getItem("token"));

        window.location.href = "index.html";

    } catch (error) {
        console.error("Erro:", error);

        loginError.textContent =
            "Não foi possível conectar à API.";
    }
});