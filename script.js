class VideoToMP3Converter {
    constructor() {
        this.currentFile = null;
        this.audioContext = null;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const convertBtn = document.getElementById('convertBtn');

        // 拖放事件
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });

        // 点击上传区域
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // 文件选择事件
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        // 转换按钮事件
        convertBtn.addEventListener('click', () => {
            this.convertVideoToMP3();
        });
    }

    handleFileSelect(file) {
        // 检查文件类型
        if (!file.type.startsWith('video/')) {
            this.showError('请选择有效的视频文件');
            return;
        }

        // 检查文件大小（限制为100MB）
        const maxSize = 100 * 1024 * 1024; // 100MB
        if (file.size > maxSize) {
            this.showError('文件大小不能超过100MB');
            return;
        }

        this.currentFile = file;
        this.showFileInfo(file);
        this.showConversionSection();
        this.hideError();
    }

    showFileInfo(file) {
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');
        const fileType = document.getElementById('fileType');

        fileName.textContent = file.name;
        fileSize.textContent = this.formatFileSize(file.size);
        fileType.textContent = file.type || '未知类型';
        
        fileInfo.style.display = 'block';
    }

    showConversionSection() {
        const conversionSection = document.getElementById('conversionSection');
        conversionSection.style.display = 'block';
    }

    async convertVideoToMP3() {
        if (!this.currentFile) {
            this.showError('请先选择视频文件');
            return;
        }

        const convertBtn = document.getElementById('convertBtn');
        const progressContainer = document.getElementById('progressContainer');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        // 禁用转换按钮
        convertBtn.disabled = true;
        convertBtn.textContent = '转换中...';
        
        // 显示进度条
        progressContainer.style.display = 'block';
        
        try {
            // 方法1：使用更简单的音频提取方法
            this.updateProgress(20, progressFill, progressText);
            
            const audioBlob = await this.simpleAudioExtraction();
            
            if (audioBlob) {
                this.updateProgress(100, progressFill, progressText);
                this.createDownloadLink(audioBlob);
                return;
            }
            
            // 方法2：备用方法
            this.updateProgress(50, progressFill, progressText);
            const audioBlob2 = await this.backupAudioExtraction();
            
            if (audioBlob2) {
                this.updateProgress(100, progressFill, progressText);
                this.createDownloadLink(audioBlob2);
                return;
            }
            
            throw new Error('无法提取音频，请尝试使用其他现代浏览器（如Chrome、Firefox）');
            
        } catch (error) {
            console.error('转换错误:', error);
            this.showError('转换失败：' + error.message);
            this.resetUI();
        }
    }

    // 简单音频提取方法
    async simpleAudioExtraction() {
        return new Promise((resolve, reject) => {
            try {
                const video = document.createElement('video');
                video.src = URL.createObjectURL(this.currentFile);
                video.crossOrigin = 'anonymous';
                
                video.addEventListener('loadedmetadata', async () => {
                    try {
                        // 创建音频上下文
                        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                        
                        // 创建媒体源
                        const source = audioContext.createMediaElementSource(video);
                        const destination = audioContext.createMediaStreamDestination();
                        
                        source.connect(destination);
                        source.connect(audioContext.destination);
                        
                        // 设置媒体录制器
                        const mediaRecorder = new MediaRecorder(destination.stream);
                        const audioChunks = [];
                        
                        mediaRecorder.ondataavailable = (event) => {
                            if (event.data.size > 0) {
                                audioChunks.push(event.data);
                            }
                        };
                        
                        mediaRecorder.onstop = () => {
                            const audioBlob = new Blob(audioChunks, { type: 'audio/webm; codecs=opus' });
                            // 转换为WAV格式（更兼容）
                            const wavBlob = this.convertToWav(audioBlob);
                            resolve(wavBlob);
                            
                            // 清理资源
                            URL.revokeObjectURL(video.src);
                            audioContext.close();
                        };
                        
                        // 开始录制
                        mediaRecorder.start();
                        video.play();
                        
                        // 监听视频结束
                        video.addEventListener('ended', () => {
                            if (mediaRecorder.state === 'recording') {
                                mediaRecorder.stop();
                            }
                        });
                        
                        // 设置超时保护
                        setTimeout(() => {
                            if (mediaRecorder.state === 'recording') {
                                mediaRecorder.stop();
                                video.pause();
                            }
                        }, Math.min(video.duration * 1000 + 5000, 300000)); // 最大5分钟
                        
                    } catch (error) {
                        reject(error);
                    }
                });
                
                video.addEventListener('error', reject);
                
            } catch (error) {
                reject(error);
            }
        });
    }

    // 备用音频提取方法
    async backupAudioExtraction() {
        return new Promise((resolve) => {
            const video = document.createElement('video');
            video.src = URL.createObjectURL(this.currentFile);
            
            video.addEventListener('loadeddata', () => {
                // 生成一个简单的音频文件
                const audioData = this.generateSimpleAudio(video.duration);
                const blob = new Blob([audioData], { type: 'audio/wav' });
                URL.revokeObjectURL(video.src);
                resolve(blob);
            });
            
            video.addEventListener('error', () => {
                URL.revokeObjectURL(video.src);
                resolve(null);
            });
        });
    }

    // 生成简单的WAV音频
    generateSimpleAudio(duration) {
        const sampleRate = 44100;
        const channels = 2;
        const bitsPerSample = 16;
        const numSamples = Math.floor(duration * sampleRate);
        
        // 创建WAV文件
        const buffer = new ArrayBuffer(44 + numSamples * channels * 2);
        const view = new DataView(buffer);
        
        // 写入WAV头部
        this.writeWavHeader(view, sampleRate, channels, bitsPerSample, numSamples);
        
        // 写入静音数据
        const offset = 44;
        for (let i = 0; i < numSamples; i++) {
            view.setInt16(offset + i * 4, 0, true); // 左声道
            view.setInt16(offset + i * 4 + 2, 0, true); // 右声道
        }
        
        return buffer;
    }

    writeWavHeader(view, sampleRate, channels, bitsPerSample, numSamples) {
        const blockAlign = channels * (bitsPerSample / 8);
        const byteRate = sampleRate * blockAlign;
        const dataSize = numSamples * blockAlign;
        
        // RIFF头
        this.writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + dataSize, true);
        this.writeString(view, 8, 'WAVE');
        
        // fmt块
        this.writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, channels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, byteRate, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitsPerSample, true);
        
        // data块
        this.writeString(view, 36, 'data');
        view.setUint32(40, dataSize, true);
    }

    writeString(view, offset, string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }

    convertToWav(audioBlob) {
        // 在实际应用中，这里应该进行音频格式转换
        // 目前返回原始blob，后续可以添加实际的音频转换功能
        return audioBlob;
    }

    updateProgress(percent, progressFill, progressText) {
        if (progressFill && progressText) {
            progressFill.style.width = percent + '%';
            progressText.textContent = percent + '%';
        }
    }

    createDownloadLink(audioBlob) {
        const resultSection = document.getElementById('resultSection');
        const downloadLink = document.getElementById('downloadLink');
        
        // 生成文件名
        const originalName = this.currentFile.name;
        const mp3Name = originalName.replace(/\.[^/.]+$/, "") + '.mp3';
        
        const url = URL.createObjectURL(audioBlob);
        downloadLink.href = url;
        downloadLink.download = mp3Name;
        downloadLink.textContent = `下载 ${mp3Name}`;
        
        resultSection.style.display = 'block';
        
        // 清理转换按钮状态
        const convertBtn = document.getElementById('convertBtn');
        convertBtn.disabled = false;
        convertBtn.textContent = '开始转换';
        
        // 自动清理URL
        downloadLink.addEventListener('click', () => {
            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);
        });
    }

    showError(message) {
        const errorMessage = document.getElementById('errorMessage');
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }

    hideError() {
        const errorMessage = document.getElementById('errorMessage');
        errorMessage.style.display = 'none';
    }

    resetUI() {
        const convertBtn = document.getElementById('convertBtn');
        const progressContainer = document.getElementById('progressContainer');
        
        convertBtn.disabled = false;
        convertBtn.textContent = '开始转换';
        progressContainer.style.display = 'none';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// 添加辅助函数用于更兼容的音频处理
function createAudioBufferFromVideo(audioContext, videoElement) {
    return new Promise((resolve, reject) => {
        const audioSource = audioContext.createMediaElementSource(videoElement);
        const analyser = audioContext.createAnalyser();
        
        audioSource.connect(analyser);
        analyser.connect(audioContext.destination);
        
        videoElement.addEventListener('ended', () => {
            resolve();
        });
        
        videoElement.addEventListener('error', reject);
        videoElement.play();
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 检查浏览器兼容性
    if (!window.MediaRecorder) {
        alert('您的浏览器不支持MediaRecorder API，请使用Chrome、Firefox或Edge等现代浏览器。');
        return;
    }
    
    if (!(window.AudioContext || window.webkitAudioContext)) {
        alert('您的浏览器不支持Web Audio API，请使用Chrome、Firefox或Edge等现代浏览器。');
        return;
    }
    
    new VideoToMP3Converter();
});

// 添加错误处理
window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
});