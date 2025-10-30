class foodC {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    
    this.nutrients = 20;
  }
  
  draw() {
    ctx.fillRect(this.x - 1, this.y - 1, 2, 2);
  }
}