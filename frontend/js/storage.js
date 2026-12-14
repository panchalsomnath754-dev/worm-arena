/**
 * WORM ARENA - Ultimate Storage, 105+ Original Skins, 10-Category ₹0 Free Shop,
 * Player Profile, 7-Day Login Streak, Daily/Weekly Missions & Leaderboards.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const STORAGE_KEY = 'worm_arena_save_v3';

  // Core 34 Flagship Original Skins (preserving every ID from previous versions)
  const BASE_SKINS = [
    { id: 'emerald_viper', name: 'Emerald Viper', category: 'Starter', price: 0, futurePrice: 0, colors: ['#10b981', '#059669', '#34d399'], pattern: 'striped', finColor: '#6ee7b7', glow: '#10b981', desc: 'Classic agile arena serpent with vibrant emerald scales.' },
    { id: 'crimson_blaze', name: 'Crimson Blaze', category: 'Fire', price: 0, futurePrice: 0, colors: ['#ef4444', '#dc2626', '#f97316'], pattern: 'gradient', finColor: '#fca5a5', glow: '#ef4444', desc: 'Fiery red-to-amber gradient built for aggressive hunters.' },
    { id: 'cobalt_tidals', name: 'Cobalt Tidal', category: 'Ice', price: 0, futurePrice: 0, colors: ['#3b82f6', '#1d4ed8', '#06b6d4'], pattern: 'rings', finColor: '#93c5fd', glow: '#3b82f6', desc: 'Deep ocean blue rings with bright cyan bioluminescence.' },
    { id: 'sunburst_gold', name: 'Sunburst Citrus', category: 'Starter', price: 0, futurePrice: 0, colors: ['#f59e0b', '#d97706', '#fde047'], pattern: 'spotted', finColor: '#fef08a', glow: '#f59e0b', desc: 'Radiant golden scales with warm solar spots.' },
    { id: 'neon_cyber', name: 'Cyberpunk Pulse', category: 'Neon', price: 0, futurePrice: 120, colors: ['#f43f5e', '#8b5cf6', '#06b6d4'], pattern: 'neon_pulse', animated: true, finColor: '#22d3ee', glow: '#06b6d4', desc: 'Animated synthwave pulse surging down the body segments.' },
    { id: 'neon_viper', name: 'Neon Overdrive', category: 'Neon', price: 0, futurePrice: 140, colors: ['#00f5d4', '#090d16', '#00bbf9'], pattern: 'neon_pulse', animated: true, finColor: '#00f5d4', glow: '#00f5d4', desc: 'High-contrast neon turquoise circuits over pitch-black armor.' },
    { id: 'laser_magenta', name: 'Laser Grid Magenta', category: 'Neon', price: 0, futurePrice: 150, colors: ['#ff007f', '#1e1b4b', '#00f2fe'], pattern: 'rings', finColor: '#ff007f', glow: '#ff007f', desc: '80s arcade laser magenta rings with electric cyan accents.' },
    { id: 'hyper_cyan', name: 'Hyper Ion Cyan', category: 'Neon', price: 0, futurePrice: 160, colors: ['#22d3ee', '#0f172a', '#a855f7'], pattern: 'striped', finColor: '#67e8f9', glow: '#22d3ee', desc: 'Luminous ion-blue stripes built for high-speed arena drifters.' },
    { id: 'synthwave_sunset', name: 'Synthwave Outrun', category: 'Neon', price: 0, futurePrice: 180, colors: ['#ff0844', '#ffb199', '#7928ca'], pattern: 'gradient', finColor: '#fde047', glow: '#ff0844', desc: 'Retro-futuristic outrun horizon blending neon magenta and sunset gold.' },
    { id: 'electric_lime', name: 'Acid Cyber Lime', category: 'Neon', price: 0, futurePrice: 170, colors: ['#a3e635', '#090d16', '#22c55e'], pattern: 'neon_pulse', animated: true, finColor: '#bef264', glow: '#a3e635', desc: 'Glowing ultraviolet lime nodes pulsing at 60Hz.' },
    { id: 'arctic_frost', name: 'Glacier Frost', category: 'Ice', price: 0, futurePrice: 200, colors: ['#38bdf8', '#e0f2fe', '#0284c7'], pattern: 'frost', finColor: '#bae6fd', glow: '#38bdf8', desc: 'Sub-zero crystalline blue gradient with icy shimmer.' },
    { id: 'sakura_bloom', name: 'Sakura Blossom', category: 'Gradient', price: 0, futurePrice: 220, colors: ['#fb7185', '#fda4af', '#fff1f2'], pattern: 'spotted', finColor: '#ffe4e6', glow: '#fb7185', desc: 'Soft cherry blossom petals drifting over rose-gold scales.' },
    { id: 'coral_reef', name: 'Tropical Reef', category: 'Gradient', price: 0, futurePrice: 230, colors: ['#ff6b6b', '#4ecdc4', '#ffe66d'], pattern: 'rings', finColor: '#4ecdc4', glow: '#ff6b6b', desc: 'Vibrant coral, turquoise, and sunny reef bands.' },
    { id: 'aurora_borealis', name: 'Aurora Borealis', category: 'Gradient', price: 0, futurePrice: 250, colors: ['#10b981', '#06b6d4', '#8b5cf6'], pattern: 'gradient', finColor: '#6ee7b7', glow: '#06b6d4', desc: 'Northern lights polar curtain flowing from emerald to violet.' },
    { id: 'twilight_mirage', name: 'Twilight Mirage', category: 'Gradient', price: 0, futurePrice: 240, colors: ['#6366f1', '#ec4899', '#f59e0b'], pattern: 'gradient', finColor: '#f472b6', glow: '#ec4899', desc: 'Dusk desert mirage shifting smoothly through indigo, rose, and amber.' },
    { id: 'oceanic_abyss', name: 'Abyssal Trench', category: 'Ice', price: 0, futurePrice: 210, colors: ['#0284c7', '#1e3a8a', '#00f5d4'], pattern: 'frost', finColor: '#38bdf8', glow: '#00f5d4', desc: 'Deep pelagic blue gradient with bioluminescent trench highlights.' },
    { id: 'copper_steampunk', name: 'Clockwork Brass', category: 'Metallic', price: 0, futurePrice: 260, colors: ['#b45309', '#78350f', '#fbbf24'], pattern: 'metallic', finColor: '#fcd34d', glow: '#d97706', desc: 'Polished bronze and brass mechanical segments with specular sheen.' },
    { id: 'titanium_chrome', name: 'Titanium Chrome', category: 'Metallic', price: 0, futurePrice: 290, colors: ['#cbd5e1', '#475569', '#f8fafc'], pattern: 'metallic', finColor: '#e2e8f0', glow: '#94a3b8', desc: 'Mirror-polished aerospace titanium armor with silver reflections.' },
    { id: 'liquid_gold', name: '24K Sovereign Gold', category: 'Metallic', price: 0, futurePrice: 340, colors: ['#fbbf24', '#92400e', '#fef08a'], pattern: 'metallic', finColor: '#fef08a', glow: '#fbbf24', desc: 'Gleaming solid gold bullion scales crafted for top-ranked champions.' },
    { id: 'rose_gold_alloy', name: 'Rose Gold Luxe', category: 'Metallic', price: 0, futurePrice: 310, colors: ['#fda4af', '#9f1239', '#ffe4e6'], pattern: 'metallic', finColor: '#fecdd3', glow: '#fb7185', desc: 'Brushed rose-gold metallic finish with satin pearl highlights.' },
    { id: 'obsidian_steel', name: 'Damascus Obsidian', category: 'Metallic', price: 0, futurePrice: 320, colors: ['#334155', '#0f172a', '#38bdf8'], pattern: 'metallic', finColor: '#38bdf8', glow: '#0284c7', desc: 'Forged dark carbon steel with sapphire-tempered edge accents.' },
    { id: 'amethyst_royal', name: 'Amethyst Monarch', category: 'Pattern', price: 0, futurePrice: 150, colors: ['#9333ea', '#6b21a8', '#e879f9'], pattern: 'diamond', finColor: '#f0abfc', glow: '#a855f7', desc: 'Regal violet diamond lattice with crystalline highlights.' },
    { id: 'candy_swirl', name: 'Peppermint Swirl', category: 'Pattern', price: 0, futurePrice: 160, colors: ['#ec4899', '#ffffff', '#f472b6'], pattern: 'candy', finColor: '#fbcfe8', glow: '#ec4899', desc: 'Sweet alternating pink and pearl-white candy stripes.' },
    { id: 'toxic_hazard', name: 'Bio-Hazard', category: 'Pattern', price: 0, futurePrice: 180, colors: ['#84cc16', '#1e293b', '#bef264'], pattern: 'hazard', finColor: '#d9f99d', glow: '#84cc16', desc: 'High-contrast radioactive lime and obsidian warning bands.' },
    { id: 'bumble_stripes', name: 'Hornet Striker', category: 'Pattern', price: 0, futurePrice: 190, colors: ['#eab308', '#171717', '#fef08a'], pattern: 'striped', finColor: '#fde047', glow: '#eab308', desc: 'Bold black and electric yellow hornet armor.' },
    { id: 'emerald_dragon', name: 'Jade Leviathan', category: 'Pattern', price: 0, futurePrice: 280, colors: ['#047857', '#10b981', '#fbbf24'], pattern: 'dragon', finColor: '#fbbf24', glow: '#10b981', desc: 'Mythic jade scales trimmed with imperial gold dorsal spines.' },
    { id: 'mint_choco', name: 'Mint Sorbet', category: 'Pattern', price: 0, futurePrice: 175, colors: ['#2dd4bf', '#3f2e21', '#99f6e4'], pattern: 'spotted', finColor: '#5eead4', glow: '#14b8a6', desc: 'Cool minty turquoise dotted with rich cocoa flecks.' },
    { id: 'stealth_phantom', name: 'Shadow Phantom', category: 'Animated', price: 0, futurePrice: 320, colors: ['#1e293b', '#0f172a', '#6366f1'], pattern: 'neon_pulse', animated: true, finColor: '#818cf8', glow: '#6366f1', desc: 'Dark stealth plating with indigo plasma conduits.' },
    { id: 'magma_core', name: 'Magma Core', category: 'Fire', price: 0, futurePrice: 240, colors: ['#7f1d1d', '#ea580c', '#facc15'], pattern: 'lava', animated: true, finColor: '#fde047', glow: '#f97316', desc: 'Molten volcanic crust with glowing animated lava fissures.' },
    { id: 'galaxy_nebula', name: 'Cosmic Nebula', category: 'Galaxy', price: 0, futurePrice: 350, colors: ['#312e81', '#7c3aed', '#ec4899', '#38bdf8'], pattern: 'galaxy', animated: true, finColor: '#c084fc', glow: '#8b5cf6', desc: 'Deep space starfield with twinkling cosmic dust.' },
    { id: 'rainbow_prism', name: 'Prismatic Hyper', category: 'Rainbow', price: 0, futurePrice: 450, colors: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7'], pattern: 'rainbow', animated: true, finColor: '#ffffff', glow: '#f43f5e', desc: 'Continuously shifting full-spectrum holographic rainbow.' },
    { id: 'electric_plasma', name: 'Volt Overdrive', category: 'Electric', price: 0, futurePrice: 380, colors: ['#0284c7', '#38bdf8', '#fef08a'], pattern: 'plasma', animated: true, finColor: '#fef08a', glow: '#38bdf8', desc: 'High-voltage storm arcs crackling along every segment.' },
    { id: 'solar_emperor', name: 'Solar Sovereign', category: 'Fire', price: 0, futurePrice: 500, colors: ['#fbbf24', '#f59e0b', '#ffffff', '#ef4444'], pattern: 'celestial', animated: true, finColor: '#fef08a', glow: '#fbbf24', desc: 'Radiant golden celestial armor worn by arena champions.' },
    { id: 'void_singularity', name: 'Void Singularity', category: 'Galaxy', price: 0, futurePrice: 600, colors: ['#090d16', '#701a75', '#f43f5e', '#22d3ee'], pattern: 'galaxy', animated: true, finColor: '#f43f5e', glow: '#e11d48', desc: 'Event-horizon dark matter core with crimson accretion halo.' }
  ];

  // Generate 71 additional original skins across Neon, Fire, Ice, Electric, Galaxy, Rainbow, Metallic, Gradient, Pattern (Total = 105 Skins!)
  const EXTRA_SERIES = [
    { prefix: 'neon_flux', label: 'Neon Flux', category: 'Neon', pattern: 'neon_pulse', animated: true, palettes: [['#00f5d4','#111827','#ff007f'],['#38bdf8','#0f172a','#f43f5e'],['#a855f7','#090d16','#22d3ee'],['#4ade80','#0f172a','#fde047'],['#f472b6','#1e1b4b','#38bdf8'],['#fb923c','#090d16','#f43f5e'],['#2dd4bf','#0f172a','#a855f7'],['#facc15','#090d16','#06b6d4'],['#60a5fa','#1e1b4b','#34d399']] },
    { prefix: 'fire_drake', label: 'Inferno Drake', category: 'Fire', pattern: 'lava', animated: true, palettes: [['#dc2626','#7f1d1d','#fde047'],['#ea580c','#431407','#facc15'],['#f97316','#991b1b','#fef08a'],['#ef4444','#450a0a','#fb923c'],['#b91c1c','#1c1917','#f59e0b'],['#fb7185','#881337','#fde047'],['#f43f5e','#4c0519','#fbbf24'],['#e11d48','#7c2d12','#fed7aa']] },
    { prefix: 'ice_crystal', label: 'Zero Kelvin', category: 'Ice', pattern: 'frost', animated: false, palettes: [['#7dd3fc','#0c4a6e','#f0f9ff'],['#38bdf8','#1e3a8a','#bae6fd'],['#67e8f9','#164e63','#ecfeff'],['#93c5fd','#1e40af','#dbeafe'],['#22d3ee','#083344','#cffafe'],['#818cf8','#1e1b4b','#e0e7ff'],['#5eead4','#134e4a','#ccfbf1'],['#a5f3fc','#0f172a','#ffffff']] },
    { prefix: 'electric_arc', label: 'Tesla Storm', category: 'Electric', pattern: 'plasma', animated: true, palettes: [['#fde047','#0284c7','#ffffff'],['#38bdf8','#1e1b4b','#facc15'],['#60a5fa','#090d16','#fef08a'],['#22d3ee','#312e81','#fde047'],['#a3e635','#0f172a','#38bdf8'],['#c084fc','#1e1b4b','#00f2fe'],['#f472b6','#0f172a','#fde047'],['#34d399','#090d16','#fde047']] },
    { prefix: 'galaxy_star', label: 'Astral Voyager', category: 'Galaxy', pattern: 'galaxy', animated: true, palettes: [['#4c1d95','#a855f7','#38bdf8'],['#1e1b4b','#6366f1','#f472b6'],['#312e81','#8b5cf6','#fde047'],['#0f172a','#3b82f6','#ec4899'],['#581c87','#d946ef','#22d3ee'],['#111827','#4f46e5','#34d399'],['#3b0764','#c084fc','#fca5a5'],['#172554','#60a5fa','#fde047']] },
    { prefix: 'rainbow_spec', label: 'Chroma Spectrum', category: 'Rainbow', pattern: 'rainbow', animated: true, palettes: [['#ff007f','#00f2fe','#fde047'],['#10b981','#3b82f6','#f43f5e'],['#f97316','#eab308','#8b5cf6'],['#06b6d4','#ec4899','#a3e635'],['#ef4444','#22c55e','#6366f1'],['#f59e0b','#14b8a6','#d946ef'],['#ec4899','#38bdf8','#facc15'],['#84cc16','#06b6d4','#f43f5e']] },
    { prefix: 'metal_armor', label: 'Mecha Alloy', category: 'Metallic', pattern: 'metallic', animated: false, palettes: [['#94a3b8','#1e293b','#f8fafc'],['#fbbf24','#451a03','#fef3c7'],['#6ee7b7','#064e3b','#ecfdf5'],['#7dd3fc','#0c4a6e','#f0f9ff'],['#c4b5fd','#2e1065','#f5f3ff'],['#fca5a5','#450a0a','#fef2f2'],['#fdba74','#431407','#fff7ed'],['#cbd5e1','#0f172a','#38bdf8']] },
    { prefix: 'gradient_zen', label: 'Silk Horizon', category: 'Gradient', pattern: 'gradient', animated: false, palettes: [['#34d399','#059669','#fef08a'],['#60a5fa','#2563eb','#f472b6'],['#f472b6','#db2777','#fde047'],['#a78bfa','#7c3aed','#38bdf8'],['#fb923c','#ea580c','#fef08a'],['#2dd4bf','#0d9488','#a78bfa'],['#f87171','#dc2626','#fcd34d'],['#818cf8','#4f46e5','#2dd4bf']] },
    { prefix: 'pattern_apex', label: 'Tribal Apex', category: 'Pattern', pattern: 'diamond', animated: false, palettes: [['#10b981','#064e3b','#fde047'],['#f43f5e','#4c0519','#38bdf8'],['#8b5cf6','#2e1065','#34d399'],['#eab308','#422006','#ffffff'],['#06b6d4','#083344','#f472b6'],['#ec4899','#500724','#fde047']] }
  ];

  const SKINS = [...BASE_SKINS];
  EXTRA_SERIES.forEach(series => {
    series.palettes.forEach((cols, idx) => {
      const num = idx + 1;
      SKINS.push({
        id: `${series.prefix}_${num}`,
        name: `${series.label} Mk-${num}`,
        category: series.category,
        price: 0,
        futurePrice: 200 + idx * 25,
        colors: cols,
        pattern: series.pattern,
        animated: series.animated,
        finColor: cols[2],
        glow: cols[0],
        desc: `${series.category} series custom serpent armor with ${ cols[0] } luminescence.`
      });
    });
  });

  // Category 2: Eye Styles
  const EYE_STYLES = [
    { id: 'classic', name: 'Expressive Classic', price: 0, futurePrice: 0, desc: 'Bright, lively tracking pupils.' },
    { id: 'cute', name: 'Starlight Kawaii', price: 0, futurePrice: 0, desc: 'Large glossy eyes with twin starlight reflections.' },
    { id: 'angry', name: 'Fierce Hunter', price: 0, futurePrice: 80, desc: 'Angled brow ridges for intimidating rivals.' },
    { id: 'cyber', name: 'Cyber Visor', price: 0, futurePrice: 140, desc: 'Glowing futuristic LED tactical visor.' },
    { id: 'derp', name: 'Goofy Googly', price: 0, futurePrice: 100, desc: 'Wobbly mismatched eyes that spin with excitement.' },
    { id: 'starry', name: 'Golden Stars', price: 0, futurePrice: 160, desc: 'Dazzling star-shaped pupils.' },
    { id: 'royal', name: 'Ruby Crowned', price: 0, futurePrice: 220, desc: 'Crimson jewel eyes with royal shimmer.' },
    { id: 'hypno', name: 'Hypno Spiral', price: 0, futurePrice: 180, desc: 'Mesmerizing neon rings that dazzle nearby opponents.' }
  ];

  // Category 3: Face Expressions
  const FACE_STYLES = [
    { id: 'happy', name: 'Cheerful Smile', icon: '😊', price: 0, futurePrice: 0, desc: 'Friendly curved arena grin.' },
    { id: 'fangs', name: 'Viper Fangs', icon: '🧛', price: 0, futurePrice: 120, desc: 'Twin sharp predator fangs.' },
    { id: 'blush', name: 'Rosy Blush', icon: '🥰', price: 0, futurePrice: 100, desc: 'Adorable glowing cheek blush.' },
    { id: 'tongue', name: 'Serpent Flick', icon: '🐍', price: 0, futurePrice: 140, desc: 'Animated forked serpent tongue that flicks out.' },
    { id: 'mustache', name: 'Dapper Sir', icon: '🥸', price: 0, futurePrice: 160, desc: 'Distinguished curled handlebar mustache.' },
    { id: 'cybermask', name: 'Neon Respirator', icon: '😷', price: 0, futurePrice: 200, desc: 'Armored cybernetic jaw grille.' }
  ];

  // Head Accessories (preserved from previous version)
  const HEAD_ACCESSORIES = [
    { id: 'none', name: 'Sleek Natural', icon: '✨', price: 0, futurePrice: 0, desc: 'Clean, aerodynamic serpent head.' },
    { id: 'crown', name: 'Imperial Crown', icon: '👑', price: 0, futurePrice: 180, desc: 'Golden champion crown mounted behind the eyes.' },
    { id: 'halo', name: 'Neon Cyber Halo', icon: '😇', price: 0, futurePrice: 160, desc: 'Glowing cyan energy halo hovering over the head.' },
    { id: 'horns', name: 'Dragon Horns', icon: '😈', price: 0, futurePrice: 150, desc: 'Curved obsidian-and-amber battle horns.' },
    { id: 'antenna', name: 'Plasma Antenna', icon: '📡', price: 0, futurePrice: 140, desc: 'Twin bioluminescent sensor antennae.' },
    { id: 'crest', name: 'Samurai Crest', icon: '⚔️', price: 0, futurePrice: 200, desc: 'Armored V-crest worn by arena vanguards.' }
  ];

  // Category 4: Body Patterns
  const BODY_PATTERNS = [
    { id: 'skin_default', name: 'Skin Default', icon: '🎨', price: 0, futurePrice: 0, desc: 'Uses the selected skin’s native pattern.' },
    { id: 'striped', name: 'Tiger Bands', icon: '🐯', price: 0, futurePrice: 90, desc: 'Alternating high-contrast banded segments.' },
    { id: 'rings', name: 'Harmonic Rings', icon: '⭕', price: 0, futurePrice: 90, desc: 'Rhythmic every-third-segment ring accents.' },
    { id: 'spotted', name: 'Starlight Spots', icon: '🐆', price: 0, futurePrice: 110, desc: 'Twin dorsal spots along every even segment.' },
    { id: 'diamond', name: 'Diamond Lattice', icon: '💎', price: 0, futurePrice: 120, desc: 'Geometric diamond scales along the spine.' },
    { id: 'neon_pulse', name: 'Synth Pulse Wave', icon: '⚡', price: 0, futurePrice: 150, desc: 'Animated energy wave traveling head to tail.' },
    { id: 'metallic', name: 'Chrome Specular', icon: '🛡️', price: 0, futurePrice: 170, desc: 'High-gloss metallic specular armor sheen.' }
  ];

  // Category 5: Glowing Trails
  const GLOW_TRAILS = [
    { id: 'glow_default', name: 'Natural Aura', icon: '💫', color: '', price: 0, futurePrice: 0, desc: 'Matches your worm skin’s natural glow.' },
    { id: 'glow_emerald', name: 'Jade Plasma Ribbon', icon: '🟢', color: '#10b981', price: 0, futurePrice: 150, desc: 'Radiant emerald neon wake behind your worm.' },
    { id: 'glow_cyan', name: 'Hyper Cyan Wake', icon: '🔵', color: '#00f2fe', price: 0, futurePrice: 150, desc: 'Luminous cybernetic cyan energy ribbon.' },
    { id: 'glow_crimson', name: 'Solar Flare Ribbon', icon: '🔴', color: '#f43f5e', price: 0, futurePrice: 160, desc: 'Intense crimson-amber fiery trail.' },
    { id: 'glow_gold', name: 'Sovereign Gold Halo', icon: '🟡', color: '#fde047', price: 0, futurePrice: 200, desc: 'Golden champion aura illuminating the arena floor.' },
    { id: 'glow_violet', name: 'Nebula Void Ribbon', icon: '🟣', color: '#a855f7', price: 0, futurePrice: 180, desc: 'Deep violet dark-matter aura.' }
  ];

  // Category 6: Particle Trails
  const PARTICLE_TRAILS = [
    { id: '', name: 'Standard Thruster', icon: '💨', price: 0, futurePrice: 0, desc: 'Clean boost sparks only when accelerating.' },
    { id: 'fx_starlight', name: 'Starlight Dust', icon: '✨', price: 0, futurePrice: 200, desc: 'Continuous golden starlight particles trailing behind.' },
    { id: 'fx_cyber_wake', name: 'Cyber Matrix Orbs', icon: '💠', price: 0, futurePrice: 220, desc: 'Digital cyan data nodes streaming from your tail.' },
    { id: 'fx_prismatic_ring', name: 'Prismatic Rainbow', icon: '🌈', price: 0, futurePrice: 250, desc: 'Full-spectrum rainbow sparks and KO shockwaves.' },
    { id: 'fx_ember_sparks', name: 'Volcanic Embers', icon: '🔥', price: 0, futurePrice: 210, desc: 'Crackling orange and red fire embers.' },
    { id: 'fx_frost_flakes', name: 'Sub-Zero Snow', icon: '❄️', price: 0, futurePrice: 210, desc: 'Crystalline ice motes drifting in your wake.' }
  ];

  // Category 7: Food Collection Effects
  const FOOD_EFFECTS = [
    { id: 'pop_classic', name: 'Classic Spark Burst', icon: '💥', price: 0, futurePrice: 0, desc: 'Crisp radial spark burst on food pickup.' },
    { id: 'pop_nova', name: 'Supernova Ring', icon: '💫', price: 0, futurePrice: 140, desc: 'Expanding shockwave halo when collecting food.' },
    { id: 'pop_golden', name: 'Golden Coin Shower', icon: '🪙', price: 0, futurePrice: 160, desc: 'Golden glints erupt from every bite.' },
    { id: 'pop_hearts', name: 'Starlight Confetti', icon: '🎉', price: 0, futurePrice: 150, desc: 'Festive multi-colored confetti pop.' },
    { id: 'pop_lightning', name: 'Volt Snap', icon: '⚡', price: 0, futurePrice: 180, desc: 'High-voltage cyan arc burst on pickup.' }
  ];

  // Category 8: Victory Animations
  const VICTORY_ANIMATIONS = [
    { id: 'vic_fireworks', name: 'Champion Fireworks', icon: '🎆', price: 0, futurePrice: 0, desc: 'Multi-burst arena fireworks celebration.' },
    { id: 'vic_gold_rain', name: 'Sovereign Gold Rain', icon: '👑', price: 0, futurePrice: 180, desc: 'Cascading golden trophy shower.' },
    { id: 'vic_supernova', name: 'Cosmic Supernova', icon: '🌌', price: 0, futurePrice: 200, desc: 'Expanding prismatic nebula shockwaves.' },
    { id: 'vic_laser_show', name: 'Synthwave Laser Show', icon: '🪩', price: 0, futurePrice: 220, desc: 'Neon laser beams sweeping the arena.' },
    { id: 'vic_dragon_roar', name: 'Leviathan Vortex', icon: '🐉', price: 0, futurePrice: 250, desc: 'Spiral emerald-and-gold dragon energy vortex.' }
  ];

  // Category 9: Player Titles
  const PLAYER_TITLES = [
    { id: 'Arena Challenger', name: 'Arena Challenger', icon: '⚔️', price: 0, futurePrice: 0, desc: 'Ready to conquer the survival arena.' },
    { id: 'Neon Drifter', name: 'Neon Drifter', icon: '🌆', price: 0, futurePrice: 100, desc: 'Master of high-speed synthwave turns.' },
    { id: 'Apex Predator', name: 'Apex Predator', icon: '🦈', price: 0, futurePrice: 150, desc: 'Feared hunter of rival serpents.' },
    { id: 'Titan Leviathan', name: 'Titan Leviathan', icon: '🐉', price: 0, futurePrice: 200, desc: 'Colossal ruler of the center arena.' },
    { id: 'Void Sovereign', name: 'Void Sovereign', icon: '🌌', price: 0, futurePrice: 250, desc: 'Commander of cosmic singularities.' },
    { id: 'Grand Champion', name: 'Grand Champion', icon: '🏆', price: 0, futurePrice: 300, desc: 'Undefeated tournament victor.' },
    { id: 'Cyber Ronin', name: 'Cyber Ronin', icon: '⚡', price: 0, futurePrice: 180, desc: 'Precision striker with lightning reflexes.' },
    { id: 'Immortal Legend', name: 'Immortal Legend', icon: '👑', price: 0, futurePrice: 400, desc: 'Hall-of-Fame survival master.' }
  ];

  // Category 10: Player Badges
  const PLAYER_BADGES = [
    { id: '🐍', name: 'Serpent Crest', icon: '🐍', price: 0, futurePrice: 0, desc: 'Official Worm Arena emblem.' },
    { id: '👑', name: 'Royal Crown', icon: '👑', price: 0, futurePrice: 120, desc: 'Mark of the #1 arena leader.' },
    { id: '🔥', name: 'Inferno Flame', icon: '🔥', price: 0, futurePrice: 100, desc: 'Blazing hot streak badge.' },
    { id: '⚡', name: 'Hyper Volt', icon: '⚡', price: 0, futurePrice: 100, desc: 'Speed demon insignia.' },
    { id: '🐉', name: 'Dragon Crest', icon: '🐉', price: 0, futurePrice: 160, desc: 'Mythic leviathan emblem.' },
    { id: '💎', name: 'Diamond Core', icon: '💎', price: 0, futurePrice: 180, desc: 'Unbreakable prestige badge.' },
    { id: '🌟', name: 'Supernova Star', icon: '🌟', price: 0, futurePrice: 150, desc: 'Cosmic starlight medal.' },
    { id: '🏆', name: 'Grand Trophy', icon: '🏆', price: 0, futurePrice: 220, desc: 'Tournament champion cup.' }
  ];

  // Power-Up Masteries (preserved for backward compatibility)
  const SHOP_UPGRADES = [
    { id: 'startingLength', name: 'Speed Boost Mastery', powerupType: 'speed', icon: '⚡', maxLevel: 5, price: 0, basePrice: 100, priceScale: 1.6, desc: 'Enhances Speed Boost velocity & starts matches with +4 bonus length per level.' },
    { id: 'magnetRange', name: 'Food Magnet Mastery', powerupType: 'magnet', icon: '🧲', maxLevel: 5, price: 0, basePrice: 120, priceScale: 1.65, desc: 'Expands Food Magnet pull radius & passive pickup reach by +12% per level.' },
    { id: 'boostEfficiency', name: 'Score Multiplier Mastery', powerupType: 'multiplier', icon: '⭐', maxLevel: 5, price: 0, basePrice: 140, priceScale: 1.7, desc: 'Boosts Score Multiplier efficiency & reduces boost mass loss by 12% per level.' },
    { id: 'powerupDuration', name: 'Aegis Shield Mastery', powerupType: 'shield', icon: '🛡️', maxLevel: 5, price: 0, basePrice: 150, priceScale: 1.7, desc: 'Extends Shield, Invisibility & all active power-up durations by +12% per level.' },
    { id: 'coinBonus', name: 'XP & Energy Mastery', powerupType: 'xp_boost', icon: '💠', maxLevel: 5, price: 0, basePrice: 180, priceScale: 1.8, desc: 'Enhances Energy/XP Boosts & increases match coin rewards by +15% per level.' }
  ];

  const SPECIAL_ITEMS = [
    { id: 'coin_doubler', name: '2x Coin Boost Charm', type: 'booster', icon: '🪙', price: 0, futurePrice: 250, desc: 'Permanently doubles virtual coins earned from food, KOs, and matches.' },
    { id: 'xp_overdrive', name: '2x XP Overdrive Core', type: 'booster', icon: '🚀', price: 0, futurePrice: 250, desc: 'Permanently doubles XP earned in all modes for faster level progression.' },
    { id: 'fx_starlight', name: 'Starlight Aura FX', type: 'trail_fx', icon: '✨', price: 0, futurePrice: 200, desc: 'Emits shimmering golden starlight particles around your worm in the arena.' },
    { id: 'fx_cyber_wake', name: 'Cyber Matrix Wake FX', type: 'trail_fx', icon: '💠', price: 0, futurePrice: 220, desc: 'Leaves a glowing cyan digital trail as your worm slithers.' },
    { id: 'fx_prismatic_ring', name: 'Prismatic KO Shockwave', type: 'trail_fx', icon: '🌈', price: 0, futurePrice: 240, desc: 'Triggers dual rainbow shockwave rings whenever you collect power-ups or KO rivals.' },
    { id: 'collection_neon_pack', name: 'Neon Outrun Collection', type: 'collection', icon: '🌆', price: 0, futurePrice: 400, unlockSkins: ['neon_cyber', 'neon_viper', 'laser_magenta', 'hyper_cyan', 'synthwave_sunset', 'electric_lime'], desc: 'Instantly unlocks all 6 flagship Neon Synthwave worm skins!' },
    { id: 'collection_metallic_pack', name: 'Metallic Titans Collection', type: 'collection', icon: '🛡️', price: 0, futurePrice: 450, unlockSkins: ['copper_steampunk', 'titanium_chrome', 'liquid_gold', 'rose_gold_alloy', 'obsidian_steel'], desc: 'Instantly unlocks all 5 flagship Metallic Armor worm skins!' },
    { id: 'collection_celestial_pack', name: 'Unlock All 105 Skins Pack', type: 'collection', icon: '🐉', price: 0, futurePrice: 999, unlockSkins: SKINS.map(s => s.id), desc: 'Ultimate Free Bundle: Instantly unlocks all 105 original Worm Skins!' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_bite', name: 'First Bite', icon: '🍎', desc: 'Collect 25 pieces of food in total.', target: 25, stat: 'foodCollected', rewardCoins: 50, rewardXp: 80 },
    { id: 'gourmet_feast', name: 'Arena Gourmet', icon: '🍩', desc: 'Collect 500 pieces of food in total.', target: 500, stat: 'foodCollected', rewardCoins: 200, rewardXp: 300 },
    { id: 'first_ko', name: 'Rival Outsmarted', icon: '💥', desc: 'Defeat 1 opponent worm by making them hit your body.', target: 1, stat: 'wormsDefeated', rewardCoins: 75, rewardXp: 120 },
    { id: 'arena_predator', name: 'Arena Predator', icon: '👑', desc: 'Defeat 15 opponent worms across matches.', target: 15, stat: 'wormsDefeated', rewardCoins: 300, rewardXp: 500 },
    { id: 'giant_serpent', name: 'Giant Serpent', icon: '🐍', desc: 'Reach a worm length of 120 in any mode.', target: 120, stat: 'maxLength', rewardCoins: 150, rewardXp: 250 },
    { id: 'leviathan', name: 'Titan Leviathan', icon: '🐉', desc: 'Reach a worm length of 350 in any mode.', target: 350, stat: 'maxLength', rewardCoins: 400, rewardXp: 750 },
    { id: 'score_hunter', name: 'High Roller', icon: '🎯', desc: 'Score 2,500 points in a single match.', target: 2500, stat: 'highestSingleScore', rewardCoins: 160, rewardXp: 250 },
    { id: 'score_legend', name: 'Arena Legend', icon: '🏆', desc: 'Score 10,000 points in a single match.', target: 10000, stat: 'highestSingleScore', rewardCoins: 500, rewardXp: 1000 },
    { id: 'power_collector', name: 'Crystal Connoisseur', icon: '✨', desc: 'Collect 15 arena power-ups.', target: 15, stat: 'powerupsCollected', rewardCoins: 140, rewardXp: 200 },
    { id: 'speed_demon', name: 'Speed Demon', icon: '🚀', desc: 'Use boost for 60 cumulative seconds.', target: 60, stat: 'boostSeconds', rewardCoins: 120, rewardXp: 180 },
    { id: 'survivor', name: 'Iron Survivor', icon: '🛡️', desc: 'Survive for 300 cumulative seconds in the arena.', target: 300, stat: 'totalPlayTime', rewardCoins: 150, rewardXp: 220 },
    { id: 'fashionista', name: 'Skin Collector', icon: '🎨', desc: 'Unlock 8 different worm skins.', target: 8, stat: 'skinsUnlockedCount', rewardCoins: 250, rewardXp: 400 }
  ];

  const MISSION_TEMPLATES = [
    { type: 'food', title: 'Collect {target} Food Items', targets: [40, 75, 120], baseCoins: 60, baseXp: 100 },
    { type: 'score', title: 'Earn {target} Total Score', targets: [1000, 2500, 5000], baseCoins: 80, baseXp: 130 },
    { type: 'defeat', title: 'Defeat {target} Opponent Worms', targets: [2, 4, 6], baseCoins: 90, baseXp: 150 },
    { type: 'powerup', title: 'Activate {target} Power-Ups', targets: [3, 5, 8], baseCoins: 70, baseXp: 110 },
    { type: 'length', title: 'Reach Length {target} in a Match', targets: [80, 140, 220], baseCoins: 85, baseXp: 140 },
    { type: 'survive', title: 'Survive for {target} Seconds', targets: [90, 180, 300], baseCoins: 75, baseXp: 120 }
  ];

  const DAILY_LOGIN_REWARDS = [
    { day: 1, coins: 100, xp: 100, label: 'Day 1: +100 Coins & XP' },
    { day: 2, coins: 150, xp: 150, label: 'Day 2: +150 Coins & XP' },
    { day: 3, coins: 220, xp: 200, skinId: 'neon_cyber', label: 'Day 3: Cyberpunk Skin + 220 Coins' },
    { day: 4, coins: 300, xp: 250, label: 'Day 4: +300 Coins & XP' },
    { day: 5, coins: 400, xp: 350, skinId: 'galaxy_nebula', label: 'Day 5: Cosmic Skin + 400 Coins' },
    { day: 6, coins: 550, xp: 500, label: 'Day 6: +550 Coins & XP' },
    { day: 7, coins: 1000, xp: 800, skinId: 'solar_emperor', label: 'Day 7: Solar Sovereign + 1,000 Coins!' }
  ];

  function createDefaultSave() {
    return {
      playerId: 'WA-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      playerName: 'NovaWorm',
      avatar: '🐉',
      selectedTitle: 'Arena Challenger',
      unlockedTitles: ['Arena Challenger'],
      selectedBadge: '🐍',
      unlockedBadges: ['🐍'],
      coins: 500,
      xp: 0,
      level: 1,
      selectedSkin: 'emerald_viper',
      unlockedSkins: ['emerald_viper', 'crimson_blaze', 'cobalt_tidals', 'sunburst_gold'],
      selectedEyeStyle: 'classic',
      unlockedEyes: ['classic', 'cute'],
      selectedFaceStyle: 'happy',
      unlockedFaces: ['happy'],
      selectedAccessory: 'none',
      unlockedAccessories: ['none'],
      selectedPattern: 'skin_default',
      unlockedPatterns: ['skin_default'],
      selectedGlowTrail: 'glow_default',
      unlockedGlowTrails: ['glow_default'],
      selectedSpecialFx: '',
      unlockedSpecials: [],
      selectedFoodFx: 'pop_classic',
      unlockedFoodFx: ['pop_classic'],
      selectedVictoryFx: 'vic_fireworks',
      unlockedVictoryFx: ['vic_fireworks'],
      selectedArena: 'classic',
      upgrades: {
        startingLength: 0,
        magnetRange: 0,
        boostEfficiency: 0,
        powerupDuration: 0,
        coinBonus: 0
      },
      bestScores: {
        classic: 0,
        timed: 0,
        endless: 0,
        boss: 0,
        team: 0,
        tournament: 0,
        practice: 0,
        public_mp: 0,
        private_mp: 0
      },
      stats: {
        gamesPlayed: 0,
        wins: 0,
        tournamentsWon: 0,
        bossesDefeated: 0,
        totalScore: 0,
        highestSingleScore: 0,
        maxLength: 24,
        totalPlayTime: 0,
        wormsDefeated: 0,
        foodCollected: 0,
        powerupsCollected: 0,
        boostSeconds: 0,
        skinsUnlockedCount: 4
      },
      loginStreak: 1,
      lastLoginClaimDate: '',
      unlockedAchievements: [],
      dailyMissions: [],
      weeklyMissions: [],
      matchHistory: [],
      transactionHistory: [],
      lastMissionDate: '',
      settings: {
        graphicsQuality: 'high',
        shadowQuality: 'high',
        textureQuality: 'high',
        effectsQuality: 'high',
        resolutionScale: 1.0,
        particleDensity: 'high',
        antialias: true,
        autoQuality: true,
        cameraTilt: 'cinematic_55',
        soundEnabled: true,
        musicEnabled: true,
        soundVolume: 0.8,
        musicVolume: 0.45,
        vibrationEnabled: true,
        sensitivity: 1.0,
        aiDifficulty: 'normal',
        controlLayout: 'right_boost',
        language: 'en',
        practiceSpeed: 1.0,
        practiceAiCount: 14,
        showMinimap: true,
        showFps: true
      }
    };
  }

  class StorageManager {
    constructor() {
      this.memoryFallback = null;
      this.data = this.load();
      this.ensureDailyMissions();
    }

    load() {
      const defaults = createDefaultSave();
      try {
        const raw =
          window.localStorage.getItem(STORAGE_KEY) ||
          window.localStorage.getItem('worm_arena_save_v2') ||
          window.localStorage.getItem('worm_arena_save_v1');
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          ...defaults,
          ...parsed,
          upgrades: { ...defaults.upgrades, ...(parsed.upgrades || {}) },
          bestScores: { ...defaults.bestScores, ...(parsed.bestScores || {}) },
          stats: { ...defaults.stats, ...(parsed.stats || {}) },
          settings: { ...defaults.settings, ...(parsed.settings || {}) },
          unlockedFaces: parsed.unlockedFaces || defaults.unlockedFaces,
          unlockedAccessories: parsed.unlockedAccessories || defaults.unlockedAccessories,
          unlockedPatterns: parsed.unlockedPatterns || defaults.unlockedPatterns,
          unlockedGlowTrails: parsed.unlockedGlowTrails || defaults.unlockedGlowTrails,
          unlockedSpecials: parsed.unlockedSpecials || defaults.unlockedSpecials,
          unlockedFoodFx: parsed.unlockedFoodFx || defaults.unlockedFoodFx,
          unlockedVictoryFx: parsed.unlockedVictoryFx || defaults.unlockedVictoryFx,
          unlockedTitles: parsed.unlockedTitles || defaults.unlockedTitles,
          unlockedBadges: parsed.unlockedBadges || defaults.unlockedBadges,
          matchHistory: parsed.matchHistory || defaults.matchHistory,
          transactionHistory: parsed.transactionHistory || defaults.transactionHistory
        };
      } catch (e) {
        return this.memoryFallback || defaults;
      }
    }

    save() {
      try {
        this.data.stats.skinsUnlockedCount = this.data.unlockedSkins.length;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        this.memoryFallback = this.data;
      }
    }

    resetAll() {
      this.data = createDefaultSave();
      this.ensureDailyMissions(true);
      this.save();
      return this.data;
    }

    canClaimDailyLogin() {
      const today = new Date().toISOString().slice(0, 10);
      return this.data.lastLoginClaimDate !== today;
    }

    claimDailyLoginReward() {
      const today = new Date().toISOString().slice(0, 10);
      if (this.data.lastLoginClaimDate === today) {
        return { ok: false, reason: 'Already claimed today’s login reward!' };
      }
      const dayIdx = ((this.data.loginStreak - 1) % DAILY_LOGIN_REWARDS.length);
      const reward = DAILY_LOGIN_REWARDS[dayIdx];
      this.data.lastLoginClaimDate = today;
      this.data.loginStreak += 1;
      this.addCoins(reward.coins);
      const xpRes = this.addXp(reward.xp);
      if (reward.skinId && !this.data.unlockedSkins.includes(reward.skinId)) {
        this.data.unlockedSkins.push(reward.skinId);
      }
      this.save();
      return { ok: true, reward, ...xpRes };
    }

    recordMatchHistory(entry) {
      if (!Array.isArray(this.data.matchHistory)) {
        this.data.matchHistory = [];
      }
      this.data.matchHistory.unshift({
        id: 'm_' + Date.now(),
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...entry
      });
      if (this.data.matchHistory.length > 25) {
        this.data.matchHistory.length = 25;
      }
      this.save();
    }

    recordTransaction(category, itemId, itemName, costPaid) {
      if (!Array.isArray(this.data.transactionHistory)) {
        this.data.transactionHistory = [];
      }
      this.data.transactionHistory.unshift({
        id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        category,
        itemId,
        itemName,
        mode: ns.SHOP_CONFIG ? ns.SHOP_CONFIG.currentPurchaseMode : 'FREE',
        costPaid: costPaid,
        displayCost: costPaid === 0 ? '₹0 (FREE)' : `🪙 ${costPaid}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });
      if (this.data.transactionHistory.length > 30) {
        this.data.transactionHistory.length = 30;
      }
    }

    getXpForNextLevel(level) {
      return Math.floor(200 * Math.pow(1.22, level - 1));
    }

    addXp(amount) {
      const xpMult = this.data.unlockedSpecials.includes('xp_overdrive') ? 2 : 1;
      this.data.xp += Math.round(amount * xpMult);
      let leveledUp = false;
      let coinsAwarded = 0;
      while (this.data.xp >= this.getXpForNextLevel(this.data.level)) {
        this.data.xp -= this.getXpForNextLevel(this.data.level);
        this.data.level += 1;
        const bonus = 50 + this.data.level * 15;
        this.data.coins += bonus;
        coinsAwarded += bonus;
        leveledUp = true;
      }
      this.save();
      return { leveledUp, level: this.data.level, coinsAwarded };
    }

    addCoins(amount) {
      const upgradeMult = 1 + (this.data.upgrades.coinBonus || 0) * 0.15;
      const specialMult = this.data.unlockedSpecials.includes('coin_doubler') ? 2 : 1;
      const finalCoins = Math.max(0, Math.round(amount * upgradeMult * specialMult));
      this.data.coins += finalCoins;
      this.save();
      return finalCoins;
    }

    ensureDailyMissions(forceRefresh = false) {
      const today = new Date().toISOString().slice(0, 10);
      if (!forceRefresh && this.data.lastMissionDate === today && this.data.dailyMissions.length === 3) {
        return;
      }
      this.data.lastMissionDate = today;
      const pool = [...MISSION_TEMPLATES];
      const missions = [];
      for (let i = 0; i < 3; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        const tpl = pool.splice(idx, 1)[0];
        const tier = Math.floor(Math.random() * tpl.targets.length);
        const target = tpl.targets[tier];
        missions.push({
          id: 'mission_' + Date.now() + '_' + i,
          type: tpl.type,
          title: tpl.title.replace('{target}', target.toLocaleString()),
          target: target,
          progress: 0,
          claimed: false,
          rewardCoins: Math.round(tpl.baseCoins * (1 + tier * 0.45)),
          rewardXp: Math.round(tpl.baseXp * (1 + tier * 0.45))
        });
      }
      this.data.dailyMissions = missions;

      // Also ensure 3 Weekly Missions
      this.data.weeklyMissions = [
        { id: 'wk_1', type: 'food', title: 'Weekly Feast: Collect 350 Food', target: 350, progress: 0, claimed: false, rewardCoins: 300, rewardXp: 450 },
        { id: 'wk_2', type: 'defeat', title: 'Weekly Hunter: Eliminate 12 Worms', target: 12, progress: 0, claimed: false, rewardCoins: 400, rewardXp: 600 },
        { id: 'wk_3', type: 'score', title: 'Weekly Legend: Score 15,000 Total Points', target: 15000, progress: 0, claimed: false, rewardCoins: 500, rewardXp: 750 }
      ];
      this.save();
    }

    updateMissionProgress(type, amount, isAbsoluteMax = false) {
      let updated = false;
      const lists = [this.data.dailyMissions || [], this.data.weeklyMissions || []];
      for (const list of lists) {
        for (const m of list) {
          if (m.type === type && !m.claimed) {
            if (isAbsoluteMax) {
              m.progress = Math.max(m.progress, Math.floor(amount));
            } else {
              m.progress = Math.min(m.target, m.progress + Math.floor(amount));
            }
            updated = true;
          }
        }
      }
      if (updated) this.save();
    }

    claimMission(missionId) {
      const all = [...(this.data.dailyMissions || []), ...(this.data.weeklyMissions || [])];
      const m = all.find(item => item.id === missionId);
      if (!m || m.claimed || m.progress < m.target) return null;
      m.claimed = true;
      this.data.coins += m.rewardCoins;
      const xpRes = this.addXp(m.rewardXp);
      this.save();
      return { coins: m.rewardCoins, xp: m.rewardXp, ...xpRes };
    }

    checkAchievements() {
      this.data.stats.skinsUnlockedCount = this.data.unlockedSkins.length;
      const newlyUnlocked = [];
      for (const ach of ACHIEVEMENTS) {
        if (!this.data.unlockedAchievements.includes(ach.id)) {
          const val = this.data.stats[ach.stat] || 0;
          if (val >= ach.target) {
            this.data.unlockedAchievements.push(ach.id);
            this.data.coins += ach.rewardCoins;
            this.addXp(ach.rewardXp);
            newlyUnlocked.push(ach);
          }
        }
      }
      if (newlyUnlocked.length > 0) this.save();
      return newlyUnlocked;
    }

    getSkinById(id) {
      return SKINS.find(s => s.id === id) || SKINS[0];
    }

    getEyeById(id) {
      return EYE_STYLES.find(e => e.id === id) || EYE_STYLES[0];
    }

    getFaceById(id) {
      return FACE_STYLES.find(f => f.id === id) || FACE_STYLES[0];
    }

    getAccessoryById(id) {
      return HEAD_ACCESSORIES.find(a => a.id === id) || HEAD_ACCESSORIES[0];
    }

    getPatternById(id) {
      return BODY_PATTERNS.find(p => p.id === id) || BODY_PATTERNS[0];
    }

    getGlowTrailById(id) {
      return GLOW_TRAILS.find(g => g.id === id) || GLOW_TRAILS[0];
    }

    getEffectiveCost(item) {
      if (ns.SHOP_CONFIG && ns.SHOP_CONFIG.currentPurchaseMode === 'FREE') {
        return 0;
      }
      return item ? Math.max(0, Number(item.futurePrice || item.price || 0)) : 0;
    }

    getUpgradePrice(upgradeId) {
      const cfg = SHOP_UPGRADES.find(u => u.id === upgradeId);
      if (!cfg) return null;
      const lvl = this.data.upgrades[upgradeId] || 0;
      if (lvl >= cfg.maxLevel) return null;
      if (ns.SHOP_CONFIG && ns.SHOP_CONFIG.currentPurchaseMode === 'FREE') {
        return 0;
      }
      return Math.round(cfg.basePrice * Math.pow(cfg.priceScale, lvl));
    }

    buyUpgrade(upgradeId) {
      const cfg = SHOP_UPGRADES.find(u => u.id === upgradeId);
      if (!cfg) return { ok: false, reason: 'Invalid upgrade' };
      const lvl = this.data.upgrades[upgradeId] || 0;
      if (lvl >= cfg.maxLevel) return { ok: false, reason: 'Max level reached' };
      const price = this.getUpgradePrice(upgradeId);
      if (price > 0 && this.data.coins < price) {
        return { ok: false, reason: 'Insufficient coins' };
      }
      if (price > 0) this.data.coins -= price;
      this.data.upgrades[upgradeId] = lvl + 1;
      this.recordTransaction('Power-Up', upgradeId, `${cfg.name} (Lv.${lvl + 1})`, price);
      this.save();
      return { ok: true, level: lvl + 1, costPaid: price };
    }

    unlockOrEquipGeneric(catalog, unlockedListKey, selectedKey, categoryLabel, itemId, allowUnequipValue = null) {
      const item = catalog.find(x => x.id === itemId);
      if (!item) return { ok: false, reason: 'Item not found' };
      const list = this.data[unlockedListKey] || [];
      if (list.includes(itemId)) {
        if (allowUnequipValue !== null && this.data[selectedKey] === itemId) {
          this.data[selectedKey] = allowUnequipValue;
        } else {
          this.data[selectedKey] = itemId;
        }
        this.save();
        return { ok: true, equipped: this.data[selectedKey] === itemId, costPaid: 0 };
      }
      const cost = this.getEffectiveCost(item);
      if (cost > 0 && this.data.coins < cost) {
        return { ok: false, reason: 'Insufficient coins' };
      }
      if (cost > 0) this.data.coins -= cost;
      list.push(itemId);
      this.data[unlockedListKey] = list;
      this.data[selectedKey] = itemId;
      this.recordTransaction(categoryLabel, item.id, item.name, cost);
      const newlyUnlocked = this.checkAchievements();
      this.save();
      return { ok: true, unlocked: true, equipped: true, newlyUnlocked, costPaid: cost };
    }

    unlockSkin(skinId) {
      return this.unlockOrEquipGeneric(SKINS, 'unlockedSkins', 'selectedSkin', 'Skin', skinId, null);
    }

    unlockEye(eyeId) {
      return this.unlockOrEquipGeneric(EYE_STYLES, 'unlockedEyes', 'selectedEyeStyle', 'Eye Style', eyeId, 'classic');
    }

    unlockFace(faceId) {
      return this.unlockOrEquipGeneric(FACE_STYLES, 'unlockedFaces', 'selectedFaceStyle', 'Face Expression', faceId, 'happy');
    }

    unlockAccessory(accId) {
      return this.unlockOrEquipGeneric(HEAD_ACCESSORIES, 'unlockedAccessories', 'selectedAccessory', 'Head Accessory', accId, 'none');
    }

    unlockPattern(patId) {
      return this.unlockOrEquipGeneric(BODY_PATTERNS, 'unlockedPatterns', 'selectedPattern', 'Body Pattern', patId, 'skin_default');
    }

    unlockGlowTrail(trailId) {
      return this.unlockOrEquipGeneric(GLOW_TRAILS, 'unlockedGlowTrails', 'selectedGlowTrail', 'Glowing Trail', trailId, 'glow_default');
    }

    unlockParticleTrail(fxId) {
      return this.unlockOrEquipGeneric(PARTICLE_TRAILS, 'unlockedSpecials', 'selectedSpecialFx', 'Particle Trail', fxId, '');
    }

    unlockFoodEffect(fxId) {
      return this.unlockOrEquipGeneric(FOOD_EFFECTS, 'unlockedFoodFx', 'selectedFoodFx', 'Food Effect', fxId, 'pop_classic');
    }

    unlockVictoryAnimation(vicId) {
      return this.unlockOrEquipGeneric(VICTORY_ANIMATIONS, 'unlockedVictoryFx', 'selectedVictoryFx', 'Victory Animation', vicId, 'vic_fireworks');
    }

    unlockTitle(titleId) {
      return this.unlockOrEquipGeneric(PLAYER_TITLES, 'unlockedTitles', 'selectedTitle', 'Player Title', titleId, 'Arena Challenger');
    }

    unlockBadge(badgeId) {
      return this.unlockOrEquipGeneric(PLAYER_BADGES, 'unlockedBadges', 'selectedBadge', 'Player Badge', badgeId, '🐍');
    }

    unlockSpecialItem(itemId) {
      const item = SPECIAL_ITEMS.find(s => s.id === itemId);
      if (!item) return { ok: false, reason: 'Special item not found' };
      if (this.data.unlockedSpecials.includes(itemId)) {
        if (item.type === 'trail_fx') {
          this.data.selectedSpecialFx = this.data.selectedSpecialFx === itemId ? '' : itemId;
          this.save();
          return { ok: true, equipped: this.data.selectedSpecialFx === itemId, costPaid: 0 };
        }
        return { ok: true, alreadyOwned: true, costPaid: 0 };
      }

      const cost = this.getEffectiveCost(item);
      if (cost > 0 && this.data.coins < cost) {
        return { ok: false, reason: 'Insufficient coins' };
      }
      if (cost > 0) this.data.coins -= cost;
      this.data.unlockedSpecials.push(itemId);
      if (item.type === 'trail_fx') {
        this.data.selectedSpecialFx = itemId;
      }
      if (item.type === 'collection' && Array.isArray(item.unlockSkins)) {
        item.unlockSkins.forEach(sId => {
          if (!this.data.unlockedSkins.includes(sId)) {
            this.data.unlockedSkins.push(sId);
          }
        });
      }
      this.recordTransaction('Special Item', item.id, item.name, cost);
      const newlyUnlocked = this.checkAchievements();
      this.save();
      return { ok: true, unlocked: true, newlyUnlocked, costPaid: cost };
    }

    getValidatedLoadout() {
      const d = this.data;
      return {
        skin: d.unlockedSkins.includes(d.selectedSkin) ? d.selectedSkin : 'emerald_viper',
        eyeStyle: d.unlockedEyes.includes(d.selectedEyeStyle) ? d.selectedEyeStyle : 'classic',
        faceStyle: (d.unlockedFaces || []).includes(d.selectedFaceStyle) ? d.selectedFaceStyle : 'happy',
        accessory: d.unlockedAccessories.includes(d.selectedAccessory) ? d.selectedAccessory : 'none',
        pattern: d.unlockedPatterns.includes(d.selectedPattern) ? d.selectedPattern : 'skin_default',
        glowTrail: (d.unlockedGlowTrails || []).includes(d.selectedGlowTrail) ? d.selectedGlowTrail : 'glow_default',
        specialFx: d.unlockedSpecials.includes(d.selectedSpecialFx) ? d.selectedSpecialFx : '',
        foodFx: (d.unlockedFoodFx || []).includes(d.selectedFoodFx) ? d.selectedFoodFx : 'pop_classic',
        victoryFx: (d.unlockedVictoryFx || []).includes(d.selectedVictoryFx) ? d.selectedVictoryFx : 'vic_fireworks',
        title: (d.unlockedTitles || []).includes(d.selectedTitle) ? d.selectedTitle : 'Arena Challenger',
        badge: (d.unlockedBadges || []).includes(d.selectedBadge) ? d.selectedBadge : '🐍'
      };
    }

    getLeaderboards() {
      const pName = this.data.playerName || 'NovaWorm';
      const pScore = Math.max(this.data.stats.highestSingleScore || 0, this.data.bestScores.classic || 0);
      const pBadge = this.data.selectedBadge || '🐍';
      const pTitle = this.data.selectedTitle || 'Arena Challenger';

      const globalSeeds = [
        { name: 'HyperionX', badge: '👑', title: 'Immortal Legend', score: 28450 },
        { name: 'VortexQueen', badge: '🐉', title: 'Grand Champion', score: 22900 },
        { name: 'CyberRonin', badge: '⚡', title: 'Void Sovereign', score: 18420 },
        { name: 'SolarApex', badge: '🔥', title: 'Titan Leviathan', score: 14800 },
        { name: 'NebulaStride', badge: '🌟', title: 'Neon Drifter', score: 11250 },
        { name: 'JadeSerpent', badge: '💎', title: 'Apex Predator', score: 8640 },
        { name: 'FrostByte', badge: '🐍', title: 'Arena Challenger', score: 5400 }
      ];

      const weeklySeeds = [
        { name: 'CyberRonin', badge: '⚡', title: 'Void Sovereign', score: 16200 },
        { name: 'AstraCoil', badge: '🌟', title: 'Neon Drifter', score: 12950 },
        { name: 'PyroViper', badge: '🔥', title: 'Apex Predator', score: 9420 },
        { name: 'GlacierWyrm', badge: '💎', title: 'Arena Challenger', score: 6810 },
        { name: 'ZenithAsp', badge: '🐍', title: 'Arena Challenger', score: 4100 }
      ];

      const friendsSeeds = [
        { name: 'Kai_Striker', badge: '⚡', title: 'Cyber Ronin', score: 9850 },
        { name: 'Mira_Nebula', badge: '🌟', title: 'Neon Drifter', score: 7420 },
        { name: 'Rohan_Viper', badge: '🔥', title: 'Arena Challenger', score: 4890 }
      ];

      const injectPlayer = (list) => {
        const merged = [...list, { name: pName + ' (You)', badge: pBadge, title: pTitle, score: pScore, isPlayer: true }];
        merged.sort((a, b) => b.score - a.score);
        return merged.map((item, idx) => ({ ...item, rank: idx + 1 }));
      };

      return {
        global: injectPlayer(globalSeeds),
        weekly: injectPlayer(weeklySeeds),
        friends: injectPlayer(friendsSeeds)
      };
    }
  }

  ns.SKINS = SKINS;
  ns.EYE_STYLES = EYE_STYLES;
  ns.FACE_STYLES = FACE_STYLES;
  ns.HEAD_ACCESSORIES = HEAD_ACCESSORIES;
  ns.BODY_PATTERNS = BODY_PATTERNS;
  ns.GLOW_TRAILS = GLOW_TRAILS;
  ns.PARTICLE_TRAILS = PARTICLE_TRAILS;
  ns.FOOD_EFFECTS = FOOD_EFFECTS;
  ns.VICTORY_ANIMATIONS = VICTORY_ANIMATIONS;
  ns.PLAYER_TITLES = PLAYER_TITLES;
  ns.PLAYER_BADGES = PLAYER_BADGES;
  ns.SHOP_UPGRADES = SHOP_UPGRADES;
  ns.SPECIAL_ITEMS = SPECIAL_ITEMS;
  ns.ACHIEVEMENTS = ACHIEVEMENTS;
  ns.DAILY_LOGIN_REWARDS = DAILY_LOGIN_REWARDS;
  ns.StorageManager = StorageManager;
})(window.WormArena);
