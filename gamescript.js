// ===============================
// CONFIGURAÇÃO INICIAL DO JOGO
// ===============================

// Seleciona o elemento <canvas> pelo ID 'game-canvas'
const canvas = document.getElementById('game-canvas');

// Obtém o contexto 2D do canvas, que permite desenhar formas, cores e textos
const ctx = canvas.getContext('2d');

// Define o tamanho de cada bloco da cobra e da comida (20px x 20px)
const box = 20;

// ===============================
// INICIALIZAÇÃO DAS VARIÁVEIS
// ===============================

// Cria a cobra como um array
// Cada elemento do array representa uma parte do corpo
// Começa com apenas a cabeça
let snake = [
  { x: 10 * box, y: 10 * box }, // Posição inicial da cabeça
];

// Define a direção inicial da cobra
// Ela começa se movendo para a direita
let direction = 'RIGHT';

// Guarda a direção anterior para referência
let previousDirection = 'RIGHT';

// Gera a primeira comida em uma posição aleatória
// Math.random() gera um número entre 0 e 1
// Multiplicamos por 20 para limitar dentro do grid
// Math.floor() arredonda para baixo
// Multiplicamos por box para alinhar ao tamanho dos blocos
let food = {
  x: Math.floor(Math.random() * 20) * box,
  y: Math.floor(Math.random() * 20) * box,
};

// Inicializa a pontuação com zero
let score = 0;

// Seleciona o elemento HTML que exibe a pontuação
const scoreElement = document.getElementById('score');

// Seleciona o botão de reiniciar o jogo
const restartButton = document.getElementById('restart-button');

// ===============================
// IMAGENS
// ===============================

// Cria um objeto de imagem para o fundo
const background = new Image();
background.src = 'cenario.png'; // Caminho da imagem de fundo

// Cria um objeto de imagem para a cabeça da cobra
const cabecaCobra = new Image();
cabecaCobra.src = 'cabecacobra2.png'; // Caminho da imagem da cabeça

// Cria um objeto de imagem para o corpo da cobra
const corpoCobra = new Image();
corpoCobra.src = 'corpinhocobra.png'; // Caminho da imagem do corpo

// Cria um objeto de imagem para a comida
const comida = new Image();
comida.src = 'comida.png'; // Caminho da imagem da comida

// ===============================
// CONTROLE DO TECLADO
// ===============================

// Adiciona um "escutador" para detectar teclas pressionadas
document.addEventListener('keydown', directionControl);

// Função responsável por mudar a direção da cobra
function directionControl(event) {

  // Obtém o código da tecla pressionada
  const key = event.keyCode;

  // 37 = seta esquerda
  // Impede que a cobra vá para a esquerda se já estiver indo para a direita
  if (key === 37 && direction !== 'RIGHT') {
    previousDirection = direction;
    direction = 'LEFT';
  }

  // 38 = seta para cima
  // Impede movimento contrário direto
  else if (key === 38 && direction !== 'DOWN') {
    previousDirection = direction;
    direction = 'UP';
  }

  // 39 = seta direita
  else if (key === 39 && direction !== 'LEFT') {
    previousDirection = direction;
    direction = 'RIGHT';
  }

  // 40 = seta para baixo
  else if (key === 40 && direction !== 'UP') {
    previousDirection = direction;
    direction = 'DOWN';
  }
}

// ===============================
// FUNÇÃO PARA DESENHAR IMAGEM ROTACIONADA
// ===============================

function drawRotatedImage(image, x, y, width, height, direction) {
  ctx.save(); // Salva o estado atual do contexto
  
  // Move o ponto de origem para o centro da imagem
  ctx.translate(x + width/2, y + height/2);
  
  // Rotaciona conforme a direção
  switch(direction) {
    case 'RIGHT':
      ctx.rotate(0); // 0 graus
      break;
    case 'DOWN':
      ctx.rotate(Math.PI/2); // 90 graus
      break;
    case 'LEFT':
      ctx.rotate(Math.PI); // 180 graus
      break;
    case 'UP':
      ctx.rotate(3 * Math.PI/2); // 270 graus
      break;
  }
  
  // Desenha a imagem centralizada
  ctx.drawImage(image, -width/2, -height/2, width, height);
  
  ctx.restore(); // Restaura o estado original
}

// ===============================
// FUNÇÃO DE COLISÃO COM O CORPO
// ===============================

// Verifica se a cabeça colidiu com o próprio corpo
function collision(head, array) {

  // Começa do índice 1 para ignorar a própria cabeça
  for (let i = 1; i < array.length; i++) {

    // Se a posição da cabeça for igual a alguma parte do corpo
    if (head.x === array[i].x && head.y === array[i].y) {
      return true; // Houve colisão
    }
  }

  return false; // Não houve colisão
}

// ===============================
// FUNÇÃO PRINCIPAL DO JOGO
// ===============================

function draw() {

  // ===============================
  // DESENHA O FUNDO
  // ===============================
  // Desenha a imagem de fundo cobrindo todo o canvas
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

  // ===============================
  // DESENHA A COBRA
  // ===============================
  for (let i = 0; i < snake.length; i++) {

    if (i === 0) {
      // Se for a cabeça, desenha a imagem da cabeça rotacionada
      drawRotatedImage(cabecaCobra, snake[i].x, snake[i].y, box, box, direction);
    } else {
      // Para o corpo, precisamos determinar a direção de cada segmento
      // Compara com o segmento anterior para saber a direção
      let segmentDirection = direction;
      
      if (i < snake.length - 1) {
        const current = snake[i];
        const next = snake[i + 1];
        
        if (next.x > current.x) segmentDirection = 'RIGHT';
        else if (next.x < current.x) segmentDirection = 'LEFT';
        else if (next.y > current.y) segmentDirection = 'DOWN';
        else if (next.y < current.y) segmentDirection = 'UP';
      } else {
        // Último segmento (rabo) - usa a direção do segmento anterior
        const prev = snake[i - 1];
        const current = snake[i];
        
        if (prev.x > current.x) segmentDirection = 'RIGHT';
        else if (prev.x < current.x) segmentDirection = 'LEFT';
        else if (prev.y > current.y) segmentDirection = 'DOWN';
        else if (prev.y < current.y) segmentDirection = 'UP';
      }
      
      // Desenha a imagem do corpo rotacionada
      drawRotatedImage(corpoCobra, snake[i].x, snake[i].y, box, box, segmentDirection);
    }
  }

  // ===============================
  // DESENHA A COMIDA
  // ===============================
  // Desenha a imagem da comida
  ctx.drawImage(comida, food.x, food.y, box, box);

  // ===============================
  // MOVIMENTAÇÃO DA COBRA
  // ===============================

  // Cria uma cópia da cabeça atual
  let head = { ...snake[0] };

  // Atualiza posição conforme a direção
  if (direction === 'LEFT') head.x -= box;
  if (direction === 'UP') head.y -= box;
  if (direction === 'RIGHT') head.x += box;
  if (direction === 'DOWN') head.y += box;

  // ===============================
  // VERIFICA SE COME A COMIDA
  // ===============================

  if (head.x === food.x && head.y === food.y) {

    // Aumenta a pontuação
    score++;

    // Atualiza o texto no HTML
    scoreElement.textContent = score;

    // Gera nova comida em posição aleatória
    food = {
      x: Math.floor(Math.random() * 20) * box,
      y: Math.floor(Math.random() * 20) * box,
    };

    // OBS: Não removemos o rabo, então a cobra cresce

  } else {

    // Remove a última parte do corpo
    // Isso cria o efeito de movimento
    snake.pop();
  }

  // ===============================
  // ADICIONA A NOVA CABEÇA
  // ===============================

  // Insere a nova cabeça no início do array
  snake.unshift(head);

  // ===============================
  // VERIFICA COLISÕES
  // ===============================

  if (
    // o || é o operador "OU" em JavaScript
    // Colisão com parede esquerda
    head.x < 0 ||

    // Colisão com parede direita
    head.x >= canvas.width ||

    // Colisão com parede superior
    head.y < 0 ||

    // Colisão com parede inferior
    head.y >= canvas.height ||

    // Colisão com o próprio corpo
    collision(head, snake)

  ) {

    // Para o jogo
    clearInterval(game);

    // Mostra mensagem de Game Over
    alert('Game Over! Sua pontuação: ' + score);
  }
}

// ===============================
// LOOP DO JOGO
// ===============================

// Só inicia o loop quando TODAS as imagens estiverem carregadas
let imagesLoaded = 0;
let game;

function checkAllImagesLoaded() {
  imagesLoaded++;
  if (imagesLoaded === 4) { // Fundo, cabeça, corpo e comida carregados
    game = setInterval(draw, 100);
  }
}

background.onload = checkAllImagesLoaded;
cabecaCobra.onload = checkAllImagesLoaded;
corpoCobra.onload = checkAllImagesLoaded;
comida.onload = checkAllImagesLoaded;

// ===============================
// BOTÃO DE REINICIAR
// ===============================

restartButton.addEventListener('click', () => {

  // Reseta a cobra
  snake = [{ x: 9 * box, y: 10 * box }];

  // Reseta direção
  direction = 'RIGHT';
  previousDirection = 'RIGHT';

  // Gera nova comida
  food = {
    x: Math.floor(Math.random() * 20) * box,
    y: Math.floor(Math.random() * 20) * box,
  };

  // Reseta pontuação
  score = 0;
  scoreElement.textContent = score;

  // Reinicia o loop do jogo
  clearInterval(game);
  game = setInterval(draw, 100);
});