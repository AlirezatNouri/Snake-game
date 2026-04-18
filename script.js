const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const cols = 20, rows = 20, cell = 20; // grid
canvas.width = cols * cell; canvas.height = rows * cell;
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highscore');
const overlay = document.getElementById('overlay');
const restartBtn = document.getElementById('restart');
let snake = [], dir = {x:1,y:0}, food = {}, score = 0, highScore = 0, timer = null, speed = 120;

// load high score
const savedHigh = localStorage.getItem('snake_highscore');
if (savedHigh) highScore = parseInt(savedHigh, 10);

function reset(){
  snake = [{x:8,y:10},{x:7,y:10},{x:6,y:10}];
  dir = {x:1,y:0};
  score = 0; placeFood(); updateScore(); hideOverlay();
  if(timer) clearInterval(timer);
  timer = setInterval(tick, speed);
}

function placeFood(){
  do { food = {x: Math.floor(Math.random()*cols), y: Math.floor(Math.random()*rows)}; }
  while(snake.some(s=>s.x===food.x && s.y===food.y));
}

function tick(){ update(); draw(); }

function update(){
  const head = {...snake[0]};
  head.x += dir.x; head.y += dir.y;
  // wall collision
  if(head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows){ return gameOver(); }
  // self collision
  if(snake.some(s => s.x===head.x && s.y===head.y)) return gameOver();
  snake.unshift(head);
  if(head.x===food.x && head.y===food.y){ score++; updateScore(); placeFood();
    // optional speed up every 5 points
    if(score%5===0 && speed>40){ speed = Math.max(40, speed-8); clearInterval(timer); timer = setInterval(tick, speed); }
  } else {
    snake.pop();
  }
}

function draw(){
  ctx.fillStyle = '#071029'; ctx.fillRect(0,0,canvas.width,canvas.height);
  // draw food
  ctx.fillStyle = '#ff4d6d';
  ctx.fillRect(food.x*cell+2, food.y*cell+2, cell-4, cell-4);
  // draw snake
  for(let i=0;i<snake.length;i++){
    ctx.fillStyle = i===0 ? '#06b6d4' : '#0891b2';
    ctx.fillRect(snake[i].x*cell+1, snake[i].y*cell+1, cell-2, cell-2);
  }
}

function updateScore(){ scoreEl.textContent = `Score: ${score}`; highScoreEl.textContent = `High: ${highScore}`; }

function gameOver(){
  clearInterval(timer);
  let msg = `Game Over — Score ${score}`;
  if(score > highScore){
    highScore = score;
    localStorage.setItem('snake_highscore', highScore);
    msg += ' (New High Score!)';
  }
  showOverlay(msg);
}

function showOverlay(text){ overlay.textContent = text; overlay.classList.remove('hidden'); }
function hideOverlay(){ overlay.classList.add('hidden'); overlay.textContent = ''; }

window.addEventListener('keydown', e=>{
  const key = e.key;
  if(['ArrowUp','w','W'].includes(key) && dir.y===0){ dir={x:0,y:-1}; }
  if(['ArrowDown','s','S'].includes(key) && dir.y===0){ dir={x:0,y:1}; }
  if(['ArrowLeft','a','A'].includes(key) && dir.x===0){ dir={x:-1,y:0}; }
  if(['ArrowRight','d','D'].includes(key) && dir.x===0){ dir={x:1,y:0}; }
  if(key === ' '){ reset(); }
});

restartBtn.addEventListener('click', reset);

// focus canvas so it receives keyboard events when clicked
canvas.addEventListener('click', ()=>canvas.focus());

// start
reset();
