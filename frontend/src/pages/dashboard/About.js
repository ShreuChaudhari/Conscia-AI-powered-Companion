import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import '../../features/auth/AuthForm.css';

const PAPER = 'https://doi.org/10.1109/IC3ET64989.2026.11467486';
const REPO = 'https://github.com/trushantrathod/Conscia_2';
const samples = [
  { label: 'Positive', review: 'Great quality, durable packaging and excellent value.', bert: 96, vader: 88, base: 72 },
  { label: 'Mixed', review: 'Good quality, but the packaging was disappointing.', bert: 54, vader: 48, base: 72 },
  { label: 'Negative', review: 'Poor quality. The product broke after one use.', bert: 8, vader: 16, base: 72 },
];
const stages = ['Review received', 'Analyzing sentiment', 'Combining model scores', 'Product score updated'];
const stack = [
  ['01', 'Machine learning', ['Python', 'TensorFlow', 'Keras', 'Scikit-learn', 'TF-IDF', 'Pandas', 'NumPy']],
  ['02', 'Natural language processing', ['BERT-based Transformers', 'NLTK', 'VADER']],
  ['03', 'Generative AI', ['Generative AI APIs', 'Contextual prompting']],
  ['04', 'Frontend', ['React.js', 'Zustand', 'React Router']],
  ['05', 'Backend & APIs', ['Node.js', 'Express.js', 'Flask', 'REST APIs']],
  ['06', 'Data & authentication', ['Cloud Firestore', 'Firebase Authentication', 'Cursor pagination']],
  ['07', 'API integration & validation', ['Axios', 'React Hook Form', 'Zod']],
  ['08', 'Security & deployment', ['Helmet', 'Rate limiting', 'Netlify', 'Render configuration']],
];
const team = ['Trushant Rathod', 'Shreya Chaudhari', 'Kartik Rathod', 'Rohit Pawar'];

function Arrow({ active, pending }) {
  return <div className={`cl-wire${active ? ' is-active' : ''}${pending ? ' is-pending' : ''}`} aria-hidden="true"><span /></div>;
}

function ReviewDemo() {
  const [selected, setSelected] = useState(0);
  const [phase, setPhase] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : 0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const sample = samples[selected];
  const isAnimating = playing;
  const reviewScore = Math.round((sample.bert * .6 + sample.vader * .4) * 100) / 100;
  const finalScore = Math.round((sample.base * .7 + reviewScore * .3) * 100) / 100;
  const format = (n) => n.toFixed(1);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setPhase(previous => (previous + 1) % stages.length), phase === 3 ? 3400 : 1550);
    return () => window.clearTimeout(timer);
  }, [playing, phase, selected]);

  function choose(index) {
    setSelected(index);
    setPhase(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : 0);
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  return (
    <div className={`cl-demo${isAnimating ? ' is-playing' : ''}`} id="demo">
      <div className="cl-demo-top"><span className="cl-demo-label"><i /> INTERACTIVE MODEL DEMO</span><span className="cl-demo-tag"><i className={playing ? 'running' : ''} /> {playing ? 'Auto-loop' : 'Paused'} · Example</span></div>
      <div className="cl-samples" aria-label="Select an example review">
        {samples.map((item, index) => <button key={item.label} type="button" className={selected === index ? 'chosen' : ''} aria-pressed={selected === index} onClick={() => choose(index)}>{item.label}</button>)}
      </div>
      <div className="cl-review"><span>01 / INPUT REVIEW</span><p key={selected}>“{sample.review}”</p></div>
      <Arrow active={phase >= 1} pending={playing && phase === 0} />
      <div className={`cl-models cl-stage${phase >= 1 ? ' is-ready' : ''}`}>
        <div className="cl-model"><span>02 / TRANSFORMER</span><strong>BERT-based</strong><div className="cl-meter"><i style={{ width: `${phase >= 1 ? sample.bert : 0}%` }} /></div><div className="cl-model-bottom"><b>{phase >= 1 ? `${sample.bert}/100` : '—'}</b><small>60% weight</small></div></div>
        <div className="cl-model"><span>02 / LEXICON</span><strong>NLTK / VADER</strong><div className="cl-meter"><i style={{ width: `${phase >= 1 ? sample.vader : 0}%` }} /></div><div className="cl-model-bottom"><b>{phase >= 1 ? `${sample.vader}/100` : '—'}</b><small>40% weight</small></div></div>
      </div>
      <Arrow active={phase >= 2} pending={playing && phase === 1} />
      <div className={`cl-blend cl-stage${phase >= 2 ? ' is-ready' : ''}`}><div><span>03 / WEIGHTED REVIEW SCORE</span><small>60% BERT-based + 40% VADER</small></div><strong>{phase >= 2 ? format(reviewScore) : '—'}</strong></div>
      <Arrow active={phase >= 3} pending={playing && phase === 2} />
      <div className={`cl-result cl-stage${phase >= 3 ? ' is-ready' : ''}`}><div><span>04 / UPDATED PRODUCT SCORE</span><small>70% previous ({sample.base}) + 30% new review</small></div><div className="cl-score" style={{ '--score': `${phase >= 3 ? finalScore : 0}%` }}><strong>{phase >= 3 ? format(finalScore) : '—'}</strong><small>/100</small></div></div>
      <div className="cl-demo-bottom"><div className="cl-demo-progress"><div className="cl-dots">{stages.map((stage, i) => <i key={stage} className={i <= phase ? 'done' : ''} />)}</div><span>{stages[phase]}</span></div><div className="cl-demo-actions"><button type="button" onClick={() => setPlaying(value => !value)} aria-label={playing ? 'Pause demo animation' : 'Play demo animation'}>{playing ? 'Ⅱ Pause' : '▶ Play'}</button></div></div>
      <p className="cl-demo-note">Example model outputs, not live inference. The weighting formulas match the Python sentiment engine.</p>
    </div>
  );
}

function External({ href, children, className }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export default function About() {
  const { isAuthenticated, dbUser } = useAuthStore();
  const signedIn = Boolean(isAuthenticated && dbUser);
  const { hash, pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const cursorRef = useRef(null);
  const firstScroll = useRef(true);
  const destination = signedIn ? '/dashboard' : '/auth';
  const action = signedIn ? 'Open dashboard' : 'Explore Conscia';

  useEffect(() => {
    const previous = document.title;
    document.title = 'Conscia — AI-powered shopping insights';
    return () => { document.title = previous; };
  }, []);

  function scrollToSection(id, smooth = true) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = smooth && !reduced ? 'smooth' : 'auto';
    if (id === 'top' || !id) {
      window.scrollTo({ top: 0, behavior });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
    }
  }

  useEffect(() => {
    const target = hash.slice(1) || (pathname === '/about' ? 'about' : pathname === '/research' ? 'research' : 'top');
    const smooth = !firstScroll.current;
    firstScroll.current = false;
    scrollToSection(target, smooth);
  }, [hash, pathname]);

  function handleSectionClick(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = link.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    event.preventDefault();
    setMenuOpen(false);
    const nextHash = `#${id}`;
    if (pathname === '/' && hash === nextHash) scrollToSection(id);
    else navigate({ pathname: '/', hash: nextHash }, { preventScrollReset: true });
  }

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const glow = cursorRef.current;
    if (!glow) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    function move(event) {
      if (!media.matches || event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(() => {
        glow.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        glow.classList.add('visible');
        frame = 0;
      });
    }
    function hide() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      glow.classList.remove('visible');
    }
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    media.addEventListener('change', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      media.removeEventListener('change', hide);
    };
  }, []);

  return (
    <div className="cl-site" id="top" onClick={handleSectionClick}>
      <div className="cl-cursor-glow" ref={cursorRef} aria-hidden="true" />
      <header className="cl-nav"><div className="cl-container cl-nav-inner">
        <a className="cl-brand" href="#top" aria-label="Conscia home"><span className="cl-logo" />CONSCIA<span className="cl-brand-dot">.</span></a>
        <button className="cl-mobile-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="cl-nav-links" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button>
        <nav id="cl-nav-links" className={`cl-nav-links${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
          {[['About','about'], ['Features','features'], ['How it works','workflow'], ['Technology','technology'], ['Research','research']].map(([name, id]) => <a key={id} href={`#${id}`} aria-current={hash === `#${id}` ? 'location' : undefined}>{name}</a>)}
          <External href={REPO}>GitHub ↗</External>
        </nav>
        <Link className="cl-nav-cta" to={destination}>{signedIn ? 'Dashboard' : 'Sign in'} <span>↗</span></Link>
      </div></header>
      <main className="cl-main">
        <section className="cl-container cl-hero">
          <div className="cl-hero-copy"><a className="cl-eyebrow" href="#research"><span /> IEEE IC3ET 2026 · RESEARCH PROJECT ↗</a><h1>Shop smarter.<br/><em>Choose consciously.</em></h1><p>Conscia transforms product reviews into understandable shopping insights through natural language processing, machine learning and generative AI.</p><div className="cl-hero-actions"><Link to={destination} className="cl-button primary">{action} <span>↗</span></Link><a className="cl-button secondary" href="#workflow">How it works ↓</a></div><div className="cl-hero-foot"><span>✳</span> Built to bridge the gap between shopping choices and consumer awareness.</div></div>
          <ReviewDemo />
        </section>
        <section className="cl-container cl-stats" aria-label="Project dataset and research statistics">
          {[['4,800','Product records in dataset'], ['04','Product categories'], ['60:40','Hybrid review scoring'], ['IEEE','Research publication']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
        </section>
        <section className="cl-container cl-section" id="about"><div className="cl-section-heading"><span className="cl-kicker">01 / THE PURPOSE</span><h2>Beyond stars and ratings.</h2><p>Shoppers face thousands of reviews, inconsistent information and sustainability claims that are difficult to verify. Conscia explores how AI can make this information easier to interpret.</p></div><div className="cl-card-grid">
          <article className="cl-card"><div className="cl-card-icon">01</div><h3>Understand reviews</h3><p>Summarize signals from unstructured consumer feedback instead of manually reading every review.</p></article>
          <article className="cl-card"><div className="cl-card-icon">02</div><h3>Compare with context</h3><p>Explore products, review sentiment and AI-generated ethical insights through a unified dashboard.</p></article>
          <article className="cl-card"><div className="cl-card-icon">03</div><h3>Make informed choices</h3><p>Use review-based insights as one input to a buying decision, not as proof of a product's ethical credentials.</p></article>
        </div></section>
        <section className="cl-container cl-section" id="features">
          <div className="cl-section-heading"><span className="cl-kicker">02 / THE EXPERIENCE</span><h2>Everything in one place.</h2><p>Explore the capabilities of the authenticated shopping dashboard.</p></div>
          <div className="cl-card-grid cl-features">
            {[
              ['01', 'Product discovery', 'Search and browse four product categories with cursor-based pagination.'],
              ['02', 'Sentiment scoring', 'Submit feedback and update product sentiment with a weighted scoring pipeline.'],
              ['03', 'Ethical snapshots', 'Read AI-generated product insights as a starting point for further research.'],
              ['04', 'Context-aware assistant', 'Ask questions about products, your profile and your own review history.'],
              ['05', 'Review history', 'Access your submitted reviews and their recorded sentiment impact.'],
              ['06', 'Authenticated workspace', 'Firebase Authentication protects account access and REST API requests.']
            ].map(([number, title, copy]) => <article className="cl-card" key={number}><div className="cl-card-icon">{number}</div><h3>{title}</h3><p>{copy}</p></article>)}
          </div>
        </section>
        <section className="cl-container cl-section" id="workflow"><div className="cl-section-heading"><span className="cl-kicker">03 / UNDER THE HOOD</span><h2>From text to insights.</h2><p>Two complementary components: an offline research model and the application's review sentiment workflow.</p></div><div className="cl-workflow">
          <article className="cl-work-card"><span className="cl-tag">OFFLINE RESEARCH</span><h3>Ethical scoring model</h3><div className="cl-flow-steps"><span>CSV product data</span><span>TF-IDF · up to 5,000 features</span><span>TensorFlow / Keras neural network</span><span>4 ethical scoring dimensions</span></div><p>The research training script predicts environmental impact, labor rights, animal welfare and corporate governance. It uses an 80:20 train/test split and evaluates regression with MSE and MAE. This is distinct from the current review-score update path.</p></article>
          <article className="cl-work-card live"><span className="cl-tag">APPLICATION WORKFLOW</span><h3>Hybrid review sentiment</h3><div className="cl-flow-steps"><span>Review submitted via REST API</span><span>Python / Flask: BERT-based + VADER</span><span>Weighted score · Generative AI fallback if ML is unavailable</span><span>Firestore · React product insights</span></div><p>Generative AI APIs also support contextual conversations and ethical summaries. The score represents sentiment, not verified environmental or labor performance.</p></article>
        </div><div className="cl-architecture" aria-label="Application architecture">
          <div className="cl-architecture-title"><span className="cl-kicker">SYSTEM ARCHITECTURE</span><h3>How the services connect</h3></div>
          <div className="cl-arch-node"><strong>React.js + Zustand</strong><small>Product dashboard · review input · chatbot</small></div>
          <div className="cl-arch-wire" aria-hidden="true"><i /></div>
          <div className="cl-arch-node cl-api-node"><strong>Node.js / Express.js</strong><small>REST APIs · Firebase ID token verification</small></div>
          <div className="cl-arch-branch" aria-hidden="true"><i/><i/><i/></div>
          <div className="cl-arch-children">
            <div className="cl-arch-node"><strong>Flask ML service</strong><small>BERT-based + VADER scoring</small></div>
            <div className="cl-arch-node"><strong>Cloud Firestore</strong><small>Products · users · reviews</small></div>
            <div className="cl-arch-node"><strong>Generative AI APIs</strong><small>Chat · summaries · fallback</small></div>
          </div>
        </div><p className="cl-disclosure">Dataset note: 4,800 product records across beauty, electronics, fashion and groceries. The repository contains repeated sample review texts; these are not independently verified customer experiences.</p></section>
        <section className="cl-container cl-section" id="technology"><div className="cl-section-heading"><span className="cl-kicker">04 / THE TECHNOLOGY</span><h2>Built across the entire stack.</h2><p>From data preparation and model training to secure APIs and a responsive application.</p></div><div className="cl-stack-grid">{stack.map(([number, title, tools]) => <article className="cl-stack-card" key={number}><span>{number}</span><h3>{title}</h3><div className="cl-chips">{tools.map(tool => <span key={tool}>{tool}</span>)}</div></article>)}</div><External href={REPO} className="cl-inline-link">Explore the source code on GitHub ↗</External></section>
        <section className="cl-container cl-section" id="research"><div className="cl-research"><div><span className="cl-kicker">05 / RESEARCH & PUBLICATION</span><h2>Research behind the product.</h2><p>Conscia began as an academic project exploring AI-assisted ethical shopping and the consumer intention–action gap.</p><External href={PAPER} className="cl-button primary">Read the IEEE paper ↗</External></div><article className="cl-paper"><span>CONFERENCE PAPER · 2026</span><h3>Conscia: An AI-Powered Ethical Shopping Companion</h3><p>International Conference on Communication, Computing and Emerging Technologies (IC3ET)</p><div className="cl-doi">DOI: 10.1109/IC3ET64989.2026.11467486</div></article></div><div className="cl-team"><span className="cl-kicker">RESEARCH TEAM</span><div>{team.map(name => <span key={name}>{name}</span>)}</div></div></section>
        <section className="cl-container cl-cta"><h2>See what your next purchase says.</h2><p>Explore product insights and the Conscia dashboard.</p><Link className="cl-button primary" to={destination}>{action} ↗</Link></section>
      </main>
      <footer className="cl-footer cl-container"><a className="cl-brand" href="#top"><span className="cl-logo" />CONSCIA<span className="cl-brand-dot">.</span></a><span>© {new Date().getFullYear()} Conscia Research Team</span><div><External href={REPO}>GitHub ↗</External><External href={PAPER}>IEEE paper ↗</External><Link to={destination}>{signedIn ? 'Dashboard' : 'Sign in'}</Link></div></footer>
    </div>
  );
}
