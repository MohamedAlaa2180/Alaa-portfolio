import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from './Hero';
import Experience from './Experience';
import Projects from './Projects';
import Recommendations from './Recommendations';
import Contact from './Contact';

const Home = () => {
  const location = useLocation();

  useEffect(() => {
    const id = location.state?.scrollTo;
    if (!id) return undefined;
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    return () => clearTimeout(timer);
  }, [location]);

  return (
    <>
      <Hero />
      <Experience />
      <Projects />
      <Recommendations />
      <Contact />
    </>
  );
};

export default Home;
