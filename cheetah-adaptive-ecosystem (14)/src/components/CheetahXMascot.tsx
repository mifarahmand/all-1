import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getGenZSlang, SlangType } from '../utils/genZPersona';
import { Share2 } from 'lucide-react';

type MascotMood = 'focused' | 'energetic' | 'cautionary' | 'glitch' | 'celebratory';

interface CheetahXMascotProps {
  mood?: MascotMood;
  slangType?: SlangType;
  className?: string;
  primaryColor?: string;
  secondaryColor?: string;
  hideSlang?: boolean;
}

export const CheetahXMascot: React.FC<CheetahXMascotProps> = ({ 
  mood = 'focused', 
  slangType, 
  className,
  primaryColor,
  secondaryColor,
  hideSlang = false
}) => {
  const getColors = () => {
    if (primaryColor || secondaryColor) return { primary: primaryColor || '#3700B3', secondary: secondaryColor || '#E0E0E0' };
    switch (mood) {
      case 'energetic': return { primary: '#CCFF00', secondary: '#3700B3' };
      case 'cautionary': return { primary: '#D2042D', secondary: '#121212' };
      case 'glitch': return { primary: '#3700B3', secondary: '#CCFF00' };
      case 'celebratory': return { primary: '#8F00FF', secondary: '#FFD700' };
      default: return { primary: '#3700B3', secondary: '#E0E0E0' };
    }
  };

  const colors = getColors();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'فرمول زد - ابهت من!',
        text: 'ببین چه ابهتی بهم ریختم با فرمول زد! تو هم بیا همگام شو.',
        url: window.location.href
      });
    }
  };

  return (
    <div className={`relative group ${className}`}>
      {!hideSlang && slangType && (
        <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            className="absolute -top-16 left-1/2 -translate-x-1/2 glass px-4 py-2 rounded-2xl border border-primary/30 text-[10px] font-black text-text-main whitespace-nowrap z-20 shadow-[0_0_20px_rgba(55,0,179,0.2)]"
          >
            {getGenZSlang(slangType)}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 glass border-b border-r border-primary/30 rotate-45" />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Share Button Overlay */}
      <button 
        onClick={handleShare}
        className="absolute bottom-0 right-0 p-2 bg-primary/20 hover:bg-primary/40 rounded-full border border-primary/30 opacity-0 group-hover:opacity-100 transition-all z-30"
      >
        <Share2 className="w-3 h-3 text-primary" />
      </button>

      <motion.svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        animate={mood === 'glitch' ? {
          x: [0, -4, 4, -4, 2, -2, 0],
          y: [0, 2, -2, 1, -1, 0],
          filter: [
            'drop-shadow(0 0 0px transparent)',
            'drop-shadow(4px 0 4px #3700B3)',
            'drop-shadow(-4px 0 4px #CCFF00)',
            'drop-shadow(0 0 0px transparent)'
          ]
        } : mood === 'energetic' ? {
          scale: [1, 1.05, 1],
          filter: ['drop-shadow(0 0 5px #CCFF00)', 'drop-shadow(0 0 15px #CCFF00)', 'drop-shadow(0 0 5px #CCFF00)']
        } : mood === 'cautionary' ? {
          filter: ['drop-shadow(0 0 2px #D2042D)', 'drop-shadow(0 0 8px #D2042D)', 'drop-shadow(0 0 2px #D2042D)']
        } : mood === 'celebratory' ? {
          scale: [1, 1.2, 1],
          filter: ['drop-shadow(0 0 10px #8F00FF)', 'drop-shadow(0 0 25px gold)', 'drop-shadow(0 0 10px #8F00FF)']
        } : {}}
        transition={{ repeat: Infinity, duration: mood === 'glitch' ? 0.15 : 1.5 }}
      >
        {/* Abstract Cyber Cheetah Head */}
        <motion.path
          d="M20 40 L50 20 L80 40 L70 80 L30 80 Z"
          fill="none"
          stroke={colors.primary}
          strokeWidth="2"
          animate={mood === 'energetic' ? {
            strokeWidth: [2, 4, 2],
            stroke: ['#CCFF00', '#8F00FF', '#CCFF00']
          } : {}}
          transition={{ repeat: Infinity, duration: 1 }}
        />
        
        {/* Eyes */}
        <motion.circle
          cx="40" cy="45" r="3"
          fill={colors.primary}
          animate={mood === 'energetic' ? { scale: [1, 2, 1], fill: ['#CCFF00', '#FFFFFF', '#CCFF00'] } : mood === 'glitch' ? { x: [-2, 2, -2], opacity: [1, 0.5, 1] } : {}}
          transition={{ repeat: Infinity, duration: 0.3 }}
        />
        <motion.circle
          cx="60" cy="45" r="3"
          fill={colors.primary}
          animate={mood === 'energetic' ? { scale: [1, 2, 1], fill: ['#CCFF00', '#FFFFFF', '#CCFF00'] } : mood === 'glitch' ? { x: [2, -2, 2], opacity: [1, 0.5, 1] } : {}}
          transition={{ repeat: Infinity, duration: 0.3 }}
        />

        {/* Cyber Lines/Glitches */}
        <motion.line
          x1="30" y1="70" x2="70" y2="70"
          stroke={colors.secondary}
          strokeWidth="1"
          strokeDasharray="4 2"
          animate={mood === 'glitch' ? { x: [-5, 5, -5], y: [-2, 2, -2] } : { x: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 0.05 }}
        />
        
        {/* Static Effects for Cautionary */}
        {mood === 'cautionary' && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0] }}
            transition={{ repeat: Infinity, duration: 0.1 }}
          >
            <line x1="20" y1="30" x2="80" y2="30" stroke="#D2042D" strokeWidth="0.5" />
            <line x1="20" y1="50" x2="80" y2="50" stroke="#D2042D" strokeWidth="0.5" />
            <line x1="20" y1="70" x2="80" y2="70" stroke="#D2042D" strokeWidth="0.5" />
          </motion.g>
        )}
        
        {/* Celebratory Particles */}
        {mood === 'celebratory' && (
          <motion.g animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
            <circle cx="20" cy="20" r="1.5" fill="gold" />
            <circle cx="80" cy="30" r="1" fill="#8F00FF" />
            <circle cx="50" cy="10" r="2" fill="yellow" />
          </motion.g>
        )}
        
        {/* Aura */}
        <motion.circle 
          cx="50" cy="50" r="45" 
          fill="none" 
          stroke={colors.primary} 
          strokeWidth="0.5" 
          strokeDasharray="1 5" 
          className="opacity-30"
          animate={mood === 'energetic' || mood === 'celebratory' ? { rotate: 360, scale: [1, 1.1, 1] } : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
        />
      </motion.svg>
      
      {mood === 'glitch' && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="w-full h-px bg-primary absolute top-1/4 animate-pulse" />
          <div className="w-full h-px bg-accent absolute top-3/4 animate-pulse" />
        </div>
      )}
    </div>
  );
};
