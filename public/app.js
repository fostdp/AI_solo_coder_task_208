const API_BASE = '/api';
const MAX_FAVORITES = 10;

let allInsects = [];
let favorites = [];
let currentPage = 1;
let totalPages = 1;
let currentSearch = '';
let currentCategory = '';

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initUpload();
  loadInsects();
  loadLogs();
  loadFavorites();
  initModal();
});

function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
      
      if (tabId === 'logs') loadLogs();
      if (tabId === 'favorites') loadFavorites();
    });
  });
}

function initUpload() {
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');
  const previewArea = document.getElementById('previewArea');
  const previewImage = document.getElementById('previewImage');
  const reuploadBtn = document.getElementById('reuploadBtn');
  const identifyBtn = document.getElementById('identifyBtn');
  const loading = document.getElementById('loading');
  const results = document.getElementById('results');

  uploadArea.addEventListener('click', () => fileInput.click());

  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleFile(e.target.files[0]);
  });

  reuploadBtn.addEventListener('click', () => {
    fileInput.value = '';
    uploadArea.classList.remove('hidden');
    previewArea.classList.add('hidden');
    results.classList.add('hidden');
  });

  identifyBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) return;

    previewArea.classList.add('hidden');
    loading.classList.remove('hidden');
    results.classList.add('hidden');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${API_BASE}/identify`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      loading.classList.add('hidden');
      displayResults(data);
    } catch (error) {
      loading.classList.add('hidden');
      alert('识别失败，请重试');
      console.error(error);
    }
  });

  function handleFile(file) {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      previewImage.src = e.target.result;
      uploadArea.classList.add('hidden');
      previewArea.classList.remove('hidden');
      results.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  }
}

function displayResults(data) {
  const results = document.getElementById('results');
  const analysisInfo = document.getElementById('analysisInfo');
  const resultList = document.getElementById('resultList');

  analysisInfo.innerHTML = `
    <p><strong>图片分析：</strong>${data.analysis.description}</p>
    <p><strong>主要颜色：</strong>${data.analysis.dominantColor}</p>
    <p><strong>纹路特征：</strong>${data.analysis.pattern}</p>
  `;

  resultList.innerHTML = data.results.map(insect => `
    <div class="result-card" onclick="showInsectDetail('${insect.id}')">
      <img src="${insect.imageUrl}" alt="${insect.name}">
      <div class="card-content">
        <div class="card-header">
          <div>
            <h3>${insect.name}</h3>
            <p class="scientific-name">${insect.scientificName}</p>
          </div>
          <span class="confidence">${insect.confidence}%</span>
        </div>
        <span class="category">${insect.category}</span>
        <p class="description">${insect.description.substring(0, 80)}...</p>
      </div>
    </div>
  `).join('');

  results.classList.remove('hidden');
}

async function loadInsects(page = 1, search = '', category = '') {
  try {
    currentPage = page;
    currentSearch = search;
    currentCategory = category;
    
    let url = `${API_BASE}/insects?page=${page}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    allInsects = data.insects;
    totalPages = data.pagination.totalPages;
    
    renderInsects(allInsects);
    renderPagination(data.pagination);
    initSearch();
  } catch (error) {
    console.error('加载昆虫数据失败', error);
  }
}

function renderInsects(insects, showFavoriteBtn = true) {
  const insectList = document.getElementById('insectList');
  
  if (insects.length === 0) {
    insectList.innerHTML = '<p class="empty-state">没有找到匹配的昆虫</p>';
    return;
  }

  insectList.innerHTML = insects.map(insect => {
    const isFavorite = favorites.some(f => f.insectId === insect.id);
    return `
      <div class="insect-card" onclick="showInsectDetail('${insect.id}')">
        <img src="${insect.imageUrl}" alt="${insect.name}">
        <div class="card-content">
          <div class="card-header">
            <div>
              <h3>${insect.name}</h3>
              <p class="scientific-name">${insect.scientificName}</p>
            </div>
            ${showFavoriteBtn ? `
              <button class="favorite-btn" onclick="event.stopPropagation(); toggleFavorite('${insect.id}')">
                ${isFavorite ? '⭐' : '☆'}
              </button>
            ` : ''}
          </div>
          <span class="category">${insect.category}</span>
          <p class="description">${insect.description.substring(0, 60)}...</p>
        </div>
      </div>
    `;
  }).join('');
}

function renderPagination(pagination) {
  let paginationContainer = document.getElementById('pagination');
  if (!paginationContainer) {
    const guideSection = document.querySelector('.guide-section');
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'pagination';
    paginationContainer.className = 'pagination';
    guideSection.appendChild(paginationContainer);
  }

  if (pagination.totalPages <= 1) {
    paginationContainer.innerHTML = '';
    return;
  }

  let paginationHTML = `
    <div class="pagination-info">
      共 ${pagination.total} 种昆虫，第 ${pagination.currentPage}/${pagination.totalPages} 页
    </div>
    <div class="pagination-buttons">
  `;

  if (pagination.currentPage > 1) {
    paginationHTML += `
      <button class="btn btn-secondary" onclick="changePage(1)">首页</button>
      <button class="btn btn-secondary" onclick="changePage(${pagination.currentPage - 1})">上一页</button>
    `;
  }

  for (let i = 1; i <= pagination.totalPages; i++) {
    if (i === pagination.currentPage) {
      paginationHTML += `<button class="btn btn-primary" disabled>${i}</button>`;
    } else {
      paginationHTML += `<button class="btn btn-secondary" onclick="changePage(${i})">${i}</button>`;
    }
  }

  if (pagination.currentPage < pagination.totalPages) {
    paginationHTML += `
      <button class="btn btn-secondary" onclick="changePage(${pagination.currentPage + 1})">下一页</button>
      <button class="btn btn-secondary" onclick="changePage(${pagination.totalPages})">末页</button>
    `;
  }

  paginationHTML += '</div>';
  paginationContainer.innerHTML = paginationHTML;
}

function changePage(page) {
  loadInsects(page, currentSearch, currentCategory);
}

function initSearch() {
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');

  let searchTimeout;
  const filterInsects = () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      const searchTerm = searchInput.value;
      const category = categoryFilter.value;
      loadInsects(1, searchTerm, category);
    }, 300);
  };

  searchInput.addEventListener('input', filterInsects);
  categoryFilter.addEventListener('change', filterInsects);
}

async function loadLogs() {
  try {
    const response = await fetch(`${API_BASE}/logs`);
    const logs = await response.json();
    const logsList = document.getElementById('logsList');
    const emptyLogs = document.getElementById('emptyLogs');

    if (logs.length === 0) {
      logsList.innerHTML = '';
      emptyLogs.classList.remove('hidden');
      return;
    }

    emptyLogs.classList.add('hidden');
    logsList.innerHTML = logs.map(log => {
      const date = new Date(log.timestamp);
      return `
        <div class="log-item">
          <p class="log-time">${date.toLocaleString('zh-CN')}</p>
          <p><strong>分析结果：</strong>${log.analysis.description}</p>
          <div class="log-results">
            ${log.results.map(r => `
              <span class="log-result-item">
                ${r.name} (${r.confidence}%)
              </span>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('加载日志失败', error);
  }
}

async function loadFavorites() {
  try {
    const response = await fetch(`${API_BASE}/favorites`);
    favorites = await response.json();
    const favoritesList = document.getElementById('favoritesList');
    const emptyFavorites = document.getElementById('emptyFavorites');
    const favoritesSection = document.querySelector('.favorites-section');
    
    let favoritesInfo = favoritesSection.querySelector('.favorites-info');
    if (!favoritesInfo) {
      favoritesInfo = document.createElement('div');
      favoritesInfo.className = 'favorites-info';
      favoritesSection.insertBefore(favoritesInfo, favoritesList);
    }
    
    favoritesInfo.innerHTML = `
      <div class="favorites-count">
        已收藏 <strong>${favorites.length}</strong> / ${MAX_FAVORITES} 种昆虫
        <div class="favorites-bar">
          <div class="favorites-bar-fill" style="width: ${(favorites.length / MAX_FAVORITES) * 100}%"></div>
        </div>
      </div>
    `;

    if (favorites.length === 0) {
      favoritesList.innerHTML = '';
      emptyFavorites.classList.remove('hidden');
      return;
    }

    emptyFavorites.classList.add('hidden');
    favoritesList.innerHTML = favorites.map(fav => {
      const insect = fav.insect;
      return `
        <div class="insect-card" onclick="showInsectDetail('${insect.id}')">
          <img src="${insect.imageUrl}" alt="${insect.name}">
          <div class="card-content">
            <div class="card-header">
              <div>
                <h3>${insect.name}</h3>
                <p class="scientific-name">${insect.scientificName}</p>
              </div>
              <button class="favorite-btn" onclick="event.stopPropagation(); removeFavorite('${fav.id}')">
                ⭐
              </button>
            </div>
            <span class="category">${insect.category}</span>
            <p class="description">${insect.description.substring(0, 60)}...</p>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('加载收藏失败', error);
  }
}

async function toggleFavorite(insectId) {
  const existingFavorite = favorites.find(f => f.insectId === insectId);
  
  if (existingFavorite) {
    await removeFavorite(existingFavorite.id);
  } else {
    await addFavorite(insectId);
  }
}

async function addFavorite(insectId) {
  try {
    const response = await fetch(`${API_BASE}/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ insectId })
    });
    
    if (response.ok) {
      await loadFavorites();
      renderInsects(allInsects);
    } else {
      const errorData = await response.json();
      alert(errorData.error || '添加收藏失败');
    }
  } catch (error) {
    console.error('添加收藏失败', error);
    alert('添加收藏失败，请重试');
  }
}

async function removeFavorite(favoriteId) {
  try {
    const response = await fetch(`${API_BASE}/favorites/${favoriteId}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      await loadFavorites();
      renderInsects(allInsects);
    }
  } catch (error) {
    console.error('删除收藏失败', error);
  }
}

function showInsectDetail(insectId) {
  const insect = allInsects.find(i => i.id === insectId);
  if (!insect) return;

  const isFavorite = favorites.some(f => f.insectId === insectId);
  const modalBody = document.getElementById('modalBody');
  
  modalBody.innerHTML = `
    <img src="${insect.imageUrl}" alt="${insect.name}">
    <h2>${insect.name}</h2>
    <p class="scientific-name">${insect.scientificName}</p>
    <span class="category">${insect.category}</span>
    
    <div class="info-item">
      <strong>颜色特征：</strong>${insect.color}
    </div>
    <div class="info-item">
      <strong>纹路特征：</strong>${insect.pattern}
    </div>
    <div class="info-item">
      <strong>描述：</strong>${insect.description}
    </div>
    <div class="info-item">
      <strong>栖息地：</strong>${insect.habitat}
    </div>
    <div class="info-item">
      <strong>食性：</strong>${insect.diet}
    </div>
    
    <button class="btn btn-primary" style="margin-top: 20px;" onclick="toggleFavorite('${insectId}'); closeModal();">
      ${isFavorite ? '取消收藏' : '添加收藏'}
    </button>
  `;

  document.getElementById('modal').classList.remove('hidden');
}

function initModal() {
  const modal = document.getElementById('modal');
  const closeBtn = document.querySelector('.close-btn');

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
}

const regionMapping = {
  '华北': ['北京', '天津', '河北', '山西', '内蒙古'],
  '东北': ['辽宁', '吉林', '黑龙江'],
  '华东': ['上海', '江苏', '浙江', '安徽', '福建', '江西', '山东', '台湾'],
  '华中': ['河南', '湖北', '湖南'],
  '华南': ['广东', '广西', '海南'],
  '西南': ['重庆', '四川', '贵州', '云南', '西藏'],
  '西北': ['陕西', '甘肃', '青海', '宁夏', '新疆']
};

const regions = ['华北', '东北', '华东', '华中', '华南', '西南', '西北'];

let currentSelectedRegion = '';
let currentDensityFilter = '';
let allInsectsFull = [];

async function loadAllInsects() {
  try {
    const response = await fetch(`${API_BASE}/insects?page=1&pageSize=100`);
    const data = await response.json();
    allInsectsFull = data.insects;
  } catch (error) {
    console.error('加载昆虫数据失败', error);
  }
}

function getRegionForProvince(province) {
  for (const [region, provinces] of Object.entries(regionMapping)) {
    if (provinces.includes(province)) {
      return region;
    }
  }
  return null;
}

function getInsectRegions(insect) {
  if (!insect.distribution || !insect.distribution.regions) {
    return [];
  }
  
  const regions = new Set();
  insect.distribution.regions.forEach(province => {
    const region = getRegionForProvince(province);
    if (region) {
      regions.add(region);
    }
  });
  
  return Array.from(regions);
}

function calculateRegionDensity(region, insects) {
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;
  
  insects.forEach(insect => {
    if (!insect.distribution) return;
    
    const insectRegions = getInsectRegions(insect);
    if (!insectRegions.includes(region)) return;
    
    const density = insect.distribution.density;
    if (density === 'high') highCount++;
    else if (density === 'medium') mediumCount++;
    else if (density === 'low') lowCount++;
  });
  
  if (highCount > 0) return 'high';
  if (mediumCount > 0) return 'medium';
  if (lowCount > 0) return 'low';
  return 'none';
}

function initMap() {
  const regionFilter = document.getElementById('regionFilter');
  const densityFilter = document.getElementById('densityFilter');
  
  regionFilter.addEventListener('change', (e) => {
    currentSelectedRegion = e.target.value;
    updateMap();
  });
  
  densityFilter.addEventListener('change', (e) => {
    currentDensityFilter = e.target.value;
    updateMap();
  });
  
  loadAllInsects().then(() => {
    renderMap();
  });
}

function renderMap() {
  const mapRegions = document.getElementById('mapRegions');
  
  mapRegions.innerHTML = regions.map(region => {
    const density = calculateRegionDensity(region, allInsectsFull);
    const isActive = region === currentSelectedRegion;
    
    return `
      <div 
        class="region-node density-${density} ${isActive ? 'active' : ''}"
        data-region="${region}"
        onclick="selectRegion('${region}')"
      >
        ${region}
      </div>
    `;
  }).join('');
  
  if (currentSelectedRegion) {
    showRegionInsects(currentSelectedRegion);
  }
}

function selectRegion(region) {
  const regionFilter = document.getElementById('regionFilter');
  
  if (currentSelectedRegion === region) {
    currentSelectedRegion = '';
    regionFilter.value = '';
  } else {
    currentSelectedRegion = region;
    regionFilter.value = region;
  }
  
  updateMap();
}

function updateMap() {
  renderMap();
}

function getRegionInsects(region, densityFilter = '') {
  return allInsectsFull.filter(insect => {
    if (!insect.distribution) return false;
    
    const insectRegions = getInsectRegions(insect);
    if (region && !insectRegions.includes(region)) return false;
    
    if (densityFilter && insect.distribution.density !== densityFilter) return false;
    
    return true;
  });
}

function showRegionInsects(region) {
  const regionInsects = document.getElementById('regionInsects');
  const emptyRegionInsects = document.getElementById('emptyRegionInsects');
  const mapInsectsSection = document.querySelector('.map-insects');
  
  const insects = getRegionInsects(region, currentDensityFilter);
  
  if (!region) {
    regionInsects.innerHTML = '';
    emptyRegionInsects.textContent = '请选择地区查看当地常见昆虫';
    emptyRegionInsects.classList.remove('hidden');
    
    const existingInfo = mapInsectsSection.querySelector('.region-info');
    if (existingInfo) existingInfo.remove();
    
    return;
  }
  
  if (insects.length === 0) {
    regionInsects.innerHTML = '';
    emptyRegionInsects.textContent = '该地区暂无昆虫分布记录';
    emptyRegionInsects.classList.remove('hidden');
    
    const existingInfo = mapInsectsSection.querySelector('.region-info');
    if (existingInfo) existingInfo.remove();
    
    return;
  }
  
  emptyRegionInsects.classList.add('hidden');
  
  let regionInfo = mapInsectsSection.querySelector('.region-info');
  if (!regionInfo) {
    regionInfo = document.createElement('div');
    regionInfo.className = 'region-info';
    mapInsectsSection.insertBefore(regionInfo, regionInsects);
  }
  
  const densityText = {
    'high': '高密度',
    'medium': '中等密度',
    'low': '低密度'
  };
  
  regionInfo.innerHTML = `
    <h3>📍 ${region}地区</h3>
    <p>共发现 ${insects.length} 种常见昆虫
      ${currentDensityFilter ? `（${densityText[currentDensityFilter]}）` : ''}
    </p>
  `;
  
  regionInsects.innerHTML = insects.map(insect => {
    const isFavorite = favorites.some(f => f.insectId === insect.id);
    const densityLabel = {
      'high': '高密度',
      'medium': '中等密度',
      'low': '低密度'
    };
    
    return `
      <div class="insect-card" onclick="showInsectDetail('${insect.id}')">
        <img src="${insect.imageUrl}" alt="${insect.name}">
        <div class="card-content">
          <div class="card-header">
            <div>
              <h3>${insect.name}</h3>
              <p class="scientific-name">${insect.scientificName}</p>
            </div>
            <button class="favorite-btn" onclick="event.stopPropagation(); toggleFavorite('${insect.id}')">
              ${isFavorite ? '⭐' : '☆'}
            </button>
          </div>
          <span class="category">${insect.category}</span>
          <p class="description">
            <strong>密度：</strong>${densityLabel[insect.distribution?.density] || '未知'}
            <br>
            <strong>季节：</strong>${insect.distribution?.season || '全年'}
          </p>
        </div>
      </div>
    `;
  }).join('');
}

function showInsectDetail(insectId) {
  let insect = allInsects.find(i => i.id === insectId);
  if (!insect) {
    insect = allInsectsFull.find(i => i.id === insectId);
  }
  if (!insect) return;

  const isFavorite = favorites.some(f => f.insectId === insectId);
  const modalBody = document.getElementById('modalBody');
  
  const densityLabel = {
    'high': '高密度',
    'medium': '中等密度',
    'low': '低密度'
  };
  
  modalBody.innerHTML = `
    <img src="${insect.imageUrl}" alt="${insect.name}">
    <h2>${insect.name}</h2>
    <p class="scientific-name">${insect.scientificName}</p>
    <span class="category">${insect.category}</span>
    
    <div class="info-item">
      <strong>颜色特征：</strong>${insect.color}
    </div>
    <div class="info-item">
      <strong>纹路特征：</strong>${insect.pattern}
    </div>
    <div class="info-item">
      <strong>描述：</strong>${insect.description}
    </div>
    <div class="info-item">
      <strong>栖息地：</strong>${insect.habitat}
    </div>
    <div class="info-item">
      <strong>食性：</strong>${insect.diet}
    </div>
    ${insect.distribution ? `
      <div class="info-item">
        <strong>分布地区：</strong>${insect.distribution.regions.join('、')}
      </div>
      <div class="info-item">
        <strong>分布密度：</strong>${densityLabel[insect.distribution.density] || '未知'}
      </div>
      <div class="info-item">
        <strong>活动季节：</strong>${insect.distribution.season}
      </div>
      <div class="info-item">
        <strong>分布说明：</strong>${insect.distribution.description}
      </div>
    ` : ''}
    
    <button class="btn btn-primary" style="margin-top: 20px;" onclick="toggleFavorite('${insectId}'); closeModal();">
      ${isFavorite ? '取消收藏' : '添加收藏'}
    </button>
  `;

  document.getElementById('modal').classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  initMap();
});

