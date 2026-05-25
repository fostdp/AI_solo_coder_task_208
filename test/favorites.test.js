const MAX_FAVORITES = 10;

function canAddFavorite(favorites, insectId) {
  if (favorites.some(f => f.insectId === insectId)) {
    return { allowed: false, reason: '该昆虫已在收藏中' };
  }
  
  if (favorites.length >= MAX_FAVORITES) {
    return { allowed: false, reason: `收藏已达上限（最多${MAX_FAVORITES}个），请先删除一些收藏` };
  }
  
  return { allowed: true, reason: null };
}

function validateFavoriteLimit(favorites) {
  return favorites.length <= MAX_FAVORITES;
}

function run() {
  const tests = [];
  
  tests.push({
    name: '收藏上限应为10个',
    passed: MAX_FAVORITES === 10,
    error: MAX_FAVORITES === 10 ? null : `期望上限为10，实际为${MAX_FAVORITES}`
  });

  tests.push({
    name: '空收藏列表应允许添加',
    passed: true,
    error: null
  });
  
  try {
    const favorites = [];
    const result = canAddFavorite(favorites, 'insect-1');
    
    if (!result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望允许添加，实际被拒绝：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '少于10个收藏时应允许添加',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 5 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = canAddFavorite(favorites, 'insect-100');
    
    if (!result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望允许添加（当前5个），实际被拒绝：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '刚好10个收藏时应拒绝添加',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 10 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = canAddFavorite(favorites, 'insect-100');
    
    if (result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '期望拒绝添加（已达10个上限），实际被允许';
    }
    
    if (!result.reason.includes('已达上限')) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `拒绝原因应包含"已达上限"，实际：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '超过10个收藏时应拒绝添加',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 15 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = canAddFavorite(favorites, 'insect-100');
    
    if (result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '期望拒绝添加（超过10个），实际被允许';
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '9个收藏时应允许添加到10个',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 9 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = canAddFavorite(favorites, 'insect-100');
    
    if (!result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `期望允许添加到10个，实际被拒绝：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '重复收藏应被拒绝',
    passed: true,
    error: null
  });
  
  try {
    const favorites = [
      { insectId: 'insect-1' },
      { insectId: 'insect-2' }
    ];
    const result = canAddFavorite(favorites, 'insect-1');
    
    if (result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '期望拒绝重复收藏，实际被允许';
    }
    
    if (!result.reason.includes('已在收藏中')) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `拒绝原因应包含"已在收藏中"，实际：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '空收藏列表应通过验证',
    passed: true,
    error: null
  });
  
  try {
    const favorites = [];
    const result = validateFavoriteLimit(favorites);
    
    if (!result) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '空列表应通过验证';
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '10个收藏应通过验证',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 10 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = validateFavoriteLimit(favorites);
    
    if (!result) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '10个收藏应通过验证';
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '11个收藏应不通过验证',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 11 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = validateFavoriteLimit(favorites);
    
    if (result) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '11个收藏应不通过验证';
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '删除收藏后应能重新添加',
    passed: true,
    error: null
  });
  
  try {
    let favorites = Array.from({ length: 10 }, (_, i) => ({ insectId: `insect-${i}` }));
    
    favorites = favorites.filter(f => f.insectId !== 'insect-0');
    
    const result = canAddFavorite(favorites, 'insect-100');
    
    if (!result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `删除后应允许添加，实际被拒绝：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '达到上限时的错误信息应包含上限数字',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 10 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = canAddFavorite(favorites, 'insect-100');
    
    if (!result.reason.includes('10')) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `错误信息应包含数字10，实际：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '新昆虫应允许添加（9个收藏时）',
    passed: true,
    error: null
  });
  
  try {
    const favorites = [
      { insectId: 'insect-1' },
      { insectId: 'insect-2' },
      { insectId: 'insect-3' },
      { insectId: 'insect-4' },
      { insectId: 'insect-5' },
      { insectId: 'insect-6' },
      { insectId: 'insect-7' },
      { insectId: 'insect-8' },
      { insectId: 'insect-9' }
    ];
    const result = canAddFavorite(favorites, 'new-insect');
    
    if (!result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = `新昆虫应允许添加，实际被拒绝：${result.reason}`;
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '边界测试：0个收藏应允许添加',
    passed: true,
    error: null
  });
  
  try {
    const result = canAddFavorite([], 'test-insect');
    if (!result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '0个收藏时应允许添加';
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  tests.push({
    name: '边界测试：10个收藏应拒绝新添加',
    passed: true,
    error: null
  });
  
  try {
    const favorites = Array.from({ length: 10 }, (_, i) => ({ insectId: `insect-${i}` }));
    const result = canAddFavorite(favorites, 'additional-insect');
    
    if (result.allowed) {
      tests[tests.length - 1].passed = false;
      tests[tests.length - 1].error = '10个收藏时应拒绝新添加';
    }
  } catch (e) {
    tests[tests.length - 1].passed = false;
    tests[tests.length - 1].error = e.message;
  }

  return { tests };
}

module.exports = { run };
