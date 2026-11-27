const STORAGE_KEY = 'produtos_db';
const PASTA_IMAGENS = 'imagens/';
const IMAGENS_PERMITIDAS = ['agua', 'shampo', 'bolacha', 'beats', 'pao'];
const EXTENSOES = ['.jpg', '.jpeg', '.png', '.webp'];

const telaCadastro = document.getElementById('telaCadastro');
const telaListagem = document.getElementById('telaListagem');
const telaAlteracao = document.getElementById('telaAlteracao');
const telaExclusao = document.getElementById('telaExclusao');

const formCadastro = document.getElementById('formCadastro');
const cadCodigo = document.getElementById('cadCodigo');
const cadNome = document.getElementById('cadNome');
const cadDescricao = document.getElementById('cadDescricao');
const cadPreco = document.getElementById('cadPreco');
const cadFoto = document.getElementById('cadFoto');
const imgPreviewCad = document.getElementById('imgPreviewCad');
const btnCancelarCad = document.getElementById('btnCancelarCad');

const tbodyProdutos = document.getElementById('tbodyProdutos');
const btnIrParaCadastro = document.getElementById('btnIrParaCadastro');

const formAlteracao = document.getElementById('formAlteracao');
const altCodigoTexto = document.getElementById('altCodigoTexto');
const altNome = document.getElementById('altNome');
const altDescricao = document.getElementById('altDescricao');
const altPreco = document.getElementById('altPreco');
const altFoto = document.getElementById('altFoto');
const imgPreviewAlt = document.getElementById('imgPreviewAlt');
const btnCancelarAlt = document.getElementById('btnCancelarAlt');

const excCodigo = document.getElementById('excCodigo');
const excNome = document.getElementById('excNome');
const excDescricao = document.getElementById('excDescricao');
const excPreco = document.getElementById('excPreco');
const excFoto = document.getElementById('excFoto');
const btnConfirmarExclusao = document.getElementById('btnConfirmarExclusao');
const btnCancelarExclusao = document.getElementById('btnCancelarExclusao');

let produtoEmEdicaoCodigo = null;
let produtoEmExclusaoCodigo = null;

function gerarCodigoAleatorio() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 4; i++) {
        const index = Math.floor(Math.random() * caracteres.length);
        codigo += caracteres.charAt(index);
    }
    return codigo;
}

function getProdutos() {
    const dados = localStorage.getItem(STORAGE_KEY);
    return dados ? JSON.parse(dados) : [];
}

function saveProdutos(produtos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(produtos));
}

function navegarPara(tela) {
    telaCadastro.classList.add('hidden');
    telaListagem.classList.add('hidden');
    telaAlteracao.classList.add('hidden');
    telaExclusao.classList.add('hidden');

    tela.classList.remove('hidden');
}

function normalizarNomeFoto(foto) {
    return foto.trim().toLowerCase().replace(/^imagens\//i, '').replace(/\.(jpg|jpeg|png|webp)$/i, '');
}

function validarCampos(nome, descricao, preco, foto) {
    if (!nome.trim() || !descricao.trim() || !preco.trim() || !foto.trim()) {
        alert("Todos os campos devem ser preenchidos!");
        return false;
    }

    if (nome.trim().length < 5) {
        alert("O nome do produto deve ter no mínimo 5 caracteres.");
        return false;
    }

    const precoFormatado = preco.replace(',', '.');
    if (isNaN(precoFormatado) || Number(precoFormatado) <= 0) {
        alert("O campo preço deve aceitar apenas números.");
        return false;
    }

    if (foto.trim().length > 10) {
        alert("O campo foto pode ter no máximo 10 caracteres.");
        return false;
    }

    const baseFoto = normalizarNomeFoto(foto);
    if (!IMAGENS_PERMITIDAS.includes(baseFoto)) {
        alert("Imagem permitida: agua, shampo, bolacha, beats ou pao.");
        return false;
    }

    return true;
}

function aplicarImagemSrc(imgElement, nomeFoto) {
    const baseFoto = normalizarNomeFoto(nomeFoto);
    if (!baseFoto) {
        imgElement.src = '';
        return;
    }

    let tentativa = 0;
    imgElement.src = PASTA_IMAGENS + baseFoto + EXTENSOES[tentativa];

    imgElement.onerror = function() {
        tentativa += 1;
        if (tentativa < EXTENSOES.length) {
            this.src = PASTA_IMAGENS + baseFoto + EXTENSOES[tentativa];
        } else {
            this.onerror = null;
        }
    };
}

function iniciarCadastro() {
    formCadastro.reset();
    cadCodigo.value = gerarCodigoAleatorio();
    imgPreviewCad.src = "";
    imgPreviewCad.classList.add('hidden');
    navegarPara(telaCadastro);
}

cadFoto.addEventListener('input', () => {
    const val = cadFoto.value.trim();
    if (val) {
        aplicarImagemSrc(imgPreviewCad, val);
        imgPreviewCad.classList.remove('hidden');
    } else {
        imgPreviewCad.classList.add('hidden');
    }
});

formCadastro.addEventListener('submit', (e) => {
    e.preventDefault();

    const codigo = cadCodigo.value;
    const nome = cadNome.value;
    const descricao = cadDescricao.value;
    const preco = cadPreco.value;
    const foto = cadFoto.value;

    if (!validarCampos(nome, descricao, preco, foto)) return;

    const produtos = getProdutos();
    produtos.push({
        codigo,
        nome: nome.trim(),
        descricao: descricao.trim(),
        preco: parseFloat(preco.replace(',', '.')).toFixed(2),
        foto: normalizarNomeFoto(foto)
    });

    saveProdutos(produtos);
    renderizarListagem();
});

btnCancelarCad.addEventListener('click', () => {
    renderizarListagem();
});

function renderizarListagem() {
    const produtos = getProdutos();
    tbodyProdutos.innerHTML = '';

    produtos.forEach(prod => {
        const tr = document.createElement('tr');

        tr.innerHTML = `
            <td>${prod.codigo}</td>
            <td>${prod.nome}</td>
            <td>${prod.descricao}</td>
            <td class="col-acoes">
                <button class="btn btn-edit" onclick="iniciarEdicao('${prod.codigo}')">Editar</button>
                <button class="btn btn-danger" onclick="iniciarExclusao('${prod.codigo}')">Excluir</button>
            </td>
        `;

        tbodyProdutos.appendChild(tr);
    });

    navegarPara(telaListagem);
}

btnIrParaCadastro.addEventListener('click', () => {
    iniciarCadastro();
});

window.iniciarEdicao = function(codigo) {
    const produtos = getProdutos();
    const produto = produtos.find(p => p.codigo === codigo);

    if (!produto) return;

    produtoEmEdicaoCodigo = codigo;
    altCodigoTexto.textContent = produto.codigo;
    altNome.value = produto.nome;
    altDescricao.value = produto.descricao;
    altPreco.value = produto.preco;
    altFoto.value = produto.foto;

    aplicarImagemSrc(imgPreviewAlt, produto.foto);

    navegarPara(telaAlteracao);
};

altFoto.addEventListener('input', () => {
    aplicarImagemSrc(imgPreviewAlt, altFoto.value.trim());
});

formAlteracao.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = altNome.value;
    const descricao = altDescricao.value;
    const preco = altPreco.value;
    const foto = altFoto.value;

    if (!validarCampos(nome, descricao, preco, foto)) return;

    let produtos = getProdutos();
    produtos = produtos.map(prod => {
        if (prod.codigo === produtoEmEdicaoCodigo) {
            return {
                codigo: prod.codigo,
                nome: nome.trim(),
                descricao: descricao.trim(),
                preco: parseFloat(preco.replace(',', '.')).toFixed(2),
                foto: normalizarNomeFoto(foto)
            };
        }
        return prod;
    });

    saveProdutos(produtos);
    renderizarListagem();
});

btnCancelarAlt.addEventListener('click', () => {
    renderizarListagem();
});

window.iniciarExclusao = function(codigo) {
    const produtos = getProdutos();
    const produto = produtos.find(p => p.codigo === codigo);

    if (!produto) return;

    produtoEmExclusaoCodigo = codigo;
    excCodigo.textContent = produto.codigo;
    excNome.textContent = produto.nome;
    excDescricao.textContent = produto.descricao;
    excPreco.textContent = produto.preco;

    aplicarImagemSrc(excFoto, produto.foto);

    navegarPara(telaExclusao);
};

btnConfirmarExclusao.addEventListener('click', () => {
    const confirmacao = confirm("Deseja excluir o produto?");

    if (confirmacao) {
        let produtos = getProdutos();
        produtos = produtos.filter(p => p.codigo !== produtoEmExclusaoCodigo);
        saveProdutos(produtos);
    }
    renderizarListagem();
});

btnCancelarExclusao.addEventListener('click', () => {
    renderizarListagem();
});

document.addEventListener('DOMContentLoaded', () => {
    iniciarCadastro();
});