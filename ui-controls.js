class UIController {
  constructor() {
      this.particleSystem = null;
      this.isPaused = false;
      this.performanceMetrics = {
          fps: 60,
          cpu: 0,
          memory: 0,
          frameTime: 0
      };
      
      this.init();
  }
  
  init() {
      // Wait for particle system to be ready
      const checkSystem = setInterval(() => {
          if (window.particleSystem) {
              this.particleSystem = window.particleSystem;
              clearInterval(checkSystem);
              this.bindControls();
              this.initPerformanceMonitoring();
              this.showNotification("Particle System Ready!", "success");
          }
      }, 100);
  }
  
  bindControls() {
      // Bind sliders
      this.bindSlider('particleCountSlider', 'count', value => value);
      this.bindSlider('sizeSlider', 'size', value => value);
      this.bindSlider('opacitySlider', 'opacity', value => value);
      this.bindSlider('speedSlider', 'speed', value => value);
      this.bindSlider('lifespanSlider', 'lifespan', value => value);
      this.bindSlider('gravitySlider', 'gravity', value => value);
      this.bindSlider('frictionSlider', 'friction', value => value);
      this.bindSlider('repulsionSlider', 'repulsion', value => value);
      this.bindSlider('mouseSlider', 'mouseInfluence', value => value);
      this.bindSlider('colorMixSlider', 'colorMix', value => value);
      this.bindSlider('emissionSlider', 'emissionRate', value => value);
      this.bindSlider('spreadSlider', 'spreadAngle', value => value);
      this.bindSlider('velocitySlider', 'initialVelocity', value => value);
      
      // Bind color pickers
      this.bindColorPicker('color1Picker', 'color1');
      this.bindColorPicker('color2Picker', 'color2');
      
      // Bind color inputs
      this.bindColorInput('color1Input', 'color1');
      this.bindColorInput('color2Input', 'color2');
      
      // Bind toggles
      this.bindToggle('collisionToggle', 'collisions');
      this.bindToggle('wrapToggle', 'wrapEdges');
      this.bindToggle('bloomToggle', 'bloom');
      this.bindToggle('trailToggle', 'trails');
      this.bindToggle('pulseToggle', 'pulse');
      
      // Bind dropdowns
      this.bindDropdown('emissionPattern', 'emissionPattern');
      
      // Bind shape buttons
      document.querySelectorAll('.shape-option').forEach(btn => {
          btn.addEventListener('click', () => {
              document.querySelectorAll('.shape-option').forEach(b => b.classList.remove('active'));
              btn.classList.add('active');
              this.particleSystem.updateConfig('shape', btn.dataset.shape);
          });
      });
      
      // Bind color preset buttons
      document.querySelectorAll('.color-preset').forEach(btn => {
          btn.addEventListener('click', () => {
              ParticlePresets.applyPreset(btn.dataset.preset);
              this.updateUIFromSystem();
              this.showNotification(`Applied ${btn.dataset.preset} color preset`, "info");
          });
      });
      
      // Bind preset buttons
      document.querySelectorAll('.preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
              const presetName = btn.dataset.preset;
              if (ParticlePresets.applyPreset(presetName)) {
                  this.updateUIFromSystem();
                  this.showNotification(`Applied ${presetName} preset`, "success");
              }
          });
      });
      
      // Bind panel reset buttons
      document.querySelectorAll('.panel-reset').forEach(btn => {
          btn.addEventListener('click', () => {
              const panel = btn.dataset.panel;
              this.resetPanel(panel);
          });
      });
      
      // Bind action buttons
      document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
      document.getElementById('resetBtn').addEventListener('click', () => this.resetAll());
      document.getElementById('clearBtn').addEventListener('click', () => this.clearParticles());
      document.getElementById('randomizeBtn').addEventListener('click', () => this.randomize());
      document.getElementById('fullscreenBtn').addEventListener('click', () => this.toggleFullscreen());
      document.getElementById('exportBtn').addEventListener('click', () => this.showExportModal());
      
      // Bind export modal
      const exportModal = document.getElementById('exportModal');
      document.querySelector('.modal-close').addEventListener('click', () => {
          exportModal.classList.remove('active');
      });
      
      document.getElementById('copyJsonBtn').addEventListener('click', () => this.copyJson());
      document.getElementById('importBtn').addEventListener('click', () => this.importJson());
      
      // Close modal on outside click
      exportModal.addEventListener('click', (e) => {
          if (e.target === exportModal) {
              exportModal.classList.remove('active');
          }
      });
      
      // Bind copy buttons
      document.querySelectorAll('.btn-copy').forEach(btn => {
          btn.addEventListener('click', () => {
              const targetId = btn.dataset.target;
              const input = document.getElementById(targetId);
              input.select();
              document.execCommand('copy');
              this.showNotification("Color code copied!", "info");
          });
      });
      
      // Initialize UI from current system state
      this.updateUIFromSystem();
  }
  
  bindSlider(sliderId, configKey, transform = v => v) {
      const slider = document.getElementById(sliderId);
      const valueDisplay = document.getElementById(sliderId.replace('Slider', 'Value'));
      
      if (!slider) return;
      
      slider.addEventListener('input', () => {
          const value = transform(parseFloat(slider.value));
          this.particleSystem.updateConfig(configKey, value);
          if (valueDisplay) valueDisplay.textContent = value.toFixed(2);
      });
      
      // Set initial value
      slider.value = this.particleSystem.config[configKey];
      if (valueDisplay) valueDisplay.textContent = transform(parseFloat(slider.value)).toFixed(2);
  }
  
  bindColorPicker(pickerId, configKey) {
      const picker = document.getElementById(pickerId);
      if (!picker) return;
      
      picker.addEventListener('input', () => {
          this.particleSystem.updateConfig(configKey, picker.value);
          // Update corresponding input field
          const inputId = pickerId.replace('Picker', 'Input');
          const input = document.getElementById(inputId);
          if (input) input.value = picker.value;
      });
      
      // Set initial value
      picker.value = this.particleSystem.config[configKey];
  }
  
  bindColorInput(inputId, configKey) {
      const input = document.getElementById(inputId);
      if (!input) return;
      
      input.addEventListener('change', () => {
          let color = input.value;
          // Ensure it starts with #
          if (!color.startsWith('#')) color = '#' + color;
          // Ensure it's a valid hex color
          if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
              this.particleSystem.updateConfig(configKey, color);
              // Update corresponding picker
              const pickerId = inputId.replace('Input', 'Picker');
              const picker = document.getElementById(pickerId);
              if (picker) picker.value = color;
          }
      });
      
      // Set initial value
      input.value = this.particleSystem.config[configKey];
  }
  
  bindToggle(toggleId, configKey) {
      const toggle = document.getElementById(toggleId);
      if (!toggle) return;
      
      toggle.addEventListener('change', () => {
          this.particleSystem.updateConfig(configKey, toggle.checked);
      });
      
      // Set initial value
      toggle.checked = this.particleSystem.config[configKey];
  }
  
  bindDropdown(dropdownId, configKey) {
      const dropdown = document.getElementById(dropdownId);
      if (!dropdown) return;
      
      dropdown.addEventListener('change', () => {
          this.particleSystem.updateConfig(configKey, dropdown.value);
      });
      
      // Set initial value
      dropdown.value = this.particleSystem.config[configKey];
  }
  
  updateUIFromSystem() {
      const config = this.particleSystem.config;
      
      // Update sliders
      this.updateSlider('particleCountSlider', config.count);
      this.updateSlider('sizeSlider', config.size);
      this.updateSlider('opacitySlider', config.opacity);
      this.updateSlider('speedSlider', config.speed);
      this.updateSlider('lifespanSlider', config.lifespan);
      this.updateSlider('gravitySlider', config.gravity);
      this.updateSlider('frictionSlider', config.friction);
      this.updateSlider('repulsionSlider', config.repulsion);
      this.updateSlider('mouseSlider', config.mouseInfluence);
      this.updateSlider('colorMixSlider', config.colorMix);
      this.updateSlider('emissionSlider', config.emissionRate);
      this.updateSlider('spreadSlider', config.spreadAngle);
      this.updateSlider('velocitySlider', config.initialVelocity);
      
      // Update value displays
      this.updateValueDisplay('countValue', config.count);
      this.updateValueDisplay('sizeValue', config.size.toFixed(1));
      this.updateValueDisplay('opacityValue', config.opacity.toFixed(2));
      this.updateValueDisplay('speedValue', config.speed.toFixed(1));
      this.updateValueDisplay('lifespanValue', config.lifespan);
      this.updateValueDisplay('gravityValue', config.gravity.toFixed(2));
      this.updateValueDisplay('frictionValue', config.friction.toFixed(3));
      this.updateValueDisplay('repulsionValue', config.repulsion.toFixed(1));
      this.updateValueDisplay('mouseValue', config.mouseInfluence.toFixed(1));
      this.updateValueDisplay('colorMixValue', config.colorMix.toFixed(2));
      this.updateValueDisplay('emissionValue', config.emissionRate);
      this.updateValueDisplay('spreadValue', config.spreadAngle);
      this.updateValueDisplay('velocityValue', config.initialVelocity.toFixed(1));
      
      // Update color pickers and inputs
      this.updateColorPicker('color1Picker', config.color1);
      this.updateColorInput('color1Input', config.color1);
      this.updateColorPicker('color2Picker', config.color2);
      this.updateColorInput('color2Input', config.color2);
      
      // Update toggles
      this.updateToggle('collisionToggle', config.collisions);
      this.updateToggle('wrapToggle', config.wrapEdges);
      this.updateToggle('bloomToggle', config.bloom);
      this.updateToggle('trailToggle', config.trails);
      this.updateToggle('pulseToggle', config.pulse);
      
      // Update dropdown
      this.updateDropdown('emissionPattern', config.emissionPattern);
      
      // Update shape buttons
      document.querySelectorAll('.shape-option').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.shape === config.shape);
      });
  }
  
  updateSlider(sliderId, value) {
      const slider = document.getElementById(sliderId);
      if (slider) slider.value = value;
  }
  
  updateValueDisplay(displayId, value) {
      const display = document.getElementById(displayId);
      if (display) display.textContent = value;
  }
  
  updateColorPicker(pickerId, value) {
      const picker = document.getElementById(pickerId);
      if (picker) picker.value = value;
  }
  
  updateColorInput(inputId, value) {
      const input = document.getElementById(inputId);
      if (input) input.value = value;
  }
  
  updateToggle(toggleId, value) {
      const toggle = document.getElementById(toggleId);
      if (toggle) toggle.checked = value;
  }
  
  updateDropdown(dropdownId, value) {
      const dropdown = document.getElementById(dropdownId);
      if (dropdown) dropdown.value = value;
  }
  
  resetPanel(panelName) {
      const defaultConfig = {
          particle: {
              count: 1500,
              size: 4.2,
              opacity: 0.85,
              speed: 1.2,
              lifespan: 180
          },
          physics: {
              gravity: 0.05,
              friction: 0.97,
              repulsion: 1.5,
              mouseInfluence: 3.5,
              collisions: true,
              wrapEdges: false
          },
          color: {
              color1: '#ff0080',
              color2: '#00ccff',
              colorMix: 0.5,
              shape: 'circle'
          },
          emitter: {
              emissionPattern: 'fountain',
              emissionRate: 45,
              spreadAngle: 45,
              initialVelocity: 2.5,
              bloom: true,
              trails: false,
              pulse: false
          }
      };
      
      if (defaultConfig[panelName]) {
          Object.keys(defaultConfig[panelName]).forEach(key => {
              this.particleSystem.updateConfig(key, defaultConfig[panelName][key]);
          });
          this.updateUIFromSystem();
          this.showNotification(`${panelName} panel reset`, "info");
      }
  }
  
  togglePause() {
      this.isPaused = !this.isPaused;
      const btn = document.getElementById('pauseBtn');
      const icon = btn.querySelector('i');
      
      if (this.isPaused) {
          // Store animation frame ID to cancel it
          if (window.animationId) {
              cancelAnimationFrame(window.animationId);
          }
          icon.className = 'fas fa-play';
          btn.innerHTML = '<i class="fas fa-play"></i> Resume';
          this.showNotification("Particle simulation paused", "warning");
      } else {
          // Restart animation
          this.particleSystem.animate(performance.now());
          icon.className = 'fas fa-pause';
          btn.innerHTML = '<i class="fas fa-pause"></i> Pause';
          this.showNotification("Particle simulation resumed", "success");
      }
  }
  
  resetAll() {
      this.particleSystem.setConfig({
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
      });
      
      this.updateUIFromSystem();
      this.showNotification("All settings reset to default", "success");
  }
  
  clearParticles() {
      this.particleSystem.clearParticles();
      this.showNotification("All particles cleared", "warning");
  }
  
  randomize() {
      const randomConfig = this.particleSystem.randomize();
      this.particleSystem.setConfig(randomConfig);
      this.updateUIFromSystem();
      this.showNotification("Random configuration applied!", "success");
  }
  
  toggleFullscreen() {
      if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(err => {
              console.error(`Error attempting to enable fullscreen: ${err.message}`);
          });
      } else {
          if (document.exitFullscreen) {
              document.exitFullscreen();
          }
      }
  }
  
  showExportModal() {
      const exportModal = document.getElementById('exportModal');
      const exportJson = document.getElementById('exportJson');
      
      const config = ParticlePresets.exportCurrentConfig();
      if (config) {
          exportJson.value = JSON.stringify(config, null, 2);
          exportModal.classList.add('active');
      }
  }
  
  copyJson() {
      const exportJson = document.getElementById('exportJson');
      exportJson.select();
      document.execCommand('copy');
      this.showNotification("Configuration copied to clipboard!", "success");
  }
  
  importJson() {
      const importJson = document.getElementById('importJson');
      
      if (ParticlePresets.importConfig(importJson.value)) {
          this.updateUIFromSystem();
          this.showNotification("Configuration imported successfully!", "success");
          document.getElementById('exportModal').classList.remove('active');
      } else {
          this.showNotification("Invalid JSON configuration", "error");
      }
  }
  
  initPerformanceMonitoring() {
      setInterval(() => {
          this.updatePerformanceMetrics();
      }, 1000);
  }
  
  updatePerformanceMetrics() {
      // Update FPS
      document.getElementById('fpsCounter').textContent = this.particleSystem.fps;
      
      // Simulate CPU usage (in a real app, you'd use performance API)
      this.performanceMetrics.cpu = Math.min(100, Math.max(5, 
          (this.particleSystem.particles.length / 100) + 
          (Math.sin(Date.now() * 0.001) * 10 + 30)
      ));
      
      // Simulate memory usage
      this.performanceMetrics.memory = Math.round(
          (this.particleSystem.particles.length * 0.05) + 
          (Math.random() * 20)
      );
      
      // Calculate frame time
      this.performanceMetrics.frameTime = Math.round(1000 / this.particleSystem.fps);
      
      // Update display
      document.getElementById('cpuCounter').textContent = Math.round(this.performanceMetrics.cpu);
      document.getElementById('memoryCounter').textContent = this.performanceMetrics.memory;
      document.getElementById('frameTime').textContent = this.performanceMetrics.frameTime;
  }
  
  showNotification(message, type = "info") {
      const container = document.getElementById('notificationContainer');
      const notification = document.createElement('div');
      notification.className = `notification ${type}`;
      notification.innerHTML = `
          <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
          <span>${message}</span>
      `;
      
      container.appendChild(notification);
      
      // Remove after 3 seconds
      setTimeout(() => {
          if (notification.parentNode) {
              notification.style.animation = 'fadeOut 0.3s forwards';
              setTimeout(() => {
                  if (notification.parentNode) {
                      notification.parentNode.removeChild(notification);
                  }
              }, 300);
          }
      }, 3000);
  }
}

// Initialize UI Controller when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.uiController = new UIController();
});