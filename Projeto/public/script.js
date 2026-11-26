

let produtos = [];
let carrinho = [];

// BUSCAR PRODUTOS NO BANCO
async function carregarProdutos() {

    const select = document.getElementById("produto");

    try {
        const resposta = await fetch("/api/produtos");

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar os produtos.");
        }

        produtos = await resposta.json();

        select.innerHTML = '<option value="">Selecione um produto</option>';

        produtos.forEach(produto => {

            const option = document.createElement("option");

            option.value = produto.id;
            option.textContent =
                `${produto.nome} - R$ ${Number(produto.preco).toFixed(2)}`;

            select.appendChild(option);

        });

    } catch (erro) {

        console.log("Erro ao carregar produtos:", erro);

        select.innerHTML =
            '<option value="">Erro ao carregar produtos</option>';
    }
}


// ADICIONAR PRODUTO AO CARRINHO
function adicionarProduto() {

    const id = Number(document.getElementById("produto").value);

    const quantidade = Number(
        document.getElementById("quantidade").value
    );

    const produto = produtos.find(p => p.id === id);

    if (!produto || !Number.isInteger(quantidade) || quantidade <= 0) {
        alert("Selecione um produto e uma quantidade válida.");
        return;
    }

    const existente = carrinho.find(p => p.id_produto === id);

    if (existente) {

        existente.quantidade += quantidade;

    } else {

        carrinho.push({
            id_produto: id,
            nome: produto.nome,
            preco: Number(produto.preco),
            quantidade: quantidade
        });

    }

    atualizarCarrinho();
}


// ATUALIZAR LISTA E TOTAL
function atualizarCarrinho() {

    const lista = document.getElementById("lista");

    lista.innerHTML = "";

    let total = 0;

    carrinho.forEach(item => {

        const subtotal = item.preco * item.quantidade;

        total += subtotal;

        const li = document.createElement("li");

        li.textContent =
            `${item.nome} x ${item.quantidade} = R$ ${subtotal.toFixed(2)}`;

        lista.appendChild(li);

    });

    document.getElementById("total").textContent =
        total.toFixed(2);
}


// ENVIAR PEDIDO PARA O SERVIDOR
async function finalizarPedido() {

    const numero_mesa = Number(
        document.getElementById("mesa").value
    );

    const id_usuario = Number(
        document.getElementById("usuario").value
    );

    if (
        !Number.isInteger(numero_mesa) ||
        numero_mesa <= 0 ||
        !Number.isInteger(id_usuario) ||
        id_usuario <= 0 ||
        carrinho.length === 0
    ) {
        alert("Preencha os dados e adicione produtos.");
        return;
    }

    const pedido = {
        numero_mesa,
        id_usuario,

        produtos: carrinho.map(item => ({
            id_produto: item.id_produto,
            quantidade: item.quantidade
        }))
    };

    try {

        const resposta = await fetch("/api/pedidos", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(pedido)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.erro || "Erro ao cadastrar pedido.");
        }

        document.getElementById("mensagem").textContent =
            `Pedido ${resultado.id_pedido} cadastrado com sucesso!`;

        carrinho = [];

        atualizarCarrinho();

    } catch (erro) {

        alert("Erro: " + erro.message);

    }
}


// CARREGAR PRODUTOS AO ABRIR A PÁGINA
carregarProdutos();
