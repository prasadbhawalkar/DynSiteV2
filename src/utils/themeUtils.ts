export interface NavigationNode {
  name: string;
  fullPath: string;
  children: NavigationNode[];
}

export const isValidDate = (dateStr: any): boolean => {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const d = new Date(dateStr);
  return !isNaN(d.getTime()) && d.getTime() > 0;
};

export const buildNavTree = (items: string[]): NavigationNode[] => {
  const tree: NavigationNode[] = [];
  
  items.forEach(item => {
    const parts = item.split('/');
    const parentName = parts[0];
    
    if (parts.length === 1) {
      const existing = tree.find(n => n.name === parentName);
      if (existing) {
        existing.fullPath = item;
      } else {
        tree.push({ name: parentName, fullPath: item, children: [] });
      }
    } else {
      let parent = tree.find(n => n.name === parentName);
      if (!parent) {
        parent = { name: parentName, fullPath: '', children: [] };
        tree.push(parent);
      }
      parent.children.push({
        name: parts.slice(1).join('/'),
        fullPath: item,
        children: []
      });
    }
  });
  
  return tree;
};

export const validThemes = ["light", "dark", "slate", "retro", "warm", "cream", "sunrise"];

export interface ThemeClasses {
  appBgClass: string;
  headerClass: string;
  brandTextClass: string;
  brandTaglineClass: string;
  titleClass: string;
  descClass: string;
  cardClass: string;
  navActiveBtn: string;
  navInactiveBtn: string;
  mobileMenuClass: string;
  mobileBtnActive: string;
  mobileBtnInactive: string;
  footerClass: string;
  headerLogoPlaceholder: string;
  
  // Forms Integration
  formContainerClass: string;
  formLabelClass: string;
  formInputClass: string;
  formBtnClass: string;
  
  // Carousel Integration
  carouselCardClass: string;
  carouselTitleClass: string;
  carouselTagClass: string;
  carouselCtaClass: string;

  // Flashcards Integration
  flashcardFrontClass: string;
  flashcardBackClass: string;
  flashcardQuestionTitle: string;
  flashcardAnswerTitle: string;
  flashcardQuestionText: string;
  flashcardAnswerText: string;

  // Knowledge Map Integration
  knowledgeMapBg: string;
  knowledgeMapLabelColor: string;
  knowledgeMapLinkColor: string;
}

export const getThemeClasses = (pageTheme: string): ThemeClasses => {
  const theme = pageTheme.toLowerCase().trim();
  
  // 1. LIGHT THEME (Default)
  let classes: ThemeClasses = {
    appBgClass: "min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-indigo-100 selection:text-indigo-900 transition-colors duration-200",
    headerClass: "sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200",
    brandTextClass: "text-xl font-black text-slate-900 tracking-tight uppercase",
    brandTaglineClass: "text-[10px] font-bold text-indigo-500 uppercase tracking-widest -mt-1",
    titleClass: "text-5xl md:text-7xl font-black text-slate-900 tracking-tight mb-6 leading-tight",
    descClass: "text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto",
    cardClass: "p-6 bg-white rounded-2xl border border-slate-100 shadow-sm",
    navActiveBtn: "bg-indigo-600 text-white shadow-lg shadow-indigo-200",
    navInactiveBtn: "text-slate-600 hover:bg-slate-100",
    mobileMenuClass: "md:hidden bg-white border-b border-slate-200 overflow-hidden",
    mobileBtnActive: "bg-indigo-50 text-indigo-600",
    mobileBtnInactive: "text-slate-600",
    footerClass: "bg-slate-950 text-white py-16",
    headerLogoPlaceholder: "w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold",
    
    formContainerClass: "bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-slate-800",
    formLabelClass: "block text-xs font-bold text-slate-600 uppercase tracking-widest",
    formInputClass: "w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-white text-slate-900 text-sm",
    formBtnClass: "w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-100",
    
    carouselCardClass: "min-w-[280px] md:min-w-[350px] snap-center bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow",
    carouselTitleClass: "font-bold text-slate-900 mb-2 text-base",
    carouselTagClass: "px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] uppercase tracking-wider font-bold rounded",
    carouselCtaClass: "mt-4 inline-block text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-widest",
    
    flashcardFrontClass: "absolute inset-0 w-full h-full bg-indigo-50 rounded-2xl border-2 border-indigo-200 flex flex-col items-center justify-center p-8 [backface-visibility:hidden] shadow-sm",
    flashcardBackClass: "absolute inset-0 w-full h-full bg-white rounded-2xl border-2 border-indigo-500 flex flex-col items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-md",
    flashcardQuestionTitle: "text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4",
    flashcardAnswerTitle: "text-xs font-bold text-indigo-500 uppercase tracking-widest mb-4",
    flashcardQuestionText: "text-xl font-semibold text-center text-indigo-900 leading-tight",
    flashcardAnswerText: "text-lg text-center text-slate-750 leading-relaxed",
    
    knowledgeMapBg: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden",
    knowledgeMapLabelColor: "#334155",
    knowledgeMapLinkColor: "#94a3b8"
  };

  if (theme === "dark") {
    // 2. DARK THEME
    classes = {
      appBgClass: "min-h-screen bg-[#07070a] font-sans text-zinc-100 selection:bg-indigo-900 selection:text-white transition-colors duration-200",
      headerClass: "sticky top-0 z-50 bg-[#0e0e12]/85 backdrop-blur-md border-b border-zinc-800",
      brandTextClass: "text-xl font-black text-white tracking-tight uppercase",
      brandTaglineClass: "text-[10px] font-bold text-indigo-400 uppercase tracking-widest -mt-1",
      titleClass: "text-5xl md:text-7xl font-black text-white tracking-tight mb-6 leading-tight",
      descClass: "text-xl text-zinc-400 leading-relaxed max-w-2xl mx-auto",
      cardClass: "p-6 bg-[#131218] rounded-2xl border border-zinc-850 shadow-md",
      navActiveBtn: "bg-indigo-500 text-white shadow-lg shadow-indigo-950/40",
      navInactiveBtn: "text-zinc-400 hover:bg-zinc-800 hover:text-white",
      mobileMenuClass: "md:hidden bg-[#0a0a0d] border-b border-zinc-800 overflow-hidden",
      mobileBtnActive: "bg-zinc-800 text-indigo-400",
      mobileBtnInactive: "text-zinc-400",
      footerClass: "bg-[#0c0c10] text-zinc-400 py-16 border-t border-zinc-900",
      headerLogoPlaceholder: "w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold",
      
      formContainerClass: "bg-[#131218] p-8 rounded-2xl border border-zinc-800 shadow-xl text-zinc-100",
      formLabelClass: "block text-xs font-bold text-zinc-400 uppercase tracking-widest",
      formInputClass: "w-full px-4 py-3 rounded-xl border border-zinc-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-[#0e0e12] text-white text-sm",
      formBtnClass: "w-full flex items-center justify-center gap-2 py-4 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 disabled:opacity-50 transition-all shadow-lg shadow-indigo-950/40",
      
      carouselCardClass: "min-w-[280px] md:min-w-[350px] snap-center bg-[#131218] rounded-2xl shadow-xl border border-zinc-800 overflow-hidden hover:shadow-black/50 transition-shadow",
      carouselTitleClass: "font-bold text-white mb-2 text-base",
      carouselTagClass: "px-2 py-0.5 bg-indigo-950/40 text-indigo-300 text-[9px] uppercase tracking-wider font-bold rounded border border-indigo-900/40",
      carouselCtaClass: "mt-4 inline-block text-xs font-bold text-indigo-400 hover:text-indigo-305 uppercase tracking-widest",
      
      flashcardFrontClass: "absolute inset-0 w-full h-full bg-indigo-950/30 rounded-2xl border-2 border-indigo-900/40 flex flex-col items-center justify-center p-8 [backface-visibility:hidden] shadow-md",
      flashcardBackClass: "absolute inset-0 w-full h-full bg-[#131218] rounded-2xl border-2 border-indigo-500 flex flex-col items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-lg",
      flashcardQuestionTitle: "text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4",
      flashcardAnswerTitle: "text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4",
      flashcardQuestionText: "text-xl font-semibold text-center text-indigo-200 leading-tight",
      flashcardAnswerText: "text-lg text-center text-zinc-300 leading-relaxed",
      
      knowledgeMapBg: "bg-[#131218] rounded-2xl border border-zinc-800 shadow-md overflow-hidden",
      knowledgeMapLabelColor: "#e4e4e7",
      knowledgeMapLinkColor: "#52525b"
    };
  } else if (theme === "slate") {
    // 3. SLATE THEME
    classes = {
      appBgClass: "min-h-screen bg-[#0b1329] font-sans text-slate-100 selection:bg-cyan-950 selection:text-cyan-200 transition-colors duration-200",
      headerClass: "sticky top-0 z-50 bg-[#1e293b]/85 backdrop-blur-md border-b border-slate-700",
      brandTextClass: "text-xl font-black text-[#f8fafc] tracking-tight uppercase",
      brandTaglineClass: "text-[10px] font-bold text-cyan-400 uppercase tracking-widest -mt-1",
      titleClass: "text-5xl md:text-7xl font-black text-[#f8fafc] tracking-tight mb-6 leading-tight",
      descClass: "text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto",
      cardClass: "p-6 bg-[#1e293b] rounded-2xl border border-slate-700 shadow-md",
      navActiveBtn: "bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-950/20",
      navInactiveBtn: "text-slate-300 hover:bg-slate-800 hover:text-[#f8fafc]",
      mobileMenuClass: "md:hidden bg-[#1e293b] border-b border-slate-700 overflow-hidden",
      mobileBtnActive: "bg-slate-800 text-cyan-400",
      mobileBtnInactive: "text-slate-300",
      footerClass: "bg-[#090d16] text-slate-400 py-16 border-t border-slate-800",
      headerLogoPlaceholder: "w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center text-slate-950 font-bold",
      
      formContainerClass: "bg-[#1e293b] p-8 rounded-2xl border border-slate-700 shadow-xl text-slate-100",
      formLabelClass: "block text-xs font-bold text-slate-300 uppercase tracking-widest",
      formInputClass: "w-full px-4 py-3 rounded-xl border border-slate-700 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all bg-[#0f172a] text-white text-sm",
      formBtnClass: "w-full flex items-center justify-center gap-2 py-4 bg-cyan-500 text-slate-950 rounded-xl font-bold hover:bg-cyan-400 disabled:opacity-50 transition-all shadow-lg shadow-cyan-950/20",
      
      carouselCardClass: "min-w-[280px] md:min-w-[350px] snap-center bg-[#1e293b] rounded-2xl shadow-xl border border-slate-700 overflow-hidden hover:shadow-slate-950/30 transition-shadow",
      carouselTitleClass: "font-bold text-[#f8fafc] mb-2 text-base",
      carouselTagClass: "px-2 py-0.5 bg-cyan-950/40 text-cyan-300 text-[9px] uppercase tracking-wider font-bold rounded border border-cyan-900/40",
      carouselCtaClass: "mt-4 inline-block text-xs font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-widest",
      
      flashcardFrontClass: "absolute inset-0 w-full h-full bg-slate-800/80 rounded-2xl border-2 border-slate-700 flex flex-col items-center justify-center p-8 [backface-visibility:hidden] shadow-md",
      flashcardBackClass: "absolute inset-0 w-full h-full bg-[#1e293b] rounded-2xl border-2 border-cyan-500 flex flex-col items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-lg",
      flashcardQuestionTitle: "text-xs font-bold text-cyan-400 uppercase tracking-widest mb-4",
      flashcardAnswerTitle: "text-xs font-bold text-cyan-400 uppercase tracking-widest mb-4",
      flashcardQuestionText: "text-xl font-semibold text-center text-slate-200 leading-tight",
      flashcardAnswerText: "text-lg text-center text-slate-300 leading-relaxed",
      
      knowledgeMapBg: "bg-[#1e293b] rounded-2xl border border-slate-700 shadow-md overflow-hidden",
      knowledgeMapLabelColor: "#f8fafc",
      knowledgeMapLinkColor: "#475569"
    };
  } else if (theme === "retro") {
    // 4. RETRO THEME (Brutalist)
    classes = {
      appBgClass: "min-h-screen bg-[#f4f1eb] font-mono text-[#1a1a1a] selection:bg-[#1a1a1a] selection:text-[#f4f1eb] transition-colors duration-200 p-4 border-8 border-[#1a1a1a]",
      headerClass: "sticky top-0 z-50 bg-[#f4f1eb] border-b-4 border-[#1a1a1a]",
      brandTextClass: "text-xl font-black text-[#1a1a1a] tracking-tight uppercase font-bold",
      brandTaglineClass: "text-[10px] font-bold text-[#1a1a1a] uppercase tracking-widest -mt-1 font-mono",
      titleClass: "text-4xl md:text-6xl font-black text-[#1a1a1a] tracking-tight mb-6 leading-tight uppercase font-black",
      descClass: "text-lg md:text-xl text-[#2d2d2d] leading-relaxed max-w-2xl mx-auto font-mono",
      cardClass: "p-6 bg-white border-4 border-[#1a1a1a] shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]",
      navActiveBtn: "bg-[#1a1a1a] text-[#f4f1eb] border-2 border-[#1a1a1a] font-bold shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]",
      navInactiveBtn: "text-[#1a1a1a] font-bold border-2 border-transparent hover:border-[#1a1a1a]",
      mobileMenuClass: "md:hidden bg-[#f4f1eb] border-b-4 border-[#1a1a1a] overflow-hidden",
      mobileBtnActive: "bg-[#1a1a1a] text-[#f4f1eb] font-mono",
      mobileBtnInactive: "text-[#1a1a1a]",
      footerClass: "bg-[#1a1a1a] text-[#f4f1eb] py-16 border-t-4 border-[#1a1a1a]",
      headerLogoPlaceholder: "w-10 h-10 bg-[#1a1a1a] border-2 border-[#1a1a1a] rounded-none flex items-center justify-center text-[#f4f1eb] font-bold",
      
      formContainerClass: "bg-white p-8 border-4 border-[#1a1a1a] shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] rounded-none text-[#1a1a1a] font-mono",
      formLabelClass: "block text-xs font-bold text-[#1a1a1a] uppercase tracking-wider font-mono",
      formInputClass: "w-full px-4 py-3 border-2 border-[#1a1a1a] bg-[#f4f1eb] focus:bg-white focus:outline-none transition-all text-[#1a1a1a] font-mono text-sm rounded-none",
      formBtnClass: "w-full flex items-center justify-center gap-2 py-4 bg-[#1a1a1a] text-[#f4f1eb] border-2 border-[#1a1a1a] rounded-none font-bold font-mono uppercase hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] transition-all shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]",
      
      carouselCardClass: "min-w-[280px] md:min-w-[350px] snap-center bg-white border-4 border-[#1a1a1a] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-none overflow-hidden hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] transition-all",
      carouselTitleClass: "font-black text-[#1a1a1a] mb-2 text-sm uppercase font-mono",
      carouselTagClass: "px-2 py-0.5 bg-white border border-[#1a1a1a] text-[#1a1a1a] text-[9px] uppercase tracking-wider font-bold rounded-none font-mono",
      carouselCtaClass: "mt-4 inline-block text-xs font-bold text-[#1a1a1a] underline uppercase tracking-widest font-mono",
      
      flashcardFrontClass: "absolute inset-0 w-full h-full bg-[#f4f1eb] border-4 border-[#1a1a1a] flex flex-col items-center justify-center p-8 [backface-visibility:hidden] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-none",
      flashcardBackClass: "absolute inset-0 w-full h-full bg-white border-4 border-[#1a1a1a] flex flex-col items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] rounded-none",
      flashcardQuestionTitle: "text-xs font-bold text-[#1a1a1a]/60 uppercase tracking-widest mb-4 font-mono",
      flashcardAnswerTitle: "text-xs font-bold text-[#1a1a1a] uppercase tracking-widest mb-4 font-mono",
      flashcardQuestionText: "text-xl font-bold text-center text-[#1a1a1a] leading-tight font-mono uppercase",
      flashcardAnswerText: "text-lg text-center text-[#1a1a1a] leading-relaxed font-mono",
      
      knowledgeMapBg: "bg-white border-4 border-[#1a1a1a] shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] rounded-none overflow-hidden",
      knowledgeMapLabelColor: "#1a1a1a",
      knowledgeMapLinkColor: "#1a1a1a"
    };
  } else if (theme === "warm" || theme === "cream") {
    // 5. WARM / CREAM THEMES (Premium Editorial Serif)
    classes = {
      appBgClass: "min-h-screen bg-[#fdfaf5] font-serif text-[#2c221e] selection:bg-amber-100 selection:text-amber-900 transition-colors duration-200",
      headerClass: "sticky top-0 z-50 bg-[#fdfaf5]/90 backdrop-blur-md border-b border-orange-100",
      brandTextClass: "text-xl font-black text-[#2c221e] tracking-tight uppercase font-sans font-bold",
      brandTaglineClass: "text-[10px] font-bold text-amber-700 uppercase tracking-widest -mt-1 font-sans",
      titleClass: "text-5xl md:text-7xl font-bold text-[#2c221e] tracking-tight mb-6 leading-tight font-serif",
      descClass: "text-xl text-[#5c4a40] leading-relaxed max-w-2xl mx-auto font-serif",
      cardClass: "p-6 bg-[#fffdfb] rounded-2xl border border-orange-100 shadow-sm",
      navActiveBtn: "bg-amber-700 text-[#fdfaf5] font-sans font-medium shadow-md hover:bg-amber-800",
      navInactiveBtn: "text-amber-900 font-sans hover:bg-orange-50/50",
      mobileMenuClass: "md:hidden bg-[#fdfaf5] border-b border-orange-100 overflow-hidden",
      mobileBtnActive: "bg-orange-50/50 text-amber-805 font-sans",
      mobileBtnInactive: "text-amber-900 font-sans",
      footerClass: "bg-[#2c221e] text-[#fdfaf5] py-16",
      headerLogoPlaceholder: "w-10 h-10 bg-amber-700 rounded-xl flex items-center justify-center text-[#fdfaf5] font-bold",
      
      formContainerClass: "bg-[#fffdfb] p-8 rounded-2xl border border-orange-100 shadow-sm text-[#2c221e] font-serif",
      formLabelClass: "block text-xs font-bold text-[#5c4a40] uppercase tracking-widest font-sans",
      formInputClass: "w-full px-4 py-3 rounded-xl border border-orange-100 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all bg-[#fffdfb] text-[#2c221e] text-sm font-serif",
      formBtnClass: "w-full flex items-center justify-center gap-2 py-4 bg-amber-700 text-white rounded-xl font-bold hover:bg-amber-800 disabled:opacity-50 transition-all shadow-md font-sans",
      
      carouselCardClass: "min-w-[280px] md:min-w-[350px] snap-center bg-[#fffdfb] rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-md transition-shadow",
      carouselTitleClass: "font-bold text-[#2c221e] mb-2 text-base font-serif",
      carouselTagClass: "px-2 py-0.5 bg-orange-50/50 text-amber-800 text-[9px] uppercase tracking-wider font-bold rounded border border-orange-100/30 font-sans",
      carouselCtaClass: "mt-4 inline-block text-xs font-bold text-amber-700 hover:text-amber-800 uppercase tracking-widest font-sans",
      
      flashcardFrontClass: "absolute inset-0 w-full h-full bg-orange-50/35 rounded-2xl border-2 border-orange-100 flex flex-col items-center justify-center p-8 [backface-visibility:hidden] shadow-sm",
      flashcardBackClass: "absolute inset-0 w-full h-full bg-[#fffdfb] rounded-2xl border-2 border-amber-500 flex flex-col items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-md",
      flashcardQuestionTitle: "text-xs font-bold text-amber-600 uppercase tracking-widest mb-4 font-sans",
      flashcardAnswerTitle: "text-xs font-bold text-amber-700 uppercase tracking-widest mb-4 font-sans",
      flashcardQuestionText: "text-xl font-semibold text-center text-amber-900 leading-tight font-serif",
      flashcardAnswerText: "text-lg text-center text-[#5c4a40] leading-relaxed font-serif",
      
      knowledgeMapBg: "bg-[#fffdfb] rounded-2xl border border-orange-100 shadow-sm overflow-hidden",
      knowledgeMapLabelColor: "#2c221e",
      knowledgeMapLinkColor: "#fed7aa"
    };
  } else if (theme === "sunrise") {
    // 6. SUNRISE THEME (design.md Sunrise Palette - Lora + Inter)
    classes = {
      appBgClass: "min-h-screen bg-white font-sans text-[#2E2520] selection:bg-[#FFE2B0] selection:text-[#3A2A1E] transition-colors duration-200",
      headerClass: "sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#F2E4D0]",
      brandTextClass: "text-[18px] sm:text-[21px] font-semibold text-[#3A2A1E] tracking-tight font-sunrise-serif leading-tight",
      brandTaglineClass: "text-[12px] font-medium text-[#6B5D52] tracking-normal mt-0.5",
      titleClass: "text-[clamp(34px,5.2vw,56px)] font-semibold text-[#3A2A1E] tracking-[-0.01em] mb-5 leading-[1.15] font-sunrise-serif",
      descClass: "text-[clamp(17px,2vw,19px)] text-[#5C4F45] leading-[1.6] max-w-[540px] mx-auto",
      cardClass: "p-6 bg-[#FFF6E6] rounded-[18px] border border-[#F7E3C2] shadow-[0_10px_30px_rgba(74,51,38,0.06)]",
      navActiveBtn: "bg-[#3A2A1E] text-white font-semibold",
      navInactiveBtn: "text-[#5C4F45] hover:bg-[#FFF1DA] hover:text-[#3A2A1E]",
      mobileMenuClass: "md:hidden bg-white border-b border-[#F2E4D0] overflow-hidden",
      mobileBtnActive: "bg-[#FFF1DA] text-[#C2560F]",
      mobileBtnInactive: "text-[#3A2A1E]",
      footerClass: "bg-[#3A2A1E] text-[#D8C7B5] py-14",
      headerLogoPlaceholder: "w-9 h-9 sm:w-10 sm:h-10 bg-[#C2560F] rounded-xl flex items-center justify-center text-white font-bold font-sunrise-serif",

      formContainerClass: "bg-white p-6 sm:p-8 rounded-[24px] border border-[#F2E4D0] shadow-[0_18px_40px_rgba(60,20,0,0.16)] text-[#2E2520]",
      formLabelClass: "block text-[15px] font-semibold text-[#3A2A1E]",
      formInputClass: "w-full px-3.5 py-3 rounded-[12px] border-[1.5px] border-[#9C8B79] focus:border-[#2E2520] focus:ring-[3px] focus:ring-[#C2560F]/25 outline-none transition-all bg-white text-[#2E2520] text-base placeholder:text-[#8A7D72]",
      formBtnClass: "w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 px-6 bg-[#C2560F] hover:bg-[#A94A0C] active:scale-[0.97] text-white rounded-full font-semibold disabled:opacity-50 transition-all shadow-sm cursor-pointer",

      carouselCardClass: "min-w-[280px] md:min-w-[350px] snap-center bg-white rounded-[20px] shadow-[0_10px_30px_rgba(74,51,38,0.06)] border border-[#F2E4D0] overflow-hidden hover:shadow-[0_14px_34px_rgba(74,51,38,0.09)] hover:-translate-y-0.5 transition-all",
      carouselTitleClass: "font-semibold text-[#3A2A1E] mb-2 text-[19px] font-sunrise-serif leading-snug",
      carouselTagClass: "px-2.5 py-0.5 bg-[#FFF1DA] text-[#B04F06] text-[11px] font-semibold rounded-full",
      carouselCtaClass: "mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2560F] hover:text-[#A94A0C]",

      flashcardFrontClass: "absolute inset-0 w-full h-full bg-[#FFF4E0] rounded-[20px] border border-[#F2E4D0] flex flex-col items-center justify-center p-8 [backface-visibility:hidden] shadow-[0_10px_30px_rgba(74,51,38,0.06)]",
      flashcardBackClass: "absolute inset-0 w-full h-full bg-white rounded-[20px] border-2 border-[#C2560F] flex flex-col items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-[0_14px_34px_rgba(74,51,38,0.09)]",
      flashcardQuestionTitle: "text-[13px] font-semibold text-[#B04F06] uppercase tracking-[0.12em] mb-4",
      flashcardAnswerTitle: "text-[13px] font-semibold text-[#C2560F] uppercase tracking-[0.12em] mb-4",
      flashcardQuestionText: "text-xl font-semibold text-center text-[#3A2A1E] leading-tight font-sunrise-serif",
      flashcardAnswerText: "text-lg text-center text-[#5C4F45] leading-relaxed",

      knowledgeMapBg: "bg-white rounded-[20px] border border-[#F2E4D0] shadow-[0_10px_30px_rgba(74,51,38,0.06)] overflow-hidden",
      knowledgeMapLabelColor: "#3A2A1E",
      knowledgeMapLinkColor: "#9C8B79"
    };
  }

  // Double check and apply standard overrides where necessary for exact fallback handling
  if (theme === "light" || !validThemes.includes(theme)) {
    classes.brandTaglineClass = "text-[10px] font-bold text-indigo-500 uppercase tracking-widest -mt-1";
    classes.descClass = "text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto";
    classes.mobileBtnActive = "bg-indigo-50 text-indigo-600";
  } else if (theme === "dark") {
    classes.appBgClass = "min-h-screen bg-[#07070a] font-sans text-zinc-100 selection:bg-indigo-900 selection:text-white transition-colors duration-200";
    classes.descClass = "text-xl text-zinc-400 leading-relaxed max-w-2xl mx-auto";
    classes.navActiveBtn = "bg-indigo-500 text-white shadow-lg shadow-indigo-950/40";
  } else if (theme === "slate") {
    classes.appBgClass = "min-h-screen bg-[#0b1329] font-sans text-slate-100 selection:bg-cyan-950 selection:text-cyan-200 transition-colors duration-200";
    classes.headerClass = "sticky top-0 z-50 bg-[#1e293b]/85 backdrop-blur-md border-b border-slate-700";
    classes.brandTaglineClass = "text-[10px] font-bold text-cyan-400 uppercase tracking-widest -mt-1";
    classes.cardClass = "p-6 bg-[#1e293b] rounded-2xl border border-slate-700 shadow-md";
    classes.navActiveBtn = "bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-950/20";
    classes.navInactiveBtn = "text-slate-300 hover:bg-slate-800 hover:text-[#f8fafc]";
    classes.mobileMenuClass = "md:hidden bg-[#1e293b] border-b border-slate-700 overflow-hidden";
  } else if (theme === "retro") {
    classes.navActiveBtn = "bg-[#1a1a1a] text-[#f4f1eb] border-2 border-[#1a1a1a] font-bold shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]";
  }

  return classes;
};

export interface PaymentThemeClasses {
  containerBg: string;
  textMuted: string;
  textHeader: string;
  btnBackClass: string;
  badgeClass: string;
  instructionsClass: string;
  alertClass: string;
}

export const getPaymentThemeClasses = (pageTheme: string): PaymentThemeClasses => {
  const theme = pageTheme.toLowerCase().trim();
  
  // Default/light theme
  let classes: PaymentThemeClasses = {
    containerBg: "max-w-2xl mx-auto p-8 rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-200/50",
    textMuted: "text-slate-500 text-sm",
    textHeader: "text-2xl font-black text-slate-800 tracking-tight my-2",
    btnBackClass: "inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors my-4",
    badgeClass: "flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg text-xs font-medium border border-slate-100",
    instructionsClass: "p-4 rounded-2xl bg-amber-50 border border-amber-100 text-amber-900 text-sm leading-relaxed mb-6",
    alertClass: "p-6 rounded-2xl bg-red-50 border border-red-100 text-red-900 text-sm flex flex-col gap-3 my-6"
  };

  if (theme === 'dark') {
    classes = {
      containerBg: "max-w-2xl mx-auto p-8 rounded-3xl border border-zinc-800 bg-[#131218] shadow-2xl shadow-black/80",
      textMuted: "text-zinc-400 text-sm",
      textHeader: "text-2xl font-black text-white tracking-tight my-2",
      btnBackClass: "inline-flex items-center gap-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors my-4",
      badgeClass: "flex items-center gap-2 px-3 py-1.5 bg-zinc-900 text-zinc-300 rounded-lg text-xs font-medium border border-zinc-800",
      instructionsClass: "p-4 rounded-2xl bg-amber-950/30 border border-amber-900/40 text-amber-200 text-sm leading-relaxed mb-6",
      alertClass: "p-6 rounded-2xl bg-red-955/20 border border-red-900/40 text-red-200 text-sm flex flex-col gap-3 my-6"
    };
  } else if (theme === 'slate') {
    classes = {
      containerBg: "max-w-2xl mx-auto p-8 rounded-3xl border border-slate-700 bg-[#1e293b] shadow-xl shadow-slate-950/40",
      textMuted: "text-slate-300 text-sm",
      textHeader: "text-2xl font-black text-[#f8fafc] tracking-tight my-2",
      btnBackClass: "inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors my-4",
      badgeClass: "flex items-center gap-2 px-3 py-1.5 bg-slate-800 text-slate-200 rounded-lg text-xs font-medium border border-slate-700",
      instructionsClass: "p-4 rounded-2xl bg-[#0b1329]/50 border border-slate-700 text-amber-200 text-sm leading-relaxed mb-6",
      alertClass: "p-6 rounded-2xl bg-red-950/20 border border-red-700/30 text-red-200 text-sm flex flex-col gap-3 my-6"
    };
  } else if (theme === 'retro') {
    classes = {
      containerBg: "max-w-2xl mx-auto p-8 border-4 border-[#1a1a1a] bg-white shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] rounded-none",
      textMuted: "text-[#1a1a1a]/80 text-sm font-mono",
      textHeader: "text-2xl font-black text-[#1a1a1a] uppercase font-mono tracking-tight my-2",
      btnBackClass: "inline-flex items-center gap-2 text-sm font-bold text-[#1a1a1a] hover:underline transition-colors my-4 font-mono",
      badgeClass: "flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-[#1a1a1a] text-[#1a1a1a] text-xs font-black uppercase font-mono",
      instructionsClass: "p-4 border-2 border-[#1a1a1a] bg-[#f4f1eb] text-[#1a1a1a] text-sm leading-relaxed mb-6 font-mono font-medium",
      alertClass: "p-6 border-4 border-[#1a1a1a] bg-red-50 text-[#1a1a1a] text-sm flex flex-col gap-3 my-6 font-mono"
    };
  } else if (theme === 'warm' || theme === 'cream') {
    classes = {
      containerBg: "max-w-2xl mx-auto p-8 rounded-3xl border border-orange-100 bg-[#fffdfb] shadow-lg",
      textMuted: "text-[#5c4a40] text-sm",
      textHeader: "text-2xl font-bold text-[#2c221e] tracking-tight my-2 font-serif",
      btnBackClass: "inline-flex items-center gap-2 text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors my-4 font-sans",
      badgeClass: "flex items-center gap-2 px-3 py-1.5 bg-orange-50/30 text-[#5c4a40] rounded-lg text-xs font-medium border border-orange-100",
      instructionsClass: "p-4 rounded-2xl bg-amber-50/50 border border-orange-100 text-amber-900 text-sm leading-relaxed mb-6 font-serif shadow-sm",
      alertClass: "p-6 rounded-2xl bg-red-50/65 border border-orange-100 text-red-900 text-sm flex flex-col gap-3 my-6 font-sans"
    };
  } else if (theme === 'sunrise') {
    classes = {
      containerBg: "max-w-2xl mx-auto p-8 rounded-[24px] border border-[#F2E4D0] bg-white shadow-[0_10px_30px_rgba(74,51,38,0.08)]",
      textMuted: "text-[#6B5D52] text-sm",
      textHeader: "text-2xl font-semibold text-[#3A2A1E] tracking-tight my-2 font-sunrise-serif",
      btnBackClass: "inline-flex items-center gap-2 text-sm font-semibold text-[#C2560F] hover:text-[#A94A0C] transition-colors my-4",
      badgeClass: "flex items-center gap-2 px-3 py-1.5 bg-[#FFF1DA] text-[#5C4F45] rounded-full text-xs font-semibold border border-[#F2E4D0]",
      instructionsClass: "p-4 rounded-[16px] bg-[#FFF4E0] border border-[#F2E4D0] text-[#3A2A1E] text-sm leading-relaxed mb-6",
      alertClass: "p-6 rounded-[16px] bg-[#FBE5E3] border border-[#B42318]/20 text-[#B42318] text-sm flex flex-col gap-3 my-6"
    };
  }

  return classes;
};

export const getDropdownMenuClass = (pageTheme: string): string => {
  const theme = pageTheme.toLowerCase().trim();
  if (theme === 'dark') {
    return 'absolute left-0 mt-2 w-48 rounded-xl shadow-xl border overflow-hidden py-1 z-50 bg-[#131218] border-zinc-800 text-zinc-100 shadow-zinc-950/40';
  } else if (theme === 'slate') {
    return 'absolute left-0 mt-2 w-48 rounded-xl shadow-xl border overflow-hidden py-1 z-50 bg-[#1e293b] border-slate-700 text-slate-100 shadow-slate-950/30';
  } else if (theme === 'retro') {
    return 'absolute left-0 mt-2 w-48 rounded-xl shadow-xl border overflow-hidden py-1 z-50 bg-white border-4 border-[#1a1a1a] rounded-none shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]';
  } else if (theme === 'warm' || theme === 'cream') {
    return 'absolute left-0 mt-2 w-48 rounded-xl shadow-xl border overflow-hidden py-1 z-50 bg-[#fffdfb] border-orange-100 text-[#2c221e]';
  } else if (theme === 'sunrise') {
    return 'absolute left-0 mt-2 w-52 rounded-2xl shadow-[0_14px_34px_rgba(74,51,38,0.12)] border overflow-hidden py-1.5 z-50 bg-white border-[#F2E4D0] text-[#3A2A1E]';
  }
  return 'absolute left-0 mt-2 w-48 rounded-xl shadow-xl border overflow-hidden py-1 z-50 bg-white border-slate-100 text-slate-800';
};

export const getChildBtnClass = (pageTheme: string, isChildActive: boolean): string => {
  const theme = pageTheme.toLowerCase().trim();
  if (theme === 'dark') {
    return `block w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${
      isChildActive ? 'bg-[#1e1d24] text-white font-black' : 'text-zinc-300 hover:bg-[#1b1a20] hover:text-white'
    }`;
  } else if (theme === 'slate') {
    return `block w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${
      isChildActive ? 'bg-slate-800 text-[#f8fafc] font-black' : 'text-slate-300 hover:bg-slate-800 hover:text-[#f8fafc]'
    }`;
  } else if (theme === 'retro') {
    return `block w-full text-left px-4 py-2.5 text-xs font-mono uppercase font-black transition-colors border-b-2 border-transparent hover:bg-[#f4f1eb] ${
      isChildActive ? 'border-b-[#1a1a1a] bg-[#f4f1eb]' : 'text-[#1a1a1a]'
    }`;
  } else if (theme === 'warm' || theme === 'cream') {
    return `block w-full text-left px-4 py-2.5 text-xs font-serif transition-colors ${
      isChildActive ? 'bg-orange-50/40 text-amber-900 font-bold' : 'text-[#5c4a40] hover:bg-orange-50/20 hover:text-amber-900'
    }`;
  } else if (theme === 'sunrise') {
    return `block w-full text-left px-4 py-2.5 text-[13px] font-medium transition-colors ${
      isChildActive ? 'bg-[#FFF1DA] text-[#C2560F] font-semibold' : 'text-[#5C4F45] hover:bg-[#FFF4E0] hover:text-[#3A2A1E]'
    }`;
  }
  return `block w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors ${
    isChildActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
  }`;
};

export const getMobileMenuBorderClass = (pageTheme: string): string => {
  const theme = pageTheme.toLowerCase().trim();
  if (theme === 'dark') return 'border-zinc-800';
  if (theme === 'slate') return 'border-slate-700';
  if (theme === 'retro') return 'border-[#1a1a1a]';
  if (theme === 'warm' || theme === 'cream') return 'border-orange-100';
  if (theme === 'sunrise') return 'border-[#F2E4D0]';
  return 'border-slate-200';
};

export const getChildMobileClass = (pageTheme: string, isChildActive: boolean): string => {
  const theme = pageTheme.toLowerCase().trim();
  if (theme === 'dark') {
    return `block w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
      isChildActive ? 'font-black text-white bg-zinc-800' : 'text-zinc-400 font-semibold'
    }`;
  } else if (theme === 'slate') {
    return `block w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
      isChildActive ? 'font-black text-[#f8fafc] bg-slate-800' : 'text-slate-400 font-semibold'
    }`;
  } else if (theme === 'retro') {
    return `block w-full text-left px-4 py-2 text-sm font-mono uppercase transition-colors ${
      isChildActive ? 'font-black text-[#1a1a1a] bg-[#f4f1eb] underline' : 'text-[#1a1a1a]/80 font-medium'
    }`;
  } else if (theme === 'warm' || theme === 'cream') {
    return `block w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
      isChildActive ? 'font-bold text-amber-900 bg-orange-50/40' : 'text-[#5c4a40] font-medium'
    }`;
  } else if (theme === 'sunrise') {
    return `block w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${
      isChildActive ? 'font-semibold text-[#C2560F] bg-[#FFF1DA]' : 'text-[#5C4F45] font-medium'
    }`;
  }
  return `block w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
    isChildActive ? 'font-black text-indigo-600 bg-indigo-50/50' : 'text-slate-500 font-semibold'
  }`;
};

export const isValidImageUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Raw SVG XML snippets or inline data/blob/http URIs are valid
  if (
    trimmed.startsWith("<svg") ||
    trimmed.includes("<svg") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return true;
  }

  // Paths explicitly starting with /, ./, or public/
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("public/")
  ) {
    return true;
  }

  // Common image extensions
  const lower = trimmed.toLowerCase();
  const imageExtensions = ['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif', '.ico', '.bmp', '.avif'];
  return imageExtensions.some(ext => lower.endsWith(ext) || lower.includes(ext + '?') || lower.includes(ext + '#'));
};

/**
 * Resolves project static image URLs relative to /public cleanly.
 * Handles data URIs, raw SVG XML strings, and standard HTTP/relative asset paths.
 */
export const resolveImageUrl = (url: string | undefined): string => {
  if (!url || !isValidImageUrl(url)) return "";
  const trimmed = url.trim();

  // Handle raw SVG XML snippet passed directly in spreadsheet cell
  if ((trimmed.startsWith("<svg") || trimmed.startsWith("%3Csvg")) && !trimmed.startsWith("data:")) {
    const encoded = trimmed.replace(/#/g, '%23');
    return `data:image/svg+xml;utf8,${encoded}`;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  
  let cleaned = trimmed;
  // Strip relative paths in file systems to match standard asset routes
  cleaned = cleaned.replace(/\\/g, '/'); // Normalize slashes
  cleaned = cleaned.replace(/^file:\/\//, ''); // Normalize custom file protocols if any exist
  
  if (cleaned.startsWith("/public/")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("public/")) {
    cleaned = cleaned.slice(6);
  } else if (cleaned.startsWith("./public/")) {
    cleaned = cleaned.slice(9);
  }
  
  if (!cleaned.startsWith("/")) {
    cleaned = "/" + cleaned;
  }

  // Proper URL encoding for spaces and special characters
  try {
    if (cleaned.includes(" ")) {
      return cleaned.split("/").map(part => part ? encodeURIComponent(part) : "").join("/");
    }
  } catch (e) {
    console.warn("Failed to encode URL parts", e);
  }
  return cleaned;
};

/**
 * Smoothly scrolls to an HTML element by ID with retries for dynamic React rendering.
 */
export const scrollToSection = (sectionId: string) => {
  if (!sectionId) return;
  const targetId = sectionId.replace(/^#/, '').trim();
  if (!targetId) return;

  if (typeof window !== 'undefined' && window.history && window.history.pushState) {
    window.history.pushState(null, '', `#${targetId}`);
  }

  let attempts = 0;
  const maxAttempts = 25; // try up to 2.5s while React renders
  
  const attemptScroll = () => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        const reEl = document.getElementById(targetId);
        if (reEl) {
          reEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 300);
    } else if (attempts < maxAttempts) {
      attempts++;
      setTimeout(attemptScroll, 100);
    }
  };

  attemptScroll();
};

/**
 * Handles universal navigation: page tab switching, same-page anchor scrolling,
 * cross-page anchor scrolling, and fallback ID scrolling.
 */
export const parseAndNavigate = (
  rawTarget: string,
  currentPage: string,
  setCurrentPage: (page: string) => void,
  availablePages: string[] = []
) => {
  if (!rawTarget) return;

  const target = rawTarget.trim();
  if (!target) return;

  // External URLs or protocols
  if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('mailto:') || target.startsWith('tel:')) {
    window.open(target, '_blank', 'noopener,noreferrer');
    return;
  }

  const findMatchingPage = (pageName: string): string | undefined => {
    const cleanName = pageName.replace(/^\//, '').trim().toLowerCase();
    return availablePages.find(p => p.toLowerCase() === cleanName);
  };

  // 1. Same-page anchor (e.g. "#pricing-section")
  if (target.startsWith('#')) {
    scrollToSection(target);
    return;
  }

  // 2. Target contains a hash (e.g. "Features#pricing-section" or "/Features#pricing-section")
  if (target.includes('#')) {
    const [pagePart, hashPart] = target.split('#');
    const cleanPagePart = pagePart ? pagePart.replace(/^\//, '').trim() : '';
    const matchedPage = cleanPagePart ? findMatchingPage(cleanPagePart) : currentPage;

    if (matchedPage) {
      if (matchedPage !== currentPage) {
        setCurrentPage(matchedPage);
      }
      if (hashPart) {
        scrollToSection(hashPart);
      }
    } else {
      scrollToSection(hashPart || cleanPagePart);
    }
    return;
  }

  // 3. Clean target without hash (e.g. "Features", "/Features", "pricing-section")
  const cleanTarget = target.replace(/^\//, '').trim();
  const matchedPage = findMatchingPage(cleanTarget);

  if (matchedPage) {
    setCurrentPage(matchedPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    const el = document.getElementById(cleanTarget);
    if (el) {
      scrollToSection(cleanTarget);
    } else {
      setCurrentPage(cleanTarget);
    }
  }
};

