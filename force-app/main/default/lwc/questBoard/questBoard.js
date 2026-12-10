import { LightningElement } from 'lwc';
import newGame from '@salesforce/apex/FirstMenuController.newGame';
import saveStarter from '@salesforce/apex/FirstMenuController.saveStarter';
import getPlayerInfo from '@salesforce/apex/PlayerInfoService.getPlayerInfo';
import completarMission from '@salesforce/apex/MissionCompletedService.completarMission';
import assignMissionToPlayer from '@salesforce/apex/MissionPlayerService.assignMissionToPlayer';
// import playerReward from '@salesforce/apex/LevelPlayerService.playerReward';
import FUNDO from '@salesforce/resourceUrl/fundoPokemon';
import QUARTO from '@salesforce/resourceUrl/stageBedroom';
import COZINHA from '@salesforce/resourceUrl/estiloCozinha';
import ARENATREINO from '@salesforce/resourceUrl/estiloArenaTreino';
import GINASIO from '@salesforce/resourceUrl/estiloGinasio';
import MAE from '@salesforce/resourceUrl/maeSkin';
import PAI from '@salesforce/resourceUrl/paiSkin';
import PROTAGONISTA from '@salesforce/resourceUrl/protaSkin';
import TREINADORA from '@salesforce/resourceUrl/treinadoraSkin';
import BONECO from '@salesforce/resourceUrl/personagemBoneco';

export default class QuestBoard extends LightningElement {
    playerName = '';
    playerId;
    jogador;
    pokemons = [];
    mostrarMissoes = false;

    primeiraMissao = {
        titulo: 'O Primeiro Treino',
        descricao: 'Leve seu Pokémon até a arena de treino, atrás do ginásio, e faça 3 rodadas contra os bonecos de treino.',
        dificuldade: 'Fácil',
        xp: 500,
        Id: 'a00aj0000443IKEAA2'
    };

    opcoesPokemon = [];
    salvandoPokemon = false;
    pokemonJaEscolhido = false;
    tela = 'menu';
    exibirModalMissoes = false;
    mensagem = '';

    imagemMae = MAE;
    imagemPai = PAI;
    imagemProta = PROTAGONISTA;
    imagemTreinadora = TREINADORA;
    imagemBoneco = BONECO;
    estiloBedroom = QUARTO;
    estiloCozinha = COZINHA;
    estiloGinasio = GINASIO;
    estiloArenaTreino = ARENATREINO;

    falaAtual = 0;
    textoMostrado = '';
    digitando = false;
    relogio;

    // ÚNICO array com todas as falas do jogo
    todasAsFalas = [
        { cenarioAtual: 'Quarto', personagem: 'Pai', sprite: 'Pai', texto: 'Bom dia, {nome}!' },
        { cenarioAtual: 'Quarto', personagem: 'Pai', sprite: 'Pai', texto: 'Se prepare para o seu primeiro dia de aula.' },
        { cenarioAtual: 'Quarto', personagem: 'Pai', sprite: 'Pai', texto: 'Sua mãe tem uma surpresa para você na cozinha!' },
        { cenarioAtual: 'Cozinha', personagem: 'Mãe', sprite: 'Mãe', texto: 'Olá, {nome}!' },
        { cenarioAtual: 'Cozinha', personagem: 'Mãe', sprite: 'Mãe', texto: 'Escolha um Pokémon para o seu primeiro dia de aula.', abrirEscolha: true },

        // Continuação após escolher o Pokémon
        { cenarioAtual: 'Cozinha', personagem: 'Mãe', sprite: 'Mãe', texto: 'Que escolha incrível! {pokemon} vai ser um ótimo parceiro.', posEscolha: true },
        { cenarioAtual: 'Cozinha', personagem: 'Mãe', sprite: 'Mãe', texto: 'Tenha uma ótima aula na escola de Pokémon, {nome}!' },

        { cenarioAtual: 'Ginasio', personagem: 'Narrador', sprite: '', texto: 'Você chega à Escola de Pokémon. No ginásio, uma treinadora já espera por você.' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Bem-vindo à Escola de Pokémon, {nome}! Eu sou a sua treinadora.' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'E esse deve ser o {pokemon}! Vocês dois vão formar uma ótima dupla.' },
        { cenarioAtual: 'Ginasio', personagem: 'Você', sprite: '', texto: 'Prazer! Estou ansioso para começar. Como funciona a escola?' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Aqui tudo gira em torno de missões. Cada missão concluída dá XP ao treinador.' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'O XP define o seu level: quanto mais XP você junta, mais o seu level sobe.' },
        { cenarioAtual: 'Ginasio', personagem: 'Você', sprite: '', texto: 'E o que eu ganho quando subo de level?' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'A cada level que você sobe, ganha um Pokémon aleatório para a sua coleção!' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Uma missão fácil dá {xp} XP. As mais difíceis chegam a 2000 XP.' },
        { cenarioAtual: 'Ginasio', personagem: 'Você', sprite: '', texto: 'Entendi! Missões dão XP, XP dá level e level dá Pokémon novo.' },

        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Isso mesmo! Agora vamos à sua primeira missão: {missao}.' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Leve o {pokemon} até a arena de treino, atrás do ginásio, e faça 3 rodadas contra os bonecos.' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'É uma missão fácil e vale {xp} XP. Quando terminar, volte aqui para receber a recompensa.' },
        { cenarioAtual: 'Ginasio', personagem: 'Você', sprite: '', texto: 'Pode deixar! Eu e o {pokemon} vamos conseguir!' },
        { cenarioAtual: 'Ginasio', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Boa sorte, {nome}! Missão aceita: {missao}', mostrarMissao: true },
        { cenarioAtual: 'ArenaTreino', personagem: 'Você', sprite: '', texto: 'Preciso encontrar o boneco de treino agora.' },
        { cenarioAtual: 'ArenaTreino', personagem: 'Você', sprite: '', texto: 'Ali está ele!', treinoBoneco: true},
        { cenarioAtual: 'ArenaTreino', personagem: 'Você', sprite: '', texto: 'Boa! Conseguimos acertar as 3 rodadas!', concluirMissao: true},
        { cenarioAtual: 'ArenaTreino', personagem: 'Treinadora', sprite: 'Treinadora', texto: 'Parabéns! Você completou sua primeira missão'}
    ];

    get nomeFormatado() {
        return (this.playerName || 'Treinador').trim();
    }

    get nomePokemonAtual() {
        const primeiro = this.pokemons && this.pokemons[0] ? this.pokemons[0].Name : '';
        if (!primeiro) return 'seu Pokémon';
        return primeiro.charAt(0).toUpperCase() + primeiro.slice(1);
    }

    formatarTexto(texto) {
        return texto
            .replaceAll('{nome}', this.nomeFormatado)
            .replaceAll('{pokemon}', this.nomePokemonAtual)
            .replaceAll('{xp}', String(this.primeiraMissao.xp))
            .replaceAll('{missao}', this.primeiraMissao.titulo);
    }

    get falaObjetoAtual() {
        return this.todasAsFalas[this.falaAtual] || this.todasAsFalas[0];
    }

    get textoFalaAtual() {
        return this.formatarTexto(this.falaObjetoAtual.texto);
    }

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

    get TelaCarregar() {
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

    get textoEscola() {
        const lista = (this.pokemons || []).map((pokemon) => pokemon.Name).join(', ');
        return `Bem-vindo(a), ${this.nomeFormatado}! Seu Pokémon: ${lista}.`;
    }

    // ---------- Imagens de fundo ----------
    get estiloFundo() {
        return `background-image: url(${FUNDO});`;
    }

    // get estiloQuarto() {
    //     return `background-image: url(${QUARTO});`;
    // }

    // get estiloArenaTreino(){
    //     return `background-image: url(${ARENATREINO});`;
    // }

    get cenarioAtual() {
        return this.falaObjetoAtual.cenarioAtual;
    }

    get estiloCenario() {
        if (this.cenarioAtual === 'Fundo') {
            return `background-image: url(${this.es});`;
        }
        if (this.cenarioAtual === 'Quarto') {
            return `background-image: url(${this.estiloBedroom});`;
        }
        if (this.cenarioAtual === 'Cozinha') {
            return `background-image: url(${this.estiloCozinha});`;
        }
        if (this.cenarioAtual === 'Ginasio') {
            return `background-image: url(${this.estiloGinasio});`;
        }
        if (this.cenarioAtual === 'ArenaTreino') {
            return `background-image: url(${this.estiloArenaTreino});`;
        }
        return `background-image: url(${FUNDO});`;
    }

    // ---------- Dados da fala ----------
    get personagemAtual() {
        return this.falaObjetoAtual.personagem;
    }

    get imagemPersonagem() {
        const personagensvisuais = this.falaObjetoAtual.sprite || this.personagemAtual;

        if (personagensvisuais === 'Pai') return this.imagemPai;
        if (personagensvisuais === 'Mãe') return this.imagemMae;
        if (personagensvisuais === 'Filho') return this.imagemProta;
        if (personagensvisuais === 'Treinadora') return this.imagemTreinadora;
        if (personagensvisuais === 'Boneco') return this.imagemBoneco;

        return null;
    }

    get textoBotaoProxima() {
        if (this.falaAtual === this.todasAsFalas.length - 1) {
            return 'Fim';
        }
        if (this.falaObjetoAtual.abrirEscolha && !this.pokemonJaEscolhido) {
            return 'Escolher ▶';
        }
        return 'Próxima ▶';
    }

    // ---------- Digitação ----------
    iniciarDigitacao() {
        this.pararDigitacao();
        this.textoMostrado = '';
        this.digitando = true;

        const textoCompleto = this.textoFalaAtual;
        let quantidade = 0;

        this.relogio = setInterval(() => {
            quantidade += 1;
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

    disconnectedCallback() {
        this.pararDigitacao();
    }

    // ---------- Botões do menu ----------
    clicarNovoJogo() {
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

    clicarEscreverNome() {
        this.playerName = '';
        this.tela = 'cadastrarPlayer';
    }

    clicarMissoes() {
        this.exibirModalMissoes = true;
    }

    // ---------- Botões da cena ----------
    proxima() {
        if (this.digitando) {
            this.pararDigitacao();
            this.textoMostrado = this.textoFalaAtual;
            return;
        }

        if (this.falaObjetoAtual.abrirEscolha && !this.pokemonJaEscolhido) {
            this.tela = 'escolherPokemon';
            return;
        }

        if (this.falaObjetoAtual.mostrarMissao && !this.missaoJaAceita) {
            this.tela = 'escola';
            return;
        }
        
        if (this.falaObjetoAtual.concluirMissao) {
        this.tela = 'missaoConcluida';
        return;
        }
        
        // if (this.falaObjetoAtual.mostrarMissao && !this.missaoJaAceita) {
        //     this.tela = 'escola';
        //     return;
        // }

        if (this.falaAtual >= this.todasAsFalas.length - 1) {
            this.tela = 'escola';
            return;
        }
        
        this.falaAtual += 1;
        this.iniciarDigitacao();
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

            // Avança para a fala logo após o ponto de escolha no mesmo array
            const proximoIndice = Math.min(this.falaAtual + 1, this.todasAsFalas.length - 1);
            this.falaAtual = proximoIndice;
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
            this.mostradialogo = true;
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

    handleNameNew(event) {
        this.playerName = event.target.value;
    }

    async carregarNovoPlayer() {
        const nomeBuscado = (this.playerName || '').trim();
        if (!nomeBuscado) {
            this.mensagem = 'Digite o nome do jogador para carregar.';
            this.tela = 'mensagem';
            return;
        }

        try {
            const resultado = await getPlayerInfo({ playerName: nomeBuscado });
            if (!resultado || !resultado.player) {
                this.mensagem = 'Jogador não existe.';
                this.tela = 'mensagem';
                return;
            }

            this.jogador = resultado.player;
            this.pokemons = resultado.pokemons || [];
            this.playerId = this.jogador.Id;
            this.playerName = this.jogador.Name;

            if (this.pokemons.length > 0) {
                this.pokemonJaEscolhido = true;
                const indicePosEscolha = this.todasAsFalas.findIndex((f) => f.posEscolha);
                this.falaAtual = indicePosEscolha >= 0 ? indicePosEscolha : 0;
                this.tela = 'jogo';
                this.iniciarDigitacao();
            } else {
                this.pokemonJaEscolhido = false;
                const indiceEscolha = this.todasAsFalas.findIndex((f) => f.abrirEscolha);
                this.falaAtual = indiceEscolha >= 0 ? indiceEscolha : 0;
                this.tela = 'jogo';
                this.iniciarDigitacao();
            }
        } catch (error) {
            console.error('Erro ao achar o player: ', error);
            this.mensagem = 'Jogador não existe.';
            this.tela = 'mensagem';
        }
    }

    get textoMissao() {
        const missao = this.primeiraMissao;
        return `Missão 1 -  ${missao.titulo}: ${missao.descricao} Dificuldade: ${missao.dificuldade}. Recompensa: ${missao.xp} XP.`;
    }

    async handleProximo() {
        const missionId = this.primeiraMissao?.Id || this.primeiraMissao?.id;
        console.log('playerId:', this.playerId, 'missionId:', missionId);

        try {
            const missionsplayers = await assignMissionToPlayer({
                player: this.playerId,
                missionId: missionId
            });
            console.log('Salvo com sucesso:', missionsplayers);

            this.mostrarMissoes = true;
            this.missaoJaAceita = true;
            this.tela = 'jogo';

            if (this.falaAtual < this.todasAsFalas.length - 1) {
                this.falaAtual += 1;
                this.iniciarDigitacao();
            }


        } catch (error) {
            console.error('Erro ao salvar missão:', JSON.stringify(error));
        }
    }

    fecharMissoes() {
        this.exibirModalMissoes = false;
    }

    pararPropagacao(event) {
        event.stopPropagation();
    }

    rodadasTreino = 0;
    maxRodadasTreino = 3;

    posicoesBoneco = [
        'transform: translate(-140px, 10px) scale(0.95);',
        'transform: translate(140px, -15px) scale(0.95);',
        'transform: translate(0px, -35px) scale(1.05);'
    ];

    get emTreinoBoneco() {
        return Boolean(this.falaObjetoAtual?.treinoBoneco) && this.rodadasTreino < this.maxRodadasTreino;
    }

    get mostrarDialogo() {
        return !this.emTreinoBoneco;
    }

    get imagemBoneco() {
        return this.emTreinoBoneco ? this.imagemBonecoTreino : '';
    }

    get estiloBoneco() {
        if (this.rodadasTreino === 0) {
            return 'transform: translate(0px, 0px); transition: transform 0.25s ease;';
        }
        const indice = (this.rodadasTreino - 1) % this.posicoesBoneco.length;
        return `${this.posicoesBoneco[indice]} transition: transform 0.25s ease;`;
    }

        handleAtacar() {
            if (this.rodadasTreino >= this.maxRodadasTreino) {
                return;
            }

            this.rodadasTreino += 1;

            if (this.rodadasTreino >= this.maxRodadasTreino) {
                if (this.falaAtual < this.todasAsFalas.length - 1) {
                    this.falaAtual += 1;
                    this.iniciarDigitacao();
                }
            }
        }

        dadosMissaoConcluida = {
            titulo: 'Missão Concluída',
            descricao: 'Parabéns! Você ganhou XP e subiu de level. Clique em "Continuar" para receber sua recompensa.'
        };


    get mostrarMissaoConcluida() {
        return this.tela === 'missaoConcluida';
    }

    get textoMissaoConcluida() {
        const missao = this.primeiraMissao;
        return `Missão 1 - ${missao.titulo}: ${missao.descricao} Dificuldade: ${missao.dificuldade}. Recompensa: ${missao.xp} XP. Parabéns! Sua missão foi concluída, você ganhou XP e subiu de nível!`;
    }


async handleConcluirMissao() {
    const missionId = this.primeiraMissao?.Id;

    if (!this.playerId || !missionId) {
        console.error('Faltam playerId ou missionId.');
        return;
    }

    try {
        await completarMission({
            playerId: this.playerId,
            missionId: missionId
        });

        await this.darRecompensa();

        if (this.falaAtual < this.todasAsFalas.length - 1) {
            this.falaAtual += 1;
            this.tela = 'jogo';
            this.iniciarDigitacao();
        } else {
            this.tela = 'escola';
        }
    } catch (error) {
        console.error('Erro ao concluir missão:', JSON.stringify(error));
    }
}

    // async darRecompensa{
    //     await playerReward({
            
    //     })
    // }
}


