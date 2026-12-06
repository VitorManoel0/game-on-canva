const TECLAS = new Map([
    ['a', 'esquerda'], ['arrowleft', 'esquerda'],
    ['d', 'direita'], ['arrowright', 'direita'],
    ['w', 'pulo'], ['arrowup', 'pulo'], [' ', 'pulo']
]);
const BOTOES = {
    btnEsquerda: 'esquerda',
    btnDireita: 'direita',
    btnCima: 'pulo',
    btnPular: 'pulo'
};

export function conectarControles(janela, podeControlar) {
    const teclas = new Set();
    const toques = new Map();

    function limpar() {
        teclas.clear();
        toques.clear();
    }

    janela.addEventListener('keydown', evento => {
        const tecla = evento.key.toLowerCase();
        if (!TECLAS.has(tecla) || !podeControlar() || evento.ctrlKey || evento.metaKey || evento.altKey) return;
        if (tecla === ' ' && evento.target.closest?.('button, a[href]')) return;
        evento.preventDefault();
        teclas.add(tecla);
    });
    janela.addEventListener('keyup', evento => teclas.delete(evento.key.toLowerCase()));
    janela.addEventListener('blur', limpar);

    for (const [id, comando] of Object.entries(BOTOES)) {
        const botao = janela.document.getElementById(id);
        botao.addEventListener('pointerdown', evento => {
            if (evento.button !== 0 || !podeControlar()) return;
            evento.preventDefault();
            botao.setPointerCapture(evento.pointerId);
            toques.set(evento.pointerId, comando);
        });

        for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
            botao.addEventListener(tipo, evento => toques.delete(evento.pointerId));
        }
        botao.addEventListener('contextmenu', evento => evento.preventDefault());
    }

    return {
        limpar,
        ler() {
            const comandos = { esquerda: false, direita: false, pulo: false };
            for (const tecla of teclas) comandos[TECLAS.get(tecla)] = true;
            for (const comando of toques.values()) comandos[comando] = true;
            return comandos;
        }
    };
}
