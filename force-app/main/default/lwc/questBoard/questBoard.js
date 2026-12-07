import { LightningElement, wire} from 'lwc';
import newGame from '@salesforce/apex/FirstMenuController.newGame';
import saveStarter from '@salesforce/apex/FirstMenuController.saveStarter';
import getPlayerInfo from '@salesforce/apex/PlayerInfoService.getPlayerInfo';
import FUNDO from '@salesforce/resourceUrl/fundoPokemon';
import QUARTO from '@salesforce/resourceUrl/stageBedroom';
import MAE from '@salesforce/resourceUrl/maeSkin';
import PAI from '@salesforce/resourceUrl/paiSkin';
import PROTAGONISTA from '@salesforce/resourceUrl/protaSkin';
import COZINHA from '@salesforce/resourceUrl/estiloCozinha';
import TREINADORA from '@salesforce/resourceUrl/treinadoraSkin';
import GINASIO from '@salesforce/resourceUrl/estiloGinasio';

export default class QuestBoard extends LightningElement {
    playerName = '';
    playerId;
    jogador;
    pokemons = [];

    // Primeira missão do jogo. Dificuldade Fácil = 250 XP (igual ao XPService).
    primeiraMissao = {
        titulo: 'O Primeiro Treino',
        descricao: 'Leve seu Pokémon até a arena de treino, atrás do ginásio, e faça 3 rodadas contra os bonecos de treino.',
        dificuldade: 'Fácil',
        xp: 250
    };
    opcoesPokemon = [];
    salvandoPokemon = false;
    pokemonJaEscolhido = false;
    tela = 'menu';

    // Texto da tela de mensagem (Carregar, Opções, Sair...)
    mensagem = '';

    // Imagens dos personagens (static resources)
    imagemMae = MAE;
    imagemPai = PAI;
    imagemProta = PROTAGONISTA;
    imagemTreinadora = TREINADORA;
    estiloBedroom = QUARTO;
    estiloCozinha = COZINHA;
    estiloGinasio = GINASIO;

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

    // Quantas falas existem no começo. Depois da escolha do Pokémon, as falas da
    // cena final da Mãe são acrescentadas no fim da lista falas.
    totalFalasIniciais = this.falas.length;

    // ---------- Quais telas mostrar ----------
    get mostrarMenu() {
        return this.tela === 'menu';
    }

    get mostrarMensagem() {
        return this.tela === 'mensagem';
    }

    get cadastrarPlayer() {
        return this.tela === 'cadastrarPlayer';
    }

    get TelaCarregar(){
        return this.tela === 'carregar';
    }

    get mostrarJogo() {
        return this.tela === 'jogo';
    }

    get EscolherPokemon() {
        return this.tela === 'escolherPokemon';
    }

    get EscolaPokemon() {
        return this.tela === 'escola';
    }

    // Texto da tela da escola
    get textoEscola() {
        const lista = this.pokemons.map((pokemon) => pokemon.Name).join(', ');
        return `Bem-vindo(a), ${this.playerName}! Seu Pokémon: ${lista}.`;
    }

    // Texto da primeira missão (tela da escola)
    get textoMissao() {
        const missao = this.primeiraMissao;
        return `Missão 1 - ${missao.titulo}: ${missao.descricao} Dificuldade: ${missao.dificuldade}. Recompensa: ${missao.xp} XP.`;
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
        if (this.cenarioAtual === 'Ginasio') {
            return `background-image: url(${this.estiloGinasio});`;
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
        if (this.personagemAtual === 'Treinadora') {
            return this.imagemTreinadora;
        }
        return null;
    }
    

    // Na última fala o botão muda de "Próxima" para "Fim"
    get textoBotaoProxima() {
        if (this.falaAtual === this.falas.length - 1) {
            return this.pokemonJaEscolhido ? 'Fim' : 'Escolher ▶';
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
        this.falas = this.falas.slice(0, this.totalFalasIniciais);
        this.pokemonJaEscolhido = false;
        this.falaAtual = 0;
        this.tela = 'jogo';
        this.iniciarDigitacao();
    }

    clicarCarregar() {
        this.playerName = '';   
        this.tela = 'carregar';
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
        this.playerName = '';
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
            if (this.pokemonJaEscolhido) {
                // acabou a cena final da Mãe: segue para a escola (não existe volta para a escolha)
                this.tela = 'escola';
            } else {
                this.tela = 'escolherPokemon';
            }
        } else {
            this.falaAtual = this.falaAtual + 1;
            this.iniciarDigitacao();
        }
    }

    // Falas que aparecem depois da escolha do Pokémon:
    // 1) cena final da Mãe, 2) conversa da Treinadora no ginásio da escola
    montarFalasDepoisDaEscolha(nomePokemon) {
        const nome = this.playerName.trim();
        const missao = this.primeiraMissao;

        return [
            // ----- Cozinha: Mãe -----
            { cenarioAtual: 'Cozinha', personagem: 'Mãe', texto: `Que escolha incrível! ${nomePokemon} vai ser um ótimo parceiro.` },
            { cenarioAtual: 'Cozinha', personagem: 'Mãe', texto: `Tenha uma ótima aula na escola de Pokémon, ${nome}!` },

            // ----- Ginásio da escola: Treinadora explica o jogo -----
            { cenarioAtual: 'Ginasio', personagem: 'Narrador', texto: 'Você chega à Escola de Pokémon. No ginásio, uma treinadora já espera por você.' },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `Bem-vindo à Escola de Pokémon, ${nome}! Eu sou a sua treinadora.` },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `E esse deve ser o ${nomePokemon}! Vocês dois vão formar uma ótima dupla.` },
            { cenarioAtual: 'Ginasio', personagem: 'Você', texto: 'Prazer! Estou ansioso para começar. Como funciona a escola?' },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: 'Aqui tudo gira em torno de missões. Cada missão concluída dá XP ao treinador.' },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: 'O XP define o seu level: quanto mais XP você junta, mais o seu level sobe.' },
            { cenarioAtual: 'Ginasio', personagem: 'Você', texto: 'E o que eu ganho quando subo de level?' },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: 'A cada level que você sobe, ganha um Pokémon aleatório para a sua coleção!' },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `Uma missão fácil dá ${missao.xp} XP. As mais difíceis chegam a 2000 XP.` },
            { cenarioAtual: 'Ginasio', personagem: 'Você', texto: 'Entendi! Missões dão XP, XP dá level e level dá Pokémon novo.' },

            // ----- Primeira missão -----
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `Isso mesmo! Agora vamos à sua primeira missão: ${missao.titulo}.` },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `Leve o ${nomePokemon} até a arena de treino, atrás do ginásio, e faça 3 rodadas contra os bonecos.` },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `É uma missão fácil e vale ${missao.xp} XP. Quando terminar, volte aqui para receber a recompensa.` },
            { cenarioAtual: 'Ginasio', personagem: 'Você', texto: `Pode deixar! Eu e o ${nomePokemon} vamos conseguir!` },
            { cenarioAtual: 'Ginasio', personagem: 'Treinadora', texto: `Boa sorte, ${nome}! Missão aceita: ${missao.titulo}.` }
        ];
    }

    async selecionarPokemon(event) {
        if (this.salvandoPokemon || this.pokemonJaEscolhido) {
            return;
        }

        const indice = Number(event.currentTarget.dataset.index);
        const pokemonEscolhido = this.opcoesPokemon[indice];
        if (!pokemonEscolhido) {
            return;
        }

        this.salvandoPokemon = true;
        try {
            await saveStarter({
                reward: {
                    Name: pokemonEscolhido.Name,
                    Number__c: pokemonEscolhido.Number__c,
                    Image__c: pokemonEscolhido.Image__c,
                    Player__c: pokemonEscolhido.Player__c || this.playerId
                }
            });
            this.pokemonJaEscolhido = true;
            this.pokemons = [pokemonEscolhido];

            // Depois da escolha: cena final da Mãe e depois a conversa na escola
            const nomePokemon = pokemonEscolhido.Name.charAt(0).toUpperCase() + pokemonEscolhido.Name.slice(1);
            this.falas = [
                ...this.falas.slice(0, this.totalFalasIniciais),
                ...this.montarFalasDepoisDaEscolha(nomePokemon)
            ];
            this.falaAtual = this.totalFalasIniciais;
            this.tela = 'jogo';
            this.iniciarDigitacao();
        } catch (error) {
            console.error('Erro ao salvar Pokémon inicial:', error);
            this.mensagem = 'Erro ao salvar sua escolha. Tente novamente.';
            this.tela = 'mensagem';
        } finally {
            this.salvandoPokemon = false;
        }
    }

    voltar() {
        this.pararDigitacao();
        this.falas = this.falas.slice(0, this.totalFalasIniciais);
        this.pokemonJaEscolhido = false;
        this.pokemons = [];
        this.falaAtual = 0;
        this.tela = 'menu';
    }
    handleNameChange(event) {
        this.playerName = event.target.value;
    }

    async criarNovoPlayer() {
        if (!this.playerName || !this.playerName.trim()) {
            this.mensagem = 'Digite um nome antes de iniciar o jogo.';
            this.tela = 'mensagem';
            return;
        }

        try {
            const rewards = await newGame({
                playerName: this.playerName.trim()
            });
            this.opcoesPokemon = rewards || [];
            this.playerId = this.opcoesPokemon.length > 0 ? this.opcoesPokemon[0].Player__c : null;
            this.clicarNovoJogo();
        } catch (error) {
            console.error('Erro ao salvar o player: ', error);
            this.mensagem = 'Erro ao criar o jogador. Tente novamente.';
            this.tela = 'mensagem';
        }
    }

    handleNameNew(event){
        this.playerName = event.target.value;
    }

    async carregarNovoPlayer(){
        try{
            const resultado = await getPlayerInfo({ playerName: this.playerName });
            this.jogador = resultado.player;
            this.pokemons = resultado.pokemons;

            if (this.pokemons && this.pokemons.length > 0) {
                // Já escolheu o Pokémon: pula as falas e vai direto para a escola
                this.playerId = this.jogador.Id;
                this.playerName = this.jogador.Name;
                this.pokemonJaEscolhido = true;
                this.tela = 'escola';
            } else {
                // Jogador criado, mas que ainda não escolheu o Pokémon
                this.mensagem = 'Este jogador ainda não escolheu o Pokémon inicial. Comece um Novo jogo.';
                this.tela = 'mensagem';
            }
        } catch (error){
            console.error('Erro ao achar o player: ', error);
            this.mensagem = 'Jogador nao existe';
            this.tela = 'mensagem';
        }
    }
}