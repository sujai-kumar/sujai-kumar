import { useEffect } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import parse from 'html-react-parser';
import content from './content.html?raw';

export default function App() {
  useEffect(() => {
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealItems = document.querySelectorAll('.reveal, .timeline, .sidecard');
    revealItems.forEach((item, i) => item.style.setProperty('--reveal-delay', Math.min(i % 4, 3) * 110 + 'ms'));
    const reveal = item => item.classList.add('is-visible');

    let observer;
    if ('IntersectionObserver' in window && !reduceMotion) {
      observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { reveal(entry.target); obs.unobserve(entry.target); }
        });
      }, { threshold: 0.14 });
      revealItems.forEach(item => observer.observe(item));
    } else revealItems.forEach(reveal);

    const timeline = document.querySelector('.timeline');
    const updateJourney = () => {
      if (!timeline) return;
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh * 0.72 - rect.top) / (rect.height + vh * 0.2)));
      timeline.style.setProperty('--journey-progress', progress);
    };
    if (timeline && !reduceMotion) {
      window.addEventListener('scroll', updateJourney, { passive: true });
      updateJourney();
    }

    const counter = document.querySelector('.stat-count');
    let countObserver;
    if (counter && !reduceMotion) {
      let started = false;
      const runCount = () => {
        if (started) return;
        started = true;
        const end = Number(counter.dataset.count || 5);
        const start = performance.now();
        const tick = now => {
          const progress = Math.min(1, (now - start) / 1300);
          counter.textContent = Math.round(end * (1 - Math.pow(1 - progress, 3)));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      countObserver = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) { runCount(); countObserver.disconnect(); }
      });
      countObserver.observe(counter);
    } else if (counter) counter.textContent = counter.dataset.count || '5';

    const typed = document.getElementById('typed-headline');
    let typingTimer;
    if (typed && !reduceMotion) {
      const phrases = (typed.dataset.phrases || typed.textContent).split('|');
      let phrase = 0;
      let index = phrases[0].length;
      let deleting = true;
      const type = () => {
        const word = phrases[phrase];
        if (deleting) {
          index--;
          typed.textContent = word.slice(0, index);
          if (index <= 0) { deleting = false; phrase = (phrase + 1) % phrases.length; typingTimer = window.setTimeout(type, 350); return; }
        } else {
          index++;
          typed.textContent = phrases[phrase].slice(0, index);
          if (index >= phrases[phrase].length) { deleting = true; typingTimer = window.setTimeout(type, 1700); return; }
        }
        typingTimer = window.setTimeout(type, deleting ? 38 : 72);
      };
      typingTimer = window.setTimeout(type, 1900);
    }

    return () => {
      observer?.disconnect();
      countObserver?.disconnect();
      if (timeline && !reduceMotion) window.removeEventListener('scroll', updateJourney);
      window.clearTimeout(typingTimer);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="react-portfolio-root"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        {parse(content)}
      </motion.div>
    </MotionConfig>
  );
}
