import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Timepiece } from './components/Timepiece';
import { Engineering } from './components/Engineering';
import { Lifestyle } from './components/Lifestyle';
import { Configurator } from './components/Configurator';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div className="app-shell" id="top">
      <Header />
      <main>
        <Hero />
        <Timepiece />
        <Engineering />
        <Lifestyle />
        <Configurator />
      </main>
      <Footer />
    </div>
  );
}
