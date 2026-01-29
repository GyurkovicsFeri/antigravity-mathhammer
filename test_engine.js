import { calculateAttacks } from './src/lib/engine.js';

const runTests = () => {
    console.log("Running MathHammer Engine Tests...\n");

    // Scenario 1: Basic
    const attacker1 = {
        weapons: [{
            name: "Bolter", attacks: 10, skill: 3, strength: 4, ap: 0, damage: 1,
            lethalHits: false, sustainedHits: 0, devastatingWounds: false,
            rerollHits: 'none', rerollWounds: 'none'
        }],
        oathOfMoment: false
    };
    const defender1 = { toughness: 4, save: 3, wounds: 1, fnp: 0, damageMod: 'none' };
    const res1 = calculateAttacks(attacker1, defender1);
    console.log("Scenario 1 (Basic):", res1.totalExpectedDamage.toFixed(2), "expected damage. (Target: ~1.11)");

    // Scenario 2: Lethal + Sustained 1
    const attacker2 = {
        weapons: [{
            name: "Buffed Bolter", attacks: 10, skill: 3, strength: 4, ap: 0, damage: 1,
            lethalHits: true, sustainedHits: 1, devastatingWounds: false,
            rerollHits: 'none', rerollWounds: 'none'
        }],
        oathOfMoment: false
    };
    const res2 = calculateAttacks(attacker2, defender1);
    console.log("Scenario 2 (Lethal + Sustained 1):", res2.totalExpectedDamage.toFixed(2), "expected damage. (Target: ~1.67)");

    // Scenario 3: Devastating Wounds
    const attacker3 = {
        weapons: [{
            name: "Power Sword", attacks: 10, skill: 3, strength: 4, ap: 2, damage: 2,
            lethalHits: false, sustainedHits: 0, devastatingWounds: true,
            rerollHits: 'none', rerollWounds: 'none'
        }],
        oathOfMoment: false
    };
    const defender3 = { toughness: 4, save: 2, wounds: 3, fnp: 0, damageMod: 'none' };
    const res3 = calculateAttacks(attacker3, defender3);
    console.log("Scenario 3 (Devastating Wounds):", res3.totalExpectedDamage.toFixed(2), "expected damage. (Target: ~2.78)");

    // Scenario 4: Oath of Moment (Reroll hits and +1 to wound)
    const attacker4 = {
        weapons: [{
            name: "Oath Bolter", attacks: 10, skill: 4, strength: 4, ap: 0, damage: 1,
            lethalHits: false, sustainedHits: 0, devastatingWounds: false,
            rerollHits: 'none', rerollWounds: 'none'
        }],
        oathOfMoment: true
    };
    const res4 = calculateAttacks(attacker4, defender1);
    console.log("Scenario 4 (Oath of Moment):", res4.totalExpectedDamage.toFixed(2), "expected damage. (Target: ~1.67)");

    console.log("\nTests Completed.");
};

runTests();
