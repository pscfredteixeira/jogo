# Fuga FM

**[Jogar Fuga FM no navegador](https://pscfredteixeira.github.io/jogo/)** · [Mapa do bairro](docs/mapa-baixo-farol.svg) · [Planejamento](docs/PLANEJAMENTO.md)

![Dani ao lado do compacto no Baixo Farol](art/capa.webp)

Uma DJ reconhece a própria voz no rádio confessando o roubo da arrecadação de uma festa. Ela conhece cada palavra, mas nunca disse aquela frase.

Fuga FM é uma aventura 3D em terceira pessoa para um jogador. Você controla Dani no Baixo Farol, um bairro fictício inspirado no centro de São Paulo. A história avança quando você conclui as etapas. Entre uma missão e outra, dá para explorar a praça, dirigir e descobrir sons pela vizinhança.

## Como começar

Selecione **Jogar**. Aperte **E** na cabine do Vão e escolha **Sair do clube**. O compacto vermelho está estacionado ao lado de Dani. Use **F** para entrar ou atravesse a praça a pé. Siga a linha verde do radar até o Cine Farol. Aproxime-se da bilheteira e aperte **E**.

| Comando | Função |
| --- | --- |
| W A S D | Andar ou dirigir. S freia e dá ré. |
| Shift e Espaço | Correr e saltar. No carro, Espaço aciona o freio de mão. |
| Arrastar o mouse ou usar as setas laterais | Olhar em volta a pé. |
| F | Entrar em um veículo ou sair com ele parado. |
| E | Conversar, concluir uma etapa ou gravar um som. |
| M | Abrir o mapa. |
| R e H | Alternar a rádio e buzinar. |
| Esc ou P | Pausar, reiniciar a etapa, acessar trabalhos ou abrir a oficina. |

Em telas de toque, use o disco à esquerda e os botões à direita. Arraste o cenário para orientar a câmera a pé. Um toque no radar abre o mapa.

## Primeira versão jogável

- Doze quadras em escala reduzida, três períodos da noite, seis missões curtas e dois desfechos.
- Compacto, perua e sedã. Dois níveis de perseguição com perda de contato visual.
- Seis sons para coletar. No menu de pausa, experimente a Volta do Viaduto, o transporte de passageiros e a seleção de músicas na cabine.
- As recompensas dos trabalhos pagam a pintura e as rodas do compacto. Os valores são fictícios.

O progresso é registrado nos pontos seguros do navegador usado para jogar. **Continuar** retoma a etapa salva. Limpar os dados do site pode apagar a partida. Não há login ou sincronização entre aparelhos.

Esta versão usa arte 3D simplificada, estabelecimentos com atendimento na fachada, física de direção arcade e trânsito ambiente. Os diálogos têm texto em português. Algumas falas usam síntese de voz quando há uma voz brasileira local disponível. O [documento de design](docs/PLANEJAMENTO.md) descreve a proposta de longo prazo.

## Execução e publicação

O jogo usa JavaScript, WebGL 2, Web Audio e armazenamento local. Para testar, rode `python -m http.server 8080` na raiz do projeto e abra [localhost](http://localhost:8080/). O GitHub Pages serve os arquivos estáticos da raiz da branch `main`. As referências relativas permitem publicar em `/jogo/` sem etapa de compilação.

As bibliotecas e as fontes estão incluídas no repositório. O motor gráfico é [Three.js 0.179.1](vendor/THREE-LICENSE.txt). A tipografia usa [Barlow Condensed](art/Barlow-OFL.txt). A capa foi criada com IA para o projeto. A música é gerada por um sequenciador no navegador.
