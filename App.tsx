
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useMemo } from 'react';
import { HeroScene, QuantumComputerScene } from './components/QuantumScene';
import { SurfaceCodeDiagram, TransformerDecoderDiagram, PerformanceMetricDiagram } from './components/Diagrams';
import { ArrowDown, Menu, X, BookOpen, Filter } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValue, useTransform } from 'framer-motion';

const authorsData = [
  { name: "Johannes Bausch", role: "Google DeepMind" },
  { name: "Andrew W. Senior", role: "Google DeepMind" },
  { name: "Francisco J. H. Heras", role: "Google DeepMind" },
  { name: "Thomas Edlich", role: "Google DeepMind" },
  { name: "Alex Davies", role: "Google DeepMind" },
  { name: "Michael Newman", role: "Google Quantum AI" },
];

const AuthorCard: React.FC<{ name: string; role: string; index: number }> = ({ name, role, index }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Dampen the motion for smooth transition
  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  // Map mouse position to rotation and translation
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);
  const bgX = useTransform(mouseXSpring, [-0.5, 0.5], ["10%", "-10%"]);
  const bgY = useTransform(mouseYSpring, [-0.5, 0.5], ["10%", "-10%"]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const xPct = (mouseX / width) - 0.5;
    const yPct = (mouseY / height) - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: index * 0.1, ease: [0.21, 0.45, 0.32, 0.9] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, perspective: 1000 }}
      className="flex flex-col group items-center p-8 bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-2xl transition-all duration-500 ease-out w-full max-w-xs hover:border-nobel-gold/40 cursor-default relative overflow-hidden" 
    >
      {/* Parallax Background Layer */}
      <motion.div 
        style={{ x: bgX, y: bgY }}
        className="absolute inset-[-20%] bg-gradient-to-br from-stone-50 via-white to-stone-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
      >
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
      </motion.div>

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col items-center">
        <h3 className="font-serif text-2xl text-stone-900 text-center mb-3 transition-colors duration-300 group-hover:text-stone-950">
          {name}
        </h3>
        <motion.div 
          className="w-12 h-0.5 bg-nobel-gold mb-4 opacity-60 transition-all duration-500 ease-in-out group-hover:w-24 group-hover:opacity-100"
        />
        <p className="text-[10px] text-stone-500 font-bold uppercase tracking-[0.2em] text-center leading-relaxed transition-colors duration-300 group-hover:text-nobel-gold">
          {role}
        </p>
      </div>

      {/* Gloss effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-20"></div>
    </motion.div>
  );
};

const App: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const filteredAuthors = useMemo(() => {
    if (activeFilter === 'All') return authorsData;
    return authorsData.filter(author => author.role === activeFilter);
  }, [activeFilter]);

  const affiliations = ['All', 'Google DeepMind', 'Google Quantum AI'];

  return (
    <div className="min-h-screen bg-[#F9F8F4] text-stone-800 selection:bg-nobel-gold selection:text-white font-sans overflow-x-hidden">
      
      {/* Scroll Progress Bar */}
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-nobel-gold origin-left z-[60]" style={{ scaleX }} />

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#F9F8F4]/90 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'}`}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-4 cursor-pointer" 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <motion.div 
              animate={{ boxShadow: ["0 0 0px rgba(197,160,89,0)", "0 0 15px rgba(197,160,89,0.4)", "0 0 0px rgba(197,160,89,0)"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="w-8 h-8 bg-nobel-gold rounded-full flex items-center justify-center text-white font-serif font-bold text-xl shadow-sm pb-1"
            >
              α
            </motion.div>
            <span className={`font-serif font-bold text-lg tracking-wide transition-all duration-500 ${scrolled ? 'opacity-100' : 'opacity-0 md:opacity-100'}`}>
              ALPHAQUBIT <span className="font-normal text-stone-500">2026</span>
            </span>
          </motion.div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide text-stone-600">
            {['introduction', 'science', 'impact', 'authors'].map((item) => (
              <a 
                key={item}
                href={`#${item}`} 
                onClick={scrollToSection(item)} 
                className="relative hover:text-nobel-gold transition-colors cursor-pointer uppercase group"
              >
                {item === 'science' ? 'The Surface Code' : item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-nobel-gold transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
            <motion.a 
              whileHover={{ scale: 1.05, backgroundColor: "#000" }}
              whileTap={{ scale: 0.95 }}
              href="https://doi.org/10.1038/s41586-024-08148-8" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="px-5 py-2 bg-stone-900 text-white rounded-full transition-all shadow-sm cursor-pointer"
            >
              View Paper
            </motion.a>
          </div>

          <button className="md:hidden text-stone-900 p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 bg-[#F9F8F4] flex flex-col items-center justify-center gap-8 text-xl font-serif"
          >
              <a href="#introduction" onClick={scrollToSection('introduction')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">Introduction</a>
              <a href="#science" onClick={scrollToSection('science')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">The Science</a>
              <a href="#impact" onClick={scrollToSection('impact')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">Impact</a>
              <a href="#authors" onClick={scrollToSection('authors')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">Authors</a>
              <a 
                href="https://doi.org/10.1038/s41586-024-08148-8" 
                target="_blank" 
                rel="noopener noreferrer" 
                onClick={() => setMenuOpen(false)} 
                className="px-6 py-3 bg-stone-900 text-white rounded-full shadow-lg cursor-pointer"
              >
                View Paper
              </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <header className="relative h-screen flex items-center justify-center overflow-hidden">
        <HeroScene />
        <motion.div 
          animate={{ background: ["radial-gradient(circle_at_center,rgba(249,248,244,0.92)_0%,rgba(249,248,244,0.6)_50%,rgba(249,248,244,0.3)_100%)", "radial-gradient(circle_at_center,rgba(249,248,244,0.85)_0%,rgba(249,248,244,0.55)_50%,rgba(249,248,244,0.25)_100%)"] }}
          transition={{ duration: 10, repeat: Infinity, repeatType: "mirror" }}
          className="absolute inset-0 z-0 pointer-events-none" 
        />
        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="inline-block mb-4 px-3 py-1 border border-nobel-gold text-nobel-gold text-xs tracking-[0.2em] uppercase font-bold rounded-full backdrop-blur-sm bg-white/30"
          >
            Nature • Nov 2026
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-5xl md:text-7xl lg:text-9xl font-medium leading-tight md:leading-[0.9] mb-8 text-stone-900 drop-shadow-sm"
          >
            AlphaQubit <br/>
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1 }}
              className="italic font-normal text-stone-600 text-3xl md:text-5xl block mt-4"
            >
              AI for Quantum Error Correction
            </motion.span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="max-w-2xl mx-auto text-lg md:text-xl text-stone-700 font-light leading-relaxed mb-12"
          >
            A recurrent, transformer-based neural network that learns to decode the surface code with unprecedented accuracy.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 2 }}
            className="flex justify-center"
          >
             <a href="#introduction" onClick={scrollToSection('introduction')} className="group flex flex-col items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
                <span>DISCOVER</span>
                <motion.span 
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="p-2 border border-stone-300 rounded-full group-hover:border-stone-900 transition-colors bg-white/50"
                >
                    <ArrowDown size={16} />
                </motion.span>
             </a>
          </motion.div>
        </div>
      </header>

      <main>
        {/* Introduction */}
        <section id="introduction" className="py-24 bg-white overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-start"
          >
            <div className="md:col-span-4">
              <div className="inline-block mb-3 text-xs font-bold tracking-widest text-stone-500 uppercase">Introduction</div>
              <h2 className="font-serif text-4xl mb-6 leading-tight text-stone-900">The Noise Barrier</h2>
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: 64 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-1 bg-nobel-gold mb-6"
              />
            </div>
            <div className="md:col-span-8 text-lg text-stone-600 leading-relaxed space-y-6">
              <p>
                <span className="text-5xl float-left mr-3 mt-[-8px] font-serif text-nobel-gold">B</span>uilding a large-scale quantum computer requires correcting the errors that inevitably arise in physical systems. The state of the art is the <strong>surface code</strong>, which encodes information redundantly across many physical qubits.
              </p>
              <p>
                However, interpreting the noisy signals from these codes—a task called "decoding"—is a massive challenge. Complex noise effects like cross-talk and leakage confuse standard algorithms. <strong className="text-stone-900 font-medium">AlphaQubit</strong> uses machine learning to learn these complex error patterns directly from the quantum processor, achieving accuracy far beyond human-designed algorithms.
              </p>
            </div>
          </motion.div>
        </section>

        {/* The Science: Surface Code */}
        <section id="science" className="py-24 bg-white border-t border-stone-100">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                      initial={{ opacity: 0, x: -50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-100 text-stone-600 text-xs font-bold tracking-widest uppercase rounded-full mb-6 border border-stone-200">
                            <BookOpen size={14}/> THE SYSTEM
                        </div>
                        <h2 className="font-serif text-4xl md:text-5xl mb-6 text-stone-900">The Surface Code</h2>
                        <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                           In a surface code, "Data Qubits" hold the quantum information, while "Stabilizer Qubits" interspersed between them act as watchdogs. They measure parity checks (X and Z type) to detect errors without destroying the quantum state.
                        </p>
                        <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                            When a data qubit flips, adjacent stabilizers light up. The pattern of these lights is the "syndrome." The decoder's job is to look at the syndrome and guess which data qubit flipped.
                        </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1 }}
                    >
                        <SurfaceCodeDiagram />
                    </motion.div>
                </div>
            </div>
        </section>

        {/* The Science: Transformer Decoder */}
        <section className="py-24 bg-stone-900 text-stone-100 overflow-hidden relative">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
              className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none"
            >
                <div className="w-96 h-96 rounded-full bg-stone-600 blur-[100px] absolute top-[-100px] left-[-100px]"></div>
                <div className="w-96 h-96 rounded-full bg-nobel-gold blur-[100px] absolute bottom-[-100px] right-[-100px]"></div>
            </motion.div>
            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                     <motion.div 
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="order-2 lg:order-1"
                      >
                        <TransformerDecoderDiagram />
                     </motion.div>
                     <motion.div 
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="order-1 lg:order-2"
                      >
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-800 text-nobel-gold text-xs font-bold tracking-widest uppercase rounded-full mb-6 border border-stone-700">
                            THE INNOVATION
                        </div>
                        <h2 className="font-serif text-4xl md:text-5xl mb-6 text-white">Neural Decoding</h2>
                        <p className="text-lg text-stone-400 mb-6 leading-relaxed">
                            Standard decoders assume simple, independent errors. Real hardware is messier. AlphaQubit treats decoding as a sequence prediction problem, using a <strong>Recurrent Transformer</strong> architecture.
                        </p>
                        <p className="text-lg text-stone-400 leading-relaxed">
                            It ingests the history of stabilizer measurements and uses "soft" analog information—probabilities rather than just binary 0s and 1s—to make highly informed predictions about logical errors.
                        </p>
                     </motion.div>
                </div>
            </div>
        </section>

        {/* Results */}
        <section className="py-24 bg-[#F9F8F4]">
            <div className="container mx-auto px-6">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="max-w-4xl mx-auto text-center mb-12"
                >
                    <h2 className="font-serif text-4xl md:text-5xl mb-6 text-stone-900">Outperforming the Standard</h2>
                    <p className="text-lg text-stone-600 leading-relaxed">
                        AlphaQubit was tested on Google's Sycamore processor and accurate simulations. It consistently outperforms "Minimum-Weight Perfect Matching" (MWPM), the industry standard, effectively making the quantum computer appear cleaner than it actually is.
                    </p>
                </motion.div>
                <div className="max-w-3xl mx-auto">
                    <PerformanceMetricDiagram />
                </div>
            </div>
        </section>

        {/* Impact */}
        <section id="impact" className="py-24 bg-white border-t border-stone-200">
             <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-12">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1 }}
                  className="md:col-span-5 relative"
                >
                    <div className="aspect-square bg-[#F5F4F0] rounded-xl overflow-hidden relative border border-stone-200 shadow-inner">
                        <QuantumComputerScene />
                        <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-stone-400 font-serif italic">Simulation of the Sycamore Processor environment</div>
                    </div>
                </motion.div>
                <div className="md:col-span-7 flex flex-col justify-center">
                    <motion.div
                      initial={{ opacity: 0, x: 30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                    >
                      <div className="inline-block mb-3 text-xs font-bold tracking-widest text-stone-500 uppercase">IMPACT</div>
                      <h2 className="font-serif text-4xl mb-6 text-stone-900">Towards Fault Tolerance</h2>
                      <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                          AlphaQubit maintains its advantage even as the code distance increases (up to distance 11). It handles realistic noise including cross-talk and leakage, effects that often cripple standard decoders.
                      </p>
                      <p className="text-lg text-stone-600 mb-8 leading-relaxed">
                          By learning from data directly, machine learning decoders can adapt to the unique quirks of each quantum processor, potentially reducing the hardware requirements for useful quantum computing.
                      </p>
                      <motion.div 
                        whileHover={{ scale: 1.02 }}
                        className="p-6 bg-[#F9F8F4] border border-stone-200 rounded-lg border-l-4 border-l-nobel-gold shadow-sm transition-shadow hover:shadow-md"
                      >
                          <p className="font-serif italic text-xl text-stone-800 mb-4">
                              "Our work illustrates the ability of machine learning to go beyond human-designed algorithms by learning from data directly, highlighting machine learning as a strong contender for decoding in quantum computers."
                          </p>
                          <span className="text-sm font-bold text-stone-500 tracking-wider uppercase">— Bausch et al., Nature (2026)</span>
                      </motion.div>
                    </motion.div>
                </div>
             </div>
        </section>

        {/* Authors with Filtering */}
        <section id="authors" className="py-24 bg-[#F5F4F0] border-t border-stone-300">
           <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <div className="inline-block mb-3 text-xs font-bold tracking-widest text-stone-500 uppercase">RESEARCH TEAM</div>
                    <h2 className="font-serif text-3xl md:text-5xl mb-4 text-stone-900">Key Contributors</h2>
                    <p className="text-stone-500 max-w-2xl mx-auto mb-10">A collaboration between Google DeepMind and Google Quantum AI.</p>
                    
                    {/* Affiliation Filter */}
                    <div className="flex flex-wrap justify-center items-center gap-3 mb-12">
                      <div className="flex items-center gap-2 mr-2 text-stone-400">
                        <Filter size={14} />
                        <span className="text-[10px] uppercase font-bold tracking-widest">Affiliation</span>
                      </div>
                      {affiliations.map((filter) => (
                        <motion.button
                          key={filter}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setActiveFilter(filter)}
                          className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider transition-all duration-300 border ${
                            activeFilter === filter 
                              ? 'bg-stone-900 text-white border-stone-900 shadow-md' 
                              : 'bg-white text-stone-500 border-stone-200 hover:border-nobel-gold hover:text-stone-900'
                          }`}
                        >
                          {filter.toUpperCase()}
                        </motion.button>
                      ))}
                    </div>
                </div>
                
                {/* Author Grid */}
                <div className="flex flex-col md:flex-row gap-8 justify-center items-center flex-wrap min-h-[400px]">
                    <AnimatePresence mode="popLayout">
                      {filteredAuthors.length > 0 ? (
                        filteredAuthors.map((author, i) => (
                          <AuthorCard 
                            key={author.name}
                            name={author.name} 
                            role={author.role} 
                            index={i} 
                          />
                        ))
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="py-20 text-stone-400 italic"
                        >
                          No authors matching this affiliation.
                        </motion.div>
                      )}
                    </AnimatePresence>
                </div>

                <div className="text-center mt-12">
                    <p className="text-stone-500 italic">And many others contributing to hardware, theory, and engineering.</p>
                </div>
           </div>
        </section>

      </main>

      <footer className="bg-stone-900 text-stone-400 py-16">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
                <div className="text-white font-serif font-bold text-2xl mb-2">AlphaQubit</div>
                <p className="text-sm font-medium text-nobel-gold">Created by Nav</p>
                <p className="text-xs mt-1">Visualizing "Learning high-accuracy error decoding for quantum processors"</p>
            </div>
            <div className="flex gap-6">
                <motion.a whileHover={{ y: -2 }} href="#" className="hover:text-white transition-colors">Documentation</motion.a>
                <motion.a whileHover={{ y: -2 }} href="#" className="hover:text-white transition-colors">Open Source</motion.a>
                <motion.a whileHover={{ y: -2 }} href="#" className="hover:text-white transition-colors">Contact</motion.a>
            </div>
        </div>
        <div className="text-center mt-12 text-xs text-stone-600">
            Based on research published in Nature (2026).
        </div>
      </footer>
    </div>
  );
};

export default App;
