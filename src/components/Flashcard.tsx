import React, { useState } from 'react';
import { DynpageContentItem } from '../types';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { getThemeClasses } from '../utils/themeUtils';

interface Props {
  item: DynpageContentItem;
  theme?: string;
}

export const Flashcard: React.FC<Props> = ({ item, theme = 'light' }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const { 
    flashcardFrontClass, 
    flashcardBackClass, 
    flashcardQuestionTitle, 
    flashcardAnswerTitle, 
    flashcardQuestionText, 
    flashcardAnswerText 
  } = getThemeClasses(theme);

  const hasStyleOverride = item.styleOverride && item.styleOverride.trim() !== "";
  const wrapperClass = hasStyleOverride ? "flex justify-center w-full p-1" : "my-12 flex justify-center w-full";

  return (
    <div className={wrapperClass}>
      <div 
        className="relative w-full max-w-md h-64 [perspective:1000px] cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, transition: { type: 'spring', stiffness: 260, damping: 20 } }}
          className="relative w-full h-full [transform-style:preserve-3d]"
        >
          {/* Front Side */}
          <div className={flashcardFrontClass}>
            <span className={flashcardQuestionTitle}>Question</span>
            <p className={flashcardQuestionText}>
              {item.ctaLabel || "Click to reveal question"}
            </p>
            <div className="absolute bottom-4 right-4 opacity-50">
              <RotateCcw size={16} />
            </div>
          </div>

          {/* Back Side */}
          <div className={flashcardBackClass}>
            <span className={flashcardAnswerTitle}>Answer</span>
            <p className={flashcardAnswerText}>
              {item.content}
            </p>
            <div className="absolute bottom-4 right-4 opacity-40">
              <RotateCcw size={16} />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
