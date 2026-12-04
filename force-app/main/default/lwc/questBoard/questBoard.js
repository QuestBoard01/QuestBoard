import { LightningElement, wire} from 'lwc';
import FUNDO from '@salesforce/resourceUrl/fundoPokemon';
import QUARTO from '@salesforce/resourceUrl/stageBedroom';
import MAE from '@salesforce/resourceUrl/maeSkin';
import PAI from '@salesforce/resourceUrl/paiSkin';
import PROTAGONISTA from '@salesforce/resourceUrl/protaSkin';
import COZINHA from '@salesforce/resourceUrl/estiloCozinha';

export default class QuestBoard extends LightningElement {
    playerName = '';
    playerId;
    // Qual tela está aparecendo: 'menu', 'mensagem' ou 'jogo'
    tela = 'menu';

    // Texto da tela de mensagem (Carregar, Opções, Sair...)
    mensagem = '';

    // Imagens dos personagens (static resources)
    imagemMae = MAE;
    imagemPai = PAI;
    imagemProta = PROTAGONISTA;
    estiloBedroom = QUARTO;
    estiloCozinha = COZINHA;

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
        { cenarioAtual: 'Quarto', personagem: 'Pai', texto: 'Bom dia, filho!' },
        { cenarioAtual: 'Quarto', personagem: 'Pai', texto: 'Se prepare para o seu primeiro dia de aula.' },
        { cenarioAtual: 'Quarto', personagem: 'Pai', texto: 'Sua mãe tem uma surpresa para você na cozinha!' },
        { cenarioAtual: 'Cozinha', personagem: 'Mãe', texto: 'Olá, filho!' },
        { cenarioAtual: 'Cozinha', personagem: 'Mãe', texto: 'Escolha um Pokémon para o seu primeiro dia de aula.' }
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

    get cenarioAtual(){
         return this.falas[this.falaAtual].cenarioAtual;
    }

    get estiloCenario() {
        if (this.cenarioAtual === 'Quarto') {
            return `background-image: url(${this.estiloBedroom});`;
        }
        if (this.cenarioAtual === 'Cozinha') {
            return `background-image: url(${this.estiloCozinha});`;
        }
        // qualquer outro cenário usa o fundo padrão
        return `background-image: url(${FUNDO});`;
    }


    // ---------- Dados da fala que está aparecendo ----------
    get personagemAtual() {
        return this.falas[this.falaAtual].personagem;
    }

    // Troca o sprite de acordo com quem está falando
    get imagemPersonagem() {
        if (this.personagemAtual === 'Pai') {
            return this.imagemPai;
        }
        if (this.personagemAtual === 'Mãe') {
            return this.imagemMae;
        }
        if (this.personagemAtual === 'Filho'){
            return this.imagemProta;
        }
        return null;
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

    clicarEscreverNome(){
        this.tela = 'cadastrarPlayer'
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

//* EVENTOS

    handleNameChange(event) {
        this.playerName = event.target.value;
    }

    async criarNovoPlayer(event){
        try{
            this.playerId = await newGame({
                playerName: this.playerName
            });
        } catch(error){
            console.error('Error ao salvar o player: ', error);
        }
    }