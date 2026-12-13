const formulario = document.getElementById("formulario");

formulario.addEventListener("submit", async (event) => {

    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const cpf = document.getElementById("cpf").value;
    const cargo = document.getElementById("cargo").value;
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    console.log({
    nome,
    cpf,
    cargo,
    email,
    senha
});

    const resposta = await fetch("/api/usuarios", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nome,
            cpf,
            cargo,
            email,
            senha
        })
    });

    const resultado = await resposta.json();
    console.log(resultado.mensagem);
});