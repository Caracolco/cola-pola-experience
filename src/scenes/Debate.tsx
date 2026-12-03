import { useLayoutEffect, useRef } from 'react';
import { Photo } from '../components/Picture';
import { DEBATES } from '../data/content';
import { registerBeats } from '../lib/beats';
import { gsap, MOTION_OK } from '../lib/motion';

function Question({ q, stretch }: { q: string; stretch: string }) {
  const i = q.toLowerCase().indexOf(stretch.toLowerCase());
  if (i < 0) return <>{q}</>;
  return (
    <>
      {q.slice(0, i)}
      <span className="debate__stretch">{q.slice(i, i + stretch.length)}</span>
      {q.slice(i + stretch.length)}
    </>
  );
}

/** Escena 2 — El insight cultural: ocho debates que todos reconocemos. */
export function Debate() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      el.classList.add('is-animated');
      const items = gsap.utils.toArray<HTMLElement>('.debate__item', el);
      const photos = gsap.utils.toArray<HTMLElement>('.debate__photo', el);
      const pips = gsap.utils.toArray<HTMLElement>('.debate__pip', el);
      const intro = el.querySelector('.debate__intro');

      gsap.set(items, { autoAlpha: 0 });
      gsap.set(photos, { clipPath: 'inset(50% 50% 50% 50% round 24px)' });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.addLabel('beat0', 0).to({}, { duration: 0.6 });
      tl.to(intro, { yPercent: -40, autoAlpha: 0, duration: 0.6, ease: 'power2.in' });

      items.forEach((item, i) => {
        const photo = photos[i];
        const q = item.querySelector('.debate__q');
        const st = item.querySelector('.debate__stretch');
        const yes = item.querySelector('.debate__yes');
        const no = item.querySelector('.debate__no');
        const at = `in${i}`;
        tl.addLabel(at);
        tl.set(item, { autoAlpha: 1 }, at);
        tl.to(photo, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.9, ease: 'expo.inOut' }, at);
        tl.fromTo(q, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6 }, `${at}+=0.2`);
        if (st) tl.fromTo(st, { '--w': 62 }, { '--w': 135, duration: 0.9, ease: 'power2.inOut' }, `${at}+=0.35`);
        tl.fromTo(yes, { xPercent: -160, rotate: -22, opacity: 0 }, { xPercent: 0, rotate: -4, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }, `${at}+=0.75`);
        tl.fromTo(no, { xPercent: 160, rotate: 22, opacity: 0 }, { xPercent: 0, rotate: 3, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }, `${at}+=0.95`);
        if (pips[i]) tl.to(pips[i], { scaleX: 1, duration: 0.3 }, at);
        tl.addLabel(`beat${i + 1}`, `${at}+=1.4`);
        tl.to({}, { duration: 0.7 });
        if (i < items.length - 1) {
          tl.to([q, yes, no], { yPercent: -40, opacity: 0, duration: 0.45, ease: 'power2.in', stagger: 0.04 });
          tl.set(item, { autoAlpha: 0 });
        }
      });
      tl.to('.debate__outro', { autoAlpha: 1, y: 0, duration: 0.6 }, '+=0.1');
      tl.addLabel(`beat${items.length + 1}`);
      tl.to({}, { duration: 0.6 });

      const trigger = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${window.innerHeight * 9}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      trigger.add(tl);
      const st = trigger.scrollTrigger!;
      const unregister = registerBeats('debate', () => {
        const total = tl.duration();
        return Object.keys(tl.labels)
          .filter((k) => k.startsWith('beat'))
          .map((k) => st.start + ((st.end - st.start) * tl.labels[k]) / total);
      });
      return () => {
        unregister();
        el.classList.remove('is-animated');
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="debate" ref={root} className="debate" aria-labelledby="debate-title" data-chapter="debate">
      <div className="debate__stage">
        <div className="debate__photos" aria-hidden="true">
          {DEBATES.map((d) => (
            <div key={d.photo} className="debate__photo">
              <Photo id={d.photo} alt="" sizes="100vw" />
            </div>
          ))}
        </div>
        <div className="debate__shade" aria-hidden="true" />

        <div className="debate__intro">
          <h2 id="debate-title" className="debate__title">
            No hay nada mejor que <span className="hl">nuestra combinación perfecta.</span>
          </h2>
          <p className="lede">Las opiniones nunca son iguales. Y menos cuando hablamos de comida.</p>
        </div>

        <ol className="debate__list">
          {DEBATES.map((d, i) => (
            <li key={d.q} className="debate__item">
              <div className="debate__static-photo">
                <Photo id={d.photo} alt={d.alt} sizes="(max-width: 700px) 100vw, 50vw" />
              </div>
              <h3 className="debate__q">
                <Question q={d.q} stretch={d.stretch} />
              </h3>
              <div className="debate__tags">
                <span className="tag debate__yes">“{d.yes}”</span>
                <span className="tag tag--white debate__no">“{d.no}”</span>
              </div>
              <span className="sr-only">Debate {i + 1} de {DEBATES.length}</span>
            </li>
          ))}
        </ol>

        <div className="debate__outro">
          <p className="debate__outro-text">
            Todos tenemos una. <span className="hl">Y todos la defendemos.</span>
          </p>
        </div>

        <div className="debate__progress" aria-hidden="true">
          {DEBATES.map((d) => (
            <span key={d.q} className="debate__pip" />
          ))}
        </div>
      </div>
    </section>
  );
}
