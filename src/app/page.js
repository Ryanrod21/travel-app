'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Plane from '../../public/plane.jpg';
import Beach from '../../public/beach.jpg';
import Paris from '../../public/Paris.jpg';
import Food from '../../public/food.jpg';
import { ArrowBigRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from './context/authcontext';

export default function LandingPage() {
  const router = useRouter();

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.push('/home'); // ✅ safe, runs after render
    }
  }, [user, router]);

  const sections = [
    {
      image: Plane,
      alt: 'Airplane symbolizing travel and exploration',
      text: 'Discover your next unforgettable destination — explore amazing places and find the perfect spot for your next adventure. Start planning your journey today and see where your wanderlust takes you!',
      imageFrom: 'left',
    },
    {
      image: Beach,
      alt: 'Beach vacation getaway',
      text: 'Relax on pristine beaches, feel the warm sand between your toes, and let the sound of the waves melt your stress away. Your dream coastal escape is just a click away.',
      imageFrom: 'right',
    },
    {
      image: Paris,
      alt: 'Mountain hiking adventure',
      text: "Embark on unforgettable adventures and discover the destinations of your dreams. From breathtaking natural wonders to the world's most iconic landmarks, explore every corner of the globe and create memories that will last a lifetime.",
      imageFrom: 'left',
    },
    {
      image: Food,
      alt: 'A table of Food',
      text: "Visit your destination to embark on a delicious journey discovering authentic foods and flavors unique to each country's culture. Savor traditional dishes, explore vibrant markets, and immerse yourself in the rich culinary heritage that makes every meal a memorable experience.",
      imageFrom: 'right',
    },
  ];

  const refs = useRef([]);
  if (refs.current.length !== sections.length + 1) {
    refs.current = Array(sections.length + 1)
      .fill(null)
      .map(() => React.createRef());
  }

  const [visible, setVisible] = useState(
    Array(sections.length + 1).fill(false)
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute('data-index'));
          setVisible((prev) => {
            const newState = [...prev];
            newState[index] = entry.isIntersecting;
            return newState;
          });
        });
      },
      { threshold: 0.3 }
    );

    refs.current.forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col items-center space-y-32 py-20 bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-50 overflow-x-hidden">
      {/* Hero Section */}
      <div className="text-center pt-14 flex flex-col gap-6 items-center">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-7xl font-extrabold tracking-wider 
          bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent"
        >
          FutureTravel
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-2xl md:text-4xl font-semibold text-gray-800"
        >
          AI-driven to find your perfect destination
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-2xl text-lg md:text-xl text-gray-600 px-4"
        >
          Discover personalized travel recommendations powered by AI. Whether
          you&apos;re seeking adventure, relaxation, or cultural exploration,
          FutureTravels helps you find the perfect destination tailored to your
          dreams.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col md:flex-row gap-4 mt-6"
        >
          <button
            onClick={() => router.push('/home')}
            className="px-6 py-3 cursor-pointer bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 
            text-white rounded-xl shadow-lg transition-all flex items-center justify-center text-lg font-semibold"
          >
            Try it Free
            <ArrowBigRight className="h-6 w-6 ml-2" />
          </button>

          <button
            onClick={() => router.push('/register')}
            className="px-6 py-3 cursor-pointer border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-50 
            rounded-xl shadow-md transition-all text-lg font-semibold"
          >
            Register Now
          </button>
        </motion.div>
      </div>

      {/* Sections */}
      {sections.map((section, i) => {
        const imageFromLeft = section.imageFrom === 'left';
        const index = i + 1;

        return (
          <div
            key={i}
            ref={refs.current[index]}
            data-index={index}
            className={`flex flex-col md:flex-row ${
              imageFromLeft ? '' : 'md:flex-row-reverse'
            } items-center gap-12 max-w-full`}
          >
            {/* Image */}
            <div
              className={`transition-all duration-1000 ease-out transform ${
                visible[index]
                  ? 'translate-x-0 opacity-100'
                  : imageFromLeft
                  ? '-translate-x-32 opacity-0'
                  : 'translate-x-32 opacity-0'
              }`}
            >
              <Image
                src={section.image}
                alt={section.alt}
                className="rounded-xl shadow-lg w-full max-w-[300px] md:max-w-[800px] h-auto object-contain"
              />
            </div>

            {/* Text */}
            <div
              className={`transition-all duration-1000 ease-out transform ${
                visible[index]
                  ? 'translate-x-0 opacity-100'
                  : imageFromLeft
                  ? 'translate-x-32 opacity-0'
                  : '-translate-x-32 opacity-0'
              }`}
            >
              <p className="text-black text-xl md:text-2xl max-w-md text-center px-4 md:text-left">
                {section.text}
              </p>
            </div>
          </div>
        );
      })}

      {/* Final CTA Button */}
      <button
        onClick={() => router.push('/home')}
        className="px-6 py-3 cursor-pointer bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 
            text-white rounded-xl shadow-lg transition-all flex items-center justify-center text-lg font-semibold"
      >
        Start Your Journey Now
        <ArrowBigRight className="h-7 w-8 ml-2" />
      </button>
    </div>
  );
}
