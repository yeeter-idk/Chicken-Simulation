class chickenC {
  constructor(x, y, mother = "none", sex = 0, name = 0) {
    this.x = x;
    this.y = y;
    
    this.maxWalkSpeed = 25;
    this.minWalkSpeed = 17;
    this.walkSpeed = 0;
    
    this.sex = sex;
    this.name = name;
    this.mother = mother;
    
    this.fullness = 80 + Math.random() * 20; // 0 will die, 100 is fully fed
    this.matingThreshold = 75; // atleast this percent of fed
    
    this.MATINGFREQUENCY = 115; // every 115secs
    this.CHILDHOOD = 300; // 5min
    this.LIFESPAN = 1080; // 20min
    this.OLDAGEWARNING = 60; // 1min
    
    this.adult = false;
    this.sexuallyReady = false; // for males
    this.sexTimer = 0; // 0 - infinity, resets when mated
    this.matingWith = "none";
    this.age = 0; // in seconds
    // 5min -> 300 sec is chick
    // 5min onward is an adult
    // 18min -> 1080 and they die
    this.radius = 6;
    this.angle = Math.random() * Math.PI * 2;
    
    this.stun = 0;
    
    this.eventCache = new eventCacheC();
    this.dead = false;
    this.type = "chicken";
    
    eventManager.display(eventManager.individual(this) + " hatched.");
  } 
  
  eat(foodCandidates) {   
    for(let foodIndex of foodCandidates){
      if(foodManager.eaten.includes(foodIndex)) continue;
      
      let piece = foods[foodIndex];
      
      let dist = Math.hypot(this.x - piece.x, this.y - piece.y);
      
      if(dist <= this.radius && this.fullness + piece.nutrients <= 100){
        foodManager.eaten.push(foodIndex);
        
        this.fullness += piece.nutrients;
        
        this.stun += 1;
      }
    }
  }
  
  move(nearbyFood) { 
    // point to food
    if(nearbyFood.length > 0){
      let closestFood = this.getClosestPoint(nearbyFood);
      
      // wont overflow 
      if(this.fullness + closestFood.nutrients <= 100)
        this.angle = Math.atan2(closestFood.y - this.y, closestFood.x - this.x);
    }
    
    if(this.matingWith !== "none"){
      this.angle = Math.atan2(this.matingWith.y - this.y, this.matingWith.x - this.x);
    }
    
    if(!this.adult && this.mother !== "none"){
      let dx = this.mother.x - this.x;
      let dy = this.mother.y - this.y;
      let dist = Math.hypot(dx, dy);
      
      if(dist > 50)
        this.angle = Math.atan2(dy, dx);
    }
    
    let [dx, dy] = getVector(this.angle);
    
    if(this.stun <= 0.0001){
      this.x += dx * this.walkSpeed * deltaTime;
      this.y += dy * this.walkSpeed * deltaTime;
    }
    
    if(this.x - this.radius < 0){
      this.x = this.radius;     
      this.angle = Math.atan2(dy, Math.abs(dx));
    }
    if(this.x + this.radius > canvas.width){
      this.x = canvas.width - this.radius;     
      this.angle = Math.atan2(dy, -Math.abs(dx));
    }
    
    if(this.y - this.radius < 0){
      this.y = this.radius;     
      this.angle = Math.atan2(Math.abs(dy), dx);
    }
    if(this.y + this.radius > canvas.height){
      this.y = canvas.height - this.radius;     
      this.angle = Math.atan2(-Math.abs(dy), dx);
    }
  }
  
  mateCheck() {
    if(this.sex == "female")
      console.error("is female, only males control sex, not sexist or anything");
      
    let mate = this.matingWith;
    
    let dist = Math.hypot(this.x - mate.x, this.y - mate.y);
    if(dist <= this.radius + mate.radius){
      this.fullness -= 20;
      mate.fullness -= 35;
      
      this.sexTimer = 0;
      mate.sexTimer = 0;
      
      eventManager.display(eventManager.individual(this) + " and " + eventManager.individual(mate) + " mated.");
      
      /*chickens.push(new chickenC(
        mate.x, 
        mate.y,
        mate
      ));*/
      
      chickens.push(new eggC(
        mate.x, 
        mate.y,
        mate
      ));
    }
  }
 
  update() {
    this.eventCache.mark("oldage", this.age + this.OLDAGEWARNING > this.LIFESPAN);
    this.age += deltaTime;
    if(this.eventCache.changed("oldage", this.age + this.OLDAGEWARNING > this.LIFESPAN))
      eventManager.display(eventManager.individual(this) + " is getting old.")
    
    this.radius = 6 + this.age / 120;
    this.angle += (Math.random() * 2.5 - 1.25) * deltaTime; 
    this.walkSpeed = this.minWalkSpeed + 
      Math.sin(this.fullness / 100 * Math.PI) * (this.maxWalkSpeed - this.minWalkSpeed);
    
    if(this.age >= this.CHILDHOOD){
      if(!this.adult) 
        eventManager.display(eventManager.individual(this) + " grew up.");
        
      this.adult = true; // is adult
    }else{ //is child
      if(this.mother.dead){
        let availableMothers = [];
        
        // is female and an adult
        for(let chicken of chickens)
          if(chicken.adult)
            availableMothers.push(chicken);
        
        // there is atleast one available mother
        if(availableMothers.length > 0){
          this.mother = this.getClosestPoint(availableMothers);
          eventManager.display(eventManager.individual(this) + " picked " + eventManager.individual(this.mother) + " to be their \"Mother\"");          
        }else{
          this.mother = "none";
          eventManager.display(eventManager.individual(this) + " is orphaned.");
        }
      }
    }
      
    if(this.adult){
      let fullnessRatio = this.fullness / 100;
      this.sexTimer += deltaTime * fullnessRatio;
    }
    
    this.eventCache.mark("hungry", this.fullness < 50);
    if(this.mother !== "none" || this.adult){
      this.fullness -= deltaTime;
    }else this.fullness -= deltaTime * 2; // if orphan, gets hungry 2 times as fast
    if(this.eventCache.changed("hungry", this.fullness < 50)){
      this.sexTimer = 0;
      eventManager.display(eventManager.individual(this) + " is hungry.");
    }
    
    //checking changes
    this.eventCache.mark("sexytime", this.sexuallyReady);
    this.sexuallyReady = 
      this.adult && 
      this.fullness > this.matingThreshold &&
      this.sexTimer > this.MATINGFREQUENCY;
    if(this.eventCache.changed("sexytime", this.sexuallyReady, true))
      eventManager.display(eventManager.individual(this) + " wants to get freaky.");
      
    if(this.sexuallyReady && this.sex == "male" && this.matingWith === "none"){
      let possibleMates = [];
      for(let chicken of chickens)
        if(chicken.sexuallyReady && chicken != this && chicken.sex == "female")
          possibleMates.push(chicken);
      
      if(possibleMates.length > 0){
        let closestPossibleMate = this.getClosestPoint(possibleMates);
        
        this.matingWith = closestPossibleMate;
        closestPossibleMate.matingWith = this;
      }
    }
    
    if(!this.matingWith.sexuallyReady || !this.sexuallyReady ||
       this.matingWith.dead || this.dead || this.matingWith.matingWith != this)
      this.matingWith = "none";
    
    if(Math.random() < 0.001)
      this.stun = Math.random();
      
    let nearbyFood = partitioner.getNeighborhood(this.x, this.y);
    
    this.move(partitioner.getFoodPieces(nearbyFood));
    
    this.eat(nearbyFood);
    
    if(this.sex == "male" && this.matingWith !== "none")
      this.mateCheck();
    
    if(this.stun > 0.0001)
      this.stun = Math.max(this.stun - deltaTime, 0);
      
    // 1200sec = 20min = dies
    // < 0 = hunger = dies
    if(this.age >= this.LIFESPAN || this.fullness <= 0){
      if(this.age >= this.LIFESPAN)
        eventManager.display(eventManager.individual(this) + " died from old age.");
      
      if(this.fullness <= 0)
        eventManager.display(eventManager.individual(this) + " died from hunger.");
      
      this.dead = true;
      
      chickens.push(new ghostChickenC(
        this.x, 
        this.y,
        this.radius
      ));
      
      return true;
    }
      
    return false;
  }
  
  collideWith(other) {
    let diffX = this.x - other.x;
    let diffY = this.y - other.y;
    let dist = Math.hypot(diffX, diffY);
    let sumRadius = this.radius + other.radius;
    
    if(dist > sumRadius) return false;
    
    let ab = other.radius / this.radius;
    let ba = this.radius / other.radius;
    
    let overlap = sumRadius - dist;
    
    let [dx, dy] = normalize(diffX, diffY);
    
    let tdx = dx * overlap * ab;
    let tdy = dy * overlap * ab;
    
    let odx = dx * overlap * ba;
    let ody = dy * overlap * ba;
    
    this.x += tdx;
    this.y += tdy;
    
    other.x -= odx;
    other.y -= ody;
  }
  
  draw() {
    if(this.adult){
      if(this.sex == "male"){
        this.drawRooster();
      }else{
        this.drawHen();
      }
    }else{
      this.drawChick();
    }
    
    let topDisplay = 
      (this.fullness < 50 ? "🍗" : "") + 
      (this.sexuallyReady ? "❤️" : "") +
      (this.age + this.OLDAGEWARNING > this.LIFESPAN ? "👴" : "");
    
    ctx.font = "10px arial";
    this.drawText(this.name, 0, true);
    this.drawText(topDisplay, -12);
    
    //ctx.fillText(this.name, this.x, this.y);
    //ctx.fillText(this.sexuallyReady, this.x, this.y);
    //ctx.fillText(Math.floor(this.fullness), this.x, this.y);
  }
  
  drawText(text, yOffset, drawBackground = false) {
    let rect = ctx.measureText(text);
    if(drawBackground){
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = "black";
      ctx.fillRect(this.x - rect.width / 2, this.y - this.radius - 8 + yOffset, rect.width, 8);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "white";
    ctx.fillText(text, this.x - rect.width / 2, this.y - this.radius + yOffset);
  }
  
  drawChick() {
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    
    this.drawHead();
  }
  
  drawHen() {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    
    this.drawHead();
  }
  
  drawRooster() {
    ctx.fillStyle = "#bd753f";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    
    this.drawHead();
  }
  
  getClosestPoint(points){
    let index = 0; 
    let closestDist = 99999;
    
    for(let i = 0; i < points.length; i++){
      let point = points[i];
      let dist = Math.hypot(this.x - point.x, this.y - point.y);
      
      if(dist < closestDist){
        closestDist = dist;
        index = i;
      }
    }
    
    return points[index];
  }
  
  drawHead() {
    let arcSize = 10 / this.radius; // 0.5
    
    let [dx, dy] = getVector(this.angle);
    let [ldx, ldy] = getVector(this.angle + arcSize * 0.5);
    let [rdx, rdy] = getVector(this.angle - arcSize * 0.5);
    
    dx *= this.radius; dy *= this.radius;
    ldx *= this.radius; ldy *= this.radius;
    rdx *= this.radius; rdy *= this.radius;
    
    ctx.fillStyle = "#ffa815";
    ctx.beginPath();
    ctx.moveTo(this.x + dx * 1.5, this.y + dy * 1.5);
    ctx.lineTo(this.x + ldx, this.y + ldy);
    ctx.lineTo(this.x + rdx, this.y + rdy);
    ctx.lineTo(this.x + dx * 1.5, this.y + dy * 1.5);
    ctx.fill();
    
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(this.x + ldx, this.y + ldy, 1, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(this.x + rdx, this.y + rdy, 1, 0, Math.PI * 2);
    ctx.fill();
    
    if(this.adult){
      ctx.lineWidth = 1;
      ctx.strokeStyle = "red";
      ctx.beginPath();
      ctx.moveTo(this.x + dx * 0.7, this.y + dy * 0.7);
      ctx.lineTo(this.x, this.y);
      ctx.stroke();
    }
  }
}

class eventCacheC {
  constructor() {
    this.registers = {};
  }
  
  mark(id, value) {
    this.registers[id] = value;
  }
  
  changed(id, checkValue, isOneWay) {
    if(isOneWay){
      return this.registers[id] != checkValue && checkValue;
    }
    return this.registers[id] != checkValue;
  }
}

class eggC {
  constructor(x, y, mother = "none", sex = 0) {
    this.x = x;
    this.y = y;
    this.mother = mother;
    
    if(sex === 0){
      this.sex = Math.random() < 0.5 ? "male" : "female";
    }else this.sex = sex;
    
    this.name = nameManager.generateValidName(4, 8);
    
    this.radius = 8;
    
    this.type = "egg";
    
    this.INCUBATIONTIME = 100; // 30sec
    this.incubationTimer = 0;
    
    eventManager.display(eventManager.individual(this) + " is layed.");
  }
  
  collideWith(chick) {
    let diffX = this.x - chick.x;
    let diffY = this.y - chick.y;
    let dist = Math.hypot(diffX, diffY);
    let sumRadius = this.radius + chick.radius;
    
    if(dist > sumRadius) return false;
    
    let overlap = sumRadius - dist;
    
    let [dx, dy] = normalize(diffX, diffY);
    
    this.x += dx * overlap;
    this.y += dy * overlap;
  }
  
  update() {
    this.incubationTimer += deltaTime;
    if(this.incubationTimer > this.INCUBATIONTIME){
      
      chickens.push(new chickenC(
        this.x, 
        this.y,
        this.mother,
        this.sex,
        this.name
      ));
      
      return true;
    }
    
    if(this.x - this.radius < 0){
      this.x = this.radius;     
    }
    if(this.x + this.radius > canvas.width){
      this.x = canvas.width - this.radius;     
    }
    
    if(this.y - this.radius < 0){
      this.y = this.radius;     
    }
    if(this.y + this.radius > canvas.height){
      this.y = canvas.height - this.radius;     
    }
    
    return false;
  }
  
  draw() {
    ctx.font = "16px arial";
    let rect = ctx.measureText("🥚");
    ctx.fillText("🥚", this.x - rect.width / 2, this.y + 8);
  }
}

class ghostChickenC {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    
    this.type = "ghost";
    
    this.RISESPEED = -10;
    this.FADETIME = 8;
    this.timer = 0;
  }
  
  update() {
    this.y += this.RISESPEED * deltaTime;
    
    this.timer += deltaTime;
    if(this.timer > this.FADETIME){
      return true;
    }
    
    return false;
  }
  
  draw() {
    let fontSize = Math.round(this.radius * 2);
    
    ctx.font = fontSize + "px arial";
    
    ctx.globalAlpha = 1 - (this.timer / this.FADETIME);
    let rect = ctx.measureText("👼");
    ctx.fillText("👼", this.x - rect.width / 2, this.y + fontSize / 2);
    ctx.globalAlpha = 1;
  }
}