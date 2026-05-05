# 传奇币 (Legend Coin) - 币圈网站

一个模仿 CR7.life 风格的中文版币圈代币网站，具有真实的钱包连接和交易功能。

## 功能特性

- 🎨 现代化、精美的 UI 设计
- 🔗 支持 Phantom 和 Solflare 钱包连接
- 💱 集成 Jupiter 和 Raydium 交易协议
- 📱 完全响应式设计，支持移动端
- ⏱️ 实时倒计时功能
- 📋 一键复制合约地址

## 文件结构

```
币圈网站/
├── index.html       # 主页面
├── style.css        # 样式文件
├── script.js        # JavaScript 功能
└── README.md        # 说明文档
```

## 如何使用

### 1. 直接打开

在浏览器中直接打开 `index.html` 文件即可预览网站。

### 2. 使用本地服务器

推荐使用本地服务器来运行，以避免跨域问题：

#### 方法一：使用 Python
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### 方法二：使用 Node.js (http-server)
```bash
npm install -g http-server
http-server
```

#### 方法三：使用 VS Code Live Server
安装 Live Server 扩展，右键 `index.html` 选择 "Open with Live Server"

## 功能说明

### 钱包连接
- 点击"连接钱包"按钮
- 选择 Phantom 或 Solflare 钱包
- 确认连接授权

### 购买代币
1. 在输入框中输入 SOL 金额
2. 点击"交换"按钮
3. 会跳转到 Jupiter 进行真实的链上交易

### 合约地址
- 点击顶部或底部的合约地址可以一键复制
- 默认合约地址：`XGbMLzy8r7iJN96huatiyv3VtJ3o1VYjpVzSz7pump`

## 自定义配置

### 修改合约地址
在 `script.js` 中修改：
```javascript
const CONTRACT_ADDRESS = '你的合约地址';
```

### 修改代币信息
在 `index.html` 中修改标题、描述等内容。

### 修改样式
在 `style.css` 中自定义颜色、字体等样式变量：
```css
:root {
    --primary: #FFD700;        /* 主色调 */
    --primary-dark: #FFA500;   /* 深色 */
    --secondary: #1a1a2e;      /* 次要背景 */
    /* ... */
}
```

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- Solana Web3.js (通过 CDN)
- Jupiter/Raydium API

## 注意事项

⚠️ **重要提示：**
- 这是一个社区项目，仅供学习和娱乐使用
- 不是财务建议，请自行研究 (DYOR)
- 请使用真实的合约地址进行交易
- 连接钱包时请小心，只在信任的网站上授权

## 安全建议

1. 不要向任何人透露你的助记词
2. 在进行交易前，仔细检查合约地址
3. 使用小额资金进行测试
4. 确保你的钱包插件是官方版本

## 许可证

MIT License - 自由使用和修改
