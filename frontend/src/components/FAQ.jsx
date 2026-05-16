import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Reveal from './Reveal';

const FAQS = [
  {
    q: 'Como recebo o ebook após a compra?',
    a: 'Imediatamente após a confirmação do pagamento, você recebe o link de download no WhatsApp cadastrado e por e-mail. O acesso é instantâneo.',
  },
  {
    q: 'Funciona para qualquer tipo de conteúdo?',
    a: 'As técnicas são baseadas em neurociência sensorial e funcionam para idiomas, medicina, direito, concursos e qualquer área que exija memorização de alto volume.',
  },
  {
    q: 'Preciso de produtos específicos?',
    a: 'Não. O método usa aromas e sabores comuns — café, hortelã, canela, lavanda — que você provavelmente já tem em casa.',
  },
  {
    q: 'Quanto tempo até ver resultados?',
    a: 'A maioria dos leitores aplica a primeira técnica no mesmo dia e percebe melhora na retenção em 48–72 horas de prática consistente.',
  },
  {
    q: 'E se eu não gostar do conteúdo?',
    a: 'Oferecemos garantia de 7 dias. Basta entrar em contato pelo WhatsApp de suporte e devolvemos 100% do valor, sem burocracia.',
  },
];

function Item({ item, open, onToggle }) {
  return (
    <div className="border-b border-outline/40">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="font-display text-lg text-gold-light md:text-xl">{item.q}</span>
        <span className="text-2xl text-gold">{open ? '−' : '+'}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-cream-muted leading-relaxed">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="px-4 py-20 md:py-28">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <h2 className="font-display mb-10 text-center text-4xl text-gold md:text-5xl">
            Perguntas frequentes
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-2xl border border-outline/30 bg-bg-card/60 px-6 backdrop-blur-sm md:px-8">
            {FAQS.map((item, i) => (
              <Item
                key={item.q}
                item={item}
                open={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
              />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
