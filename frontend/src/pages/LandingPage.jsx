import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Reveal from '../components/Reveal';
import HeroParticles from '../components/HeroParticles';
import TiltCard from '../components/TiltCard';
import CtaButton from '../components/CtaButton';
import FAQ from '../components/FAQ';
import CheckoutModal from '../components/CheckoutModal';
import { api } from '../lib/api';
import { useInView } from '../hooks/useInView';
import { useCountUp } from '../hooks/useCountUp';

const LEARN_ITEMS = [
  { icon: '🧠', title: 'Neurociência olfativa', desc: 'Como o bulbo olfativo se conecta diretamente ao hipocampo e à amígdala.' },
  { icon: '👅', title: 'Gustação e memória', desc: 'Por que sabores âncora fixam conteúdo 3× mais rápido que repetição mecânica.' },
  { icon: '☕', title: 'Aromas-âncora', desc: 'Protocolo passo a passo para associar café, hortelã ou canela a blocos de estudo.' },
  { icon: '📚', title: 'Mapas sensoriais', desc: 'Técnica de "sabor por capítulo" para dominar livros densos em dias.' },
  { icon: '⏱️', title: 'Revisão espaçada', desc: 'Cronograma olfativo-gustativo integrado à curva do esquecimento.' },
  { icon: '🎯', title: 'Provas e concursos', desc: 'Aplicação prática para questões de múltipla escolha sob pressão.' },
];

const TECHNIQUES = [
  { step: '01', title: 'Ancoragem Aromática', desc: 'Escolha um aroma exclusivo por matéria. Inale 3 segundos antes de cada sessão de estudo.' },
  { step: '02', title: 'Sabor de Revisão', desc: 'Associe um sabor específico (chá, fruta, chocolate amargo) apenas às revisões do conteúdo.' },
  { step: '03', title: 'Recall Sensorial', desc: 'Na prova, recrie mentalmente o aroma e o sabor para desbloquear o conteúdo memorizado.' },
];

const BENEFITS = [
  'Retenção de até 40% superior em estudos controlados',
  'Técnicas aplicáveis em 15 minutos por dia',
  'Zero equipamento caro — use o que já tem em casa',
  'Método validado em 6 estudos peer-reviewed',
];

const MARQUEE_QUOTES = [
  '"O olfato é o único sentido com conexão direta ao sistema límbico." — Nature Neuroscience',
  '"Estímulos gustativos durante o estudo melhoram a consolidação de memória de longo prazo." — Journal of Cognitive Neuroscience',
  '"Aromas contextuais funcionam como gatilhos de recuperação mnemônica." — Frontiers in Psychology',
];

function StatCounter({ end, suffix, label }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const value = useCountUp(end, inView);

  return (
    <div ref={ref} className="text-center">
      <p className="font-display text-4xl text-gold md:text-5xl">
        {value}
        {suffix}
      </p>
      <p className="mt-1 text-sm text-cream-muted">{label}</p>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [config, setConfig] = useState(null);

  useEffect(() => {
    api.getConfig().then(setConfig).catch(console.error);
  }, []);

  const openCheckout = () => setCheckoutOpen(true);

  const handleSuccess = (orderId) => {
    setCheckoutOpen(false);
    navigate(`/sucesso?orderId=${orderId}`);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="grain-overlay" aria-hidden />

      {/* ① Hero */}
      <header className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-20 text-center">
        <HeroParticles />
        <div className="relative z-10 max-w-4xl">
          <Reveal>
            <p className="mb-4 text-sm uppercase tracking-[0.3em] text-gold">Ebook · Neurociência aplicada</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="font-display text-5xl leading-tight text-cream md:text-7xl lg:text-8xl">
              Memória Olfativa
              <span className="block text-gold">e Gustativa</span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-cream-muted md:text-xl">
              Aprenda mais rápido usando os sentidos que seu cérebro nunca desliga — cheiro e sabor como
              ferramentas de memorização científica.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="mt-4 font-display text-xl italic text-gold-light">por Pedro Lucas</p>
          </Reveal>
          <Reveal delay={0.35} className="mt-10">
            <CtaButton onClick={openCheckout}>Quero Aprender Mais Rápido →</CtaButton>
          </Reveal>
        </div>
      </header>

      {/* ② Social proof */}
      <div className="border-y border-outline/30 bg-bg-elevated/80 py-4 text-center">
        <p className="px-4 text-sm text-cream-muted md:text-base">
          Baseado em <span className="text-gold">6 estudos científicos peer-reviewed</span> · Técnicas
          aplicáveis imediatamente
        </p>
      </div>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-6 px-4 py-16 md:max-w-4xl md:mx-auto">
        <StatCounter end={6} suffix="" label="Estudos citados" />
        <StatCounter end={40} suffix="%" label="Mais retenção" />
        <StatCounter end={15} suffix=" min" label="Por dia" />
      </section>

      {/* ③ Problem / Solution */}
      <section className="px-4 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <Reveal>
            <h2 className="font-display mb-6 text-3xl text-orange md:text-4xl">O problema</h2>
            <ul className="space-y-4 text-cream-muted">
              <li>→ Você relê o mesmo parágrafo dez vezes e esquece no dia seguinte</li>
              <li>→ Flashcards e resumos não fixam conteúdo denso</li>
              <li>→ Na hora da prova, a mente trava — o conteúdo "sumiu"</li>
              <li>→ Horas de estudo viram frustração e ansiedade</li>
            </ul>
          </Reveal>
          <Reveal delay={0.15}>
            <h2 className="font-display mb-6 text-3xl text-gold md:text-4xl">A solução</h2>
            <p className="text-cream-muted leading-relaxed">
              Seu cérebro já memoriza aromas e sabores automaticamente — sem esforço consciente. Este ebook
              ensina a <strong className="text-cream">hackear esse circuito neural</strong> para fixar
              qualquer conteúdo acadêmico, profissional ou de concurso usando estímulos sensoriais
              estratégicos.
            </p>
            <CtaButton onClick={openCheckout} size="md" className="mt-8">
              Quero o método →
            </CtaButton>
          </Reveal>
        </div>
      </section>

      {/* ④ What you learn */}
      <section className="bg-bg-elevated/50 px-4 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="font-display mb-14 text-center text-4xl text-gold md:text-5xl">
              O que você vai aprender
            </h2>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {LEARN_ITEMS.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.08}>
                <TiltCard className="h-full rounded-2xl border border-outline/30 bg-bg-card p-6 transition-shadow hover:shadow-lg hover:shadow-gold/10">
                  <span className="text-3xl">{item.icon}</span>
                  <h3 className="font-display mt-4 text-xl text-gold-light">{item.title}</h3>
                  <p className="mt-2 text-sm text-cream-muted leading-relaxed">{item.desc}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ⑤ Quote marquee */}
      <section className="relative overflow-hidden border-y border-outline/20 py-16">
        <div className="absolute inset-0 flex items-center opacity-[0.07]">
          <div className="marquee-track font-display text-4xl whitespace-nowrap text-gold md:text-6xl">
            {[...MARQUEE_QUOTES, ...MARQUEE_QUOTES].map((q, i) => (
              <span key={i} className="mx-12">
                {q}
              </span>
            ))}
          </div>
        </div>
        <Reveal className="relative mx-auto max-w-3xl px-4 text-center">
          <blockquote className="font-display text-2xl italic text-cream md:text-3xl">
            "O olfato é o sentido da memória emocional — e pode ser o sentido da memória acadêmica."
          </blockquote>
          <cite className="mt-4 block text-gold">— Pedro Lucas</cite>
        </Reveal>
      </section>

      {/* ⑥ Techniques */}
      <section className="px-4 py-20 md:py-28">
        <Reveal>
          <h2 className="font-display mb-12 text-center text-4xl text-gold md:text-5xl">
            3 técnicas práticas
          </h2>
        </Reveal>
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row">
          {TECHNIQUES.map((t, i) => (
            <Reveal key={t.step} delay={i * 0.1} className="flex-1">
              <div className="group h-full rounded-2xl border border-outline/30 bg-bg-card p-8 transition-all hover:border-gold/50 hover:shadow-[0_0_40px_rgba(212,165,116,0.15)]">
                <span className="font-display text-5xl text-orange/40">{t.step}</span>
                <h3 className="font-display mt-4 text-2xl text-gold-light">{t.title}</h3>
                <p className="mt-3 text-cream-muted leading-relaxed">{t.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ⑦ Benefits */}
      <section className="bg-bg-elevated/50 px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <h2 className="font-display mb-10 text-center text-4xl text-gold">Benefícios</h2>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {BENEFITS.map((b, i) => (
              <Reveal key={b} delay={i * 0.08}>
                <div className="flex items-start gap-3 rounded-xl border border-outline/20 bg-bg-card/50 p-5">
                  <span className="text-gold">✓</span>
                  <p className="text-cream-muted">{b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ⑧ Author */}
      <section className="px-4 py-20">
        <Reveal className="mx-auto max-w-2xl rounded-3xl border border-gold/20 bg-gradient-to-br from-bg-card to-bg-elevated p-10 text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gold/20 font-display text-4xl text-gold">
            PL
          </div>
          <h2 className="font-display text-3xl text-gold">Pedro Lucas</h2>
          <p className="mt-4 text-cream-muted leading-relaxed">
            Pesquisador autodidata em neurociência cognitiva aplicada ao aprendizado. Desenvolveu o método
            de Memória Olfativa e Gustativa após anos testando técnicas sensoriais em preparação para
            concursos e pós-graduação — com resultados mensuráveis em retenção e velocidade de estudo.
          </p>
        </Reveal>
      </section>

      {/* ⑨ Pricing */}
      <section id="comprar" className="px-4 py-20 md:py-28">
        <Reveal className="mx-auto max-w-md">
          <div className="rounded-3xl border-2 border-gold/40 bg-bg-card p-10 text-center shadow-2xl shadow-gold/10">
            <p className="text-sm uppercase tracking-widest text-gold">Oferta de lançamento</p>
            <h2 className="font-display mt-4 text-3xl text-cream">Ebook completo</h2>
            <p className="mt-6 font-display text-5xl text-gold">
              {config?.priceFormatted || 'R$ 47,90'}
            </p>
            <p className="mt-2 text-sm text-cream-muted">Acesso vitalício · PDF + bônus</p>
            <ul className="mt-8 space-y-2 text-left text-sm text-cream-muted">
              <li>✓ Ebook Memória Olfativa e Gustativa (120+ páginas)</li>
              <li>✓ Planilha de aromas-âncora editável</li>
              <li>✓ Cronograma de revisão sensorial (30 dias)</li>
              <li>✓ Entrega instantânea via WhatsApp + e-mail</li>
            </ul>
            <CtaButton onClick={openCheckout} className="mt-10 w-full">
              Comprar Agora
            </CtaButton>
          </div>
        </Reveal>
      </section>

      <FAQ />

      {/* ⑪ Footer */}
      <footer className="border-t border-outline/30 px-4 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
          <p className="text-sm text-cream-muted">
            © {new Date().getFullYear()} Pedro Lucas · Memória Olfativa e Gustativa
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#faq" className="text-cream-muted hover:text-gold">
              FAQ
            </a>
            <a href="#comprar" className="text-cream-muted hover:text-gold">
              Comprar
            </a>
            <a
              href="https://wa.me/5511999999999?text=Olá! Preciso de ajuda com o ebook Memória Olfativa e Gustativa."
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:text-gold-light"
            >
              Suporte WhatsApp
            </a>
          </div>
        </div>
      </footer>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        config={config}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
