# 视频转MP3转换器

一个基于Web的简单视频转MP3转换工具，支持在浏览器中直接完成视频到音频的转换。

## 功能特点

- 🎵 支持常见视频格式（MP4、AVI、MOV、WMV等）
- 📁 拖拽上传和文件选择两种方式
- 🔄 实时转换进度显示
- 💾 直接下载转换后的音频文件
- 🛡️ 完全在浏览器端完成，不上传文件到服务器
- 📱 响应式设计，支持移动设备

## 使用方法

1. 打开 `index.html` 文件
2. 拖拽视频文件到上传区域，或点击"选择文件"按钮
3. 点击"开始转换"按钮
4. 等待转换完成（转换时间取决于视频长度）
5. 点击"下载MP3文件"获取转换后的音频

## 浏览器兼容性

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Edge 79+
- ❌ Safari（部分功能可能受限）
- ❌ Internet Explorer（不支持）

## 技术实现

- **前端**: HTML5、CSS3、JavaScript（ES6+）
- **音频处理**: Web Audio API、MediaRecorder API
- **文件处理**: File API、Blob API

## 注意事项

1. **文件大小限制**: 最大支持100MB的视频文件
2. **转换时间**: 转换时间与视频时长成正比
3. **音频质量**: 转换后的音频质量取决于原始视频的音质
4. **浏览器要求**: 需要使用现代浏览器以获得最佳体验

## 开发说明

项目采用原生JavaScript实现，无需额外的依赖库。核心转换逻辑位于 `script.js` 文件中。

### 核心类说明

- `VideoToMP3Converter`: 主要的转换器类
  - `simpleAudioExtraction()`: 使用Web Audio API提取音频
  - `backupAudioExtraction()`: 备用音频提取方法
  - `generateSimpleAudio()`: 生成模拟音频数据

### 文件结构

```
Vidiotomp3/
├── index.html          # 主页面
├── style.css           # 样式文件
├── script.js           # 主要逻辑
├── backup-converter.js # 备用转换器
└── README.md           # 说明文档
```

## 未来改进

- [ ] 添加更多音频格式支持
- [ ] 实现音频质量选择
- [ ] 添加批量转换功能
- [ ] 优化转换效率
- [ ] 添加服务端转换选项

## 许可证

MIT License