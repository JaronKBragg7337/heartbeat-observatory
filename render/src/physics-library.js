// hb-render: material and physics library. Liquids and ground surfaces are described by what they ARE (surface tension, density,
// porosity, permeability, repellency ...), and the engine derives how they behave. A scene names them; nothing here is tuned to one shot.
//
//   scene.fluid.liquid  = "water"                 -> LIQUIDS: density, surface tension, viscosity, cohesion (+ the neck outflow / glug model constants)
//   scene.fluid.ground  = "dry_beach_sand" | "packed_dirt" | "concrete"   -> SURFACES: what the wet map and the contact response do
//   scene.fluid.sand    = { origin, size, resolution, ...any SURFACE key to override }   (the wet map placement; overrides win)
//
// Everything a surface does comes from its properties (SI units unless noted):
//   porosity           fraction of the surface layer that is pore space (the water it can hold per volume)
//   activeDepth   m    depth of that layer that fills during a pour (sand: wetting goes ~4 cm down; concrete: the surface skin)
//   permeability       relative to dry beach sand (1.0): sets how fast water on top enters the pores, and how fast the pore water spreads
//   repellency  0..1   water-repellent when dry: drops bead for a moment before they sink in (0 = wets at once)
//   heterogeneity      random variation of permeability over the surface (packing, patches, cracks), with a correlation scale (1/m)
//   creep       m/s per unit slope   how fast water lying on the surface runs downhill along its relief (trails and fingers come from this)
//   softness    m/(m/s)^2   dimple depth per (impact speed)^2: loose sand dents, packed dirt a little, concrete never
//   edgePinning 0..1   how strongly the rim of a water layer sticks (contact angle / roughness): keeps a puddle thick instead of a one-particle sheet
//   friction           effective sliding-friction coefficient for surface water
//   impactLateralEnergy fraction of normal impact energy redirected into radial surface motion
//   wetDarken          albedo multiplier of fully wet surface (sand 0.30 = much darker, concrete 0.55 = a little darker)
//   wetRoughness       roughness of the damp (matte) surface; water lying on top is shiny regardless

export const LIQUIDS = {
  water: {
    density: 1000, surfaceTension: 0.072, viscosity: 0.02,
    cohesion: 0.004,               // solver pull between lone drops (0.004 keeps spray and drops, not beads or mud)
    // neck outflow model (glug): constants that belong to the liquid + a neck
    dischargeCoefficient: 0.7,     // Cd of a long neck
    bubbleOvershoot: 0.25,         // pressure just after a bubble, as a fraction of the entry pressure (negative = surge)
    glugVolumeFactor: 6.35,        // water that leaves per bubble = factor * neckRadius^3 (8 mL for a 21.6 mm neck)
    holdDepthFactor: 1.2,          // water this deep (x capillary length) on a lip stays: the last of a pour does not leave
    holdsBelow: 1.0e-6,            // m3/s: under this the lip holds the water (no drop forms that can let go); the pour is over
    dripBelow: 3e-6,               // m3/s: under this the stream gathers into single drops
    dropParticles: 90,             // drop size at the lip in particles of 1 uL
    rippleAmplitude: 0.03,         // seed amplitude of the surface ripple that grows into the Plateau-Rayleigh breakup
  },
};

export const SOLIDS = { pet: { density: 1380 } };

// Surface-of-revolution shell mass from the actual outer profile and wall thickness.
export function bottleShellMass(container, wall = 0.0004, material = 'pet') {
  const solid = SOLIDS[material]; if (!solid) throw new Error('unknown solid ' + material);
  let area = 0;
  for (let i=1;i<container.profileOuter.length;i++) {
    const [r0,y0]=container.profileOuter[i-1], [r1,y1]=container.profileOuter[i];
    area += Math.PI*(r0+r1)*Math.hypot(r1-r0,y1-y0);
  }
  return area*wall*solid.density;
}

export const SURFACES = {
  dry_beach_sand: { porosity: 0.38, activeDepth: 0.041, permeability: 1.0, repellency: 0.5, beadMax: 0.9, dryThreshold: 0.08, afterBeadSoak: 3,
    edgePinning: 0.2, capillaryDiffusivity: 0.0010, heterogeneity: 0.5, heterogeneityScale: 110, creep: 0.6, softness: 1.2e-4, friction: 0.35, wetDarken: 0.30, wetRoughness: 0.55, wetnessGain: 2.5,
    bearingStiffness: 140000, compactionEnergyFraction: 0.06, bodyFriction: 0.55, restitution: 0.08, impactLateralEnergy: 0.18 },
  packed_dirt: { porosity: 0.30, activeDepth: 0.012, permeability: 0.10, repellency: 0.15, beadMax: 0.9, dryThreshold: 0.08, afterBeadSoak: 3,
    edgePinning: 0.4, capillaryDiffusivity: 0.0012, heterogeneity: 0.7, heterogeneityScale: 80, creep: 0.8, softness: 2.0e-5, friction: 0.25, wetDarken: 0.45, wetRoughness: 0.6, wetnessGain: 2.5,
    bearingStiffness: 900000, compactionEnergyFraction: 0.025, bodyFriction: 0.65, restitution: 0.12, impactLateralEnergy: 0.22 },
  concrete: { porosity: 0.12, activeDepth: 0.004, permeability: 0.015, repellency: 0.0, beadMax: 0.9, dryThreshold: 0.08, afterBeadSoak: 3,
    edgePinning: 0.85, capillaryDiffusivity: 0.0002, heterogeneity: 0.25, heterogeneityScale: 140, creep: 1.0, softness: 0, friction: 0.05, wetDarken: 0.62, wetRoughness: 0.5, wetnessGain: 2.5,
    bearingStiffness: Infinity, compactionEnergyFraction: 0, bodyFriction: 0.6, restitution: 0.25, impactLateralEnergy: 0.30 },
};

export function resolveLiquid(name = 'water', over = {}) {
  const L = LIQUIDS[name]; if (!L) throw new Error('unknown liquid ' + name + '; known: ' + Object.keys(LIQUIDS).join(', '));
  return { name, ...L, ...over };
}

// Turn a surface (+ the wet-map cell size and the particle volume) into the numbers the solver and the wet map use.
//   unit of "moisture": 0.07 units = one particle's volume (kept from v5), so capacity = 0.07 * (water volume a cell holds) / (particle volume)
export function resolveSurface(name, { cell, vp, over = {} } = {}) {
  const S0 = SURFACES[name]; if (!S0) throw new Error('unknown ground surface ' + name + '; known: ' + Object.keys(SURFACES).join(', '));
  const S = { ...S0, ...over };
  const REF_K = 1.0, DEP = 0.07;
  const capacity = DEP * S.porosity * S.activeDepth * cell * cell / vp;                 // moisture units one cell can hold
  const k = Math.max(S.permeability, 1e-4);
  return {
    name,
    // wet map (water in the surface)
    saturation: capacity, soakSaturation: capacity / 3, deposit: DEP,
    infiltrationTau: 0.35 * REF_K / k,                         // film -> pores time constant: slower the less permeable
    diffusion: S.capillaryDiffusivity,                         // sideways capillary spread of the pore water
    absorbRate: 28 * Math.pow(k, 0.7),                         // how fast a free water particle in contact turns into surface film
    trail: 0,
    repellency: S.repellency, beadMax: S.beadMax, dryThreshold: S.dryThreshold * (capacity / 1.5), afterBeadSoak: S.afterBeadSoak,
    permeabilityNoise: S.heterogeneity, permeabilityScale: S.heterogeneityScale, slopeDrift: S.creep,
    dimple: S.softness, edgePinning: S.edgePinning,
    // contact response + renderer
    friction: S.friction,
    render: { wetnessGain: 3.75 / capacity,   /* darkness is a function of saturation (moisture / capacity): 98% dark when full, for any surface */ wetDarken: S.wetDarken, wetRoughness: S.wetRoughness },
    properties: S,
  };
}

// neck outflow numbers for a container (neck radius from the container) and a liquid
export function resolveOutflow(liquid, neckRadius, over = {}, g = 9.81) {
  const rho = liquid.density, sigma = liquid.surfaceTension;
  const lc = Math.sqrt(sigma / (rho * g));                     // capillary length (2.7 mm for water)
  return {
    cd: liquid.dischargeCoefficient, bubbleEntryPa: rho * g * neckRadius + 2 * sigma / neckRadius, overshoot: liquid.bubbleOvershoot,
    glugVolume: liquid.glugVolumeFactor * Math.pow(neckRadius, 3), holdDepth: liquid.holdDepthFactor * lc,
    dripBelow: liquid.dripBelow, holdsBelow: liquid.holdsBelow, dropParticles: liquid.dropParticles, rippleAmplitude: liquid.rippleAmplitude, surfaceTension: sigma, airPath: 0, ...over,
  };
}
