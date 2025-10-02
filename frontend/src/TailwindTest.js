import React, { useState } from 'react';
import { motion } from 'framer-motion';

const TailwindTest = () => {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'realestate-dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <div className="min-h-screen bg-base-100 transition-colors duration-300">
      {/* Header */}
      <div className="navbar bg-base-300 shadow-lg">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gradient">Real Estate Dashboard</h1>
        </div>
        <div className="flex-none">
          <button 
            className="btn btn-ghost btn-circle"
            onClick={toggleTheme}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-6">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="hero bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl mb-8"
        >
          <div className="hero-content text-center py-12">
            <div className="max-w-md">
              <motion.h1 
                className="text-5xl font-bold text-base-content"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Welcome! 🏠
              </motion.h1>
              <p className="py-6 text-base-content/70">
                Your Tailwind CSS, DaisyUI, and Framer Motion setup is working perfectly!
              </p>
              <motion.button 
                className="btn btn-primary btn-gradient"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Get Started
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { 
              title: 'Tailwind CSS', 
              icon: '🎨', 
              desc: 'Utility-first CSS framework',
              color: 'from-blue-500 to-cyan-500'
            },
            { 
              title: 'DaisyUI', 
              icon: '🌼', 
              desc: 'Beautiful component library',
              color: 'from-pink-500 to-rose-500'
            },
            { 
              title: 'Framer Motion', 
              icon: '✨', 
              desc: 'Smooth animations',
              color: 'from-purple-500 to-indigo-500'
            }
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="card bg-base-200 shadow-xl card-hover"
            >
              <div className="card-body text-center">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${feature.color} flex items-center justify-center mx-auto mb-4`}>
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <h2 className="card-title justify-center text-base-content">{feature.title}</h2>
                <p className="text-base-content/70">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Interactive Elements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* DaisyUI Components Showcase */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="card bg-base-200 shadow-xl"
          >
            <div className="card-body">
              <h2 className="card-title text-base-content">DaisyUI Components</h2>
              <div className="space-y-4">
                <div className="flex gap-2 flex-wrap">
                  <button className="btn btn-primary">Primary</button>
                  <button className="btn btn-secondary">Secondary</button>
                  <button className="btn btn-accent">Accent</button>
                  <button className="btn btn-ghost">Ghost</button>
                </div>
                
                <div className="alert alert-info">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <span>DaisyUI components are working!</span>
                </div>

                <div className="form-control w-full max-w-xs">
                  <label className="label">
                    <span className="label-text">Sample Input</span>
                  </label>
                  <input type="text" placeholder="Type here" className="input input-bordered w-full max-w-xs" />
                </div>

                <progress className="progress progress-primary w-56" value="70" max="100"></progress>
              </div>
            </div>
          </motion.div>

          {/* Animations Showcase */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="card bg-base-200 shadow-xl"
          >
            <div className="card-body">
              <h2 className="card-title text-base-content">Framer Motion</h2>
              <div className="space-y-4">
                <motion.div 
                  className="w-full h-20 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold"
                  animate={{ 
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                >
                  Animated Box
                </motion.div>
                
                <motion.div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div
                      key={i}
                      className="w-8 h-8 bg-accent rounded-full"
                      animate={{ y: [0, -10, 0] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.1
                      }}
                    />
                  ))}
                </motion.div>
                
                <div className="text-sm text-base-content/70">
                  Smooth animations powered by Framer Motion
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="stats shadow w-full bg-base-200"
        >
          <div className="stat">
            <div className="stat-figure text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-8 h-8 stroke-current">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
              </svg>
            </div>
            <div className="stat-title">Setup Complete</div>
            <div className="stat-value text-primary">100%</div>
            <div className="stat-desc">All libraries working</div>
          </div>
          
          <div className="stat">
            <div className="stat-figure text-secondary">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-8 h-8 stroke-current">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
            </div>
            <div className="stat-title">Performance</div>
            <div className="stat-value text-secondary">Fast</div>
            <div className="stat-desc">Optimized build</div>
          </div>
          
          <div className="stat">
            <div className="stat-figure text-accent">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-8 h-8 stroke-current">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path>
              </svg>
            </div>
            <div className="stat-title">Components</div>
            <div className="stat-value text-accent">Ready</div>
            <div className="stat-desc">Start building!</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TailwindTest;