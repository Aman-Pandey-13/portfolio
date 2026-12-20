import React, { Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Download, Code2, Database, Cloud, Layers3, Menu, X, ExternalLink, Sparkles, Atom, Server, Coffee, GitBranch } from 'lucide-react';
import './style.css';

// The 3D scene (and Three.js with it) is loaded on demand so the page text and photo render first.
const HeroScene = React.lazy(() => import('./HeroScene.jsx'));

// If WebGL fails for any reason the hero still looks good (CSS glow + particles + photo).
class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('3D hero scene unavailable, using static visual.', err); }
  render() { return this.state.failed ? null : this.props.children; }
}

const techChips = [
  { icon: Atom, label: 'React', cls: 'chip-1' },
  { icon: Server, label: 'Node.js', cls: 'chip-2' },
  { icon: Database, label: 'MongoDB', cls: 'chip-3' },
  { icon: Coffee, label: 'Java', cls: 'chip-4' },
  { icon: GitBranch, label: 'Git', cls: 'chip-5' }
];

// Fixed, evenly-scattered positions (no Math.random → identical render every time).
const particleSeeds = Array.from({ length: 12 }, (_, i) => ({ x: (i * 37 + 11) % 96, y: (i * 53 + 7) % 92, s: 2 + (i % 3), d: 6 + ((i * 7) % 6) }));

function HeroVisual() {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [compact, setCompact] = useState(false);
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqSmall = window.matchMedia('(max-width: 850px)');
    const sync = () => { setReduced(mqMotion.matches); setCompact(mqSmall.matches); };
    sync();
    mqMotion.addEventListener('change', sync);
    mqSmall.addEventListener('change', sync);

    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      setWebgl(!!gl);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { setWebgl(false); }

    // Pause rendering when the hero is scrolled out of view.
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (wrap.current) io.observe(wrap.current);

    return () => {
      mqMotion.removeEventListener('change', sync);
      mqSmall.removeEventListener('change', sync);
      io.disconnect();
    };
  }, []);

  return <div className="hero-visual" ref={wrap}>
    <div className="hero-glow" aria-hidden="true" />
    <div className="hero-scene" aria-hidden="true">
      {webgl && <SceneBoundary><Suspense fallback={null}><HeroScene active={visible} reducedMotion={reduced} compact={compact} /></Suspense></SceneBoundary>}
    </div>
    <div className="particles" aria-hidden="true">{particleSeeds.map((p, i) => <i key={i} style={{ '--x': p.x, '--y': p.y, '--s': p.s, '--d': p.d }} />)}</div>

    <motion.figure className="portrait" initial={{ opacity: 0, y: 34, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
      <div className="portrait-float">
        <div className="portrait-frame">
          <div className="portrait-inner">
            <img
              src="/assets/aman-profile-800.webp"
              srcSet="/assets/aman-profile-480.webp 480w, /assets/aman-profile-800.webp 800w"
              sizes="(max-width: 600px) 260px, 352px"
              width="800" height="1000"
              alt="Aman Pandey, Full-Stack Developer"
              fetchpriority="high" decoding="async" draggable="false"
            />
            <span className="portrait-sheen" />
          </div>
        </div>
      </div>
    </motion.figure>

    {techChips.map(({ icon: Icon, label, cls }) => <div className={'tech-chip ' + cls} key={label} aria-hidden="true"><Icon size={15} />{label}</div>)}
  </div>;
}

const projects = [
  { n:'01', title:'Wanderlust', type:'Full-Stack Villa Booking Platform', desc:'A full-stack booking experience with listing management, image uploads, authentication, reviews and responsive browsing.', stack:['Node.js','Express','MongoDB','EJS','Passport.js','Cloudinary'], live:'https://wanderlust-bu66.onrender.com/listings', github:'https://github.com/Aman-Pandey-13/wanderlust-villa-booking', featured:true },
  { n:'02', title:'AttendWise', type:'Lecture Attendance PWA', desc:'A MERN-based attendance application with a React interface, PWA support, JWT authentication and protected user routes.', stack:['React','Node.js','Express','MongoDB','JWT','PWA'] },
  { n:'03', title:'NariRaksha', type:'Women Safety Emergency Alert App', desc:'An Android emergency alert application with OTP-based verification and emergency-contact support.', stack:['Java','Android SDK','REST API','PHP','MySQL','OTP'] },
  { n:'04', title:'Museum Management', type:'Museum Management & Slot Booking System', desc:'A multi-user museum booking system with visitor and admin roles, slot availability, and booking dashboards.', stack:['PHP','MySQL','HTML','CSS','Session Auth'] }
];
const skills = [
  {icon:Code2,title:'Frontend',items:'React.js · JavaScript · HTML5 · CSS3 · Tailwind CSS · Bootstrap · EJS'},
  {icon:Layers3,title:'Backend',items:'Node.js · Express.js · REST APIs · MVC · PHP'},
  {icon:Database,title:'Databases',items:'MongoDB · MongoDB Atlas · MySQL · CRUD'},
  {icon:Cloud,title:'Tools & Cloud',items:'Git · GitHub · Postman · Cloudinary · Render · API Integration'}
];
function App(){
  const [menu,setMenu]=React.useState(false);
  const nav=[['About','about'],['Skills','skills'],['Projects','projects'],['Education','education'],['Contact','contact']];
  return <div className="app">
    <header className="nav"><a className="brand" href="#home">AMAN<span>.</span>DEV</a><button className="menu-toggle" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">{menu?<X/>:<Menu/>}</button><nav className={menu?'open':''}>{nav.map(([t,id])=><a key={id} href={'#'+id} onClick={()=>setMenu(false)}>{t}</a>)}<a className="nav-cta" href="/Aman_Pandey_Resume.docx" download>Resume <Download size={14}/></a></nav></header>
    <main>
      <section className="hero section" id="home">
        <div className="hero-copy"><motion.div initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} className="eyebrow"><span className="pulse"/> OPEN TO SOFTWARE ENGINEERING OPPORTUNITIES</motion.div>
          <motion.h1 initial={{opacity:0,y:25}} animate={{opacity:1,y:0}} transition={{delay:.12}}>Building digital<br/><em>experiences</em> that<br/>make an impact.</motion.h1>
          <p className="hero-sub">I'm <strong>Aman Pandey</strong>, a Full-Stack Developer focused on creating responsive, useful web applications with modern technologies.</p>
          <div className="hero-stack"><span>MERN STACK</span><i/><span>JAVA & DSA</span><i/><span>REST APIs</span></div>
          <div className="hero-actions"><a className="button primary" href="#projects">Explore my work <ArrowUpRight size={17}/></a><a className="button ghost" href="#contact">Let's connect <ArrowDown size={16}/></a></div>
          <div className="hero-social"><a href="https://github.com/Aman-Pandey-13" target="_blank" rel="noreferrer"><Github size={17}/> GitHub</a><a href="https://www.linkedin.com/in/aman-pandey-6395b53a6/" target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a></div>
        </div>
        <HeroVisual/>
        <div className="hero-index">PORTFOLIO / 2026 <span>01 — 05</span></div>
      </section>
      <section className="section about" id="about"><div className="section-kicker">01 / ABOUT ME</div><div className="about-grid"><h2>Curious mind.<br/><em>Builder's mindset.</em></h2><div className="about-copy"><p className="lead">I enjoy turning ideas into practical digital products — from polished interfaces to the backend systems that power them.</p><p>I'm pursuing a B.E. in Computer Engineering at Watumull Institute of Engineering & Technology. My work spans full-stack web development, authentication, database design and API integration. I also enjoy strengthening my problem-solving foundation through Java and data structures.</p><div className="facts"><div><b>2027</b><span>Graduation</span></div><div><b>7.39</b><span>CGPA / 10</span></div><div><b>Mumbai</b><span>India</span></div></div></div></div></section>
      <section className="section skills" id="skills"><div className="section-kicker">02 / TOOLKIT</div><div className="section-heading"><h2>Technologies I <em>work with.</em></h2><p>A practical toolkit for building and shipping full-stack applications.</p></div><div className="skill-grid">{skills.map((s,i)=><motion.article className="skill-card" key={s.title} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.08}}><s.icon/><h3>{s.title}</h3><p>{s.items}</p><span className="card-index">0{i+1}</span></motion.article>)}</div><div className="extra-skills"><span>CORE CS</span> Data Structures <i/> Algorithms <i/> OOP <i/> Problem Solving</div></section>
      <section className="section projects" id="projects"><div className="section-kicker">03 / SELECTED WORK</div><div className="section-heading project-heading"><h2>Things I've <em>built.</em></h2><p>A selection of projects focused on solving real problems and learning by building.</p></div><div className="project-list">{projects.map((p,i)=><motion.article className="project-row" key={p.title} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.06}}><div className="project-number">{p.n}</div><div className="project-main"><div className="project-type">{p.type}</div><h3>{p.title}</h3><p>{p.desc}</p><div className="chips">{p.stack.map(x=><span key={x}>{x}</span>)}</div></div><div className="project-links">{p.live&&<a href={p.live} target="_blank" rel="noreferrer" aria-label="Live project"><ExternalLink/></a>}{p.github&&<a href={p.github} target="_blank" rel="noreferrer" aria-label="GitHub repository"><Github/></a>}{!p.live&&!p.github&&<span className="private-note">DETAILS AVAILABLE ON REQUEST</span>}</div></motion.article>)}</div></section>
      <section className="section education" id="education"><div className="section-kicker">04 / EDUCATION</div><div className="education-card"><div><span className="project-type">2023 — 2027 · PURSUING</span><h2>B.E. Computer Engineering</h2><p>Watumull Institute of Engineering & Technology, Mumbai</p></div><div className="edu-score"><b>7.39</b><span>CGPA / 10</span></div></div><div className="cert-row"><Sparkles/><div><b>Full Stack Web Development — MERN Stack</b><span>Apna College · 2025</span></div></div></section>
      <section className="section contact" id="contact"><div className="section-kicker">05 / CONTACT</div><div className="contact-box"><div><span className="project-type">HAVE A PROJECT OR OPPORTUNITY?</span><h2>Let's build<br/><em>something great.</em></h2><p>I'm interested in software engineering and full-stack development opportunities. Feel free to reach out.</p></div><a className="button primary" href="mailto:amanpandey1552@gmail.com">Get in touch <ArrowUpRight size={17}/></a></div><div className="contact-links"><a href="mailto:amanpandey1552@gmail.com"><Mail/> amanpandey1552@gmail.com</a><a href="https://github.com/Aman-Pandey-13" target="_blank" rel="noreferrer"><Github/> GitHub</a><a href="https://www.linkedin.com/in/aman-pandey-6395b53a6/" target="_blank" rel="noreferrer"><Linkedin/> LinkedIn</a></div></section>
    </main><footer><a className="brand" href="#home">AMAN<span>.</span>DEV</a><span>Designed & built by Aman Pandey · © 2026</span><a href="#home">BACK TO TOP ↑</a></footer>
  </div>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><MotionConfig reducedMotion="user"><App/></MotionConfig></React.StrictMode>);
