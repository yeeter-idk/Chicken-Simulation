let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

let deltaTime = 0;
let timeManager = {
  st: -1,
  time: 0,
  speed: 10,
  fps: 0,
  update: function() {
    if(document.getElementById("optionPause").checked)
      this.speed = 0;
    if(document.getElementById("option1x").checked)
      this.speed = 1;
    if(document.getElementById("option3x").checked)
      this.speed = 3;
    if(document.getElementById("option10x").checked)
      this.speed = 10;
    
    let curTime = performance.now();
    if(this.st < 1)
      this.st = curTime;
    let timeDiff = (curTime - this.st) / 1000;
    
    if(timeDiff > 3){
      timeDiff = 0;
      this.speed = 0;
      
      document.getElementById("optionPause").checked = true;
    }
    
    deltaTime = timeDiff * this.speed;
    
    this.fps = this.fps * 0.98 + timeDiff * 0.02;
    
    this.time += deltaTime;
    this.st = curTime; 
  }
};

let eventManager = {
  element: undefined,
  text: "",
  history: [],
  setup: function() {
    this.element = document.getElementById("eventDisplay");
  },
  display: function(text) {
    let line = this.time(timeManager.time) + " > " + text;
    
    this.history.push(line);
    
    this.text += "\n" + line;
    
    let lines = this.text.split("\n");
    if(lines.length > 100){
      this.text = lines.splice(lines.length - 100, 100).join("\n");
    }
    
    this.element.value = this.text;
    this.element.scrollTop = this.element.scrollHeight;
  },
  individual: function(chicken) {
    return chicken.name + "(" + (chicken.sex == "male" ? "M" : "F") + ")";
  },
  time: function(seconds) {
    seconds = Math.floor(seconds);
    let min = Math.floor(seconds / 60);
    let hr = Math.floor(min / 60);
    return hr.toString().padStart(2, "0") + ":" + 
           (min % 60).toString().padStart(2, "0") + ":" +
           (seconds % 60).toString().padStart(2, "0");
  }
};

let nameManager = {
  sampleData: "Juan Jose Antonio Carlos Manuel Francisco Roberto Ramon Andres Ricardo Fernando Eduardo Miguel Mario Victor Renato Benigno Alfredo Ernesto Lito Maria Ana Rosa Carmen Teresa Lourdes Josefina Cristina Elena Gloria Alicia Rosario Remedios Isabel Luisa Cecilia Estrella Patricia Regina Victoria ",
  links: {},
  setup: function() {
    this.links = {};
    for(let i = 0; i < this.sampleData.length; i++){
      let chr = this.sampleData[i];
      if(this.links[chr] == undefined){
        this.links[chr] = [this.sampleData[i + 1]];
      }else{
        this.links[chr].push(this.sampleData[i + 1]);
      }
    }
  },
  generate: function() {
    let preNames = this.sampleData.trim().split(" "); 
    let lastChr = preNames[Math.floor(Math.random() * preNames.length)][0];
	 	  
    let output = lastChr;
    
    while(lastChr != " "){
      let candidates = this.links[lastChr];
      
      let newChr = candidates[Math.floor(Math.random() * candidates.length)];
      
      if(newChr == undefined) continue;
      
      output += newChr;
      lastChr = newChr;
    }
    
    return output.trim();
  },
  generateValidName: function(min = 3, max = 10) {
    let generatedName;
    do{
      generatedName = this.generate();
    }while(generatedName.length < min || generatedName.length > max);
    
    return generatedName;
  }
};

let partitioner = {
  cols: 24, //width
  rows: 24, //height 
  cells: [[]],
  setup: function() {
    this.cells = new Array(this.cols * this.rows).fill(0);
    for(let i = 0; i < this.cells.length; i++) this.cells[i] = [];
  },
  update: function() {
    this.setup();
    
    for(let i = 0; i < foods.length; i++){
      let piece = foods[i];
      
      let [tx, ty] = this.getTileCoord(piece.x, piece.y);
      
      let tileIndex = tx + ty * this.cols; 
      
      this.cells[tileIndex].push(i);
    }
  },
  getTileCoord: function(x, y) {
    let partW = canvas.width / this.cols;
    let partH = canvas.height / this.rows;
    
    let tx = Math.floor(x / partW);
    let ty = Math.floor(y / partH);
    
    return [tx, ty];
  },
  getTile: function(x, y) {
    let [tx, ty] = this.getTileCoord(x, y);
    
    return this.cells[tx + ty * this.cols];
  },
  getNeighborhood: function(x, y) {
    let [tx, ty] = this.getTileCoord(x, y);
    
    let output = [];
    
    for(let dx = -1; dx <= 1; dx++){
      for(let dy = -1; dy <= 1; dy++){
        let fx = tx + dx;
        let fy = ty + dy;
        
        if(fx < 0 || fx >= this.cols || fy < 0 || fy >= this.rows)
          continue;
        
        let occupants = this.cells[fx + fy * this.cols];
        if(occupants)
          output = [...output, ... occupants];
      }
    }
    
    return output;
  },
  getFoodPieces: function(indices) {
    let output = [];
    for(let index of indices)
      output.push(foods[index]);
    return output; 
  }
};

let groundManager = {
  imageData: undefined,
  update: function() {
    ctx.fillStyle = "#1eb22f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "yellow";
    for(let piece of foods)
      piece.draw();
    
    this.imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }
};

let foodManager = {
  foodTimer: 0,
  eaten: [],
  FOODFREQUENCY: 2,
  setup: function() {
    this.eaten = [];
  },
  update: function() {
    this.foodTimer += deltaTime;
    
    this.deleteEatenFood();
    
    let spawnedFood = false;
    if(this.foodTimer >= this.FOODFREQUENCY){
      this.foodTimer -= this.FOODFREQUENCY;
      
      let x = Math.random() * canvas.width;
      let y = Math.random() * canvas.height;
    
      foods.push(new foodC(x, y));
      spawnedFood = true;
    }
    
    if(this.eaten.length > 0 || spawnedFood) groundManager.update();
    this.eaten = [];
  },
  deleteEatenFood: function() {
    for(let i = 0; i < this.eaten.length; i++)
      foods.splice(this.eaten[i] - i, 1);
  
  }
};

let chickens = [];

let foods = [];

setup();
function setup() {
  canvas.width = 720;
  canvas.height = 720;
  
  dataCollection.setup();
  eventManager.setup();
  nameManager.setup();
  foodManager.setup();
  partitioner.setup();
  
  for(let i = 0; i < 30; i++){
    let x = Math.random() * canvas.width;
    let y = Math.random() * canvas.height;
    
    foods.push(new foodC(x, y));
  }
    
  /*for(let i = 0; i < 100; i++)
    chickens.push(new eggC(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      "none",
      "male"
    ));*/
  
  chickens.push(new eggC(
    Math.random() * canvas.width,
    Math.random() * canvas.height,
    "none",
    "male"
  ));
  chickens.push(new eggC(
    Math.random() * canvas.width,
    Math.random() * canvas.height,
    "none",
    "female"
  ));
  
  groundManager.update();
  
  loop();
}

function loop() {
  window.requestAnimationFrame(loop);
  timeManager.update();
  
  foodManager.update();
  partitioner.update();
  
  ctx.putImageData(groundManager.imageData, 0, 0);
  
  for(let i = 0; i < chickens.length; i++)
    if(chickens[i].update()) // true = dies (removed)
      chickens.splice(i, 1);
    
  for(let i = 0; i < chickens.length; i++){
    let type = chickens[i].type;
    if(type == "chicken"){
      for(let j = i + 1; j < chickens.length; j++){
        if(chickens[j].type != "chicken") continue;
        chickens[i].collideWith(chickens[j]);
      }
    }else if(type == "egg"){
      for(let j = 0; j < chickens.length; j++){
        if(chickens[j].type != "chicken" || i == j) continue;
        chickens[i].collideWith(chickens[j]);
      }
    }
  }
  
  for(let chicken of chickens)
    chicken.draw();
  
  dataCollection.update();
  
  ctx.font = "16px arial";  
  ctx.fillText(Math.floor(1 / timeManager.fps), 0, canvas.height);
  //ctx.fillText(Math.floor(timeManager.time), 0, canvas.height);
  //ctx.fillText(eaten, 0, canvas.height);
}