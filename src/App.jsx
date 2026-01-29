import React, { useState, useEffect, useRef } from 'react';
import { calculateAttacks } from '@/lib/engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Shield, Sword, Gauge, Target, Sparkles, Zap, Flame, Download, Upload } from 'lucide-react';
import { DamageChart } from '@/components/DamageChart';

const initialWeapon = {
  id: crypto.randomUUID(),
  name: "Bolter",
  attacks: "10",
  skill: 3,
  strength: 4,
  ap: 0,
  damage: "1",
  lethalHits: false,
  sustainedHits: 0,
  devastatingWounds: false,
  twinLinked: false,
  rerollHits: 'none',
  rerollWounds: 'none'
};

const initialUnit = {
  id: crypto.randomUUID(),
  name: "Intercessor Squad",
  weapons: [initialWeapon]
};

function App() {
  const [units, setUnits] = useState([initialUnit]);
  const [defender, setDefender] = useState({
    toughness: 4,
    save: 3,
    invuln: 7,
    wounds: 1,
    fnp: 0,
    damageMod: 'none'
  });
  const [oathOfMoment, setOathOfMoment] = useState(false);
  const [results, setResults] = useState({ totalExpectedDamage: 0, weaponResults: [] });
  const [isCalculating, setIsCalculating] = useState(false);
  const fileInputRef = useRef(null);

  const performCalculation = () => {
    setIsCalculating(true);
    const allWeapons = units.flatMap(unit => unit.weapons);
    const res = calculateAttacks({ weapons: allWeapons, oathOfMoment }, defender);
    setResults(res);
    setTimeout(() => setIsCalculating(false), 400);
  };

  useEffect(() => {
    performCalculation();
  }, [units, defender, oathOfMoment]);

  const addUnit = () => {
    setUnits([...units, { ...initialUnit, id: crypto.randomUUID(), name: `Unit ${units.length + 1}`, weapons: [{ ...initialWeapon, id: crypto.randomUUID() }] }]);
  };

  const removeUnit = (unitId) => setUnits(units.filter(u => u.id !== unitId));

  const addWeapon = (unitId) => {
    setUnits(units.map(u => u.id === unitId 
      ? { ...u, weapons: [...u.weapons, { ...initialWeapon, id: crypto.randomUUID() }] }
      : u
    ));
  };

  const removeWeapon = (unitId, weaponId) => {
    setUnits(units.map(u => u.id === unitId 
      ? { ...u, weapons: u.weapons.filter(w => w.id !== weaponId) }
      : u
    ));
  };

  const updateWeapon = (unitId, weaponId, updates) => {
    setUnits(units.map(u => u.id === unitId 
      ? { ...u, weapons: u.weapons.map(w => w.id === weaponId ? { ...w, ...updates } : w) }
      : u
    ));
  };

  const updateDefender = (updates) => setDefender({ ...defender, ...updates });

  const exportState = () => {
    const state = { units, defender, oathOfMoment };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mathhammer-config-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importState = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const state = JSON.parse(event.target.result);
        if (state.units) setUnits(state.units);
        if (state.defender) setDefender(state.defender);
        if (state.oathOfMoment !== undefined) setOathOfMoment(state.oathOfMoment);
      } catch (err) {
        alert("Failed to load file. Invalid JSON format.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset for next selection
  };

  return (
    <div className="min-h-screen py-8 px-4 md:px-12 max-w-[1600px] mx-auto">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12 border-b border-white/5 pb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Sword className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
              MathHammer 40k
            </h1>
          </div>
          <p className="text-zinc-500 font-medium pl-14">Tactical Probability Engine • 10th Edition</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 bg-white/5 p-2 rounded-xl border border-white/10 mr-2">
            <input type="file" ref={fileInputRef} onChange={importState} className="hidden" accept=".json" />
            <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()} className="text-zinc-400 hover:text-white gap-2 h-9 px-3">
              <Upload className="w-4 h-4" /> Import JSON
            </Button>
            <Button variant="ghost" size="sm" onClick={exportState} className="text-zinc-400 hover:text-white gap-2 h-9 px-3">
              <Download className="w-4 h-4" /> Export JSON
            </Button>
          </div>

          <div className="flex items-center gap-6 p-2 lg:p-4 rounded-2xl glass-card">
            <div className="flex items-center gap-3 pr-6 border-r border-white/10">
              <Checkbox
                id="oath-global"
                checked={oathOfMoment}
                onCheckedChange={setOathOfMoment}
                className="w-5 h-5 border-zinc-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
              />
              <Label
                htmlFor="oath-global"
                className={`text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${oathOfMoment ? 'text-blue-400' : 'text-zinc-500'}`}
              >
                <Target className={`w-4 h-4 ${oathOfMoment ? 'animate-pulse' : ''}`} />
                Oath of Moment
              </Label>
            </div>
            <Button
              onClick={performCalculation}
              className={`h-12 px-8 rounded-xl font-bold bg-white text-black hover:bg-zinc-200 transition-all active:scale-95 shadow-lg shadow-white/5 ${isCalculating ? 'opacity-50' : ''}`}
            >
              {isCalculating ? <Sparkles className="w-5 h-5 animate-spin mr-2" /> : <Gauge className="w-5 h-5 mr-2" />}
              Calculate Results
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Units Section */}
        <div className="xl:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h2 className="section-header">
              <Sword className="w-5 h-5 text-red-500" />
              Attacker Forces
            </h2>
            <Button onClick={addUnit} variant="ghost" size="sm" className="text-zinc-400 hover:text-white hover:bg-white/5 gap-2">
              <Plus className="w-4 h-4" /> Add Squad
            </Button>
          </div>

          {units.map((unit) => (
            <div key={unit.id} className="glass-card rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <Input 
                  className="text-lg font-bold bg-transparent border-none p-0 h-auto focus-visible:ring-0 w-full" 
                  value={unit.name}
                  onChange={(e) => setUnits(units.map(u => u.id === unit.id ? { ...u, name: e.target.value } : u))}
                />
                <Button variant="ghost" size="icon" onClick={() => removeUnit(unit.id)} className="hover:bg-red-500/10 group">
                  <Trash2 className="w-4 h-4 text-zinc-500 group-hover:text-red-500" />
                </Button>
              </div>
              <div className="p-5 space-y-6">
                {unit.weapons.map((weapon) => (
                  <div key={weapon.id} className="p-5 rounded-xl bg-white/[0.02] border border-white/5 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      <div className="md:col-span-5">
                        <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Weapon Designation</Label>
                        <Input 
                          value={weapon.name}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { name: e.target.value })}
                          className="bg-black/20 border-white/10 h-10 focus:border-white/20 transition-colors"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Attacks</Label>
                        <Input 
                          value={weapon.attacks}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { attacks: e.target.value })}
                          className="bg-black/20 border-white/10 h-10 text-center font-mono"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Skill (X+)</Label>
                        <Input 
                          type="number"
                          value={weapon.skill}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { skill: parseInt(e.target.value) })}
                          className="bg-black/20 border-white/10 h-10 text-center font-mono"
                        />
                      </div>
                      <div className="md:col-span-3 flex items-end justify-end">
                        <Button variant="ghost" size="icon" onClick={() => removeWeapon(unit.id, weapon.id)} className="hover:bg-red-500/10 group">
                          <Trash2 className="w-4 h-4 text-zinc-600 group-hover:text-red-400" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-5">
                      <div>
                        <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block text-center">Str</Label>
                        <Input 
                          type="number"
                          value={weapon.strength}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { strength: parseInt(e.target.value) })}
                          className="bg-black/20 border-white/10 h-10 text-center font-mono"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block text-center">AP</Label>
                        <Input 
                          type="number"
                          value={weapon.ap}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { ap: parseInt(e.target.value) })}
                          className="bg-black/20 border-white/10 h-10 text-center font-mono"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block text-center">Damage</Label>
                        <Input 
                          value={weapon.damage}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { damage: e.target.value })}
                          className="bg-black/20 border-white/10 h-10 text-center font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 pt-2">
                      <div className="flex items-center gap-2.5">
                        <Checkbox 
                          id={`lethal-${weapon.id}`}
                          checked={weapon.lethalHits} 
                          onCheckedChange={(v) => updateWeapon(unit.id, weapon.id, { lethalHits: v })}
                          className="data-[state=checked]:bg-orange-500 border-zinc-700"
                        />
                        <Label htmlFor={`lethal-${weapon.id}`} className={`text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${weapon.lethalHits ? 'text-orange-400' : 'text-zinc-600'}`}>
                          <Zap className="w-3 h-3" /> Lethal Hits
                        </Label>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Checkbox 
                          id={`dev-${weapon.id}`}
                          checked={weapon.devastatingWounds} 
                          onCheckedChange={(v) => updateWeapon(unit.id, weapon.id, { devastatingWounds: v })}
                          className="data-[state=checked]:bg-purple-600 border-zinc-700"
                        />
                        <Label htmlFor={`dev-${weapon.id}`} className={`text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${weapon.devastatingWounds ? 'text-purple-400' : 'text-zinc-600'}`}>
                          <Flame className="w-3 h-3" /> Dev Wounds
                        </Label>
                      </div>
                      <div className="flex items-center gap-3 ml-auto">
                         <Label className="text-[10px] text-zinc-500 uppercase font-black">Sustained:</Label>
                         <Input 
                          type="number"
                          className="w-12 h-8 bg-black/40 border-white/10 text-center font-mono"
                          value={weapon.sustainedHits}
                          onChange={(e) => updateWeapon(unit.id, weapon.id, { sustainedHits: parseInt(e.target.value) || 0 })}
                         />
                      </div>
                    </div>
                  </div>
                ))}
                <Button variant="ghost" className="w-full border-dashed border-white/10 hover:border-white/20 hover:bg-white/[0.02] h-12 gap-2 text-zinc-500 hover:text-white" onClick={() => addWeapon(unit.id)}>
                  <Plus className="w-4 h-4" /> Add Weapon to squad
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Defender Section */}
        <div className="space-y-8">
          <h2 className="section-header px-2">
            <Shield className="w-5 h-5 text-blue-500" />
            Target Profile
          </h2>
          <div className="glass-card rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Toughness</Label>
                <Input 
                  type="number"
                  value={defender.toughness}
                  onChange={(e) => updateDefender({ toughness: parseInt(e.target.value) })}
                  className="bg-black/20 border-white/10 h-10 text-center font-mono"
                />
              </div>
              <div>
                <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Armor Sv</Label>
                <Input 
                  type="number"
                  value={defender.save}
                  onChange={(e) => updateDefender({ save: parseInt(e.target.value) })}
                  className="bg-black/20 border-white/10 h-10 text-center font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Invul Sv</Label>
                <Input 
                  type="number"
                  value={defender.invuln === 7 ? "" : defender.invuln}
                  placeholder="None"
                  onChange={(e) => updateDefender({ invuln: parseInt(e.target.value) || 7 })}
                  className="bg-black/20 border-white/10 h-10 text-center font-mono"
                />
              </div>
              <div>
                <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1.5 block">Wounds/Model</Label>
                <Input 
                  type="number"
                  value={defender.wounds}
                  onChange={(e) => updateDefender({ wounds: parseInt(e.target.value) })}
                  className="bg-black/20 border-white/10 h-10 text-center font-mono"
                />
              </div>
            </div>
            <div className="pt-2 border-t border-white/5">
              <div className="flex items-center justify-between">
                 <Label className="text-xs font-bold text-zinc-400">Feel No Pain (X+)</Label>
                 <Input 
                  type="number"
                  className="w-16 h-10 bg-black/40 border-white/10 text-center font-mono"
                  value={defender.fnp === 0 ? "" : defender.fnp}
                  placeholder="-"
                  onChange={(e) => updateDefender({ fnp: parseInt(e.target.value) || 0 })}
                 />
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-8">
          <h2 className="section-header px-2">
            <Gauge className="w-5 h-5 text-green-500" />
            Outcome Statistics
          </h2>
          <div className="glass-card rounded-2xl overflow-hidden bg-gradient-to-br from-white/[0.05] to-transparent">
            <div className="p-8 border-b border-white/5 space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em]">Expected Damage</span>
              <div className="text-6xl font-black text-white tracking-tighter">
                {results.totalExpectedDamage.toFixed(2)}
              </div>
            </div>
            <div className="p-6 space-y-4">
              {results.weaponResults.map((res, i) => (
                <div key={i} className="flex justify-between items-center group">
                  <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">{res.name}</span>
                  <span className="font-mono text-white bg-white/5 px-2 py-0.5 rounded text-xs">{res.expectedDamage.toFixed(2)}</span>
                </div>
              ))}
              
              <div className="pt-6">
                <DamageChart data={results.weaponResults} />
              </div>

              {results.totalExpectedDamage > 0 && defender.wounds > 0 && (
                 <div className="mt-8 p-6 bg-green-500/10 rounded-2xl border border-green-500/20 text-center space-y-1">
                   <p className="text-xs uppercase font-bold text-green-500 tracking-widest mb-1">Combat Effectiveness</p>
                   <p className="text-3xl font-black text-green-400">
                     {(results.totalExpectedDamage / defender.wounds).toFixed(1)}
                   </p>
                   <p className="text-xs text-green-500/60 font-medium">Potential Models Slain</p>
                 </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
