/**
 * Monte Carlo Simulation Engine for 10th Edition
 */

const rollDice = (sides = 6) => Math.floor(Math.random() * sides) + 1;

const parseDiceExpression = (expr) => {
  if (typeof expr === 'number') return expr;
  const match = expr.match(/(\d*)D(\d+)(\+(\d+))?/i);
  if (!match) return parseInt(expr) || 0;
  
  const count = parseInt(match[1]) || 1;
  const sides = parseInt(match[2]);
  const modifier = parseInt(match[4]) || 0;
  
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += rollDice(sides);
  }
  return total + modifier;
};

const resolveWeaponAttacks = (weapon, defender, oathOfMoment, state) => {
  const {
    attacks,
    skill,
    strength,
    ap,
    damage,
    lethalHits,
    sustainedHits,
    devastatingWounds,
    anti,
    twinLinked,
    rerollHits,
    rerollWounds,
  } = weapon;

  const { toughness, save, invuln, fnp, damageMod, wounds: maxWounds } = defender;

  let totalDamage = 0;
  let modelsSlain = 0;
  const numAttacks = parseDiceExpression(attacks);

  for (let i = 0; i < numAttacks; i++) {
    // 1. Hit Roll
    let firstHitRoll = rollDice(6);
    let finalHitRoll = firstHitRoll;

    // Hit Rerolls
    const effectiveRerollHits = oathOfMoment ? 'all' : rerollHits;
    if (finalHitRoll < skill || finalHitRoll === 1) {
      if (effectiveRerollHits === 'all' || (effectiveRerollHits === '1s' && finalHitRoll === 1)) {
        finalHitRoll = rollDice(6);
      }
    }

    if (finalHitRoll === 1) continue; // Natural 1 always fails
    if (finalHitRoll < skill && finalHitRoll !== 6) continue;

    const isCritHit = finalHitRoll === 6;
    let hitsGenerated = 1;
    let autoWound = false;

    if (isCritHit) {
      if (sustainedHits > 0) hitsGenerated += sustainedHits;
      if (lethalHits) autoWound = true;
    }

    // Resolve each hit generated
    for (let h = 0; h < hitsGenerated; h++) {
      let isDevastating = false;
      let finalWoundRoll = 0;

      if (autoWound && h === 0) {
        // First hit (the crit) auto-wounds if lethal
      } else {
        // 2. Wound Roll
        let firstWoundRoll = rollDice(6);
        finalWoundRoll = firstWoundRoll;

        // Wound Rerolls
        const effectiveRerollWounds = twinLinked ? 'all' : rerollWounds;
        const woundThreshold = calculateWoundThreshold(strength, toughness);

        if (finalWoundRoll < woundThreshold || finalWoundRoll === 1) {
          if (effectiveRerollWounds === 'all' || (effectiveRerollWounds === '1s' && finalWoundRoll === 1)) {
            finalWoundRoll = rollDice(6);
          }
        }

        if (finalWoundRoll === 1) continue; // Natural 1 always fails
        
        const critWoundThreshold = (anti && anti.value) ? anti.value : 6;
        const isCritWound = finalWoundRoll >= critWoundThreshold;
        
        if (isCritWound && devastatingWounds) {
          isDevastating = true;
        } else if (finalWoundRoll < woundThreshold) {
          continue;
        }
      }

      // 3. Save Roll
      if (!isDevastating) {
        const bestSave = Math.min(save + ap, invuln || 7);
        if (bestSave <= 6) {
          const saveRoll = rollDice(6);
          if (saveRoll >= bestSave && saveRoll !== 1) continue;
        }
      }

      // 4. Damage
      let dmg = parseDiceExpression(damage);
      if (damageMod === '-1') dmg = Math.max(1, dmg - 1);
      else if (damageMod === 'half') dmg = Math.ceil(dmg / 2);

      // 5. Feel No Pain
      if (fnp > 0) {
        let actualDmg = 0;
        for (let d = 0; d < dmg; d++) {
          if (rollDice(6) < fnp) {
            actualDmg++;
          }
        }
        dmg = actualDmg;
      }

      totalDamage += dmg;
      
      // Track models slain (No damage spillover for normal/devastating wounds in 10th Ed)
      if (dmg >= state.currentModelWounds) {
        modelsSlain++;
        state.currentModelWounds = maxWounds;
      } else {
        state.currentModelWounds -= dmg;
      }
    }
  }

  return { totalDamage, modelsSlain };
};

const calculateWoundThreshold = (s, t) => {
  if (s >= t * 2) return 2;
  if (s > t) return 3;
  if (s === t) return 4;
  if (s <= t / 2) return 6;
  if (s < t) return 5;
  return 4;
};

export const runMonteCarlo = (attacker, defender, iterations = 100000) => {
  const { weapons, oathOfMoment } = attacker;
  const { wounds: woundsPerModel } = defender;
  const damageCounts = {};
  const modelsDestroyedCounts = {};
  let totalDamageSum = 0;
  let totalModelsSum = 0;

  for (let i = 0; i < iterations; i++) {
    let iterationDamage = 0;
    let iterationModelsSlain = 0;
    const unitState = { currentModelWounds: woundsPerModel };

    for (const weapon of weapons) {
      const result = resolveWeaponAttacks(weapon, defender, oathOfMoment, unitState);
      iterationDamage += result.totalDamage;
      iterationModelsSlain += result.modelsSlain;
    }
    
    totalDamageSum += iterationDamage;
    totalModelsSum += iterationModelsSlain;
    
    damageCounts[iterationDamage] = (damageCounts[iterationDamage] || 0) + 1;
    modelsDestroyedCounts[iterationModelsSlain] = (modelsDestroyedCounts[iterationModelsSlain] || 0) + 1;
  }

  const averageDamage = totalDamageSum / iterations;
  const averageModelsDestroyed = totalModelsSum / iterations;
  
  const damageDistribution = Object.entries(damageCounts)
    .map(([dmg, count]) => ({
      damage: parseInt(dmg),
      probability: count / iterations,
      count
    }))
    .sort((a, b) => a.damage - b.damage);

  const modelsDestroyedDistribution = Object.entries(modelsDestroyedCounts)
    .map(([models, count]) => ({
      models: parseInt(models),
      probability: count / iterations,
      count
    }))
    .sort((a, b) => a.models - b.models);

  return {
    averageDamage,
    averageModelsDestroyed,
    damageDistribution,
    modelsDestroyedDistribution,
    iterations
  };
};
