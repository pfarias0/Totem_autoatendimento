const form = document.getElementById("formLogin");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const login = document.getElementById("login").value;
    const senha = document.getElementById("senha").value;

    try {
        const resposta = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                login: login,
                senha: senha
            })
        });

        const dados = await resposta.json();

        document.getElementById("mensagem").textContent = dados.mensagem;

        if (resposta.ok) {
            window.location.href = "/admin.html";
        }

    } catch (erro) {
        console.log(erro);
    }
});