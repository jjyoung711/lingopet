        const poodleToy = PID === 'white_poodle' && BB && clipReady && E.clip && ({
          ball: 'toyBall', bone: 'toyBone', 'toy-rubber-duck': 'toyDuck',
          'toy-donut-squeaker': 'toyDonut', 'toy-bungeoppang': 'toyFish'
        })[id];
        if (poodleToy && CLIP.seq[poodleToy]) {
          // The floor prop is used during the throw. The contact animation contains exactly one toy.
          const target = c.fit(c.at - c.pw * 0.25, c.pw * 0.5);
          await c.walk(target, true);
          if (!c.alive()) throw Object.assign(new Error('cancel'), { played: true });
          for (const object of made) object.style.visibility = 'hidden';
          c.turn(1);
          const sprite = E.clip, still = E.spr;
          sprite.hidden = false;
          still.style.visibility = 'hidden';
          try {
            const frames = CLIP.seq[poodleToy];
            for (let i = 0; i < frames.length; i++) {
              if (!c.alive()) break;
              const frame = frames[i];
              sprite.style.backgroundPosition = Baby.pos(frame, PID);
              sprite.dataset.f = String(frame);
              if (poodleToy === 'toyBall' && i === 3) c.snd.pop();
              if (poodleToy === 'toyBall' && i === 4) {
                const start = c.x();
                const middle = c.clamp(c.W / 2);
                const end = Math.abs(start - middle) > c.pw / 2 ? middle : c.clamp(start + (start < middle ? 1 : -1) * c.pw);
                const host = E.dog;
                const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 390;
                host.style.setProperty('--face', end < start ? -1 : 1);
                const trip = host.animate([{ left: start + 'px' }, { left: end + 'px' }], { duration, easing: 'ease-in-out', fill: 'forwards' });
                try {
                  await c.wait(duration);
                  if (c.alive()) c.jump(end);
                } finally {
                  trip.cancel();
                  host.style.setProperty('--face', 1);
                }
              }
              await c.wait(poodleToy === 'toyBall' ? 235 : 310);
            }
          } finally {
            sprite.hidden = true;
            still.style.visibility = '';
          }
        } else {
          await PToys.play[id](c);
        }
