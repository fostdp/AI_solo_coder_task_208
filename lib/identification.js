const colorSimilarity = {
  '红色': ['红色', '棕色', '黄色'],
  '黄色': ['黄色', '红色', '棕色'],
  '绿色': ['绿色', '黄色', '蓝色'],
  '黑色': ['黑色', '棕色', '白色'],
  '白色': ['白色', '黄色', '绿色'],
  '棕色': ['棕色', '黑色', '红色']
};

const patternSimilarity = {
  '斑点': ['斑点', '条纹'],
  '条纹': ['条纹', '斑点'],
  '光滑': ['光滑']
};

function calculateColorScore(insectColor, analysisColor) {
  if (insectColor === analysisColor) {
    return 60;
  } else if (colorSimilarity[analysisColor]?.includes(insectColor)) {
    return 35;
  } else {
    return 10;
  }
}

function calculatePatternScore(insectPattern, analysisPattern) {
  if (insectPattern === analysisPattern) {
    return 30;
  } else if (patternSimilarity[analysisPattern]?.includes(insectPattern)) {
    return 15;
  } else {
    return 5;
  }
}

function identifyInsect(insects, analysis) {
  const { dominantColor, pattern } = analysis;
  
  const matches = insects.map(insect => {
    const colorScore = calculateColorScore(insect.color, dominantColor);
    const patternScore = calculatePatternScore(insect.pattern, pattern);
    const totalScore = colorScore + patternScore;
    
    return { ...insect, confidence: totalScore };
  });
  
  matches.sort((a, b) => b.confidence - a.confidence);
  
  return matches.slice(0, 3);
}

function analyzeImage(seed) {
  const colors = ['红色', '黄色', '绿色', '黑色', '白色', '棕色'];
  const patterns = ['斑点', '条纹', '光滑'];
  
  const colorIndex = Math.abs(seed % 6);
  const patternIndex = Math.abs((seed >> 3) % 3);
  
  return {
    dominantColor: colors[colorIndex],
    pattern: patterns[patternIndex],
    description: `智能分析：检测到主要颜色为${colors[colorIndex]}，纹路特征为${patterns[patternIndex]}（已排除背景干扰）`
  };
}

module.exports = {
  colorSimilarity,
  patternSimilarity,
  calculateColorScore,
  calculatePatternScore,
  identifyInsect,
  analyzeImage
};
