import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, staggerCards, heroAnimation } from '../animations/gsap';

const STATS = [
  { label: 'Students', value: '10K+', icon: '👨‍🎓' },
  { label: 'Listings', value: '5K+', icon: '📦' },
  { label: 'Colleges', value: '50+', icon: '🏫' },
  { label: 'Gigs', value: '1K+', icon: '⚡' },
];

const FEATURES = [
  { icon: '🛒', title: 'Marketplace', desc: 'Buy & sell academic items, electronics, books and more', link: '/marketplace', color: 'from-blue-500 to-cyan-500' },
  { icon: '📦', title: 'Rentals', desc: 'Rent items short-term — equipment, clothes, tools', link: '/rentals', color: 'from-purple-500 to-pink-500' },
  { icon: '⚡', title: 'Gig Services', desc: 'Hire or offer skills — tutoring, design, technical help', link: '/gigs', color: 'from-amber-500 to-orange-500' },
  { icon: '💬', title: 'Real-Time Chat', desc: 'Communicate instantly with buyers and sellers', link: '/chat', color: 'from-green-500 to-emerald-500' },
];

const Home = () => {
  const badgeRef = useRef();
  const titleRef = useRef();
  const subtitleRef = useRef();
  const buttonsRef = useRef();
  const statsRef = useRef();
  const featuresRef = useRef();

//   useEffect(() => {
//     const tl = gsap.timeline({ delay: 0.2 });
//     heroAnimation(tl, {
//       badge: badgeRef.current,
//       title: titleRef.current,
//       subtitle: subtitleRef.current,
//       buttons: buttonsRef.current?.children,
//       stats: statsRef.current?.children,
//     });
//     if (featuresRef.current?.children) staggerCards(featuresRef.current.children, 0.2);
//     return () => { tl.kill(); ScrollTrigger.getAll().forEach(t => t.kill()); };
//   }, []);

  return (
    <div className="min-h-screen">
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 text-white overflow-hidden pt-24 pb-20">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-400/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div ref={badgeRef} className="gsap-anim inline-flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full text-sm mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Trusted by students across 50+ colleges
          </div>
          <h1 ref={titleRef} className="gsap-anim text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            Your Campus<br />
            <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Economy</span>
          </h1>
          <p ref={subtitleRef} className="gsap-anim text-xl text-primary-200 max-w-2xl mx-auto mb-10 leading-relaxed">
            Buy, sell, rent, and offer gigs — all within your verified student community.
          </p>
          <div ref={buttonsRef} className="gsap-anim flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/register" className="bg-white text-primary-700 font-semibold px-8 py-4 rounded-xl hover:bg-gray-50 transition-all duration-200 active:scale-95 shadow-lg">
              🚀 Get Started Free
            </Link>
            <Link to="/marketplace" className="border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-all duration-200 active:scale-95">
              Browse Listings →
            </Link>
          </div>
          <div ref={statsRef} className="gsap-anim grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(s => (
              <div key={s.label} className="bg-white/10 border border-white/20 rounded-2xl p-4 backdrop-blur-sm">
                <div className="text-3xl mb-1">{s.icon}</div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-sm text-primary-200">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">Everything You Need</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">One platform for all your campus commerce needs</p>
          </div>
          <div ref={featuresRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(f => (
              <Link key={f.title} to={f.link} className="card p-6 hover:shadow-lg transition-all duration-300 group gsap-anim">
                <div className={`w-14 h-14 bg-gradient-to-br ${f.color} rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
                <span className="mt-4 inline-flex items-center text-primary-600 dark:text-primary-400 text-sm font-medium">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-4xl font-extrabold mb-4">Ready to join your campus economy?</h2>
          <p className="text-primary-100 text-lg mb-8">Register with your college email and start trading today.</p>
          <Link to="/register" className="bg-white text-primary-700 font-bold px-10 py-4 rounded-xl hover:bg-gray-50 transition-all duration-200 active:scale-95 text-lg shadow-lg">
            Create Your Account 🎓
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;