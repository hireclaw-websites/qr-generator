/**
 * QRGenerator - Main JavaScript
 * QR Code generation, customization, and download functionality
 */

// DOM Elements
const qrText = document.getElementById('qr-text');
const qrSize = document.getElementById('qr-size');
const qrError = document.getElementById('qr-error');
const qrMargin = document.getElementById('qr-margin');
const qrDark = document.getElementById('qr-dark');
const qrLight = document.getElementById('qr-light');
const generateBtn = document.getElementById('generate-btn');
const qrDisplay = document.getElementById('qr-display');
const downloadOptions = document.getElementById('download-options');
const verifySection = document.getElementById('verify-section');
const downloadPng = document.getElementById('download-png');
const downloadSvg = document.getElementById('download-svg');
const verifyBtn = document.getElementById('verify-btn');

// Value displays
const sizeValue = document.getElementById('size-value');
const marginValue = document.getElementById('margin-value');
const darkValue = document.getElementById('dark-value');
const lightValue = document.getElementById('light-value');

// State
let currentQRCode = null;
let currentQRDataURL = null;
let currentQRSVG = null;

// Initialize
function init() {
    // Update value displays
    qrSize.addEventListener('input', () => {
        sizeValue.textContent = `${qrSize.value}px`;
    });

    qrMargin.addEventListener('input', () => {
        marginValue.textContent = qrMargin.value;
    });

    qrDark.addEventListener('input', () => {
        darkValue.textContent = qrDark.value.toUpperCase();
    });

    qrLight.addEventListener('input', () => {
        lightValue.textContent = qrLight.value.toUpperCase();
    });

    // Generate button
    generateBtn.addEventListener('click', generateQRCode);

    // Download buttons
    downloadPng.addEventListener('click', downloadAsPNG);
    downloadSvg.addEventListener('click', downloadAsSVG);

    // Verify button
    verifyBtn.addEventListener('click', verifyQRCode);

    // Generate on Enter key in textarea (Ctrl/Cmd + Enter)
    qrText.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            generateQRCode();
        }
    });

    // Auto-generate on input (debounced)
    let debounceTimer;
    qrText.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            if (qrText.value.trim()) {
                generateQRCode();
            }
        }, 500);
    });
}

// Generate QR Code
async function generateQRCode() {
    const text = qrText.value.trim();
    
    if (!text) {
        showPlaceholder();
        return;
    }

    // Show loading state
    generateBtn.classList.add('loading');
    generateBtn.disabled = true;

    try {
        const options = {
            width: parseInt(qrSize.value),
            margin: parseInt(qrMargin.value),
            errorCorrectionLevel: qrError.value,
            color: {
                dark: qrDark.value,
                light: qrLight.value
            }
        };

        // Generate canvas
        const canvas = document.createElement('canvas');
        await QRCode.toCanvas(canvas, text, options);
        
        currentQRCode = canvas;
        currentQRDataURL = canvas.toDataURL('image/png');

        // Generate SVG
        const svgString = await QRCode.toString(text, {
            ...options,
            type: 'svg'
        });
        currentQRSVG = svgString;

        // Display QR code
        displayQRCode(canvas);

        // Show download and verify options
        downloadOptions.style.display = 'grid';
        verifySection.style.display = 'block';

    } catch (error) {
        console.error('QR Generation error:', error);
        showError('Failed to generate QR code. Please try again.');
    } finally {
        generateBtn.classList.remove('loading');
        generateBtn.disabled = false;
    }
}

// Display QR Code
function displayQRCode(canvas) {
    qrDisplay.innerHTML = '';
    qrDisplay.classList.add('has-qr');
    
    // Clone canvas for display
    const displayCanvas = document.createElement('canvas');
    displayCanvas.width = canvas.width;
    displayCanvas.height = canvas.height;
    displayCanvas.id = 'qr-canvas';
    
    const ctx = displayCanvas.getContext('2d');
    ctx.drawImage(canvas, 0, 0);
    
    qrDisplay.appendChild(displayCanvas);
}

// Show placeholder
function showPlaceholder() {
    qrDisplay.innerHTML = `
        <div class="placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            <p>Your QR code will appear here</p>
        </div>
    `;
    qrDisplay.classList.remove('has-qr');
    downloadOptions.style.display = 'none';
    verifySection.style.display = 'none';
    currentQRCode = null;
    currentQRDataURL = null;
    currentQRSVG = null;
}

// Show error
function showError(message) {
    qrDisplay.innerHTML = `
        <div class="placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p style="color: #ef4444;">${message}</p>
        </div>
    `;
    qrDisplay.classList.remove('has-qr');
}

// Download as PNG
function downloadAsPNG() {
    if (!currentQRDataURL) return;

    const link = document.createElement('a');
    link.href = currentQRDataURL;
    link.download = `qr-code-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Download as SVG
function downloadAsSVG() {
    if (!currentQRSVG) return;

    const blob = new Blob([currentQRSVG], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `qr-code-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
}

// Verify QR Code
function verifyQRCode() {
    if (!currentQRCode) return;

    // Create a modal or alert with instructions
    const text = qrText.value.trim();
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'verify-modal';
    modal.innerHTML = `
        <div class="verify-modal-content">
            <h3>Verify QR Code</h3>
            <p>Scan this QR code with your phone camera to verify it contains:</p>
            <div class="verify-text">${escapeHtml(text)}</div>
            <button class="btn-primary" onclick="this.closest('.verify-modal').remove()">Close</button>
        </div>
    `;
    
    // Add modal styles
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 1rem;
    `;
    
    const content = modal.querySelector('.verify-modal-content');
    content.style.cssText = `
        background: var(--bg-secondary);
        border: 1px solid var(--border-color);
        border-radius: var(--radius-lg);
        padding: 2rem;
        max-width: 500px;
        width: 100%;
        text-align: center;
    `;
    
    const verifyText = modal.querySelector('.verify-text');
    verifyText.style.cssText = `
        background: var(--bg-tertiary);
        padding: 1rem;
        border-radius: var(--radius-md);
        margin: 1rem 0;
        font-family: monospace;
        word-break: break-all;
        color: var(--accent-primary);
    `;
    
    document.body.appendChild(modal);
    
    // Close on backdrop click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);
