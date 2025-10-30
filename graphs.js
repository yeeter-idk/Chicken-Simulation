dataCollection = {
  canvas: document.getElementById("graph"),
  ctx: undefined,
  data: [],
  sampleTimer: 0,
  highestValue: 0,
  setup: function() {
    this.ctx = this.canvas.getContext("2d");
    this.canvas.width = 800;
    this.canvas.height = 500;
  },
  sample: function() {
    let a = chickens.length;
    let b = foods.length / 20;
    
    this.data.push({
      a,
      b
    });
    
    this.highestValue = Math.max(this.highestValue, a);
    this.highestValue = Math.max(this.highestValue, b);
  },
  update: function() {    
    this.sampleTimer += deltaTime;
    if(this.sampleTimer > 15){
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.sampleTimer -= 15;
      this.sample();
      
      this.ctx.strokeStyle = "black";
      this.drawDataVar("a");
      this.ctx.strokeStyle = "yellow";
      this.drawDataVar("b");
    }
  },
  drawDataVar: function(varName) {
    this.ctx.beginPath();
    for(let i = 0; i < this.data.length; i++){
      let y = this.data[i][varName] / this.highestValue;
      let x = i / Math.max(1, this.data.length - 1);
      
      this.ctx.lineTo(x * this.canvas.width, (1 - y) * this.canvas.height);
    }
    this.ctx.stroke();
  }
};