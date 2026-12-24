// Linear Connected Gallery - Modular JavaScript

// Makes the whole node a click target for nodes that have a single link.
// The visible text/image stays as content; an absolutely positioned anchor
// covers the node so the entire box behaves like a button.
function addNodeHitArea(element, link, label) {
  element.classList.add('is-linked');
  const a = document.createElement('a');
  a.className = 'node-hitarea';
  a.href = link;
  if (/^https?:\/\//.test(link)) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  if (label) a.setAttribute('aria-label', label);
  element.appendChild(a);
}

class LinearConnector {
  constructor(config = null) {
    this.svg = document.querySelector('.connections-svg');
    this.nodeContainer = document.querySelector('#node-container');
    this.nodes = [];
    this.lines = [];
    this.isInitialized = false;
    this.resizeTimeout = null;
    this.config = config || window.galleryConfig || null;
    
    this.init();
  }
  
  init() {
    if (!this.svg || !this.nodeContainer) return;
    this.svg.setAttribute('width', window.innerWidth);
    this.svg.setAttribute('height', window.innerHeight);

    const run = () => {
      this._renderTimeout = setTimeout(() => {
        if (this.destroyed) return;
        if (this.config) {
          this.renderNodes();
          this.calculateLayout();
          this.applyLayout();
          this.applyHomeLayout();
          this.createConnections();
        } else {
          this.createConnectionsLegacy();
        }
        this.setupEventListeners();
        this.hideLoadingIndicator();
        this.isInitialized = true;
        console.log('Connected gallery initialized');
      }, 100);
    };

    if (document.readyState === 'complete') run();
    else window.addEventListener('load', run, { once: true });
  }
  
  hideLoadingIndicator() {
    const loadingIndicator = document.querySelector('.loading-indicator');
    if (loadingIndicator) {
      loadingIndicator.style.opacity = '0';
      setTimeout(() => {
        loadingIndicator.style.display = 'none';
      }, 300);
    }
    document.body.classList.add('loaded');
  }
  
  renderNodes() {
    if (!this.config || !this.config.nodes) return;
    
    this.nodeContainer.innerHTML = '';
    this.nodes = [];
    
    this.config.nodes.forEach((nodeData, index) => {
      const nodeId = nodeData.id || `node-${index}`;
      
      let element;
      if (nodeData.type === 'text') {
        element = document.createElement('div');
        element.className = 'text-container node-item';
        if (nodeData.large) element.classList.add('is-large');
        if (nodeData.className) {
          nodeData.className.split(/\s+/).filter(Boolean).forEach(cls => element.classList.add(cls));
        }
        if (!nodeData.link && !nodeData.imageFull) {
          element.setAttribute('tabindex', '0');
          element.setAttribute('role', 'region');
          element.setAttribute('aria-label', nodeData.content);
        }

        // Text nodes may carry an image shown above the label (e.g. a portrait)
        let imageEl = null;
        if (nodeData.image) {
          imageEl = document.createElement('img');
          imageEl.src = nodeData.image;
          imageEl.alt = nodeData.imageAlt || '';
          if (nodeData.imageWidth > 0 && nodeData.imageHeight > 0) {
            imageEl.width = nodeData.imageWidth;
            imageEl.height = nodeData.imageHeight;
          }
          imageEl.loading = 'eager';
          imageEl.decoding = 'async';

          if (nodeData.imageSmall) {
            // <picture>: phones always take the small file; elsewhere srcset picks by DPR
            const picture = document.createElement('picture');
            picture.className = 'node-text-image';
            if (nodeData.imageCompact) picture.classList.add('is-compact');
            const source = document.createElement('source');
            source.media = '(max-width: 767px)';
            source.srcset = nodeData.imageSmall;
            imageEl.srcset = `${nodeData.imageSmall} 500w, ${nodeData.image} 800w`;
            imageEl.sizes = nodeData.imageSizes || '380px';
            picture.appendChild(source);
            picture.appendChild(imageEl);
            imageEl = picture;
          } else {
            imageEl.className = 'node-text-image';
            if (nodeData.imageCompact) imageEl.classList.add('is-compact');
          }
          element.classList.add('has-image');
        }

        let lightboxDialog = null;
        if (imageEl && nodeData.imageFull && window.CarlosLightbox) {
          const openPhoto = document.createElement('button');
          openPhoto.type = 'button';
          openPhoto.className = 'photo-open home-portrait-open';
          openPhoto.setAttribute('aria-label', `Ampliar foto: ${nodeData.imageAlt || nodeData.content}`);

          const lightbox = window.CarlosLightbox.create([{
            src: nodeData.image,
            full: nodeData.imageFull,
            width: nodeData.imageWidth,
            height: nodeData.imageHeight,
            alt: nodeData.imageAlt || nodeData.content
          }]);
          openPhoto.addEventListener('click', () => lightbox.open(0, openPhoto));
          lightboxDialog = lightbox.dialog;

          openPhoto.appendChild(imageEl);
          imageEl = openPhoto;
        }

        if (imageEl) element.appendChild(imageEl);
        if (lightboxDialog) element.appendChild(lightboxDialog);
        const p = document.createElement('p');
        p.className = 'description';
        p.textContent = nodeData.content;
        element.appendChild(p);

        if (nodeData.link) {
          addNodeHitArea(element, nodeData.link, nodeData.content);
        }
        
      } else if (nodeData.type === 'image') {
        element = document.createElement('div');
        element.className = 'image-container node-item';
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'img');
        element.setAttribute('aria-label', nodeData.alt || '');
        
        const img = document.createElement('img');
        img.src = nodeData.src;
        img.alt = nodeData.alt || '';
        img.loading = 'lazy';
        img.decoding = 'async';
        
        element.appendChild(img);

        if (nodeData.link) {
          element.removeAttribute('tabindex');
          element.removeAttribute('role');
          element.removeAttribute('aria-label');
          addNodeHitArea(element, nodeData.link, nodeData.alt || '');
        }
        
      } else if (nodeData.type === 'mixed') {
        element = document.createElement('div');
        element.className = 'mixed-container node-item';
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'region');
        element.setAttribute('aria-label', nodeData.text || '');
        
        const textFirst = nodeData.textPosition === 'top';
        
        if (nodeData.text && textFirst) {
          const lines = nodeData.text.split('\n');
          lines.forEach(line => {
            if (line.trim()) {
              const p = document.createElement('p');
              p.className = 'description mixed-text';
              p.textContent = line;
              p.style.margin = '0 0 5px 0';
              element.appendChild(p);
            }
          });
        }
        
        if (nodeData.image) {
          const imgWrapper = document.createElement('div');
          imgWrapper.className = 'mixed-image';
          const img = document.createElement('img');
          img.src = nodeData.image.src;
          img.alt = nodeData.image.alt || '';
          img.loading = 'lazy';
          img.decoding = 'async';
          imgWrapper.appendChild(img);
          element.appendChild(imgWrapper);
        }
        
        if (nodeData.text && !textFirst) {
          const p = document.createElement('p');
          p.className = 'description mixed-text';
          p.textContent = nodeData.text;
          element.appendChild(p);
        }

        if (nodeData.link) {
          element.removeAttribute('tabindex');
          element.removeAttribute('role');
          element.removeAttribute('aria-label');
          addNodeHitArea(element, nodeData.link, nodeData.text || (nodeData.image && nodeData.image.alt) || '');
        }

      } else if (nodeData.type === 'feature') {
        element = document.createElement('div');
        element.className = 'feature-container node-item';
        if (nodeData.featureClass) {
          nodeData.featureClass.split(/\s+/).filter(Boolean).forEach(cls => element.classList.add(cls));
        }
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'region');
        element.setAttribute('aria-label', nodeData.label || nodeData.content || '');

        if (nodeData.content) {
          const heading = document.createElement('h2');
          heading.className = 'feature-title';
          heading.textContent = nodeData.content;
          element.appendChild(heading);
        }

        const isArticle = element.classList.contains('is-article');

        const renderImages = () => {
          if (!Array.isArray(nodeData.images) || !nodeData.images.length) return;
          const row = document.createElement('div');
          row.className = 'feature-covers';
          nodeData.images.forEach(item => {
            const figure = document.createElement('figure');
            figure.className = 'feature-cover';
            const img = document.createElement('img');
            img.src = item.src;
            img.alt = item.alt || '';
            img.loading = 'lazy';
            img.decoding = 'async';
            if (item.width > 0 && item.height > 0) {
              img.width = item.width;
              img.height = item.height;
            }
            if (item.full) {
              const a = document.createElement('a');
              a.className = 'feature-cover-link';
              a.href = item.full;
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
              a.appendChild(img);
              figure.appendChild(a);
            } else {
              figure.appendChild(img);
            }
            if (item.caption) {
              const caption = document.createElement('figcaption');
              caption.textContent = item.caption;
              figure.appendChild(caption);
            }
            row.appendChild(figure);
          });
          element.appendChild(row);
        };

        // Article layout: title, cover art, text, player, links.
        if (isArticle) renderImages();

        const paragraphs = Array.isArray(nodeData.text) ? nodeData.text : [nodeData.text || ''];
        paragraphs.filter(Boolean).forEach(text => {
          const p = document.createElement('p');
          p.className = 'feature-text';
          p.textContent = text;
          element.appendChild(p);
        });

        if (!isArticle) renderImages();

        if (nodeData.embed && nodeData.embed.type === 'bandcamp') {
          const embedId = nodeData.embed.albumId || nodeData.embed.trackId;
          const embedKind = nodeData.embed.albumId ? 'album' : 'track';
          if (embedId) {
            const wrap = document.createElement('div');
            wrap.className = 'feature-embed';
            const iframe = document.createElement('iframe');
            iframe.src = `https://bandcamp.com/EmbeddedPlayer/${embedKind}=${embedId}/size=small/bgcol=086592/linkcol=ffffff/transparent=true/`;
            iframe.style.border = '0';
            iframe.style.width = '100%';
            iframe.style.height = '42px';
            iframe.setAttribute('seamless', '');
            iframe.setAttribute('loading', 'lazy');
            iframe.title = `${nodeData.content || 'Bandcamp'} — Bandcamp`;
            wrap.appendChild(iframe);
            element.appendChild(wrap);
          }
        }

        if (Array.isArray(nodeData.links) && nodeData.links.length) {
          const linksRow = document.createElement('div');
          linksRow.className = 'feature-links';
          nodeData.links.forEach(linkData => {
            const a = document.createElement('a');
            a.className = 'feature-link';
            a.href = linkData.href;
            a.textContent = linkData.label || linkData.href;
            if (/^https?:\/\//.test(linkData.href)) {
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
            }
            linksRow.appendChild(a);
          });
          element.appendChild(linksRow);
        }

      } else if (nodeData.type === 'embed') {
        element = document.createElement('div');
        element.className = 'embed-container node-item';
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'region');
        element.setAttribute('aria-label', 'Bandcamp player');

        if (nodeData.embedType === 'bandcamp' && nodeData.trackId) {
          const iframe = document.createElement('iframe');
          iframe.style.border = '0';
          iframe.style.width = '100%';
          iframe.style.maxWidth = '100%';
          iframe.style.height = '42px';
          iframe.style.display = 'block';
          iframe.src = `https://bandcamp.com/EmbeddedPlayer/track=${nodeData.trackId}/size=small/bgcol=086592/linkcol=ffffff/transparent=true/`;
          iframe.setAttribute('frameborder', '0');
          iframe.setAttribute('allow', 'autoplay');
          element.appendChild(iframe);
        }
      }
      
      element.id = nodeId;
      element.dataset.index = index;
      element.dataset.type = nodeData.type;
      
      this.nodeContainer.appendChild(element);
      this.nodes.push({
        element,
        data: nodeData,
        index,
        id: nodeId
      });
    });
    
    console.log(`Rendered ${this.nodes.length} nodes`);
  }
  
  calculateLayout() {
    if (!this.config || !this.config.nodes) return;
    
    const nodeCount = this.config.nodes.length;
    const layout = this.config.layout || [];

    // Always keep a generated layout as a fallback. Explicit layouts are used
    // when they fit the current column count (or a layoutTablet is provided).
    this.explicitLayout = layout.length >= nodeCount;
    this.autoLayout = [];

    const screenWidth = window.innerWidth;
    let cols = 3;
    if (screenWidth < 768) cols = 1;
    else if (screenWidth < 1200) cols = 2;
    
    const rowHeight = 2;
    
    for (let i = 0; i < nodeCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      
      let colSpan = 1;
      let rowSpan = 1;
      let alignSelf = 'stretch';
      
      if (cols === 3) {
        if (row === 0) {
          if (i === 0) alignSelf = 'flex-start';
          else if (i === 1) alignSelf = 'center';
          else if (i === 2) alignSelf = 'flex-end';
          else alignSelf = 'center';
        }
      } else if (cols === 2) {
        if (row === 0) {
          if (i === 0) alignSelf = 'flex-start';
          else if (i === 1) alignSelf = 'flex-start';
          else alignSelf = 'center';
        }
      } else {
        alignSelf = 'center';
      }
      
      this.autoLayout.push({
        row: row + 1,
        col: col + 1,
        rowSpan,
        colSpan,
        alignSelf
      });
    }
    
    if (cols === 2 && nodeCount === 3) {
      this.autoLayout[2] = { row: 2, col: 1, rowSpan: 1, colSpan: 2, alignSelf: 'center' };
    }
  }
  
  applyLayout() {
    if (!this.nodes.length) return;
    
    const screenWidth = window.innerWidth;
    let cols = 3;
    if (screenWidth < 768) cols = 1;
    else if (screenWidth < 1200) cols = 2;
    
    this.nodeContainer.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    if (screenWidth < 768) {
      this.nodes.forEach((node, index) => {
        node.element.style.gridRow = 'auto';
        node.element.style.gridColumn = '1';
        node.element.style.justifySelf = 'center';
        node.element.dataset.index = index;
      });
      return;
    }
    
    const config = this.config || {};
    const desktopLayout = Array.isArray(config.layout) && config.layout.length >= this.nodes.length
      ? config.layout
      : null;
    const tabletLayout = Array.isArray(config.layoutTablet) && config.layoutTablet.length >= this.nodes.length
      ? config.layoutTablet
      : null;
    const layoutFitsCols = (layout) => layout.every(item => {
      if (!item) return true;
      if (item.colSpan && item.colSpan >= cols) return true;
      return (item.col + (item.colSpan || 1) - 1) <= cols;
    });

    let activeLayout = null;
    if (cols === 3) {
      activeLayout = desktopLayout;
    } else if (cols === 2) {
      if (tabletLayout) activeLayout = tabletLayout;
      else if (desktopLayout && layoutFitsCols(desktopLayout)) activeLayout = desktopLayout;
    }

    if (activeLayout) {
      this.nodes.forEach((node, index) => {
        const layout = activeLayout[index];
        if (layout) {
          node.element.style.gridRow = layout.row;
          if (layout.colSpan) {
            node.element.style.gridColumn =
              layout.colSpan >= cols ? '1 / -1' : `${layout.col} / span ${layout.colSpan}`;
          } else {
            node.element.style.gridColumn = layout.col;
          }
          node.element.style.alignSelf = layout.alignSelf || 'center';
          node.element.style.justifySelf = 'center';
        }
        node.element.dataset.index = index;
      });
    } else if (this.autoLayout) {
      this.nodes.forEach((node, index) => {
        const layout = this.autoLayout[index];
        if (layout) {
          node.element.style.gridRow = `${layout.row}`;
          node.element.style.gridColumn = `${layout.col}`;
          node.element.style.alignSelf = layout.alignSelf;
          node.element.style.justifySelf = 'center';
        }
        node.element.dataset.index = index;
      });
    } else {
      this.nodes.forEach((node, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        
        node.element.style.gridRow = row + 1;
        node.element.style.gridColumn = col + 1;
        node.element.style.alignSelf = 'center';
        node.element.style.justifySelf = 'center';
        node.element.dataset.index = index;
      });
    }
  }
  
  applyHomeLayout() {
    const body = document.body;
    if (!body || !body.classList.contains('home-layout')) return;

    const find = id => this.nodes.find(n => n.id === id)?.element;
    const photo = find('n0');
    const left = ['n1', 'n3', 'n6'].map(find).filter(Boolean);
    if (!photo || left.length !== 3) return;

    const right = ['n4', 'n5', 'n7'].map(find).filter(Boolean);
    [...left, ...right].forEach(el => { el.style.top = ''; });
    if (window.innerWidth < 768) return;

    const gap = 50;
    const photoTop = photo.offsetTop;
    const photoBottom = photoTop + photo.offsetHeight;

    // Block A: top aligned with the portrait, evenly spaced
    let topA = photoTop;
    left.forEach(el => {
      const currentTop = el.offsetTop;
      el.style.position = 'relative';
      el.style.top = `${Math.round(topA - currentTop)}px`;
      topA += el.offsetHeight + gap;
    });

    // Block B on desktop: bottom aligned with the portrait, evenly spaced
    if (window.innerWidth >= 1200) {
      const totalB = right.reduce((sum, el) => sum + el.offsetHeight, 0) +
        gap * Math.max(0, right.length - 1);
      let topB = photoBottom - totalB;
      right.forEach(el => {
        const currentTop = el.offsetTop;
        el.style.position = 'relative';
        el.style.top = `${Math.round(topB - currentTop)}px`;
        topB += el.offsetHeight + gap;
      });
    }
  }

  findElementById(id) {
    const node = this.nodes.find(n => n.id === id);
    if (node) return node.element;
    return document.getElementById(id) || document.querySelector(id);
  }
  
  createConnections() {
    this.svg.innerHTML = '';
    this.lines = [];
    
    const explicitConnections = this.config && this.config.connections;
    
    if (explicitConnections && explicitConnections.length > 0) {
      explicitConnections.forEach(conn => {
        const fromElement = this.findElementById(conn.from);
        const toElement = this.findElementById(conn.to);
        
        if (fromElement && toElement) {
          const fromNode = this.nodes.find(n => n.id === conn.from);
          const toNode = this.nodes.find(n => n.id === conn.to);
          const fromAnchor = conn.fromAnchor || (fromNode && fromNode.data.lineAnchor) || 'right';
          const toAnchor = conn.toAnchor || (toNode && toNode.data.lineAnchor) || 'left';
          this.createConnectionLine(fromElement, toElement, 'explicit', fromAnchor, toAnchor);
        }
      });
    } else if (this.nodes.length >= 2) {
      this.createAutoConnections();
    }
    
    this.updateAllConnections();
    console.log(`Created ${this.lines.length} connection lines`);
  }
  
  createAutoConnections() {
    const nodeCount = this.nodes.length;
    
    for (let i = 0; i < nodeCount; i += 2) {
      if (i + 1 < nodeCount) {
        const fromNode = this.nodes[i];
        const toNode = this.nodes[i + 1];
        
        const fromEl = fromNode.data.type === 'text' ? fromNode.element : toNode.element;
        const toEl = fromNode.data.type === 'image' ? fromNode.element : toNode.element;
        
        this.createConnectionLine(fromEl, toEl, 'text-image', 'right', 'left');
      }
    }
    
    const imageNodes = this.nodes.filter(n => n.data.type === 'image');
    for (let i = 0; i < imageNodes.length - 1; i++) {
      this.createConnectionLine(imageNodes[i].element, imageNodes[i + 1].element, 'image-image', 'right', 'left');
    }
  }
  
  createConnectionLine(fromElement, toElement, type, fromAnchor = 'right', toAnchor = 'left') {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.classList.add('connection-line');
    line.setAttribute('data-type', type);
    
    this.svg.appendChild(line);
    this.lines.push({
      element: line,
      from: fromElement,
      to: toElement,
      type,
      fromAnchor: fromAnchor,
      toAnchor: toAnchor
    });
  }
  
  getAnchorPoint(element, anchor, svgRect) {
    const rect = element.getBoundingClientRect();
    const x = rect.left - svgRect.left;
    const y = rect.top - svgRect.top;
    
    switch (anchor) {
      case 'left':
        return { x: x, y: y + rect.height / 2 };
      case 'right':
        return { x: x + rect.width, y: y + rect.height / 2 };
      case 'top':
        return { x: x + rect.width / 2, y: y };
      case 'bottom':
        return { x: x + rect.width / 2, y: y + rect.height };
      case 'top-left':
        return { x: x, y: y };
      case 'top-right':
        return { x: x + rect.width, y: y };
      case 'bottom-left':
        return { x: x, y: y + rect.height };
      case 'bottom-right':
        return { x: x + rect.width, y: y + rect.height };
      default:
        return { x: x + rect.width, y: y + rect.height / 2 };
    }
  }
  
  createConnectionsLegacy() {
    const containerGroups = document.querySelectorAll('.container-group');
    
    if (containerGroups.length < 2) {
      console.warn('Not enough container groups found for connections');
      return;
    }
    
    this.svg.innerHTML = '';
    this.lines = [];
    
    containerGroups.forEach((group, groupIndex) => {
      const textContainer = group.querySelector('.text-container');
      const imageContainer = group.querySelector('.image-container');
      
      if (textContainer && imageContainer) {
        const isEvenIndex = groupIndex % 2 === 0;
        const fromContainer = isEvenIndex ? textContainer : imageContainer;
        const toContainer = isEvenIndex ? imageContainer : textContainer;
        
        this.createConnectionLine(fromContainer, toContainer, 'text-image', 'right', 'left');
      }
    });
    
    for (let i = 0; i < containerGroups.length - 1; i++) {
      const currentImage = containerGroups[i].querySelector('.image-container');
      const nextImage = containerGroups[i + 1].querySelector('.image-container');
      
      if (currentImage && nextImage) {
        this.createConnectionLine(currentImage, nextImage, 'image-image', 'right', 'left');
      }
    }
    
    this.updateAllConnections();
  }
  
  updateAllConnections() {
    if (!this.svg || !this.lines.length) return;
    
    const svgRect = this.svg.getBoundingClientRect();
    
    this.lines.forEach(line => {
      const start = this.getAnchorPoint(line.from, line.fromAnchor, svgRect);
      const end = this.getAnchorPoint(line.to, line.toAnchor, svgRect);
      
      // Round to whole pixels so 2px strokes land crisply on the pixel grid
      const pathData = `M ${Math.round(start.x)} ${Math.round(start.y)} L ${Math.round(end.x)} ${Math.round(end.y)}`;
      line.element.setAttribute('d', pathData);
    });
  }
  
  setupEventListeners() {
    // Lines are anchored to element positions, so recompute whenever layout
    // shifts: lazy images finishing loading, fade-in animations ending, or
    // any node/grid resizing.
    const refresh = () => {
      if (this.refreshFrame) return;
      this.refreshFrame = requestAnimationFrame(() => {
        this.refreshFrame = null;
        this.applyHomeLayout();
        this.updateAllConnections();
      });
    };
    this._refresh = refresh;
    
    this.nodeContainer.querySelectorAll('img').forEach(img => {
      if (!img.complete) img.addEventListener('load', refresh, { once: true });
    });
    this.nodeContainer.addEventListener('animationend', refresh);
    
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(refresh);
      observer.observe(this.nodeContainer);
      this.nodes.forEach(node => observer.observe(node.element));
      this._resizeObserver = observer;
    }

    this._onResize = () => {
      if (this.resizeTimeout) {
        clearTimeout(this.resizeTimeout);
      }
      this.resizeTimeout = setTimeout(() => {
        if (this.destroyed) return;
        this.svg.setAttribute('width', window.innerWidth);
        this.svg.setAttribute('height', window.innerHeight);
        this.calculateLayout();
        this.applyLayout();
        this.applyHomeLayout();
        this.updateAllConnections();
      }, 150);
    };
    window.addEventListener('resize', this._onResize);
  }

  destroy() {
    this.destroyed = true;
    if (this._renderTimeout) clearTimeout(this._renderTimeout);
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
    if (this.refreshFrame) cancelAnimationFrame(this.refreshFrame);
    if (this._onResize) window.removeEventListener('resize', this._onResize);
    if (this._resizeObserver) this._resizeObserver.disconnect();
  }
}

// SPA-friendly API: router calls init(config) after swapping page content
// and destroy() before leaving the gallery page.
window.CarlosGallery = {
  instance: null,
  init(config) {
    this.destroy();
    this.instance = new LinearConnector(config || window.galleryConfig || null);
    window.linearConnector = this.instance;
    return this.instance;
  },
  destroy() {
    if (this.instance) {
      this.instance.destroy();
      this.instance = null;
    }
    window.linearConnector = null;
  }
};
