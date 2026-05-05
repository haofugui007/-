// 合约地址 - 替换为你的代币合约地址
const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000';

// BSC (币安智能链) RPC
const BSC_RPC = 'https://bsc-dataseed.binance.org/';
const BSC_CHAIN_ID = 56;

// 钱包状态
let walletConnected = false;
let walletAddress = null;
let signer = null;

// DOM 元素
const connectBtn = document.getElementById('connectWallet');
const walletModal = document.getElementById('walletModal');
const closeModalBtn = document.getElementById('closeModal');
const copyCAbtn = document.getElementById('copyCA');
const copyContractBtn = document.getElementById('copyContractBtn');
const caDisplay = document.getElementById('caDisplay');
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const inputAmount = document.getElementById('inputAmount');
const outputAmount = document.getElementById('outputAmount');
const swapBtn = document.getElementById('swapBtn');
const inputBalance = document.getElementById('inputBalance');
const outputBalance = document.getElementById('outputBalance');

// 初始化
function init() {
    updateCADisplay();
    initCountdown();
    initEventListeners();
}

// 更新合约地址显示
function updateCADisplay() {
    if (CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000') {
        const shortAddr = CONTRACT_ADDRESS.slice(0, 6) + '...' + CONTRACT_ADDRESS.slice(-4);
        caDisplay.textContent = shortAddr;
    } else {
        caDisplay.textContent = '请设置合约地址';
    }
}

// 复制功能
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('复制失败:', err);
        return false;
    }
}

// 倒计时
function initCountdown() {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7);

    function updateCountdown() {
        const now = new Date();
        const diff = targetDate - now;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// 事件监听器
function initEventListeners() {
    // 钱包连接按钮
    connectBtn.addEventListener('click', () => {
        if (walletConnected) {
            disconnectWallet();
        } else {
            walletModal.classList.add('active');
        }
    });

    // 关闭弹窗
    closeModalBtn.addEventListener('click', () => {
        walletModal.classList.remove('active');
    });

    // 点击遮罩关闭
    walletModal.addEventListener('click', (e) => {
        if (e.target === walletModal) {
            walletModal.classList.remove('active');
        }
    });

    // OKX 钱包
    const okxWalletBtn = document.getElementById('okxWallet');
    if (okxWalletBtn) {
        okxWalletBtn.addEventListener('click', async () => {
            await connectOKXWallet();
        });
    }

    // MetaMask 钱包
    const phantomWalletBtn = document.getElementById('phantomWallet');
    if (phantomWalletBtn) {
        phantomWalletBtn.textContent = 'MetaMask';
        phantomWalletBtn.addEventListener('click', async () => {
            await connectMetaMask();
        });
    }

    // 复制合约地址
    copyCAbtn.addEventListener('click', async () => {
        const success = await copyToClipboard(CONTRACT_ADDRESS);
        if (success) {
            const originalText = caDisplay.textContent;
            caDisplay.textContent = '已复制!';
            setTimeout(() => {
                updateCADisplay();
            }, 2000);
        }
    });

    copyContractBtn.addEventListener('click', async () => {
        const success = await copyToClipboard(CONTRACT_ADDRESS);
        if (success) {
            copyContractBtn.textContent = '已复制!';
            setTimeout(() => {
                copyContractBtn.textContent = '复制';
            }, 2000);
        }
    });

    // 移动端菜单
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // 输入金额变化
    inputAmount.addEventListener('input', calculateOutput);

    // 交换按钮
    swapBtn.addEventListener('click', performSwap);
}

// 连接 OKX 钱包
async function connectOKXWallet() {
    try {
        // 方法 1: 通过 window.okxwallet
        if (window.okxwallet) {
            try {
                const accounts = await window.okxwallet.request({ method: 'eth_requestAccounts' });
                if (accounts && accounts.length > 0) {
                    walletAddress = accounts[0];
                    walletConnected = true;
                    
                    // 尝试切换到 BSC
                    try {
                        await switchToBSC(window.okxwallet);
                    } catch (e) {
                        console.log('切换网络失败，继续...', e);
                    }
                    
                    walletModal.classList.remove('active');
                    await updateWalletUI();
                    alert('OKX 钱包连接成功!');
                    return;
                }
            } catch (e) {
                console.log('方法 1 失败...', e);
            }
        }
        
        // 方法 2: 通过 window.ethereum
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                if (accounts && accounts.length > 0) {
                    walletAddress = accounts[0];
                    walletConnected = true;
                    
                    // 尝试切换到 BSC
                    try {
                        await switchToBSC(window.ethereum);
                    } catch (e) {
                        console.log('切换网络失败，继续...', e);
                    }
                    
                    walletModal.classList.remove('active');
                    await updateWalletUI();
                    alert('钱包连接成功!');
                    return;
                }
            } catch (e) {
                console.log('方法 2 失败...', e);
            }
        }
        
        // 如果都不行
        alert('未能连接 OKX 钱包。请尝试：\n1. 确保已安装 OKX 钱包插件\n2. 点击浏览器右上角的 OKX 钱包图标激活\n3. 刷新页面后重试\n\n下载地址：https://www.okx.com/web3');
        window.open('https://www.okx.com/web3', '_blank');
        
    } catch (err) {
        console.error('连接钱包失败:', err);
        alert('连接钱包失败: ' + (err.message || '未知错误'));
    }
}

// 连接 MetaMask
async function connectMetaMask() {
    try {
        if (window.ethereum) {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            if (accounts && accounts.length > 0) {
                walletAddress = accounts[0];
                walletConnected = true;
                
                // 尝试切换到 BSC
                try {
                    await switchToBSC(window.ethereum);
                } catch (e) {
                    console.log('切换网络失败，继续...', e);
                }
                
                walletModal.classList.remove('active');
                await updateWalletUI();
                alert('MetaMask 连接成功!');
                return;
            }
        } else {
            alert('请先安装 MetaMask 插件');
            window.open('https://metamask.io/download/', '_blank');
        }
    } catch (err) {
        console.error('连接钱包失败:', err);
        alert('连接钱包失败: ' + (err.message || '未知错误'));
    }
}

// 切换到 BSC 网络
async function switchToBSC(provider) {
    try {
        await provider.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x38' }], // BSC 主网
        });
    } catch (switchError) {
        if (switchError.code === 4902) {
            try {
                await provider.request({
                    method: 'wallet_addEthereumChain',
                    params: [{
                        chainId: '0x38',
                        chainName: 'BNB Smart Chain',
                        nativeCurrency: {
                            name: 'BNB',
                            symbol: 'BNB',
                            decimals: 18
                        },
                        rpcUrls: [BSC_RPC],
                        blockExplorerUrls: ['https://bscscan.com/']
                    }]
                });
            } catch (addError) {
                console.error('添加网络失败:', addError);
            }
        } else {
            console.error('切换网络失败:', switchError);
        }
    }
}

// 断开钱包连接
function disconnectWallet() {
    walletConnected = false;
    walletAddress = null;
    signer = null;
    updateWalletUI();
}

// 更新钱包 UI
async function updateWalletUI() {
    if (walletConnected && walletAddress) {
        const shortAddr = walletAddress.slice(0, 6) + '...' + walletAddress.slice(-4);
        connectBtn.textContent = shortAddr;
        swapBtn.disabled = false;
        swapBtn.textContent = '交换';
        
        // 显示加载状态
        inputBalance.textContent = '余额: 加载中...';
        outputBalance.textContent = '余额: 加载中...';
        
        // 获取并显示余额
        await fetchBalances();
    } else {
        connectBtn.textContent = '连接钱包';
        swapBtn.disabled = true;
        swapBtn.textContent = '请先连接钱包';
        inputBalance.textContent = '余额: --';
        outputBalance.textContent = '余额: --';
    }
}

// 获取钱包余额
async function fetchBalances() {
    try {
        if (!walletAddress) return;
        
        const provider = new ethers.providers.JsonRpcProvider(BSC_RPC);
        
        // 获取 BNB 余额
        const balance = await provider.getBalance(walletAddress);
        const bnbAmount = ethers.utils.formatEther(balance);
        inputBalance.textContent = `余额: ${parseFloat(bnbAmount).toFixed(4)} BNB`;
        
        // 尝试获取代币余额（如果有合约地址）
        if (CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000') {
            try {
                const erc20Abi = [
                    {
                        "constant": true,
                        "inputs": [{ "name": "_owner", "type": "address" }],
                        "name": "balanceOf",
                        "outputs": [{ "name": "balance", "type": "uint256" }],
                        "payable": false,
                        "stateMutability": "view",
                        "type": "function"
                    },
                    {
                        "constant": true,
                        "inputs": [],
                        "name": "decimals",
                        "outputs": [{ "name": "", "type": "uint8" }],
                        "payable": false,
                        "stateMutability": "view",
                        "type": "function"
                    }
                ];
                
                const tokenContract = new ethers.Contract(CONTRACT_ADDRESS, erc20Abi, provider);
                const decimals = await tokenContract.decimals();
                const tokenBalance = await tokenContract.balanceOf(walletAddress);
                const formattedBalance = ethers.utils.formatUnits(tokenBalance, decimals);
                
                outputBalance.textContent = `余额: ${parseFloat(formattedBalance).toFixed(4)} 传奇币`;
            } catch (tokenErr) {
                console.log('获取代币余额失败:', tokenErr);
                outputBalance.textContent = '余额: 0 传奇币';
            }
        } else {
            outputBalance.textContent = '余额: -- (请设置合约地址)';
        }
        
    } catch (err) {
        console.error('获取余额失败:', err);
        inputBalance.textContent = '余额: -- (获取失败)';
        outputBalance.textContent = '余额: --';
    }
}

// 刷新余额
async function refreshBalances() {
    if (!walletConnected) {
        alert('请先连接钱包');
        return;
    }
    
    inputBalance.textContent = '余额: 刷新中...';
    outputBalance.textContent = '余额: 刷新中...';
    
    await fetchBalances();
    
    alert('余额已刷新!');
}

// 计算输出金额（模拟）
function calculateOutput() {
    const inputVal = parseFloat(inputAmount.value) || 0;
    const exchangeRate = 100000; // 模拟汇率
    const outputVal = inputVal * exchangeRate;
    outputAmount.value = outputVal.toFixed(2);
}

// 执行交换
async function performSwap() {
    if (!walletConnected) {
        alert('请先连接钱包');
        return;
    }
    
    const amount = inputAmount.value;
    if (!amount || amount <= 0) {
        alert('请输入有效的金额');
        return;
    }
    
    if (confirm(`确认交换 ${amount} BNB 为传奇币?\n\n注意: 这将跳转到 PancakeSwap 进行实际交易`)) {
        const pancakeUrl = `https://pancakeswap.finance/swap?outputCurrency=${CONTRACT_ADDRESS}`;
        window.open(pancakeUrl, '_blank');
    }
}

// 平滑滚动
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            navMenu.classList.remove('active');
        }
    });
});

// 初始化
init();
