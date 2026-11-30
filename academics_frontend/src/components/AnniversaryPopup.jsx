import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaTimes, FaArrowRight, FaCheckCircle, FaGift } from 'react-icons/fa';
import { Sparkles } from 'lucide-react';

// ==========================================
// CUSTOM CANVAS CONFETTI & FLOWER PETALS
// ==========================================
const CelebrationCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = [
      '#dc2626', // Brand Red
      '#f59e0b', // Royal Gold
      '#fbbf24', // Bright Gold
      '#ffffff', // Crisp White
      '#fb7185', // Rose Petal
      '#fde047'  // Marigold Yellow
    ];

    const isMobile = window.innerWidth < 640;
    const particleCount = isMobile ? 65 : 110;

    const particles = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 6 + 4.5,
      speedY: Math.random() * 2.4 + 1.3,
      speedX: Math.random() * 2 - 1,
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 5 - 2.5,
      color: colors[i % colors.length],
      shape: i % 3 === 0 ? 'petal' : i % 3 === 1 ? 'ribbon' : 'circle',
      swayOffset: Math.random() * Math.PI * 2
    }));

    let tick = 0;

    const render = () => {
      tick += 0.03;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(tick + p.swayOffset) * 0.8;
        p.rotation += p.rotationSpeed;

        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;

        if (p.shape === 'petal') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size, -p.size * 0.5, p.size, p.size * 0.5, 0, p.size);
          ctx.bezierCurveTo(-p.size, p.size * 0.5, -p.size, -p.size * 0.5, 0, -p.size);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size * 1.3, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[105]"
    />
  );
};

// ==========================================
// 10-YEAR ANNIVERSARY OFFER POPUP
// ==========================================
const AnniversaryPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [langIndex, setLangIndex] = useState(0); // 0 = English, 1 = Hinglish

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 550);
    return () => clearTimeout(timer);
  }, []);

  // Alternate between English & Hinglish every 10 seconds while open
  useEffect(() => {
    if (!isOpen) return;
    setLangIndex(0);
    const interval = setInterval(() => {
      setLangIndex((prev) => (prev === 0 ? 1 : 0));
    }, 10000);
    return () => clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.stop();
      }
    } else {
      document.body.style.overflow = '';
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.start();
      }
    }
    return () => {
      document.body.style.overflow = '';
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.start();
      }
    };
  }, [isOpen]);

  const handleClose = () => setIsOpen(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <CelebrationCanvas />

          <motion.div
            data-lenis-prevent="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[100] bg-[#060f1e]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden"
          >
            <motion.div
              data-lenis-prevent="true"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 18 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[92dvh] sm:max-h-none overflow-y-auto sm:overflow-hidden overflow-x-hidden overscroll-y-contain rounded-3xl sm:rounded-[2rem] shadow-[0_25px_70px_rgba(0,0,0,0.65)] border-2 border-amber-400/50 bg-gradient-to-b from-[#0b1930] via-[#0f2547] to-[#081326] text-white [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {/* Clipped Ambient Glow Wrapper so zero horizontal overflow occurs */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl sm:rounded-[2rem]">
                <div className="absolute -top-24 -left-24 w-56 h-56 bg-red-600/30 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -right-24 w-56 h-56 bg-amber-500/25 rounded-full blur-3xl" />
              </div>

              {/* Top Gold Shimmer Strip */}
              <div className="bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-[#0b1930] text-center py-1.5 sm:py-2 px-3 sm:px-4 font-black text-[9.5px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.18em] flex items-center justify-center gap-1.5 sm:gap-2 relative z-20">
                <Sparkles size={12} className="shrink-0 sm:w-3.5 sm:h-3.5" />
                <span className="truncate">10 Years of Excellence • Special Celebration Offer</span>
                <Sparkles size={12} className="shrink-0 sm:w-3.5 sm:h-3.5" />
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close offer popup"
                className="absolute top-9 sm:top-11 right-3 sm:right-4 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-red-600 border border-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <FaTimes size={13} />
              </button>

              {/* Main Content */}
              <div className="p-4 sm:p-8 pt-4 sm:pt-9 text-center space-y-3 sm:space-y-5 relative z-10">
                <div className="space-y-1.5 sm:space-y-3 px-6 sm:px-0">
                  <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-amber-400/15 border border-amber-300/40 text-amber-300 px-3 sm:px-4 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-extrabold uppercase tracking-wider sm:tracking-widest">
                    <FaGift className="text-amber-400 shrink-0" /> Celebrating 10 Glorious Years
                  </div>

                  <h2 className="text-xl sm:text-4xl font-black leading-tight tracking-tight">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">
                      ZERO College Application Fee!
                    </span>
                  </h2>

                  {/* Auto-Sliding Message: English <-> Hinglish every 10 seconds */}
                  <div className="relative min-h-[62px] sm:min-h-[68px] flex items-center justify-center overflow-hidden max-w-md mx-auto">
                    <AnimatePresence mode="wait">
                      {langIndex === 0 ? (
                        <motion.p
                          key="msg-en"
                          initial={{ opacity: 0, x: 35 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -35 }}
                          transition={{ duration: 0.45, ease: 'easeInOut' }}
                          className="text-xs sm:text-base text-blue-100/90 leading-relaxed"
                        >
                          To celebrate <strong className="text-white">10 Years of The Raptor Academics</strong>, we are waiving the <strong className="text-white">College Application Fee</strong> for every student from{' '}
                          <strong className="text-amber-300 whitespace-nowrap">1 Dec to 10 Dec!</strong>
                        </motion.p>
                      ) : (
                        <motion.p
                          key="msg-hi"
                          initial={{ opacity: 0, x: 35 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -35 }}
                          transition={{ duration: 0.45, ease: 'easeInOut' }}
                          className="text-xs sm:text-base text-blue-100/90 leading-relaxed"
                        >
                          The Raptor Academics ke <strong className="text-white">10 Saal Poore Hone</strong> ki khushi mein, hum{' '}
                          <strong className="text-amber-300 whitespace-nowrap">1 Dec se 10 Dec</strong> tak kisi bhi student se <strong className="text-white">College Application Fee nahi lenge!</strong>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md border border-amber-300/35 rounded-2xl p-3 sm:p-5 space-y-2 sm:space-y-3">
                  <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3">
                    <span className="bg-red-600 text-white text-[11px] sm:text-sm font-black px-3 sm:px-3.5 py-1 rounded-xl shadow">
                      1st Dec – 10th Dec 2026
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[11px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-xl">
                      Save €150 – €350 Instantly
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 text-left text-[11px] sm:text-xs text-blue-100 font-semibold pt-0.5 sm:pt-1">
                    <div className="flex items-center gap-2">
                      <FaCheckCircle className="text-emerald-400 shrink-0" />
                      <span>100% Free College Application Filing</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaCheckCircle className="text-emerald-400 shrink-0" />
                      <span>All 12 Accredited Malta Colleges</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaCheckCircle className="text-emerald-400 shrink-0" />
                      <span>Pay Main Tuition After Visa Approval</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaCheckCircle className="text-emerald-400 shrink-0" />
                      <span>24–48 Hrs Express Offer Letter</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 pt-0.5 sm:pt-1">
                  <Link
                    to="/free-counselling"
                    onClick={handleClose}
                    className="w-full sm:w-auto flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-black text-xs sm:text-sm uppercase tracking-wider px-5 sm:px-6 py-3 sm:py-4 rounded-xl shadow-lg shadow-red-600/35 transition-all flex items-center justify-center gap-2"
                  >
                    Claim Zero Fee Offer Now <FaArrowRight size={12} />
                  </Link>

                  <Link
                    to="/institutions"
                    onClick={handleClose}
                    className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm px-5 py-2.5 sm:py-4 rounded-xl transition-all"
                  >
                    Explore Colleges
                  </Link>
                </div>

                <p className="text-[10px] sm:text-[11px] text-blue-200/60">
                  *T&amp;C Apply. Valid exclusively for applications submitted between 1st Dec &amp; 10th Dec.
                </p>
              </div>

              {/* Bottom Gold Shimmer Strip */}
              <div className="bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-[#0b1930] text-center py-1.5 sm:py-2 px-3 sm:px-4 font-black text-[9.5px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.18em] flex items-center justify-center gap-1.5 sm:gap-2 relative z-20">
                <Sparkles size={12} className="shrink-0 sm:w-3.5 sm:h-3.5" />
                <span className="truncate">Zero College Application Fee • 1st Dec – 10th Dec</span>
                <Sparkles size={12} className="shrink-0 sm:w-3.5 sm:h-3.5" />
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AnniversaryPopup;