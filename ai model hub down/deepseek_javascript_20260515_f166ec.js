// Data storage
let conversations = [];
let selectedModels = ['gpt-5', 'claude-sonnet-4', 'gemini-2.5-pro', 'deepseek'];
let superFiestaActive = false;
let currentUser = null;
let isOwner = false;
let apiKeys = {};

// Models database
const models = [
    { id: 'gpt-5', name: 'GPT-5', icon: '🎹', color: '#10a37f', desc: 'All-Rounder Explainer' },
    { id: 'claude-sonnet-4', name: 'Claude Sonnet 4', icon: '🎻', color: '#d97757', desc: 'Co-Writing Master' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', icon: '🥁', color: '#4285f4', desc: 'Long Context Master' },
    { id: 'deepseek', name: 'DeepSeek', icon: '🎸', color: '#0066cc', desc: 'Reasoning Specialist' },
    { id: 'perplexity-sonar-pro', name: 'Perplexity', icon: '🎷', color: '#1f3a3f', desc: 'Live Web Researcher' },
    { id: 'grok-4', name: 'Grok 4', icon: '🎺', color: '#000000', desc: 'Creative Powerhouse' }
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    renderModelList();
    renderModelStrip();
    renderTimeline();
    attachEventListeners();
    updateTokenDisplay();
    
    // Check for owner email
    const ownerEmail = localStorage.getItem('ownerEmail');
    if (ownerEmail === 'owner@yourdomain.com') {
        isOwner = true;
        document.getElementById('adminTab').style.display = 'block';
    }
});

// Local storage
function loadFromLocalStorage() {
    const saved = localStorage.getItem('aiModelHub');
    if (saved) {
        const data = JSON.parse(saved);
        conversations = data.conversations || [];
        selectedModels = data.selectedModels || selectedModels;
        superFiestaActive = data.superFiestaActive || false;
        apiKeys = data.apiKeys || {};
    }
}

function saveToLocalStorage() {
    localStorage.setItem('aiModelHub', JSON.stringify({
        conversations,
        selectedModels,
        superFiestaActive,
        apiKeys
    }));
}

// Render models
function renderModelList() {
    const container = document.getElementById('modelList');
    container.innerHTML = models.map(model => `
        <div class="model-card ${selectedModels.includes(model.id) ? 'selected' : ''}" data-model="${model.id}">
            <div class="model-name">${model.icon} ${model.name}</div>
            <div class="model-desc">${model.desc}</div>
        </div>
    `).join('');
    
    document.querySelectorAll('.model-card').forEach(card => {
        card.addEventListener('click', () => {
            const modelId = card.dataset.model;
            if (selectedModels.includes(modelId)) {
                selectedModels = selectedModels.filter(m => m !== modelId);
            } else {
                selectedModels.push(modelId);
            }
            renderModelList();
            renderModelStrip();
            saveToLocalStorage();
        });
    });
}

function renderModelStrip() {
    const container = document.getElementById('modelStrip');
    container.innerHTML = selectedModels.map(modelId => {
        const model = models.find(m => m.id === modelId);
        return `<div class="model-badge" style="background: ${model.color}20; border-left: 3px solid ${model.color};">${model.icon} ${model.name}</div>`;
    }).join('');
}

// Send message
async function sendMessage() {
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    if (!message) return;
    
    // Add user message to chat
    const messagesDiv = document.getElementById('chatMessages');
    const userMsgDiv = document.createElement('div');
    userMsgDiv.className = 'user-message';
    userMsgDiv.innerHTML = `<strong>👤 You:</strong> ${message}`;
    messagesDiv.appendChild(userMsgDiv);
    
    // Show loading
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'responses-grid';
    loadingDiv.innerHTML = '<div style="text-align: center; padding: 40px;">🤖 AI models are thinking...</div>';
    messagesDiv.appendChild(loadingDiv);
    
    input.value = '';
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    
    // Determine which models to use
    let modelsToUse = selectedModels;
    if (superFiestaActive) {
        modelsToUse = superFiestaSelect(message);
        showNotification(`✨ Super Fiesta selected: ${modelsToUse.map(m => models.find(mod => mod.id === m)?.name).join(', ')}`);
    }
    
    // Simulate API calls (in real version, this would call your backend)
    setTimeout(() => {
        const responses = {};
        modelsToUse.forEach(modelId => {
            responses[modelId] = generateMockResponse(message, modelId);
        });
        
        loadingDiv.remove();
        renderResponses(responses, messagesDiv);
        
        // Save conversation
        conversations.unshift({
            id: Date.now(),
            title: message.substring(0, 50),
            date: new Date().toISOString(),
            messages: [{ user: message, responses }]
        });
        saveToLocalStorage();
        renderTimeline();
        updateTokenUsage(calculateTokens(responses));
    }, 1500);
}

function renderResponses(responses, container) {
    const responsesDiv = document.createElement('div');
    responsesDiv.className = 'responses-grid';
    
    for (const [modelId, response] of Object.entries(responses)) {
        const model = models.find(m => m.id === modelId);
        responsesDiv.innerHTML += `
            <div class="response-card" style="border-top-color: ${model?.color || '#666'};" data-model="${modelId}">
                <div class="response-header">
                    <div><span style="font-size: 20px;">${model?.icon}</span> <strong>${model?.name}</strong></div>
                    <div>
                        <button class="solo-btn" onclick="soloMode('${modelId}')">🎵 Solo</button>
                        <button class="mute-btn" onclick="muteResponse(this, '${modelId}')">🔇 Mute</button>
                    </div>
                </div>
                <div style="font-size: 14px; line-height: 1.6;">${response}</div>
            </div>
        `;
    }
    
    container.appendChild(responsesDiv);
    container.scrollTop = container.scrollHeight;
}

// Mock responses (replace with real API calls)
function generateMockResponse(prompt, modelId) {
    const responses = {
        'gpt-5': `🎯 As GPT-5, here's my response to "${prompt}":\n\nI would approach this by first understanding the core requirements. Based on my analysis, here's a structured solution...\n\n[This is a demonstration. In production, this would be a real GPT-5 API response]`,
        'claude-sonnet-4': `📝 Claude Sonnet 4 here! For "${prompt}", I recommend:\n\nLet me break this down step by step. First, consider the context...\n\n[Real Claude API response would appear here with production setup]`,
        'gemini-2.5-pro': `🔍 Gemini 2.5 Pro analyzing "${prompt}":\n\nWith my long context window, I can see the bigger picture. Here's my comprehensive analysis...\n\n[Connect to actual Gemini API for real responses]`,
        'deepseek': `🧮 DeepSeek reasoning about "${prompt}":\n\nStep 1: Parse the query\nStep 2: Identify key components\nStep 3: Apply logical framework\nStep 4: Generate solution\n\n[Real DeepSeek API would provide detailed reasoning]`,
        'perplexity-sonar-pro': `🌐 Perplexity researching "${prompt}":\n\nBased on live web sources and recent data, here's what I found...\n\n[Would include real citations and current information]`,
        'grok-4': `💡 Grok's creative take on "${prompt}":\n\nInteresting question! Here's a unique perspective you might not have considered...\n\n[Real Grok API provides unconventional, creative responses]`
    };
    return responses[modelId] || `Response from ${modelId} about "${prompt}"`;
}

// Super Fiesta intelligence
function superFiestaSelect(prompt) {
    const promptLower = prompt.toLowerCase();
    
    if (promptLower.includes('code') || promptLower.includes('function') || promptLower.includes('debug')) {
        return ['deepseek', 'gpt-5', 'claude-sonnet-4'];
    } else if (promptLower.includes('news') || promptLower.includes('latest') || promptLower.includes('current')) {
        return ['perplexity-sonar-pro', 'gemini-2.5-pro'];
    } else if (promptLower.includes('write') || promptLower.includes('essay') || promptLower.includes('creative')) {
        return ['claude-sonnet-4', 'gpt-5', 'grok-4'];
    } else {
        return ['gpt-5', 'gemini-2.5-pro', 'claude-sonnet-4'];
    }
}

// Features
function soloMode(modelId) {
    const model = models.find(m => m.id === modelId);
    alert(`🎵 Solo Mode: ${model?.name}\n\nOnly showing this model's response. Click "Back to All Models" to return.`);
    
    // In full version, this would hide other responses
}

function muteResponse(btn, modelId) {
    const card = btn.closest('.response-card');
    const isMuted = card.style.opacity === '0.4';
    
    if (isMuted) {
        card.style.opacity = '1';
        btn.textContent = '🔇 Mute';
        btn.innerHTML = '🔇 Mute';
    } else {
        card.style.opacity = '0.4';
        btn.textContent = '🔊 Unmute';
        btn.innerHTML = '🔊 Unmute';
    }
}

function renderTimeline() {
    const container = document.getElementById('timelineList');
    if (conversations.length === 0) {
        container.innerHTML = '<div style="color: #888; text-align: center;">No conversations yet. Start chatting!</div>';
        return;
    }
    
    container.innerHTML = conversations.map(conv => `
        <div class="timeline-item" onclick="loadConversation(${conv.id})">
            <div class="timeline-dot"></div>
            <div class="timeline-date">${new Date(conv.date).toLocaleString()}</div>
            <div style="font-size: 13px;">${conv.title}...</div>
        </div>
    `).join('');
}

function loadConversation(id) {
    const conv = conversations.find(c => c.id === id);
    if (conv && conv.messages) {
        alert(`Loading conversation: ${conv.title}\n\nIn production, this would restore all messages.`);
    }
}

// Token management
let totalTokensUsed = 0;
const tokenLimit = 3000000;

function calculateTokens(responses) {
    let tokens = 0;
    for (const response of Object.values(responses)) {
        tokens += Math.ceil(response.length / 4);
    }
    return tokens;
}

function updateTokenUsage(tokens) {
    totalTokensUsed += tokens;
    updateTokenDisplay();
    saveToLocalStorage();
}

function updateTokenDisplay() {
    const percent = (totalTokensUsed / tokenLimit) * 100;
    document.getElementById('tokenFill').style.width = `${percent}%`;
    document.getElementById('tokensUsed').textContent = totalTokensUsed.toLocaleString();
}

// Games
window.playGame = function(gameType) {
    if (gameType === 'memory') {
        alert('🧠 Memory Game\n\nRemember the sequence: 🔴 🟡 🟢 🔵\n(In production, this would be a full interactive game)');
    } else if (gameType === 'reasoning') {
        alert('🎯 Reasoning Puzzle\n\nIf a doctor gives you 3 pills and tells you to take one every half hour, how long will they last?\n\nAnswer: 1 hour (first pill at 0 min, second at 30 min, third at 60 min)');
    } else if (gameType === 'focus') {
        alert('⚡ Focus Training\n\nFind the number 42 in 10 seconds!\n\n[Interactive game would load here]');
    }
};

// Image generation
window.generateImage = function() {
    const prompt = document.getElementById('imagePrompt').value;
    if (!prompt) {
        alert('Please describe an image');
        return;
    }
    
    const container = document.getElementById('generatedImage');
    container.innerHTML = '<div style="text-align: center;">🎨 Generating image...</div>';
    
    setTimeout(() => {
        container.innerHTML = `
            <div style="background: linear-gradient(135deg, #2a2a2a, #1a1a1a); padding: 20px; border-radius: 12px; margin-top: 15px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 10px;">🖼️</div>
                <div>Generated: "${prompt.substring(0, 50)}"</div>
                <div style="font-size: 12px; color: #888; margin-top: 10px;">[Real image from DALL-E/Stability AI would appear here]</div>
            </div>
        `;
    }, 1500);
};

// Owner API key management
window.showAddApiKey = function() {
    if (!isOwner) {
        alert('Owner access required. Set owner@yourdomain.com as admin.');
        return;
    }
    document.getElementById('apiKeyModal').style.display = 'flex';
};

window.saveApiKey = function() {
    const model = document.getElementById('modelSelect').value;
    const key = document.getElementById('apiKeyInput').value;
    
    if (key) {
        apiKeys[model] = key;
        saveToLocalStorage();
        alert(`API key for ${model} saved!`);
        closeModal();
        renderApiKeysList();
    }
};

window.closeModal = function() {
    document.getElementById('apiKeyModal').style.display = 'none';
};

function renderApiKeysList() {
    const container = document.getElementById('apiKeysList');
    if (Object.keys(apiKeys).length === 0) {
        container.innerHTML = '<div style="color: #888;">No API keys added yet</div>';
        return;
    }
    
    container.innerHTML = Object.entries(apiKeys).map(([model, key]) => `
        <div style="background: #1e1e1e; padding: 10px; border-radius: 8px; margin: 8px 0;">
            <strong>${model}</strong>: ${key.substring(0, 10)}...${key.substring(key.length - 5)}
        </div>
    `).join('');
}

// Google Login
document.getElementById('loginBtn')?.addEventListener('click', () => {
    alert('🔐 Google Login Demo\n\nIn production, this would integrate Google OAuth.\n\nFor demo purposes, you can:\n1. Enter any email\n2. Check "Owner" to access admin panel');
    
    const email = prompt('Enter your email (use owner@yourdomain.com for admin access):');
    if (email) {
        currentUser = { email };
        if (email === 'owner@yourdomain.com') {
            isOwner = true;
            document.getElementById('adminTab').style.display = 'block';
            alert('✅ Logged in as OWNER! You can now add API keys.');
        } else {
            alert(`✅ Logged in as ${email}`);
        }
        document.getElementById('loginBtn').textContent = `👤 ${email.split('@')[0]}`;
    }
});

// Navigation
function attachEventListeners() {
    document.getElementById('superFiestaBtn').addEventListener('click', () => {
        superFiestaActive = !superFiestaActive;
        const btn = document.getElementById('superFiestaBtn');
        btn.textContent = superFiestaActive ? '🚀 Super Fiesta ON ✨' : '🚀 Super Fiesta OFF';
        btn.classList.toggle('active', superFiestaActive);
        saveToLocalStorage();
    });
    
    document.getElementById('sendBtn').addEventListener('click', sendMessage);
    document.getElementById('userInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            const tab = item.dataset.tab;
            document.querySelectorAll('.panel-content').forEach(panel => panel.classList.remove('active'));
            document.getElementById(`${tab}Panel`).classList.add('active');
        });
    });
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #10a37f;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}