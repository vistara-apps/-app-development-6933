// Pinata IPFS service for decentralized storefront hosting
import { apiClient } from './api.js';

class PinataService {
  constructor() {
    this.apiKey = import.meta.env.VITE_PINATA_API_KEY;
    this.secretApiKey = import.meta.env.VITE_PINATA_SECRET_API_KEY;
    this.baseUrl = 'https://api.pinata.cloud';
  }

  /**
   * Pin JSON data to IPFS
   */
  async pinJSONToIPFS(jsonData, metadata = {}) {
    try {
      const response = await apiClient.post('/pinata/pin-json', {
        pinataContent: jsonData,
        pinataMetadata: {
          name: metadata.name || 'XStore Weaver Data',
          keyvalues: {
            type: metadata.type || 'storefront',
            version: metadata.version || '1.0',
            ...metadata.keyvalues,
          },
        },
        pinataOptions: {
          cidVersion: 1,
          wrapWithDirectory: false,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error pinning JSON to IPFS:', error);
      throw error;
    }
  }

  /**
   * Pin file to IPFS
   */
  async pinFileToIPFS(file, metadata = {}) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const pinataMetadata = JSON.stringify({
        name: metadata.name || file.name,
        keyvalues: {
          type: metadata.type || 'file',
          ...metadata.keyvalues,
        },
      });
      
      const pinataOptions = JSON.stringify({
        cidVersion: 1,
        wrapWithDirectory: false,
      });

      formData.append('pinataMetadata', pinataMetadata);
      formData.append('pinataOptions', pinataOptions);

      const response = await apiClient.post('/pinata/pin-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error pinning file to IPFS:', error);
      throw error;
    }
  }

  /**
   * Create and deploy a complete storefront to IPFS
   */
  async deployStorefront(storefrontData) {
    try {
      // Generate storefront HTML/CSS/JS
      const storefrontFiles = await this.generateStorefrontFiles(storefrontData);
      
      // Pin each file to IPFS
      const pinnedFiles = {};
      
      for (const [filename, content] of Object.entries(storefrontFiles)) {
        const file = new Blob([content], { 
          type: this.getContentType(filename) 
        });
        
        const result = await this.pinFileToIPFS(file, {
          name: `${storefrontData.name}-${filename}`,
          type: 'storefront-file',
          keyvalues: {
            storefront_id: storefrontData.id,
            file_type: this.getFileType(filename),
          },
        });
        
        pinnedFiles[filename] = result.IpfsHash;
      }

      // Create manifest file
      const manifest = {
        name: storefrontData.name,
        description: storefrontData.description,
        version: '1.0.0',
        files: pinnedFiles,
        metadata: {
          created_at: new Date().toISOString(),
          storefront_id: storefrontData.id,
          user_id: storefrontData.userId,
        },
      };

      // Pin manifest
      const manifestResult = await this.pinJSONToIPFS(manifest, {
        name: `${storefrontData.name}-manifest`,
        type: 'storefront-manifest',
        keyvalues: {
          storefront_id: storefrontData.id,
        },
      });

      return {
        manifestHash: manifestResult.IpfsHash,
        files: pinnedFiles,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${manifestResult.IpfsHash}`,
        ipfsUrl: `ipfs://${manifestResult.IpfsHash}`,
      };
    } catch (error) {
      console.error('Error deploying storefront to IPFS:', error);
      throw error;
    }
  }

  /**
   * Generate storefront files (HTML, CSS, JS)
   */
  async generateStorefrontFiles(storefrontData) {
    const { name, description, products, theme, user } = storefrontData;

    // Generate HTML
    const html = this.generateStorefrontHTML({
      name,
      description,
      products,
      theme,
      user,
    });

    // Generate CSS
    const css = this.generateStorefrontCSS(theme);

    // Generate JavaScript
    const js = this.generateStorefrontJS({
      products,
      paymentConfig: storefrontData.paymentConfig,
    });

    // Generate manifest.json for PWA
    const manifest = this.generatePWAManifest({
      name,
      description,
      theme,
    });

    return {
      'index.html': html,
      'styles.css': css,
      'script.js': js,
      'manifest.json': JSON.stringify(manifest, null, 2),
    };
  }

  /**
   * Generate storefront HTML
   */
  generateStorefrontHTML({ name, description, products, theme, user }) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${name} - Powered by XStore Weaver</title>
    <meta name="description" content="${description}">
    <link rel="stylesheet" href="styles.css">
    <link rel="manifest" href="manifest.json">
    <meta name="theme-color" content="${theme?.primaryColor || '#1e40af'}">
</head>
<body>
    <header class="header">
        <div class="container">
            <h1 class="store-name">${name}</h1>
            <p class="store-description">${description}</p>
            <div class="creator-info">
                <span>By @${user?.xHandle || 'creator'}</span>
            </div>
        </div>
    </header>

    <main class="main">
        <div class="container">
            <div class="products-grid">
                ${products.map(product => `
                    <div class="product-card" data-product-id="${product.id}">
                        ${product.imageUrl ? `<img src="${product.imageUrl}" alt="${product.title}" class="product-image">` : ''}
                        <div class="product-info">
                            <h3 class="product-title">${product.title}</h3>
                            <p class="product-description">${product.description}</p>
                            <div class="product-price">$${product.price}</div>
                            <button class="buy-button" onclick="initiatePayment('${product.id}')">
                                Buy Now
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    </main>

    <footer class="footer">
        <div class="container">
            <p>Powered by <a href="https://xstore-weaver.com" target="_blank">XStore Weaver</a></p>
        </div>
    </footer>

    <script src="script.js"></script>
</body>
</html>`;
  }

  /**
   * Generate storefront CSS
   */
  generateStorefrontCSS(theme = {}) {
    const {
      primaryColor = '#1e40af',
      secondaryColor = '#64748b',
      backgroundColor = '#f8fafc',
      textColor = '#1e293b',
      fontFamily = 'system-ui, -apple-system, sans-serif',
    } = theme;

    return `
:root {
    --primary-color: ${primaryColor};
    --secondary-color: ${secondaryColor};
    --background-color: ${backgroundColor};
    --text-color: ${textColor};
    --font-family: ${fontFamily};
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: var(--font-family);
    color: var(--text-color);
    background-color: var(--background-color);
    line-height: 1.6;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
}

.header {
    background: white;
    padding: 2rem 0;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    text-align: center;
}

.store-name {
    font-size: 2.5rem;
    font-weight: bold;
    color: var(--primary-color);
    margin-bottom: 0.5rem;
}

.store-description {
    font-size: 1.2rem;
    color: var(--secondary-color);
    margin-bottom: 1rem;
}

.creator-info {
    font-size: 1rem;
    color: var(--secondary-color);
}

.main {
    padding: 3rem 0;
}

.products-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
}

.product-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    transition: transform 0.2s ease;
}

.product-card:hover {
    transform: translateY(-4px);
}

.product-image {
    width: 100%;
    height: 200px;
    object-fit: cover;
}

.product-info {
    padding: 1.5rem;
}

.product-title {
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
}

.product-description {
    color: var(--secondary-color);
    margin-bottom: 1rem;
    line-height: 1.5;
}

.product-price {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--primary-color);
    margin-bottom: 1rem;
}

.buy-button {
    width: 100%;
    background: var(--primary-color);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s ease;
}

.buy-button:hover {
    background: color-mix(in srgb, var(--primary-color) 90%, black);
}

.footer {
    background: var(--text-color);
    color: white;
    padding: 2rem 0;
    text-align: center;
}

.footer a {
    color: var(--primary-color);
    text-decoration: none;
}

@media (max-width: 768px) {
    .store-name {
        font-size: 2rem;
    }
    
    .products-grid {
        grid-template-columns: 1fr;
    }
}
`;
  }

  /**
   * Generate storefront JavaScript
   */
  generateStorefrontJS({ products, paymentConfig }) {
    return `
// XStore Weaver Storefront JavaScript
const PRODUCTS = ${JSON.stringify(products)};
const PAYMENT_CONFIG = ${JSON.stringify(paymentConfig)};

// Initialize payment processing
function initiatePayment(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) {
        alert('Product not found');
        return;
    }

    // Show payment modal or redirect to payment processor
    showPaymentModal(product);
}

function showPaymentModal(product) {
    // Create payment modal
    const modal = document.createElement('div');
    modal.className = 'payment-modal';
    modal.innerHTML = \`
        <div class="modal-content">
            <div class="modal-header">
                <h3>Purchase \${product.title}</h3>
                <button class="close-button" onclick="closePaymentModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="product-summary">
                    <h4>\${product.title}</h4>
                    <p>Price: $\${product.price}</p>
                </div>
                <div class="payment-methods">
                    <button class="payment-button stripe-button" onclick="payWithStripe('\${product.id}')">
                        Pay with Card
                    </button>
                    <button class="payment-button crypto-button" onclick="payWithCrypto('\${product.id}')">
                        Pay with Crypto
                    </button>
                </div>
            </div>
        </div>
    \`;

    document.body.appendChild(modal);
    
    // Add modal styles
    if (!document.getElementById('modal-styles')) {
        const styles = document.createElement('style');
        styles.id = 'modal-styles';
        styles.textContent = \`
            .payment-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
            }
            .modal-content {
                background: white;
                border-radius: 12px;
                max-width: 400px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
            }
            .modal-header {
                padding: 1.5rem;
                border-bottom: 1px solid #e2e8f0;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .close-button {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
            }
            .modal-body {
                padding: 1.5rem;
            }
            .product-summary {
                margin-bottom: 1.5rem;
                padding: 1rem;
                background: #f8fafc;
                border-radius: 8px;
            }
            .payment-methods {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }
            .payment-button {
                padding: 0.75rem 1.5rem;
                border: none;
                border-radius: 8px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            .stripe-button {
                background: #635bff;
                color: white;
            }
            .crypto-button {
                background: #f59e0b;
                color: white;
            }
        \`;
        document.head.appendChild(styles);
    }
}

function closePaymentModal() {
    const modal = document.querySelector('.payment-modal');
    if (modal) {
        modal.remove();
    }
}

function payWithStripe(productId) {
    // Redirect to Stripe payment or integrate Stripe Elements
    const product = PRODUCTS.find(p => p.id === productId);
    const paymentUrl = \`\${PAYMENT_CONFIG.stripePaymentUrl}?product_id=\${productId}&amount=\${product.price}\`;
    window.open(paymentUrl, '_blank');
}

function payWithCrypto(productId) {
    // Redirect to crypto payment or integrate wallet connection
    const product = PRODUCTS.find(p => p.id === productId);
    const paymentUrl = \`\${PAYMENT_CONFIG.cryptoPaymentUrl}?product_id=\${productId}&amount=\${product.price}\`;
    window.open(paymentUrl, '_blank');
}

// Analytics tracking
function trackEvent(eventName, data) {
    // Send analytics data back to XStore Weaver
    if (PAYMENT_CONFIG.analyticsEndpoint) {
        fetch(PAYMENT_CONFIG.analyticsEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                event: eventName,
                data: data,
                timestamp: new Date().toISOString(),
                url: window.location.href,
            }),
        }).catch(console.error);
    }
}

// Track page view
trackEvent('page_view', {
    storefront_id: PAYMENT_CONFIG.storefrontId,
    products_count: PRODUCTS.length,
});

// Track product views
document.addEventListener('DOMContentLoaded', function() {
    const productCards = document.querySelectorAll('.product-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const productId = entry.target.dataset.productId;
                trackEvent('product_view', {
                    product_id: productId,
                    storefront_id: PAYMENT_CONFIG.storefrontId,
                });
            }
        });
    });

    productCards.forEach(card => observer.observe(card));
});
`;
  }

  /**
   * Generate PWA manifest
   */
  generatePWAManifest({ name, description, theme }) {
    return {
      name: name,
      short_name: name.substring(0, 12),
      description: description,
      start_url: '/',
      display: 'standalone',
      background_color: theme?.backgroundColor || '#ffffff',
      theme_color: theme?.primaryColor || '#1e40af',
      icons: [
        {
          src: '/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
        },
      ],
    };
  }

  /**
   * Get content type for file
   */
  getContentType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const types = {
      html: 'text/html',
      css: 'text/css',
      js: 'application/javascript',
      json: 'application/json',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      gif: 'image/gif',
      svg: 'image/svg+xml',
    };
    return types[ext] || 'text/plain';
  }

  /**
   * Get file type category
   */
  getFileType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    if (['html', 'htm'].includes(ext)) return 'html';
    if (['css'].includes(ext)) return 'stylesheet';
    if (['js', 'mjs'].includes(ext)) return 'script';
    if (['json'].includes(ext)) return 'data';
    if (['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(ext)) return 'image';
    return 'other';
  }

  /**
   * Get pinned content from IPFS
   */
  async getPinnedContent(ipfsHash) {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching pinned content:', error);
      throw error;
    }
  }

  /**
   * Update storefront on IPFS
   */
  async updateStorefront(storefrontData, existingHash) {
    try {
      // Unpin old version (optional, to save storage)
      if (existingHash) {
        await this.unpinContent(existingHash);
      }

      // Deploy new version
      return await this.deployStorefront(storefrontData);
    } catch (error) {
      console.error('Error updating storefront:', error);
      throw error;
    }
  }

  /**
   * Unpin content from IPFS
   */
  async unpinContent(ipfsHash) {
    try {
      const response = await apiClient.delete(`/pinata/unpin/${ipfsHash}`);
      return response.data;
    } catch (error) {
      console.error('Error unpinning content:', error);
      throw error;
    }
  }

  /**
   * List pinned content
   */
  async listPinnedContent(filters = {}) {
    try {
      const response = await apiClient.get('/pinata/list', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      console.error('Error listing pinned content:', error);
      throw error;
    }
  }
}

export default new PinataService();
