lass ParticlePresets {
  static presets = {
      galaxy: {
          name: "🌌 Galaxy",
          config: {
              count: 3000,
              size: 1.8,
              opacity: 0.7,
              speed: 0.8,
              lifespan: 400,
              gravity: -0.02,
              friction: 0.99,
              repulsion: 2.5,
              mouseInfluence: 2,
              collisions: true,
              wrapEdges: false,
              color1: "#4a00e0",
              color2: "#8e2de2",
              colorMix: 0.7,
              shape: "circle",
              emissionPattern: "swirl",
              emissionRate: 20,
              spreadAngle: 360,
              initialVelocity: 1.2,
              bloom: true,
              trails: true,
              pulse: true
          }
      },
      
      fire: {
          name: "🔥 Firestorm",
          config: {
              count: 2000,
              size: 3.5,
              opacity: 0.9,
              speed: 1.8,
              lifespan: 120,
              gravity: -0.08,
              friction: 0.95,
              repulsion: 0.8,
              mouseInfluence: 4,
              collisions: false,
              wrapEdges: false,
              color1: "#ff0000",
              color2: "#ff9500",
              colorMix: 0.6,
              shape: "circle",
              emissionPattern: "fountain",
              emissionRate: 80,
              spreadAngle: 60,
              initialVelocity: 3.5,
              bloom: true,
              trails: false,
              pulse: true
          }
      },
      
      plasma: {
          name: "⚡ Plasma",
          config: {
              count: 1500,
              size: 2.5,
              opacity: 0.95,
              speed: 2.2,
              lifespan: 150,
              gravity: 0,
              friction: 0.98,
              repulsion: 3,
              mouseInfluence: 6,
              collisions: true,
              wrapEdges: true,
              color1: "#00ffcc",
              color2: "#cc00ff",
              colorMix: 0.5,
              shape: "circle",
              emissionPattern: "explosion",
              emissionRate: 30,
              spreadAngle: 360,
              initialVelocity: 2.8,
              bloom: true,
              trails: false,
              pulse: false
          }
      },
      
      smoke: {
          name: "💨 Smoke",
          config: {
              count: 1000,
              size: 8,
              opacity: 0.4,
              speed: 0.5,
              lifespan: 300,
              gravity: -0.04,
              friction: 0.99,
              repulsion: 1.2,
              mouseInfluence: 1.5,
              collisions: false,
              wrapEdges: false,
              color1: "#888888",
              color2: "#cccccc",
              colorMix: 0.8,
              shape: "circle",
              emissionPattern: "fountain",
              emissionRate: 15,
              spreadAngle: 120,
              initialVelocity: 1.2,
              bloom: false,
              trails: false,
              pulse: false
          }
      },
      
      confetti: {
          name: "🎉 Confetti",
          config: {
              count: 2500,
              size: 2,
              opacity: 0.9,
              speed: 1.5,
              lifespan: 200,
              gravity: 0.15,
              friction: 0.96,
              repulsion: 1,
              mouseInfluence: 2.5,
              collisions: true,
              wrapEdges: false,
              color1: "#ff0000",
              color2: "#ffff00",
              colorMix: 0.5,
              shape: "square",
              emissionPattern: "explosion",
              emissionRate: 50,
              spreadAngle: 360,
              initialVelocity: 4,
              bloom: false,
              trails: false,
              pulse: false
          }
      },
      
      bubbles: {
          name: "🫧 Bubbles",
          config: {
              count: 800,
              size: 6,
              opacity: 0.3,
              speed: 0.8,
              lifespan: 250,
              gravity: -0.06,
              friction: 0.985,
              repulsion: 2,
              mouseInfluence: 3,
              collisions: true,
              wrapEdges: false,
              color1: "#00a8ff",
              color2: "#9c88ff",
              colorMix: 0.4,
              shape: "circle",
              emissionPattern: "rain",
              emissionRate: 10,
              spreadAngle: 180,
              initialVelocity: 1.5,
              bloom: true,
              trails: false,
              pulse: true
          }
      },
      
      neon: {
          name: "Neon",
          config: {
              count: 1800,
              size: 2.2,
              opacity: 0.95,
              speed: 1.8,
              lifespan: 180,
              gravity: 0.02,
              friction: 0.975,
              repulsion: 2.8,
              mouseInfluence: 5,
              collisions: true,
              wrapEdges: false,
              color1: "#ff0080",
              color2: "#00ccff",
              colorMix: 0.5,
              shape: "circle",
              emissionPattern: "fountain",
              emissionRate: 45,
              spreadAngle: 45,
              initialVelocity: 2.5,
              bloom: true,
              trails: false,
              pulse: false
          }
      },
      
      sunset: {
          name: "Sunset",
          config: {
              color1: "#ff6b6b",
              color2: "#ffd93d",
              colorMix: 0.6
          }
      },
      
      ocean: {
          name: "Ocean",
          config: {
              color1: "#6bffb8",
              color2: "#2d76ff",
              colorMix: 0.4
          }
      },
      
      magic: {
          name: "Magic",
          config: {
              color1: "#9d4edd",
              color2: "#ff9e00",
              colorMix: 0.5
          }
      },
      
      mono: {
          name: "Monochrome",
          config: {
              color1: "#ffffff",
              color2: "#888888",
              colorMix: 0.3
          }
      }
  };
  
  static applyPreset(presetName) {
      const preset = this.presets[presetName];
      if (!preset) return false;
      
      const particleSystem = window.particleSystem;
      if (!particleSystem) return false;
      
      // Apply configuration
      Object.keys(preset.config).forEach(key => {
          particleSystem.updateConfig(key, preset.config[key]);
      });
      
      return true;
  }
  
  static getPresetList() {
      return Object.keys(this.presets);
  }
  
  static exportCurrentConfig() {
      const particleSystem = window.particleSystem;
      if (!particleSystem) return null;
      
      return {
          name: "Custom Preset",
          timestamp: new Date().toISOString(),
          config: particleSystem.getConfig()
      };
  }
  
  static importConfig(jsonString) {
      try {
          const config = JSON.parse(jsonString);
          const particleSystem = window.particleSystem;
          
          if (config && config.config && particleSystem) {
              particleSystem.setConfig(config.config);
              return true;
          }
      } catch (e) {
          console.error("Failed to import config:", e);
      }
      return false;
  }
}