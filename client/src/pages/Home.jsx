import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { 
  HiOutlineSearch, 
  HiOutlineArrowRight,
  HiStar,
  HiOutlineShieldCheck
} from 'react-icons/hi';

const Home = () => {
  const containerRef = useRef();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Fluid blue shapes entry
      gsap.from(".fluid-shape", {
        scale: 0,
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: "elastic.out(1, 0.75)"
      });

      // 2. Text slide-up
      gsap.from(".hero-text > *", {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.5
      });

      // 3. Image Circle reveal
      gsap.from(".image-circle", {
        scale: 0.8,
        opacity: 0,
        duration: 1.2,
        ease: "back.out(1.7)",
        delay: 0.8
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center pt-20">
      
      {/* --- FLUID BACKGROUND SHAPES (Blue Theme) --- */}
      <div className="fluid-shape absolute -top-20 -left-20 w-[45vw] h-[45vw] bg-primary-50 rounded-full mix-blend-multiply opacity-70" />
      <div className="fluid-shape absolute -bottom-20 -right-20 w-[35vw] h-[35vw] bg-blue-50 rounded-full opacity-70" />
      
      <div className="max-w-7xl w-full px-6 grid lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* --- LEFT: CONTENT AREA --- */}
        <div className="hero-text lg:col-span-7 space-y-8">
          

          <h1 className="text-6xl md:text-[100px] font-black text-gray-950 tracking-tighter leading-[0.85]">
            The Future of <br />
            <span className="text-primary-600 font-black">Campus Trade.</span>
          </h1>

          <p className="text-lg text-gray-500 font-medium leading-relaxed max-w-lg">
            The smartest marketplace built for campus life. Buy textbooks, rent gear, and find peer-led services in one secure, student-only hub.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center pt-4">
            <Link to="/marketplace" className="w-full sm:w-auto px-10 py-5 bg-primary-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-primary-500/25 hover:bg-primary-700 transition-all active:scale-95">
              Explore Shop <HiOutlineSearch className="text-xl" />
            </Link>
            
            <div className="flex items-center gap-4 px-2">
              <div className="flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-gray-200 overflow-hidden shadow-sm">
                    <img src={`https://i.pravatar.cc/100?u=${i}`} alt="user" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col">
                <div className="flex text-yellow-400 text-xs">
                  {[1, 2, 3, 4, 5].map(i => <HiStar key={i} />)}
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1">Join 5,000+ Students</p>
              </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT: CIRCULAR IMAGE FRAME --- */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          <div className="image-circle relative w-[320px] h-[320px] sm:w-[450px] sm:h-[450px]">
            {/* The Main Border Ring (Primary Blue) */}
            <div className="absolute inset-0 border-[12px] sm:border-[20px] border-primary-600 rounded-full z-20 pointer-events-none" />
            
            {/* The Image Container */}
            <div className="absolute inset-[12px] sm:inset-[20px] rounded-full overflow-hidden bg-white shadow-2xl flex items-center justify-center border border-gray-100">
              {/* Using a high-quality icon or product placeholder */}
              <div className="flex flex-col items-center">
                <span className="text-[120px] sm:text-[180px] select-none filter drop-shadow-2xl">
                  <img src="https://static.vecteezy.com/system/resources/thumbnails/028/700/119/small/online-marketplace-3d-icon-online-shop-3d-render-online-shopping-on-mobile-3d-render-shopping-online-in-smartphone-application-png.png" alt="" />  </span>
                <div className="px-4 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-bold uppercase tracking-widest border border-primary-100 mt-2">
                  STUDENT HUB
                </div>
              </div>
              
              {/* Subtle Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/5 to-transparent" />
            </div>

            {/* Floating Quick Action */}
           
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;