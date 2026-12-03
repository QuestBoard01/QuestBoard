import { LightningElement } from 'lwc';
import FUNDO from '@salesforce/resourceUrl/fundoPokemon';
import QUARTO from '@salesforce/resourceUrl/stageBedroom';
import MAE from '@salesforce/resourceUrl/maeSkin';
import PAI from '@salesforce/resourceUrl/paiSkin';

export default class QuestBoard extends LightningElement {
    // Qual tela está aparecendo: 'menu', 'mensagem' ou 'jogo'
    sprite;
    tela = 'menu';

    // Texto da tela de mensagem (Carregar, Opções, Sair...)
    mensagem = '';

    // Imagem da Mãe (static resource maeSkin)
    imagemMae = MAE;
    imagemPai = PAI;
    
    // Número da fala que está aparecendo (0 = a primeira)
    falaAtual = 0;

    // Parte do texto que já apareceu na caixa (vai crescendo letra por letra)
    textoMostrado = '';

    // true enquanto o texto ainda está sendo "digitado"
    digitando = false;

    // guarda o relógio da animação, para poder parar
    relogio;

    
    // Todas as falas da cena. Troque os textos do jeito que quiser!
    falas = [
        { personagem: 'Pai', texto: 'Bom Dia, Filho!' },
        { personagem: 'Pai', texto: 'Se prepare para seu primeiro dia de aula' },
        { personagem: 'Pai', texto: 'Sua mãe tem uma surpresa para você na cozinha!' },
        { personagem: 'Mâe', texto: 'Ola Filho!'},
        { personagem: 'Mãe', texto: 'Escolha um pokemon para seu primeiro dia de aula.'}
    ];
    
    

    // ---------- Quais telas mostrar ----------
    get mostrarMenu() {
        return this.tela === 'menu';
    }

    get mostrarMensagem() {
        return this.tela === 'mensagem';
    }

    get mostrarJogo() {
        return this.tela === 'jogo';
    }

    // ---------- Imagens de fundo ----------
    get estiloFundo() {
        return `background-image: url(${FUNDO});`;
    }

    get estiloQuarto() {
        return `background-image: url(${QUARTO});`;
    }
    //  ---------- Alterar o personagem de acordo com a fala ----------

    get personagemFala(){
        if (this.falas.personagem == 'Pai'){
            sprite = `background-image: url(${PAI});`;
            return`background-image: url(${PAI});`;
        }    
    } 

    // ---------- Dados da fala que está aparecendo ----------

    get personagemAtual() {
        return this.falas[this.falaAtual].personagem;
    }

    // Na última fala o botão muda de "Próxima" para "Fim"
    get textoBotaoProxima() {
        if (this.falaAtual === this.falas.length - 1) {
            return 'Fim';
        }
        return 'Próxima ▶';
    }

    // ---------- Animação do texto (letra por letra) ----------
    iniciarDigitacao() {
        this.pararDigitacao();
        this.textoMostrado = '';
        this.digitando = true;

        const textoCompleto = this.falas[this.falaAtual].texto;
        let quantidade = 0;

        // A cada 40 milissegundos, mostra mais uma letra
        this.relogio = setInterval(() => {
            quantidade = quantidade + 1;
            this.textoMostrado = textoCompleto.substring(0, quantidade);

            if (quantidade >= textoCompleto.length) {
                this.pararDigitacao();
            }
        }, 40);
    }

    pararDigitacao() {
        clearInterval(this.relogio);
        this.digitando = false;
    }

    // Quando o componente sai da tela, para o relógio
    disconnectedCallback() {
        this.pararDigitacao();
    }

    // ---------- Botões do menu ----------
    clicarNovoJogo() {
        this.falaAtual = 0;
        this.tela = 'jogo';
        this.iniciarDigitacao();
    }

    clicarCarregar() {
        this.mensagem = 'Carregar: em construção...';
        this.tela = 'mensagem';
    }

    clicarOpcoes() {
        this.mensagem = 'Opções: em construção...';
        this.tela = 'mensagem';
    }

    clicarSair() {
        this.mensagem = 'Até a próxima, treinador!';
        this.tela = 'mensagem';
    }

    // ---------- Botões da cena ----------
    proxima() {
        // Se o texto ainda está aparecendo, o clique mostra ele inteiro na hora
        if (this.digitando) {
            this.pararDigitacao();
            this.textoMostrado = this.falas[this.falaAtual].texto;
            return;
        }

        if (this.falaAtual === this.falas.length - 1) {
            // acabaram as falas
            this.mensagem = 'Fim da introdução. Próxima cena: em construção...';
            this.tela = 'mensagem';
        } else {
            this.falaAtual = this.falaAtual + 1;
            this.iniciarDigitacao();
        }
    }

    voltar() {
        this.pararDigitacao();
        this.tela = 'menu';
    }
}