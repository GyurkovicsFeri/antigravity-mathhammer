import { runMonteCarlo } from './src/lib/simulation.js';

const attacker = {
  weapons: [{
    name: "Test Weapon",
    attacks: "10",
    skill: 3,
    strength: 4,
    ap: 0,
    damage: "2", // Damage 2
    lethalHits: false,
    sustainedHits: 0,
    devastatingWounds: false,
    twinLinked: false,
    rerollHits: 'none',
    rerollWounds: 'none'
  }],
  oathOfMoment: false
};

const defender = {
  toughness: 4,
  save: 3,
  invuln: 7,
  wounds: 1, // Wounds 1
  fnp: 0,
  damageMod: 'none'
};

// With Damage 2 vs Wounds 1, if NO SPILLOVER:
// Expected Hit: 10 * 2/3 = 6.66
// Expected Wound: 6.66 * 1/2 = 3.33
// Expected Failed Save: 3.33 * 1/3 = 1.11
// Expected Models Slain: 1.11 (each hit kills one model, extra damage lost)
// Expected Total Damage: 2.22

const iterations = 10000;
const results = runMonteCarlo(attacker, defender, iterations);

console.log("Results for Damage 2 vs Wounds 1 (No Spillover Expected):");
console.log(`Average Damage: ${results.averageDamage.toFixed(4)} (Expected ~2.22)`);
console.log(`Average Models Slain: ${results.averageModelsDestroyed.toFixed(4)} (Expected ~1.11)`);

if (Math.abs(results.averageModelsDestroyed - 1.11) < 0.1) {
  console.log("SUCCESS: Models slain logic is correct (no spillover).");
} else if (Math.abs(results.averageModelsDestroyed - 2.22) < 0.1) {
  console.log("FAILURE: Models slain logic has spillover (incorrect for 10th Ed normal dmg).");
} else {
  console.log("Unexpected result.");
}
