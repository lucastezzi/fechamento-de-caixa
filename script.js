// Chave usada para armazenar todos os dados no localStorage
const STORAGE_KEY = 'caixaHistorico';

/**
 * Função utilitária para formatar para R$.
 */
function formatarMoeda(valor) {
    return (valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * 1. Inicializa: Carrega os dados do localStorage e configura a data.
 */
function inicializar() {
    const hoje = new Date().toISOString().split('T')[0];
    document.getElementById('dataAtual').value = hoje;
    
    renderizarHistorico();
    carregarDiaSelecionado(); // Carrega o dia atual
}

/**
 * Carrega todos os dados do histórico do localStorage.
 */
function getHistorico() {
    const historicoJSON = localStorage.getItem(STORAGE_KEY);
    return historicoJSON ? JSON.parse(historicoJSON) : {};
}

/**
 * Salva um dia no histórico.
 * @param {string} data - A chave do dia.
 * @param {object} dados - Os dados do fechamento.
 */
function setHistorico(data, dados) {
    const historico = getHistorico();
    historico[data] = dados;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historico));
    renderizarHistorico();
}

/**
 * 2. Gerencia as Entradas (Pagamentos) de forma dinâmica.
 */
function renderizarEntradas(entradas = []) {
    const container = document.getElementById('entradasContainer');
    container.innerHTML = '';
    
    if (entradas.length === 0) {
        // Popula com dados de exemplo se for um dia novo (primeiro acesso)
        if (Object.keys(getHistorico()).length === 0 && document.getElementById('dataAtual').value === new Date().toISOString().split('T')[0]) {
            entradas = [
                { nome: "Cauani", valor: 60.00 },
                { nome: "Amanda", valor: 60.00 },
                { nome: "Natali", valor: 60.00 },
                { nome: "Duda", valor: 60.00 },
                { nome: "Lucas", valor: 60.00 },
                { nome: "Bruna", valor: 60.00 },
            ];
        }
    }

    entradas.forEach((entrada, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.classList.add('entrada-item');
        itemDiv.innerHTML = `
            <input type="text" placeholder="Nome/Descrição" value="${entrada.nome || ''}" oninput="calcularCaixa()">
            <input type="number" step="0.01" placeholder="Valor (R$)" value="${entrada.valor || 0}" oninput="calcularCaixa()">
            <button class="btn-remove" onclick="removerEntrada(${index})">X</button>
        `;
        container.appendChild(itemDiv);
    });

    calcularCaixa(); // Recalcula o total das entradas
}

function adicionarEntrada() {
    const container = document.getElementById('entradasContainer');
    const itemDiv = document.createElement('div');
    itemDiv.classList.add('entrada-item');
    itemDiv.innerHTML = `
        <input type="text" placeholder="Nome/Descrição" value="" oninput="calcularCaixa()">
        <input type="number" step="0.01" placeholder="Valor (R$)" value="0" oninput="calcularCaixa()">
        <button class="btn-remove" onclick="this.parentElement.remove(); calcularCaixa();">X</button>
    `;
    container.appendChild(itemDiv);
    calcularCaixa();
}

// O índice é passado implicitamente pelo forEach no renderizarEntradas.
// Agora vamos simplificar:
function removerEntrada(indexParaRemover) {
    const container = document.getElementById('entradasContainer');
    container.children[indexParaRemover].remove();
    calcularCaixa();
}


/**
 * 3. Cálculos Principais (Chamada ao alterar qualquer campo).
 */
function calcularCaixa() {
    // 3.1. Captura as entradas dinâmicas
    const entradasItems = document.querySelectorAll('#entradasContainer .entrada-item');
    let totalRecebimentos = 0;
    
    // Objeto para armazenar as entradas para salvar
    let entradasDoDia = []; 

    entradasItems.forEach(item => {
        const nome = item.children[0].value;
        const valor = parseFloat(item.children[1].value) || 0;
        totalRecebimentos += valor;
        entradasDoDia.push({ nome, valor });
    });

    // 3.2. Captura os valores de caixa e entregas
    const saldoInicial = parseFloat(document.getElementById('saldoInicial').value) || 0;
    const entradaTroco = parseFloat(document.getElementById('entradaTroco').value) || 0;
    const trocoContado = parseFloat(document.getElementById('trocoContado').value) || 0;
    const notasAltasContadas = parseFloat(document.getElementById('notasAltasContadas').value) || 0;
    
    calcularEntregas(entradasDoDia); // Recalcula as entregas (dependem de campos próprios)

    // 3.3. Cálculos Apurados (O que DEVERIA ter)
    const subtotalApurado = saldoInicial + entradaTroco + totalRecebimentos;
    
    // 3.4. Cálculos Contados (O que REALMENTE tem)
    const totalContado = trocoContado + notasAltasContadas;

    // 3.5. Diferença
    const diferencaCaixa = totalContado - subtotalApurado;

    // 3.6. Atualiza o HTML
    document.getElementById('totalRecebimentos').textContent = formatarMoeda(totalRecebimentos);
    document.getElementById('pagamentosTotalResult').textContent = formatarMoeda(totalRecebimentos);
    document.getElementById('subtotalApurado').textContent = formatarMoeda(subtotalApurado);
    document.getElementById('totalContado').textContent = formatarMoeda(totalContado);

    const diferencaElement = document.getElementById('diferencaCaixa');
    diferencaElement.textContent = formatarMoeda(diferencaCaixa);
    diferencaElement.classList.remove('alerta', 'positivo');

    if (diferencaCaixa !== 0) {
        diferencaElement.classList.add('alerta');
        if (diferencaCaixa > 0) {
            diferencaElement.classList.add('positivo');
        }
    }
}

function calcularEntregas() {
    const valorEntrega = parseFloat(document.getElementById('valorEntrega').value) || 0;
    const acrescimoFixo = parseFloat(document.getElementById('acrescimoFixo').value) || 0;
    const entregasThemis = parseInt(document.getElementById('entregasThemis').value) || 0;
    const entregasHailton = parseInt(document.getElementById('entregasHailton').value) || 0;

    const comissaoThemis = (entregasThemis * valorEntrega) + acrescimoFixo;
    const comissaoHailton = (entregasHailton * valorEntrega) + acrescimoFixo;

    document.getElementById('comissaoThemis').textContent = formatarMoeda(comissaoThemis);
    document.getElementById('comissaoHailton').textContent = formatarMoeda(comissaoHailton);
}


/**
 * 4. Salvar e Carregar
 */
function salvarFechamento() {
    const data = document.getElementById('dataAtual').value;
    if (!data) {
        alert("Por favor, selecione uma data para salvar.");
        return;
    }

    // 4.1. Coleta todos os dados para salvar
    const entradasItems = document.querySelectorAll('#entradasContainer .entrada-item');
    const entradasDoDia = [];
    entradasItems.forEach(item => {
        entradasDoDia.push({
            nome: item.children[0].value,
            valor: parseFloat(item.children[1].value) || 0
        });
    });

    const dadosDoDia = {
        caixa: {
            saldoInicial: parseFloat(document.getElementById('saldoInicial').value) || 0,
            entradaTroco: parseFloat(document.getElementById('entradaTroco').value) || 0,
            trocoContado: parseFloat(document.getElementById('trocoContado').value) || 0,
            notasAltasContadas: parseFloat(document.getElementById('notasAltasContadas').value) || 0,
            // Valores calculados
            totalRecebimentos: parseFloat(document.getElementById('totalRecebimentos').textContent.replace('R$', '').replace('.', '').replace(',', '.')) || 0,
            subtotalApurado: parseFloat(document.getElementById('subtotalApurado').textContent.replace('R$', '').replace('.', '').replace(',', '.')) || 0,
            diferencaCaixa: parseFloat(document.getElementById('diferencaCaixa').textContent.replace('R$', '').replace('.', '').replace(',', '.')) || 0
        },
        pagamentos: entradasDoDia,
        entregas: {
            valorEntrega: parseFloat(document.getElementById('valorEntrega').value) || 0,
            acrescimoFixo: parseFloat(document.getElementById('acrescimoFixo').value) || 0,
            entregasThemis: parseInt(document.getElementById('entregasThemis').value) || 0,
            entregasHailton: parseInt(document.getElementById('entregasHailton').value) || 0,
            comissaoThemis: parseFloat(document.getElementById('comissaoThemis').textContent.replace('R$', '').replace('.', '').replace(',', '.')) || 0,
            comissaoHailton: parseFloat(document.getElementById('comissaoHailton').textContent.replace('R$', '').replace('.', '').replace(',', '.')) || 0
        }
    };
    
    // 4.2. Salva e atualiza
    setHistorico(data, dadosDoDia);

    document.getElementById('statusSalvo').textContent = `Fechamento do dia ${data} salvo com sucesso!`;
    setTimeout(() => document.getElementById('statusSalvo').textContent = '', 3000);
}

function carregarDiaSelecionado() {
    const data = document.getElementById('dataAtual').value;
    const historico = getHistorico();
    const dadosDoDia = historico[data];
    
    // Limpa a mensagem de status
    document.getElementById('statusSalvo').textContent = '';

    if (dadosDoDia) {
        // Se a data tem dados salvos, carrega
        
        // Caixa
        document.getElementById('saldoInicial').value = dadosDoDia.caixa.saldoInicial;
        document.getElementById('entradaTroco').value = dadosDoDia.caixa.entradaTroco;
        document.getElementById('trocoContado').value = dadosDoDia.caixa.trocoContado;
        document.getElementById('notasAltasContadas').value = dadosDoDia.caixa.notasAltasContadas;
        
        // Entregas
        document.getElementById('valorEntrega').value = dadosDoDia.entregas.valorEntrega;
        document.getElementById('acrescimoFixo').value = dadosDoDia.entregas.acrescimoFixo;
        document.getElementById('entregasThemis').value = dadosDoDia.entregas.entregasThemis;
        document.getElementById('entregasHailton').value = dadosDoDia.entregas.entregasHailton;
        
        // Pagamentos
        renderizarEntradas(dadosDoDia.pagamentos);
        
    } else {
        // Se a data é nova, zera os campos (com exceção do valor da comissão)
        document.getElementById('saldoInicial').value = 0;
        document.getElementById('entradaTroco').value = 0;
        document.getElementById('trocoContado').value = 0;
        document.getElementById('notasAltasContadas').value = 0;
        document.getElementById('entregasThemis').value = 0;
        document.getElementById('entregasHailton').value = 0;
        renderizarEntradas([]); // Zera as entradas de pagamentos
    }

    // Garante que todos os cálculos e resultados sejam atualizados após carregar os inputs
    calcularCaixa();
}

function renderizarHistorico() {
    const historico = getHistorico();
    const listaUL = document.getElementById('listaHistorico');
    listaUL.innerHTML = '';
    
    const datasOrdenadas = Object.keys(historico).sort((a, b) => b.localeCompare(a));

    if (datasOrdenadas.length === 0) {
        listaUL.innerHTML = '<li>Nenhum dia salvo ainda.</li>';
        return;
    }

    datasOrdenadas.forEach(data => {
        const dados = historico[data];
        const li = document.createElement('li');
        
        // Formatando a data de 'AAAA-MM-DD' para 'DD/MM/AAAA'
        const dataFormatada = data.split('-').reverse().join('/');
        
        // Diferença de caixa: Negativa (prejuízo) ou Positiva (sobra)
        const diferenca = formatarMoeda(dados.caixa.diferencaCaixa);
        const classeDiferenca = dados.caixa.diferencaCaixa < 0 ? 'alerta' : (dados.caixa.diferencaCaixa > 0 ? 'alerta positivo' : '');
        
        li.innerHTML = `
            ${dataFormatada} - Diferença: <span class="${classeDiferenca}">${diferenca}</span>
        `;
        li.setAttribute('data-date', data);
        li.onclick = function() {
            document.getElementById('dataAtual').value = data;
            carregarDiaSelecionado();
        };
        listaUL.appendChild(li);
    });
}

// Inicializa a aplicação ao carregar a página
window.onload = inicializar;

// Garante que, ao carregar, o botão 'X' de remoção funcione para o dia de exemplo
document.addEventListener('DOMContentLoaded', () => {
    // É necessário redefinir o listener após o renderizarEntradas()
    document.getElementById('entradasContainer').addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-remove')) {
            e.target.parentElement.remove();
            calcularCaixa();
        }
    });
});