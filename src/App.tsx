import { useEffect, useState } from 'react';
import { AgeGate, hasAgeConsent } from './components/AgeGate';
import { TopBar } from './components/TopBar';
import { LegalBar } from './components/LegalBar';
import { ChapterMenu } from './components/ChapterMenu';
import { VideoDialog } from './components/VideoDialog';
import { PresenterHUD } from './components/PresenterHUD';
import { VoteScreen } from './components/VoteScreen';
import { Intro } from './scenes/Intro';
import { Debate } from './scenes/Debate';
import { Concepto } from './scenes/Concepto';
import { Convocatoria } from './scenes/Convocatoria';
import { Programa } from './scenes/Programa';
import { PruebaCiegas } from './scenes/PruebaCiegas';
import { Tribunal } from './scenes/Tribunal';
import { Ecosistema } from './scenes/Ecosistema';
import { Cierre } from './scenes/Cierre';
import { ScrollTrigger } from './lib/motion';
import { setUI } from './lib/ui';

export function App() {
  const [ok, setOk] = useState(hasAgeConsent);
  const [route, setRoute] = useState(() => window.location.hash);

  useEffect(() => {
    const on = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  // ?modo=presentacion abre directamente el modo presentación
  useEffect(() => {
    if (ok && new URLSearchParams(window.location.search).get('modo') === 'presentacion') setUI({ presenting: true });
  }, [ok]);

  // tras el control de edad: recalcular pines y llevar al ancla pedida (#tribunal, etc.)
  useEffect(() => {
    if (!ok) return;
    const id = window.location.hash.slice(1);
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (id && id !== 'votar') document.getElementById(id)?.scrollIntoView();
    }, 120);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', onLoad);
    };
  }, [ok]);

  if (!ok) return <AgeGate onPass={() => setOk(true)} />;

  if (route === '#votar') {
    return (
      <>
        <VoteScreen />
        <LegalBar />
      </>
    );
  }

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <a className="skip-link" href="#tribunal">
        Ir directo a la demo El Tribunal del Sabor
      </a>
      <div className="frame-band band" aria-hidden="true" />
      <TopBar />
      <main id="contenido" tabIndex={-1}>
        <Intro ready={ok} />
        <Debate />
        <Concepto />
        <Convocatoria />
        <Programa />
        <PruebaCiegas />
        <Tribunal />
        <Ecosistema />
        <Cierre />
      </main>
      <LegalBar />
      <ChapterMenu />
      <VideoDialog />
      <PresenterHUD />
    </>
  );
}
