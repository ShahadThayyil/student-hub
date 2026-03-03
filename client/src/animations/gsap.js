import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const fadeInUp = (element, delay = 0, duration = 0.6) =>
  gsap.from(element, { y: 40, opacity: 0, duration, delay, ease: 'power3.out' });

export const fadeInLeft = (element, delay = 0) =>
  gsap.from(element, { x: -40, opacity: 0, duration: 0.6, delay, ease: 'power3.out' });

export const fadeInRight = (element, delay = 0) =>
  gsap.from(element, { x: 40, opacity: 0, duration: 0.6, delay, ease: 'power3.out' });

export const staggerCards = (elements, delay = 0) =>
  gsap.from(elements, { y: 50, opacity: 0, duration: 0.5, delay, stagger: 0.1, ease: 'power3.out' });

export const scaleIn = (element, delay = 0) =>
  gsap.from(element, { scale: 0.8, opacity: 0, duration: 0.5, delay, ease: 'back.out(1.7)' });

export const scrollReveal = (element, options = {}) =>
  gsap.from(element, {
    scrollTrigger: { trigger: element, start: 'top 85%', toggleActions: 'play none none none', ...options.trigger },
    y: 50, opacity: 0, duration: 0.7, ease: 'power3.out', ...options,
  });

export const heroAnimation = (timeline, refs) => {
  timeline
    .from(refs.badge, { y: -20, opacity: 0, duration: 0.5 })
    .from(refs.title, { y: 30, opacity: 0, duration: 0.6 }, '-=0.2')
    .from(refs.subtitle, { y: 20, opacity: 0, duration: 0.5 }, '-=0.3')
    .from(refs.buttons, { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.2')
    .from(refs.stats, { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.2');
};

export { gsap, ScrollTrigger };