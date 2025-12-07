// 主应用类
class CppReferenceApp {
    constructor() {
        this.headersData = null;
        this.currentFunctionDetail = null;
        this.init();
    }

    // 初始化应用
    init() {
        // 等待DOM加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupEventListeners());
        } else {
            this.setupEventListeners();
        }
    }

    // 设置事件监听器
    setupEventListeners() {
        // 搜索功能
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const searchResults = document.getElementById('search-results');
        const closeDetailBtn = document.getElementById('close-detail');

        // 搜索按钮点击事件
        searchBtn.addEventListener('click', () => this.performSearch());

        // 搜索输入框键盘事件
        searchInput.addEventListener('input', () => this.handleSearchInput());
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });

        // 点击外部关闭搜索结果
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-box') && !e.target.closest('.search-results')) {
                searchResults.classList.remove('show');
            }
        });

        // 关闭函数详情
        closeDetailBtn.addEventListener('click', () => this.hideFunctionDetail());

        // 初始化页面数据
        this.initData();
    }

    // 初始化数据
    initData() {
        // 检查headersData是否已加载（由data/headers-data.js提供）
        if (typeof headersData !== 'undefined') {
            this.headersData = headersData;
            this.renderHeaders();
        } else {
            console.error('headersData is not defined. Please ensure data/headers-data.js is loaded.');
        }
    }

    // 渲染头文件
    renderHeaders() {
        if (!this.headersData) return;

        // 渲染C头文件
        this.renderHeaderGrid('c-headers-grid', this.headersData.c_headers);
        
        // 渲染C++头文件
        this.renderHeaderGrid('cpp-headers-grid', this.headersData.cpp_headers);
    }

    // 渲染头文件网格
    renderHeaderGrid(containerId, headers) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        headers.forEach(header => {
            const headerCard = this.createHeaderCard(header);
            container.appendChild(headerCard);
        });
    }

    // 创建头文件卡片
    createHeaderCard(header) {
        const card = document.createElement('div');
        card.className = 'header-card';

        card.innerHTML = `
            <h3 class="header-name">${header.name}</h3>
            <p class="header-description">${header.description}</p>
            <div class="functions-list">
                ${header.functions.map(func => `
                    <div class="function-item" data-function="${func.name}" data-header="${header.name}">
                        ${func.name}
                    </div>
                `).join('')}
            </div>
        `;

        // 添加函数点击事件
        const functionItems = card.querySelectorAll('.function-item');
        functionItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const funcName = e.currentTarget.dataset.function;
                const headerName = e.currentTarget.dataset.header;
                this.showFunctionDetail(funcName, headerName);
            });
        });

        return card;
    }

    // 处理搜索输入
    handleSearchInput: debounce(function() {
        const searchInput = document.getElementById('search-input');
        const searchResults = document.getElementById('search-results');
        const query = searchInput.value.trim().toLowerCase();

        if (query.length < 2) {
            searchResults.classList.remove('show');
            return;
        }

        const results = this.searchHeadersAndFunctions(query);
        this.displaySearchResults(results);
    }, 300)

    // 执行搜索
    performSearch() {
        const searchInput = document.getElementById('search-input');
        const query = searchInput.value.trim().toLowerCase();

        if (query.length < 2) {
            return;
        }

        const results = this.searchHeadersAndFunctions(query);
        this.displaySearchResults(results);
    }

    // 搜索头文件和函数
    searchHeadersAndFunctions(query) {
        const results = [];
        
        if (!this.headersData) return results;

        // 搜索C头文件
        this.headersData.c_headers.forEach(header => {
            // 搜索头文件名称
            if (header.name.toLowerCase().includes(query)) {
                results.push({
                    type: 'header',
                    category: 'C',
                    name: header.name,
                    description: header.description
                });
            }
            
            // 搜索头文件中的函数
            header.functions.forEach(func => {
                if (func.name.toLowerCase().includes(query)) {
                    results.push({
                        type: 'function',
                        category: 'C',
                        header: header.name,
                        name: func.name,
                        description: func.description || ''
                    });
                }
            });
        });

        // 搜索C++头文件
        this.headersData.cpp_headers.forEach(header => {
            // 搜索头文件名称
            if (header.name.toLowerCase().includes(query)) {
                results.push({
                    type: 'header',
                    category: 'C++',
                    name: header.name,
                    description: header.description
                });
            }
            
            // 搜索头文件中的函数
            header.functions.forEach(func => {
                if (func.name.toLowerCase().includes(query)) {
                    results.push({
                        type: 'function',
                        category: 'C++',
                        header: header.name,
                        name: func.name,
                        description: func.description || ''
                    });
                }
            });
        });

        return results;
    }

    // 显示搜索结果
    displaySearchResults(results) {
        const searchResults = document.getElementById('search-results');
        
        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-result-item">未找到匹配结果</div>';
            searchResults.classList.add('show');
            return;
        }

        searchResults.innerHTML = results.map(result => {
            if (result.type === 'header') {
                return `
                    <div class="search-result-item">
                        <div class="result-header">${result.category} 头文件: ${result.name}</div>
                        <div class="result-description">${result.description}</div>
                    </div>
                `;
            } else {
                return `
                    <div class="search-result-item" onclick="app.showFunctionDetail('${result.name}', '${result.header}')">
                        <div class="result-header">${result.category} 函数: ${result.name}</div>
                        <div class="result-function">${result.header}</div>
                        <div class="result-description">${result.description}</div>
                    </div>
                `;
            }
        }).join('');

        searchResults.classList.add('show');
    }

    // 显示函数详情
    showFunctionDetail(funcName, headerName) {
        // 隐藏搜索结果
        document.getElementById('search-results').classList.remove('show');

        // 查找函数详情
        const funcDetail = this.findFunctionDetail(funcName, headerName);
        if (!funcDetail) {
            console.error(`Function ${funcName} not found in header ${headerName}`);
            return;
        }

        this.currentFunctionDetail = funcDetail;
        this.renderFunctionDetail(funcDetail);
    }

    // 查找函数详情
    findFunctionDetail(funcName, headerName) {
        if (!this.headersData) return null;

        // 搜索所有头文件
        const allHeaders = [...this.headersData.c_headers, ...this.headersData.cpp_headers];
        
        for (const header of allHeaders) {
            if (header.name === headerName) {
                const func = header.functions.find(f => f.name === funcName);
                if (func) {
                    return {
                        ...func,
                        header: headerName
                    };
                }
            }
        }
        
        return null;
    }

    // 渲染函数详情
    renderFunctionDetail(funcDetail) {
        const detailSection = document.getElementById('function-detail');
        const detailTitle = document.getElementById('detail-title');
        const detailContent = document.getElementById('detail-content');

        // 更新标题
        detailTitle.textContent = `${funcDetail.name} - ${funcDetail.header}`;

        // 更新内容
        let contentHtml = `
            <div class="function-info">
                <h3>函数签名</h3>
                <pre><code>${funcDetail.signature || funcDetail.name};</code></pre>
            </div>
        `;

        if (funcDetail.description) {
            contentHtml += `
                <div class="function-description">
                    <h3>描述</h3>
                    <p>${funcDetail.description}</p>
                </div>
            `;
        }

        if (funcDetail.parameters) {
            contentHtml += `
                <div class="function-parameters">
                    <h3>参数</h3>
                    <ul>
                        ${funcDetail.parameters.map(param => `
                            <li><strong>${param.name}:</strong> ${param.description}</li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }

        if (funcDetail.returnValue) {
            contentHtml += `
                <div class="function-return">
                    <h3>返回值</h3>
                    <p>${funcDetail.returnValue}</p>
                </div>
            `;
        }

        if (funcDetail.example) {
            contentHtml += `
                <div class="function-example">
                    <h3>示例</h3>
                    <pre><code>${funcDetail.example}</code></pre>
                </div>
            `;
        }

        detailContent.innerHTML = contentHtml;
        detailSection.classList.add('show');

        // 滚动到详情区域
        detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // 隐藏函数详情
    hideFunctionDetail() {
        const detailSection = document.getElementById('function-detail');
        detailSection.classList.remove('show');
        this.currentFunctionDetail = null;
    }
}

// 初始化应用
const app = new CppReferenceApp();

// 工具函数：防抖
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 平滑滚动
function smoothScrollTo(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// 监听导航链接点击
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('nav-link')) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href').substring(1);
        smoothScrollTo(targetId);
    }
});

// 页面加载完成后执行
window.addEventListener('load', () => {
    // 添加页面加载动画
    document.body.classList.add('loaded');
});

// 导出应用实例（供外部使用）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CppReferenceApp;
}