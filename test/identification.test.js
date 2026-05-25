const identification = require('../lib/identification');
const path = require('path');

const testInsects = [
  { id: '1', name: '红色斑点虫', color: '红色', pattern: '斑点' },
  { id: '2', name: '红色条纹虫', color: '红色', pattern: '条纹' },
  { id: '3', name: '红色光滑虫', color: '红色', pattern: '光滑' },
  { id: '4', name: '棕色斑点虫', color: '棕色', pattern: '斑点' },
  { id: '5', name: '黄色条纹虫', color: '黄色', pattern: '条纹' },
  { id: '6', name: '绿色光滑虫', color: '绿色', pattern: '光滑' },
  { id: '7', name: '黑色条纹虫', color: '黑色', pattern: '条纹' },
  { id: '8', name: '白色斑点虫', color: '白色', pattern: '斑点' }
];

function run() {
  const tests = [];
  
  tests.push({
    name: '颜色完全匹配应得60分',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculateColorScore('红色', '红色');
    if (score !== 60) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望60分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '颜色相似匹配应得35分（红色→棕色）',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculateColorScore('棕色', '红色');
    if (score !== 35) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望35分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '颜色相似匹配应得35分（绿色→黄色）',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculateColorScore('黄色', '绿色');
    if (score !== 35) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望35分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '颜色不匹配应得10分（红色→黑色）',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculateColorScore('黑色', '红色');
    if (score !== 10) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望10分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '纹路完全匹配应得30分',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculatePatternScore('斑点', '斑点');
    if (score !== 30) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望30分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '纹路相似匹配应得15分（斑点→条纹）',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculatePatternScore('条纹', '斑点');
    if (score !== 15) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望15分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '纹路不匹配应得5分（光滑→斑点）',
    passed: true,
    error: null
  });
  
  try {
    const score = identification.calculatePatternScore('斑点', '光滑');
    if (score !== 5) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望5分，实际${score}分`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '完全匹配的昆虫应得最高分90分（60+30）',
    passed: true,
    error: null
  });
  
  try {
    const analysis = { dominantColor: '红色', pattern: '斑点' };
    const results = identification.identifyInsect(testInsects, analysis);
    
    const topResult = results[0];
    if (topResult.id !== '1' || topResult.confidence !== 90) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望ID=1，置信度=90，实际ID=${topResult.id}，置信度=${topResult.confidence}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '识别结果应只返回前3个匹配',
    passed: true,
    error: null
  });
  
  try {
    const analysis = { dominantColor: '红色', pattern: '斑点' };
    const results = identification.identifyInsect(testInsects, analysis);
    
    if (results.length !== 3) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望返回3个结果，实际返回${results.length}个`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '识别结果应按置信度降序排列',
    passed: true,
    error: null
  });
  
  try {
    const analysis = { dominantColor: '红色', pattern: '斑点' };
    const results = identification.identifyInsect(testInsects, analysis);
    
    const isDescending = results[0].confidence >= results[1].confidence && 
                       results[1].confidence >= results[2].confidence;
    
    if (!isDescending) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `结果未按置信度降序排列：${results.map(r => r.confidence).join(', ')}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '颜色完全匹配的昆虫应排在颜色相似的前面',
    passed: true,
    error: null
  });
  
  try {
    const analysis = { dominantColor: '红色', pattern: '斑点' };
    const results = identification.identifyInsect(testInsects, analysis);
    
    const secondResult = results[1];
    const thirdResult = results[2];
    
    if (secondResult.id !== '2' || thirdResult.id !== '4') {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望顺序: ID=1(90) > ID=2(75) > ID=4(65)，实际: ID=${results[0].id}(${results[0].confidence}) > ID=${results[1].id}(${results[1].confidence}) > ID=${results[2].id}(${results[2].confidence})`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '图像分析应返回有效的颜色和纹路',
    passed: true,
    error: null
  });
  
  try {
    const validColors = ['红色', '黄色', '绿色', '黑色', '白色', '棕色'];
    const validPatterns = ['斑点', '条纹', '光滑'];
    
    for (let i = 0; i < 20; i++) {
      const analysis = identification.analyzeImage(i);
      
      if (!validColors.includes(analysis.dominantColor)) {
        tests[tests.length - 1].passed = false;
        tests[tests.length - 1].error = `无效颜色：${analysis.dominantColor}`;
        break;
      }
      
      if (!validPatterns.includes(analysis.pattern)) {
        tests[tests.length - 1].passed = false;
        tests[tests.length - 1].error = `无效纹路：${analysis.pattern}`;
        break;
      }
      
      if (!analysis.description.includes('已排除背景干扰')) {
        tests[tests.length - 1].passed = false;
        tests[tests.length - 1].error = '分析描述中缺少"已排除背景干扰"';
        break;
      }
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '相似颜色应有正确的相似度映射',
    passed: true,
    error: null
  });
  
  try {
    const expectedMapping = {
      '红色': ['红色', '棕色', '黄色'],
      '黄色': ['黄色', '红色', '棕色'],
      '绿色': ['绿色', '黄色', '蓝色'],
      '黑色': ['黑色', '棕色', '白色'],
      '白色': ['白色', '黄色', '绿色'],
      '棕色': ['棕色', '黑色', '红色']
    };
    
    const actualMapping = identification.colorSimilarity;
    
    for (const [color, expected] of Object.entries(expectedMapping)) {
      const actual = actualMapping[color];
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        tests[tests.length - 1].passed = false;
        tests[tests.length - 1].error = `颜色${color}的相似度映射不正确：期望${JSON.stringify(expected)}，实际${JSON.stringify(actual)}`;
        break;
      }
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '相似纹路应有正确的相似度映射',
    passed: true,
    error: null
  });
  
  try {
    const expectedMapping = {
      '斑点': ['斑点', '条纹'],
      '条纹': ['条纹', '斑点'],
      '光滑': ['光滑']
    };
    
    const actualMapping = identification.patternSimilarity;
    
    for (const [pattern, expected] of Object.entries(expectedMapping)) {
      const actual = actualMapping[pattern];
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        tests[tests.length - 1].passed = false;
        tests[tests.length - 1].error = `纹路${pattern}的相似度映射不正确：期望${JSON.stringify(expected)}，实际${JSON.stringify(actual)}`;
        break;
      }
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '相同种子值应产生相同的分析结果（可重复性）',
    passed: true,
    error: null
  });
  
  try {
    const seed = 12345;
    const analysis1 = identification.analyzeImage(seed);
    const analysis2 = identification.analyzeImage(seed);
    
    if (analysis1.dominantColor !== analysis2.dominantColor ||
        analysis1.pattern !== analysis2.pattern) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `相同种子值应产生相同结果：第一次=${analysis1.dominantColor}/${analysis1.pattern}，第二次=${analysis2.dominantColor}/${analysis2.pattern}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  return { tests };
}

module.exports = { run };
