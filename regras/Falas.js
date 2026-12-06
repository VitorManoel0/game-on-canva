export class Falas {
    constructor(falas) {
        this.falas = falas;
        this.indice = 0;
    }

    get podeVoltar() {
        return this.indice > 0;
    }

    get podeAvancar() {
        return this.indice + 1 < this.falas.length;
    }

    get texto() {
        return this.falas[this.indice] ?? 'Este personagem não tem falas ainda.';
    }

    get indicador() {
        const total = this.falas.length;
        return total ? `${this.indice + 1}/${total}` : '0/0';
    }

    avancar() {
        if (this.podeAvancar) this.indice++;
    }

    voltar() {
        if (this.podeVoltar) this.indice--;
    }
}
