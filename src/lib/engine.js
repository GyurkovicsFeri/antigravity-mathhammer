/**
 * MathHammer Engine for 10th Edition
 */

export const calculateAttacks = (attacker, defender) => {
  const { weapons, oathOfMoment } = attacker;
  const { toughness, save, invuln, wounds, fnp, damageMod } = defender;

  let totalExpectedDamage = 0;
  let results = [];

  weapons.forEach((weapon) => {
    const {
      name,
      attacks, // Can be a number or string like "D6"
      skill, // BS or WS (e.g., 3)
      strength,
      ap,
      damage, // Can be a number or string like "D6"
      lethalHits,
      sustainedHits, // Number (X)
      devastatingWounds,
      anti, // { type, value } e.g., { type: 'Vehicle', value: 4 }
      twinLinked,
      rerollHits, // '1s', 'all', or 'none'
      rerollWounds, // '1s', 'all', or 'none'
    } = weapon;

    // 1. Initial Attacks
    let avgAttacks = parseDice(attacks);
    
    // 2. Hits
    let hitRoll = skill; // Success on hitRoll or better
    let pSuccessHit = (7 - hitRoll) / 6;

    // Handle Hit Rerolls (Oath of Moment override)
    let finalRerollHits = oathOfMoment ? 'all' : rerollHits;
    if (finalRerollHits === '1s') {
      pSuccessHit += (1 / 6) * pSuccessHit;
    } else if (finalRerollHits === 'all') {
      pSuccessHit += (1 - pSuccessHit) * pSuccessHit;
    }

    // Critical Hit probability
    let pCritHit = 1 / 6; // Standard crit on 6
    if (finalRerollHits === '1s') {
        pCritHit += (1/6) * (1/6);
    } else if (finalRerollHits === 'all') {
        pCritHit += (5/6) * (1/6);
    }

    // Special Hit Rules
    let avgHits = avgAttacks * pSuccessHit;
    let extraHits = 0;
    if (sustainedHits > 0) {
      extraHits = (avgAttacks * pCritHit) * sustainedHits;
    }
    
    let autoWounds = 0;
    if (lethalHits) {
      autoWounds = avgAttacks * pCritHit;
      avgHits -= autoWounds; // These skip the wound roll
    }

    // 3. Wounds
    let woundRoll = calculateWoundRoll(strength, toughness);
    if (oathOfMoment) {
      woundRoll = Math.max(2, woundRoll - 1); // +1 to wound, but 1 is always fail, so 2 is max
    }
    let critWoundThreshold = 6;
    if (anti && anti.value < critWoundThreshold) {
      critWoundThreshold = anti.value;
    }

    let pSuccessWound = (7 - woundRoll) / 6;
    let pCritWound = (7 - critWoundThreshold) / 6;

    // Handle Wound Rerolls
    let finalRerollWounds = twinLinked ? 'all' : rerollWounds;
    if (finalRerollWounds === '1s') {
      pSuccessWound += (1 / 6) * pSuccessWound;
      pCritWound += (1 / 6) * pCritWound;
    } else if (finalRerollWounds === 'all') {
      pSuccessWound += (1 - pSuccessWound) * pSuccessWound;
      pCritWound += (1 - pCritWound) * pCritWound;
    }

    let normalWounds = (avgHits + extraHits) * pSuccessWound;
    let devWounds = 0;
    if (devastatingWounds) {
        // Only hits that were NOT lethal hits can be dev wounds
        devWounds = (avgHits + extraHits) * pCritWound;
        normalWounds -= devWounds;
    }

    let totalWounds = autoWounds + normalWounds; // These need saves
    
    // 4. Saves
    let bestSave = Math.min(save + ap, invuln || 7);
    if (bestSave > 6) bestSave = 7; // Failed automatically if worse than 6 unless invuln
    let pFailedSave = (bestSave - 1) / 6;

    let woundsPassedSaves = totalWounds * pFailedSave;
    let unsavedWounds = woundsPassedSaves + devWounds;

    // 5. Damage
    let avgDamagePerWound = parseDice(damage);
    
    // Apply damage modifiers
    if (damageMod === '-1') {
        avgDamagePerWound = Math.max(1, avgDamagePerWound - 1);
    } else if (damageMod === 'half') {
        avgDamagePerWound = Math.ceil(avgDamagePerWound / 2);
    }

    let totalDamageBeforeFNP = unsavedWounds * avgDamagePerWound;

    // 6. Feel No Pain
    let finalDamage = totalDamageBeforeFNP;
    if (fnp > 0) {
      let pFailedFNP = (fnp - 1) / 6;
      finalDamage = totalDamageBeforeFNP * pFailedFNP;
    }

    totalExpectedDamage += finalDamage;

    results.push({
      name,
      avgAttacks,
      hits: avgHits + extraHits + autoWounds,
      wounds: totalWounds + devWounds,
      unsavedWounds,
      expectedDamage: finalDamage
    });
  });

  return {
    totalExpectedDamage,
    weaponResults: results
  };
};

const calculateWoundRoll = (s, t) => {
  if (s >= t * 2) return 2;
  if (s > t) return 3;
  if (s === t) return 4;
  if (s <= t / 2) return 6;
  if (s < t) return 5;
  return 4;
};

const parseDice = (diceStr) => {
  if (typeof diceStr === 'number') return diceStr;
  if (!isNaN(diceStr) && !isNaN(parseFloat(diceStr))) return parseFloat(diceStr);
  
  const match = diceStr.match(/(\d*)D(\d+)(\+(\d+))?/i);
  if (!match) return 0;
  const count = parseInt(match[1]) || 1;
  const sides = parseInt(match[2]);
  const modifier = parseInt(match[4]) || 0;
  return count * ((sides + 1) / 2) + modifier;
};
