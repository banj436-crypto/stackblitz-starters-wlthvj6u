console.log('Hello!');
lass ParticleSystem {
  constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.mouse = { x: 0, y: 0, radius: 100, active: false };
      this.lastTime = 0;
      this.fps = 60;
      this.frameCount = 0;
      this.lastFpsUpdate = 0;
      
      // Default configuration
      this.config = {
          count: 1500,
          size: 4.2,
          opacity: 0.85,
          speed: 1.2,
          lifespan: 180,
          gravity: 0.05,
          friction: 0.97,
          repulsion: 1.5,
          mouseInfluence: 3.5,
          collisions: true,
          wrapEdges: false,
          color1: '#ff0080',
          color2: '#00ccff',
          colorMix: 0.5,
          shape: 'circle',
          emissionPattern: 'fountain',
          emissionRate: 45,
          spreadAngle: 45,
          initialVelocity: 2.5,
          bloom: true,
          trails: false,
          pulse: false
      };
      
      this.setupCanvas();
      this.setupEventListeners();
      this.initializeParticles();
      this.animate(0);
  }
  
  setupCanvas() {
      this.resizeCanvas();
      window.addEventListener('resize', () => this.resizeCanvas());
  }
  
  resizeCanvas() {
      this.canvas.width = this.canvas.clientWidth;
      this.canvas.height = this.canvas.clientHeight;
      this.width = this.canvas.width;
      this.height = this.canvas.height;
  }
  
  setupEventListeners() {
      this.canvas.addEventListener('mousemove', (e) => {
          const rect = this.canvas.getBoundingClientRect();
          this.mouse.x = e.clientX - rect.left;
          this.mouse.y = e.clientY - rect.top;
          this.mouse.active = true;
      });
      
      this.canvas.addEventListener('mouseleave', () => {
          this.mouse.active = false;
      });
      
      this.canvas.addEventListener('touchmove', (e) => {
          e.preventDefault();
          const rect = this.canvas.getBoundingClientRect();
          this.mouse.x = e.touches[0].clientX - rect.left;
          this.mouse.y = e.touches[0].clientY - rect.top;
          this.mouse.active = true;
      }, { passive: false });
      
      this.canvas.addEventListener('touchend', () => {
          this.mouse.active = false;
      });
  }
  
  initializeParticles() {
      this.particles = [];
      for (let i = 0; i < this.config.count; i++) {
          this.particles.push(this.createParticle());
      }
  }
  
  createParticle(emitterX = null, emitterY = null) {
      const x = emitterX !== null ? emitterX : Math.random() * this.width;
      const y = emitterY !== null ? emitterY : Math.random() * this.height;
      
      // Calculate velocity based on emission pattern
      let vx = 0, vy = 0;
      const speed = (Math.random() * 0.5 + 0.75) * this.config.initialVelocity * this.config.speed;
      
      switch(this.config.emissionPattern) {
          case 'explosion':
              const angle = Math.random() * Math.PI * 2;
              vx = Math.cos(angle) * speed;
              vy = Math.sin(angle) * speed;
              break;
              
          case 'fountain':
              vx = (Math.random() - 0.5) * speed * 0.5;
              vy = -Math.random() * speed * 1.5;
              break;
              
          case 'rain':
              vx = (Math.random() - 0.5) * speed * 0.2;
              vy = speed * 1.2;
              break;
              
          case 'snow':
              vx = (Math.random() - 0.5) * speed * 0.3;
              vy = speed * 0.7;
              break;
              
          case 'swirl':
              const radius = Math.random() * 100 + 50;
              const swirlSpeed = speed * 0.05;
              vx = -Math.sin(Date.now() * 0.001 + radius) * swirlSpeed;
              vy = Math.cos(Date.now() * 0.001 + radius) * swirlSpeed;
              break;
              
          case 'wave':
              vx = Math.cos(y * 0.01) * speed;
              vy = Math.sin(x * 0.01) * speed * 0.5;
              break;
              
          default: // random
              vx = (Math.random() - 0.5) * speed * 2;
              vy = (Math.random() - 0.5) * speed * 2;
      }
      
      // Apply spread angle for directional patterns
      if (this.config.emissionPattern !== 'random') {
          const spread = this.config.spreadAngle * Math.PI / 180;
          const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * spread;
          const velocity = Math.sqrt(vx*vx + vy*vy);
          vx = Math.cos(angle) * velocity;
          vy = Math.sin(angle) * velocity;
      }
      
      // Convert hex colors to RGB
      const c1 = this.hexToRgb(this.config.color1);
      const c2 = this.hexToRgb(this.config.color2);
      
      return {
          x, y,
          vx, vy,
          originalX: x,
          originalY: y,
          size: (Math.random() * 0.5 + 0.75) * this.config.size,
          originalSize: 0,
          color: {
              r: c1.r + (c2.r - c1.r) * Math.random() * this.config.colorMix,
              g: c1.g + (c2.g - c1.g) * Math.random() * this.config.colorMix,
              b: c1.b + (c2.b - c1.b) * Math.random() * this.config.colorMix,
              a: this.config.opacity * (0.7 + Math.random() * 0.3)
          },
          life: this.config.lifespan * (0.5 + Math.random() * 0.5),
          maxLife: 0,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.05,
          pulsePhase: Math.random() * Math.PI * 2
      };
  }
  
  hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
      } : { r: 255, g: 0, b: 128 };
  }
  
  updateParticles(deltaTime) {
      const delta = Math.min(deltaTime * 0.06, 2); // Normalize delta time
      
      for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          
          // Apply forces
          p.vy += this.config.gravity * delta;
          p.vx *= Math.pow(this.config.friction, delta);
          p.vy *= Math.pow(this.config.friction, delta);
          
          // Mouse interaction
          if (this.mouse.active && this.config.mouseInfluence > 0) {
              const dx = this.mouse.x - p.x;
              const dy = this.mouse.y - p.y;
              const distance = Math.sqrt(dx*dx + dy*dy);
              
              if (distance < this.mouse.radius) {
                  const force = this.config.mouseInfluence * (1 - distance / this.mouse.radius);
                  const angle = Math.atan2(dy, dx);
                  
                  if (this.config.repulsion > 0) {
                      // Repulsion from mouse
                      p.vx -= Math.cos(angle) * force * delta;
                      p.vy -= Math.sin(angle) * force * delta;
                  } else {
                      // Attraction to mouse
                      p.vx += Math.cos(angle) * force * delta;
                      p.vy += Math.sin(angle) * force * delta;
                  }
              }
          }
          
          // Update position
          p.x += p.vx * delta;
          p.y += p.vy * delta;
          
          // Boundary handling
          if (this.config.wrapEdges) {
              if (p.x < 0) p.x = this.width;
              if (p.x > this.width) p.x = 0;
              if (p.y < 0) p.y = this.height;
              if (p.y > this.height) p.y = 0;
          } else {
              // Bounce with damping
              if (p.x < 0 || p.x > this.width) {
                  p.vx *= -0.8;
                  p.x = p.x < 0 ? 0 : this.width;
              }
              if (p.y < 0 || p.y > this.height) {
                  p.vy *= -0.8;
                  p.y = p.y < 0 ? 0 : this.height;
              }
          }
          
          // Collisions
          if (this.config.collisions && i % 3 === 0) { // Check every 3rd particle for performance
              for (let j = i + 1; j < Math.min(i + 10, this.particles.length); j++) {
                  const p2 = this.particles[j];
                  const dx = p2.x - p.x;
                  const dy = p2.y - p.y;
                  const distance = Math.sqrt(dx*dx + dy*dy);
                  const minDist = p.size + p2.size;
                  
                  if (distance < minDist && distance > 0) {
                      const angle = Math.atan2(dy, dx);
                      const force = (minDist - distance) / minDist * 0.5;
                      
                      p.vx -= Math.cos(angle) * force * delta;
                      p.vy -= Math.sin(angle) * force * delta;
                      p2.vx += Math.cos(angle) * force * delta;
                      p2.vy += Math.sin(angle) * force * delta;
                  }
              }
          }
          
          // Update life and pulsation
          p.life -= delta;
          p.rotation += p.rotationSpeed * delta;
          
          if (this.config.pulse) {
              p.pulsePhase += 0.05 * delta;
              p.size = p.originalSize * (0.7 + 0.3 * Math.sin(p.pulsePhase));
          }
          
          // Remove dead particles and emit new ones
          if (p.life <= 0) {
              this.particles.splice(i, 1);
              if (this.config.emissionRate > 0 && Math.random() < this.config.emissionRate / 1000) {
                  const emitterX = this.mouse.active ? this.mouse.x : this.width / 2;
                  const emitterY = this.mouse.active ? this.mouse.y : this.height / 2;
                  this.particles.push(this.createParticle(emitterX, emitterY));
              }
          }
      }
      
      // Ensure minimum particle count
      while (this.particles.length < this.config.count * 0.9) {
          this.particles.push(this.createParticle());
      }
  }
  
  drawParticles() {
      // Clear with trail effect
      if (this.config.trails) {
          this.ctx.fillStyle = 'rgba(10, 14, 23, 0.1)';
          this.ctx.fillRect(0, 0, this.width, this.height);
      } else {
          this.ctx.clearRect(0, 0, this.width, this.height);
      }
      
      // Draw particles
      for (const p of this.particles) {
          this.ctx.save();
          this.ctx.globalAlpha = p.color.a * (p.life / p.maxLife);
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate(p.rotation);
          
          this.ctx.fillStyle = `rgb(${p.color.r}, ${p.color.g}, ${p.color.b})`;
          
          switch(this.config.shape) {
              case 'circle':
                  this.ctx.beginPath();
                  this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                  this.ctx.fill();
                  break;
                  
              case 'square':
                  this.ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
                  break;
                  
              case 'triangle':
                  this.ctx.beginPath();
                  this.ctx.moveTo(0, -p.size);
                  this.ctx.lineTo(p.size * 0.866, p.size * 0.5);
                  this.ctx.lineTo(-p.size * 0.866, p.size * 0.5);
                  this.ctx.closePath();
                  this.ctx.fill();
                  break;
                  
              case 'star':
                  this.drawStar(0, 0, p.size * 0.7, p.size * 1.4, 5);
                  break;
                  
              case 'line':
                  this.ctx.lineWidth = p.size * 0.5;
                  this.ctx.beginPath();
                  this.ctx.moveTo(-p.size, 0);
                  this.ctx.lineTo(p.size, 0);
                  this.ctx.stroke();
                  break;
          }
          
          this.ctx.restore();
      }
      
      // Bloom effect (post-processing glow)
      if (this.config.bloom) {
          this.applyBloom();
      }
  }
  
  drawStar(cx, cy, innerRadius, outerRadius, points) {
      this.ctx.beginPath();
      const angle = Math.PI / points;
      
      for (let i = 0; i < 2 * points; i++) {
          const radius = i % 2 === 0 ? outerRadius : innerRadius;
          const x = cx + Math.cos(i * angle) * radius;
          const y = cy + Math.sin(i * angle) * radius;
          
          if (i === 0) {
              this.ctx.moveTo(x, y);
          } else {
              this.ctx.lineTo(x, y);
          }
      }
      
      this.ctx.closePath();
      this.ctx.fill();
  }
  
  applyBloom() {
      const bloomCanvas = document.createElement('canvas');
      bloomCanvas.width = this.width;
      bloomCanvas.height = this.height;
      const bloomCtx = bloomCanvas.getContext('2d');
      
      // Copy and blur
      bloomCtx.filter = 'blur(8px)';
      bloomCtx.drawImage(this.canvas, 0, 0);
      
      // Composite with original
      this.ctx.globalCompositeOperation = 'screen';
      this.ctx.drawImage(bloomCanvas, 0, 0);
      this.ctx.globalCompositeOperation = 'source-over';
  }
  
  animate(time) {
      this.frameCount++;
      
      // Calculate delta time
      const deltaTime = time - this.lastTime;
      this.lastTime = time;
      
      // Update FPS counter every second
      if (time - this.lastFpsUpdate > 1000) {
          this.fps = Math.round((this.frameCount * 1000) / (time - this.lastFpsUpdate));
          this.lastFpsUpdate = time;
          this.frameCount = 0;
      }
      
      // Update and draw
      this.updateParticles(deltaTime);
      this.drawParticles();
      
      // Update particle count display
      document.getElementById('particleCount').textContent = this.particles.length.toLocaleString();
      
      requestAnimationFrame((t) => this.animate(t));
  }
  
  updateConfig(key, value) {
      this.config[key] = value;
      
      // Special handling for certain properties
      switch(key) {
          case 'count':
              const diff = value - this.particles.length;
              if (diff > 0) {
                  for (let i = 0; i < diff; i++) {
                      this.particles.push(this.createParticle());
                  }
              } else if (diff < 0) {
                  this.particles.length = Math.max(0, this.particles.length + diff);
              }
              break;
              
          case 'color1':
          case 'color2':
          case 'colorMix':
              // Update colors gradually
              const c1 = this.hexToRgb(this.config.color1);
              const c2 = this.hexToRgb(this.config.color2);
              
              for (const p of this.particles) {
                  p.color.r = c1.r + (c2.r - c1.r) * Math.random() * this.config.colorMix;
                  p.color.g = c1.g + (c2.g - c1.g) * Math.random() * this.config.colorMix;
                  p.color.b = c1.b + (c2.b - c1.b) * Math.random() * this.config.colorMix;
              }
              break;
              
          case 'emissionPattern':
              // Reset particles for new pattern
              this.initializeParticles();
              break;
      }
  }
  
  clearParticles() {
      this.particles = [];
  }
  
  randomize() {
      const randomConfig = {
          count: Math.floor(Math.random() * 5000) + 500,
          size: Math.random() * 15 + 1,
          opacity: Math.random() * 0.8 + 0.2,
          speed: Math.random() * 4 + 0.5,
          lifespan: Math.random() * 400 + 100,
          gravity: (Math.random() - 0.5) * 0.3,
          friction: 0.9 + Math.random() * 0.099,
          repulsion: Math.random() * 4,
          mouseInfluence: Math.random() * 8,
          color1: '#' + Math.floor(Math.random() * 16777215).toString(16),
          color2: '#' + Math.floor(Math.random() * 16777215).toString(16),
          colorMix: Math.random(),
          shape: ['circle', 'square', 'triangle', 'star', 'line'][Math.floor(Math.random() * 5)],
          emissionPattern: ['explosion', 'fountain', 'rain', 'snow', 'swirl', 'wave', 'random'][Math.floor(Math.random() * 7)]
      };
      
      return randomConfig;
  }
  
  getConfig() {
      return JSON.parse(JSON.stringify(this.config));
  }
  
  setConfig(newConfig) {
      Object.assign(this.config, newConfig);
      this.initializeParticles();
  }
}

// Initialize particle system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('particleCanvas');
  window.particleSystem = new ParticleSystem(canvas);
});