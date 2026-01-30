// 全局变量
let uploadedImages = [];
const maxImages = 10; // 最大上传图片数量
const minImages = 5;  // 最小上传图片数量

// DOM元素
const dropArea = document.getElementById('drop-area');
const fileInput = document.getElementById('file-input');
const imagePreview = document.getElementById('image-preview');
const imageCount = document.getElementById('image-count');
const analyzeButton = document.getElementById('analyze-button');
const resultSection = document.getElementById('result-section');
const analysisResult = document.getElementById('analysis-result');

// 初始化事件监听
function initEventListeners() {
    // 拖拽上传事件
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, unhighlight, false);
    });

    dropArea.addEventListener('drop', handleDrop, false);

    // 文件选择事件
    fileInput.addEventListener('change', handleFileSelect, false);

    // 开始分析按钮事件
    analyzeButton.addEventListener('click', startAnalysis, false);
}

// 阻止默认行为
function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// 高亮拖拽区域
function highlight() {
    dropArea.classList.add('active');
}

// 取消高亮拖拽区域
function unhighlight() {
    dropArea.classList.remove('active');
}

// 处理拖拽上传
function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
}

// 处理文件选择
function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

// 处理上传的文件
function handleFiles(files) {
    const validFiles = Array.from(files).filter(file => {
        return file.type.startsWith('image/');
    });

    if (validFiles.length === 0) {
        alert('请选择图片文件！');
        return;
    }

    // 检查是否超过最大上传数量
    const remainingSlots = maxImages - uploadedImages.length;
    if (validFiles.length > remainingSlots) {
        alert(`最多只能上传${maxImages}张图片，还可上传${remainingSlots}张！`);
        return;
    }

    // 处理每张图片
    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imageUrl = e.target.result;
            uploadedImages.push({
                file: file,
                url: imageUrl
            });
            updateImagePreview();
            updateAnalyzeButtonStatus();
        };
        reader.readAsDataURL(file);
    });
}

// 更新图片预览
function updateImagePreview() {
    imagePreview.innerHTML = '';
    uploadedImages.forEach((image, index) => {
        const imageItem = document.createElement('div');
        imageItem.className = 'image-item';
        imageItem.innerHTML = `
            <img src="${image.url}" alt="上传的图片">
            <button class="remove-image" data-index="${index}">×</button>
        `;
        imagePreview.appendChild(imageItem);
    });

    // 更新图片数量
    imageCount.textContent = uploadedImages.length;

    // 添加删除图片事件监听
    document.querySelectorAll('.remove-image').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            uploadedImages.splice(index, 1);
            updateImagePreview();
            updateAnalyzeButtonStatus();
        });
    });
}

// 更新分析按钮状态
function updateAnalyzeButtonStatus() {
    if (uploadedImages.length >= minImages) {
        analyzeButton.disabled = false;
    } else {
        analyzeButton.disabled = true;
    }
}

// 开始分析
function startAnalysis() {
    if (uploadedImages.length < minImages) {
        alert(`请至少上传${minImages}张图片！`);
        return;
    }

    // 显示加载动画
    analysisResult.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
        </div>
    `;
    resultSection.classList.remove('hidden');

    // 转换图片为base64编码
    const imagePromises = uploadedImages.map(image => {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
            const img = new Image();
            img.onload = function() {
                // 压缩图片
                const maxWidth = 800;
                const maxHeight = 800;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxWidth) {
                        height = height * (maxWidth / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = width * (maxHeight / height);
                        height = maxHeight;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // 转换为base64，质量为0.8
                const base64 = canvas.toDataURL('image/jpeg', 0.8);
                // 移除base64前缀
                const base64WithoutPrefix = base64.split(',')[1];
                resolve(base64WithoutPrefix);
            };
            img.onerror = reject;
            img.src = image.url;
        });
    });

    // 处理所有图片转换完成
    Promise.all(imagePromises)
        .then(imagesBase64 => {
            // 调用API进行分析
            return analyzeImages(imagesBase64);
        })
        .then(result => {
            // 显示分析结果
            displayAnalysisResult(result);
        })
        .catch(error => {
            console.error('分析失败:', error);
            analysisResult.innerHTML = `<p style="color: red;">分析失败，请稍后重试！</p>`;
        });
}

// 调用豆包大模型API进行分析
function analyzeImages(imagesBase64) {
    // 这里需要替换为实际的API调用
    // 由于是模拟环境，我们返回一个模拟的分析结果
    return new Promise((resolve) => {
        // 模拟API调用延迟
        setTimeout(() => {
            const mockResult = {
                analysis: {
                    personality: "从朋友圈可以看出，TA是一个开朗活泼、热爱生活的人，喜欢分享日常点滴，注重生活品质。",
                    interests: "TA喜欢旅行、美食、摄影，经常分享户外活动的照片，对新鲜事物充满好奇心。",
                    lifestyle: "TA的生活比较丰富，有自己的社交圈子，注重个人成长和自我提升。",
                    preferences: "从分享的内容来看，TA可能喜欢有共同兴趣爱好、阳光积极的人。"
                },
                suggestions: {
                    conversationTopics: "可以从TA感兴趣的旅行、美食、摄影等话题入手，分享自己的相关经历。",
                    interactionTips: "多关注TA的朋友圈内容，及时给予积极的评论和互动，展现自己的真诚和兴趣。",
                    datingIdeas: "可以邀请TA一起参加户外活动，如徒步、摄影等，或者尝试新的餐厅，符合TA的兴趣爱好。",
                    personalityMatch: "根据分析，你可以展现自己阳光积极、热爱生活的一面，与TA建立共鸣。"
                }
            };
            resolve(mockResult);
        }, 2000);

        // 实际API调用代码（需要替换为真实的API调用）
        /*
        const apiKey = 'YOUR_API_KEY'; // 这里需要设置为实际的API Key
        const model = 'doubao-seed-1.6-thinking';
        const url = 'https://ark.cn-beijing.volces.com/api/v3/responses';

        return fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                system: "你是一个追求异性的高手，对于青春男女生的心理和外在表现，有非常强的洞察，也有一套很厉害的追求异性的技巧！擅长于输出简短但有效的分析和建议。",
                input: "分析这些朋友圈截图，提取用户的兴趣爱好、性格特点、生活方式等信息，帮助我与TA发展为男女朋友关系",
                extra_body: {
                    images: imagesBase64
                }
            })
        })
        .then(response => response.json())
        .then(data => {
            // 处理API返回的结果
            return data;
        });
        */
    });
}

// 显示分析结果
function displayAnalysisResult(result) {
    // 检查结果格式
    if (!result || (!result.analysis && !result.suggestions)) {
        analysisResult.innerHTML = `<p style="color: red;">分析结果格式错误，请稍后重试！</p>`;
        return;
    }

    // 构建分析结果HTML
    let resultHTML = '';

    // 个人分析部分
    if (result.analysis) {
        resultHTML += `
            <h4>个人分析</h4>
            <p><strong>性格特点：</strong>${result.analysis.personality || '暂无数据'}</p>
            <p><strong>兴趣爱好：</strong>${result.analysis.interests || '暂无数据'}</p>
            <p><strong>生活方式：</strong>${result.analysis.lifestyle || '暂无数据'}</p>
            <p><strong>偏好倾向：</strong>${result.analysis.preferences || '暂无数据'}</p>
        `;
    }

    // 交友建议部分
    if (result.suggestions) {
        resultHTML += `
            <h4>交友建议</h4>
            <p><strong>聊天话题：</strong>${result.suggestions.conversationTopics || '暂无数据'}</p>
            <p><strong>互动技巧：</strong>${result.suggestions.interactionTips || '暂无数据'}</p>
            <p><strong>约会建议：</strong>${result.suggestions.datingIdeas || '暂无数据'}</p>
            <p><strong>性格匹配：</strong>${result.suggestions.personalityMatch || '暂无数据'}</p>
        `;
    }

    // 显示分析结果
    analysisResult.innerHTML = resultHTML;
}

// 更新分析按钮状态
function updateAnalyzeButtonStatus() {
    if (uploadedImages.length >= minImages) {
        analyzeButton.disabled = false;
    } else {
        analyzeButton.disabled = true;
    }
}

// 初始化应用
function initApp() {
    initEventListeners();
    updateAnalyzeButtonStatus();
}

// 启动应用
initApp();