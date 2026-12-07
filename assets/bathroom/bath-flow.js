/* Stage controller for one bath visit. Consumers own inventory, persistence, and room navigation. */
(function (global) {
  'use strict';
  const durations = { brace: 0.30, enter: 0.66, play: 2.42, leave: 0.68, land: 0.30 };
  const steps = ['brace','enter','play','leave','land','soap','rinse','dry'];
  const manual = ['soap','rinse','dry'];
  const limit = x => Math.min(1,Math.max(0,x));
  class BathFlow {
    constructor(hooks = {}) {
      this.hooks = hooks;
      this.reset();
    }
    reset() {
      this.request = (this.request || 0) + 1;
      this.phase = 'idle'; this.time = 0; this.progress = 0; this.op = null; this.result = null; this.pet = null;
    }
    start(identity, operationId) {
      if (this.phase !== 'idle' && this.phase !== 'done') return false;
      if (!operationId || !identity) throw new Error('A bath needs the active pet and a stable operation id.');
      this.reset(); this.pet = identity; this.op = operationId; this.setPhase('brace'); return true;
    }
    setPhase(next) {
      this.phase = next; this.time = 0; this.progress = 0;
      this.hooks.onPhase?.(next);
    }
    advance() {
      const next = steps[steps.indexOf(this.phase) + 1];
      if (next) this.setPhase(next);
      else this.finish();
    }
    tick(elapsed) {
      if (!Number.isFinite(elapsed) || elapsed < 0) return;
      const delta = Math.min(elapsed, .09);
      this.time += delta;
      if (durations[this.phase] && this.time >= durations[this.phase]) this.advance();
    }
    interact(phase, { hit, elapsed, distance }) {
      if (phase !== this.phase || !manual.includes(phase) || !hit || !(elapsed > 0)) return false;
      const time = Math.min(elapsed,.09);
      const amount = phase === 'soap' ? Math.min(Math.max(0,distance || 0)/.75, time/3.2)
                   : time/(phase === 'rinse' ? 2.25 : 2.7);
      this.progress = limit(this.progress + amount);
      if (this.progress >= .9999) this.advance();
      return true;
    }
    async finish() {
      if (this.phase !== 'dry' && this.phase !== 'retry') return;
      const request = this.request;
      this.setPhase('saving');
      try {
        const result = await this.hooks.onComplete?.({operationId:this.op,identity:this.pet});
        if (this.request !== request) return;
        if (result?.ok === false) {
          this.result = result;
          this.setPhase(result.retryable ? 'retry' : 'refused');
        } else { this.result = result; this.setPhase('done'); }
      } catch {
        if (this.request === request) this.setPhase('retry');
      }
    }
    cancel() {
      if (this.phase === 'saving' || this.phase === 'retry') return false;
      this.reset(); this.hooks.onPhase?.('idle'); return true;
    }
    pose() {
      const ph=this.phase, t=this.time, u=limit(t/(durations[ph] || 1));
      const pad={u:0, lift:0, behind:false, frame:'idle', lean:0, stretch:1};
      if (ph==='brace' || ph==='land') return {...pad,frame:ph==='land'?'land':'brace',stretch:1-.06*Math.sin(Math.PI*u)};
      if (ph==='enter' || ph==='leave') {
        const entering=ph==='enter', ease=u*u*(3-2*u);
        return {...pad,u:entering?ease:1-ease,lift:.19*Math.sin(Math.PI*u),behind:entering?u>.55:u<.45,lean:(entering?-1:1)*.09*Math.sin(2*Math.PI*u),frame:'jump'};
      }
      if (ph==='play') return {...pad,u:1,behind:true,lift:.008*Math.sin(t*12),lean:.042*Math.sin(t*12),frame:Math.floor(t/.185)%2?'splashB':'splashA'};
      if (ph==='soap') return {...pad,frame:this.progress<.12?'wet':(this.progress>.6?'scrub':'foam')};
      if (ph==='rinse') return {...pad,frame:this.progress<.25?'foam':'rinse'};
      if (ph==='dry') return {...pad,frame:this.progress<.82?'towel':'dry'};
      if (['saving','done','retry','refused'].includes(ph)) return {...pad,frame:'dry'};
      return pad;
    }
  }
  global.LingoPetBathFlow = BathFlow;
  if (typeof module !== 'undefined') module.exports = BathFlow;
})(typeof window !== 'undefined' ? window : globalThis);
