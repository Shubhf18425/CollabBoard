"use client";
import { useState, useEffect } from 'react';
import { ArrowRight, Users, Clock, PenTool, LucideGithub, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Github, Twitter, Linkedin, Globe } from 'lucide-react';
export function HomePage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  useEffect(() => {
    setIsLoaded(true);
    
    if (typeof window === 'undefined') return;
  
    const handleResize = () => {
      if (window.innerWidth >= 768 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
  
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="min-h-screen bg-amber-50 font-body">
      {/* Header with enhanced gradient */}
      <header className="bg-gradient-to-r from-purple-900 via-indigo-800 to-violet-900 text-white sticky top-0 z-50 shadow-md">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Image src="/logomain.png" alt={""} width={70} height={20} />
                <div className="text-amber-400 font-bold font-mono text-xl -m-3 ">
                CollabBoard
              </div>
            </div>
            
            {/* Mobile menu button - only visible on mobile */}
            <button 
              className="md:hidden flex items-center" 
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? 
                <X className="w-6 h-6" /> : 
                <Menu className="w-6 h-6" />
              }
            </button>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8 font-ui">
              <a href="#features" className="hover:text-purple-200 transition duration-300 font-medium">Features</a>
              <a href="#how-it-works" className="hover:text-purple-200 transition duration-300 font-medium">How It Works</a>
              <a href="#testimonials" className="hover:text-purple-200 transition duration-300 font-medium">Testimonials</a>
            </nav>
            
            <div className="hidden md:block">
              <Link href="/dashboard">
                <button 
                  className="px-5 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition duration-300 flex items-center shadow-md font-ui"
                >
                  Let's Get Started
                  <ArrowRight className="ml-2 w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>
          
          {/* Mobile Menu - Only rendered when mobileMenuOpen is true */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pt-4 pb-2 border-t border-white/20 animate-fadeIn bg-purple-800 rounded-lg font-ui">
              <nav className="flex flex-col space-y-4 px-2">
                <a 
                  href="#features" 
                  className="py-2 px-3 hover:bg-purple-700 rounded-md transition duration-300"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Features
                </a>
                <a 
                  href="#how-it-works" 
                  className="py-2 px-3 hover:bg-purple-700 rounded-md transition duration-300"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  How It Works
                </a>
                <a 
                  href="#testimonials" 
                  className="py-2 px-3 hover:bg-purple-700 rounded-md transition duration-300"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Testimonials
                </a>
                <Link href="/dashboard">
                  <button 
                    className="w-full px-4 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition duration-300 flex items-center justify-center my-2 shadow-sm"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Let's Get Started
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </button>
                </Link>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section with enhanced gradient */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-800 via-indigo-700 to-violet-800 text-white pt-16 sm:pt-24 pb-20 sm:pb-32">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            <div className={`transition-all duration-1000 ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-12 opacity-0'}`}>
              <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
                Collaborate in Real-Time on Your Projects
              </h1>
              <p className="font-roboto text-lg sm:text-xl mb-8 text-purple-100 max-w-lg">
                A powerful, intuitive digital board that brings your team together, no matter where they are.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/dashboard">
                  <button 
                    className="px-6 sm:px-8 py-3 bg-white text-purple-700 rounded-lg font-medium flex items-center justify-center hover:bg-purple-50 transition duration-300 shadow-md font-ui"
                  >
                    Get Started <ArrowRight className="ml-2 w-5 h-5" />
                  </button>
                </Link>
              </div>
            </div>
            <div className={`transition-all duration-1000 delay-300 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
              <div className="relative">
                <div className="absolute -top-4 -left-4 w-full h-full bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg transform rotate-2 shadow-lg"></div>
                <img 
                  src="/file.png" 
                  alt="CollabBoard Dashboard" 
                  className="rounded-lg shadow-xl relative z-10 w-full border border-purple-300 border-opacity-30"
                />
              </div>
            </div>
          </div>
        </div>
        
        {/* Improved animated background circles */}
        <div className="absolute top-1/4 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-purple-400 rounded-full filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 left-1/4 w-64 sm:w-80 h-64 sm:h-80 bg-indigo-400 rounded-full filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/3 left-0 w-56 sm:w-72 h-56 sm:h-72 bg-violet-400 rounded-full filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-24 bg-amber-50">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-gray-800 mb-4">Why Teams Love CollabBoard</h2>
            <p className="font-lato text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Designed for modern teams with powerful features that make collaboration seamless.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                icon: <Users className="w-12 h-12 text-purple-600" />,
                title: "Real-Time Collaboration",
                description: "Work together with your team in real-time, seeing changes as they happen and providing immediate feedback."
              },
              { 
                icon: <Clock className="w-12 h-12 text-indigo-600" />,
                title: "Time-Saving Workflows",
                description: "Automate repetitive tasks with smart templates and focus on what really matters to your projects."
              },
              { 
                icon: <PenTool className="w-12 h-12 text-violet-600" />,
                title: "Creative Freedom",
                description: "Express ideas visually with our intuitive drawing and design tools, all accessible through an easy-to-use interface."
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className={`bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 ${
                  isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                <div className="mb-6">{feature.icon}</div>
                <h3 className="font-display text-xl font-bold mb-3 text-gray-800">{feature.title}</h3>
                <p className="font-body text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 sm:py-24 bg-amber-100">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-gray-800 mb-4">How CollabBoard Works</h2>
            <p className="font-lato text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Simple yet powerful. Get started in minutes, no complex setup required.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className={`transition-all duration-1000 ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-12 opacity-0'} order-2 md:order-1`}>
              <div className="relative">
                <div className="absolute -top-4 -right-4 w-full h-full bg-gradient-to-tr from-purple-500 to-violet-600 rounded-lg transform -rotate-2 shadow-lg"></div>
                <img 
                  src="/flow.png" 
                  alt="CollabBoard Interface" 
                  className="rounded-lg shadow-xl relative z-10 w-full border border-gray-200" 
                />
              </div>
            </div>
            <div className="order-1 md:order-2">
              {[
                { 
                  number: "01",
                  title: "Create Your Board",
                  description: "Start from scratch or use one of our templates designed for different workflows and project types."
                },
                { 
                  number: "02",
                  title: "Invite Your Team",
                  description: "Share a simple link and collaborate with teammates instantly, no matter where they're located."
                },
                { 
                  number: "03",
                  title: "Work Together",
                  description: "Edit, comment, and create in real-time with powerful collaboration tools that keep everyone in sync."
                }
              ].map((step, index) => (
                <div 
                  key={index} 
                  className={`flex mb-12 ${isLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}
                  style={{ transitionDelay: `${index * 200 + 500}ms`, transitionDuration: '1000ms' }}
                >
                  <div className="mr-6">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold text-lg shadow-md font-mono">
                      {step.number}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold mb-2 text-gray-800">{step.title}</h3>
                    <p className="font-system text-gray-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials section */}
      <section id="testimonials" className="py-20 sm:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-gray-800 mb-4">What Our Users Say</h2>
            <p className="font-lato text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Join thousands of teams already using CollabBoard to enhance their workflow.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
  {
    [
      {
        text: "Before CollabBoard, I had to actually talk to my team. Now I just throw digital sticky notes at them like a ninja. Productivity up 300%, human interaction down 1000%. Worth it.",
        name: "Yash Chopra",
        role: "Chief Overthinker",
        company: "Last Minute Innovations",
        emoji: "🥷",
        footer: "P.S. Can we add a 'send coffee' button?"
      },
      {
        text: "I demanded equity for my brilliant ideas. Got CollabBoard instead. Now I'm the Picasso of project management - my stick figures have never been so organized!",
        name: "Nikhil Goyal",
        role: "Chief Vibe Officer",
        company: "Goyal & Sons.",
        emoji: "🎨",
        footer: "Still want equity though. And a pony."
      },
      {
        text: "Used to manage projects with 47 browser tabs. Now I just throw everything on CollabBoard and pray. Somehow everything gets done 5 minutes before deadline. Magic.",
        name: "Shubh Sahu",
        role: "Head of Controlled Chaos",
        company: "Sahu Enterprises",
        emoji: "🔮",
        footer: "The app that enables my procrastination ❤️"
      },
            ].map((testimonial, index) => (
              <div 
                key={index}
                className={`bg-amber-50 p-8 rounded-xl shadow-sm relative border border-gray-200 hover:shadow-md transition-all duration-300 ${
                  isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                <div className="absolute top-0 right-0 -mt-3 -mr-3 w-16 h-16 bg-gradient-to-br from-purple-400 to-violet-600 rounded-full opacity-10"></div>
                <p className="font-serif text-gray-600 mb-6 italic">{testimonial.text}</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-violet-500 rounded-full mr-4 flex items-center justify-center text-white font-bold shadow-md">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-gray-800">{testimonial.name}</h4>
                    <p className="font-roboto text-sm text-gray-600">{testimonial.role}, {testimonial.company}</p>
                    <p className="font-roboto text-sm text-gray-600">{testimonial.emoji}, {testimonial.footer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section with improved gradient */}
      <section className="bg-gradient-to-r from-purple-800 via-indigo-700 to-violet-800 text-white py-20">
        <div className="container mx-auto px-4 sm:px-8 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold mb-8">Ready to transform how your team collaborates?</h2>
          <div className="max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <button 
                  className="px-8 py-4 bg-white text-purple-700 rounded-lg font-medium hover:bg-purple-50 transition duration-300 flex items-center justify-center text-lg shadow-md font-ui"
                >
                  Let's Get Started
                  <ArrowRight className="ml-2 w-5 h-5" />
                </button>
              </Link>
            </div>
            <p className="mt-6 text-purple-100 font-lato">No Pricing setup required. Jump right into collaboration!</p>
          </div>
        </div>
      </section>

    {/* Footer */}
<footer className="bg-gray-900 text-gray-400 py-12">
  <div className="container mx-auto px-4">
    <div className="flex flex-col items-center text-center">
      {/* Branding with CollabBoard name */}
      <div className="mb-6">
        <h3 className="text-white font-bold text-xl mb-2">CollabBoard</h3>
        <p className="text-sm">Real-time collaboration made simple</p>
      </div>

      {/* Social Handles */}
      <div className="flex justify-center space-x-6 mb-8">
        <a href="https://github.com/VANSH3104" className="text-gray-400 hover:text-white transition-colors">
          <LucideGithub className="w-5 h-5" />
        </a>
        <a href="https://x.com/VanshKabra31" className="text-gray-400 hover:text-white transition-colors">
          <Twitter className="w-5 h-5" />
        </a>
        <a href="https://linkedin.com/in/vansh-kabra-0a110327b/" className="text-gray-400 hover:text-white transition-colors">
          <Linkedin className="w-5 h-5" />
        </a>
        <a href="https://vansh-dev.netlify.app/" className="text-gray-400 hover:text-white transition-colors">
          <Globe className="w-5 h-5" />
        </a>
      </div>

      {/* Minimal Links */}
      <div className="flex flex-wrap justify-center gap-4 mb-6 text-sm">
        <a href="#" className="hover:text-white transition-colors">Privacy</a>
        <a href="#" className="hover:text-white transition-colors">Terms</a>
        <a href="#" className="hover:text-white transition-colors">Contact</a>
      </div>

      {/* Copyright */}
      <p className="text-xs text-gray-500">
        © {new Date().getFullYear()} CollabBoard. All rights reserved.
      </p>
    </div>
  </div>
</footer>
    </div>
  );
}