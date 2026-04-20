// TED Talks Learning Library
class LearnflixLibrary {
  constructor() {
    this.talks = [];
    this.filteredTalks = [];
    this.currentFilter = 'All';
    this.searchQuery = '';
    this.categories = [];
    this.init();
  }

  async init() {
    await this.loadTalks();
    this.setupEventListeners();
    this.extractCategories();
    this.render();
  }

  async loadTalks() {
    try {
      const response = await fetch('data.json');
      const data = await response.json();
      this.talks = data.talks;
      this.filteredTalks = [...this.talks];
    } catch (error) {
      console.error('Error loading talks:', error);
      // Fallback if JSON isn't available
      this.loadSampleTalks();
    }
  }

  loadSampleTalks() {
    // Fallback data if JSON fails to load
    this.talks = [
      {
        id: 1,
        title: "The Power of Introverts",
        speaker: "Susan Cain",
        category: "Psychology",
        duration: "19:03",
        views: "27M",
        description: "In a world that can't stop talking, introverts have lost their voice.",
        year: 2012,
        tags: ["personality", "introversion"],
        youtubeId: "c0KYU2j0TM4"
      }
    ];
    this.filteredTalks = [...this.talks];
  }

  extractCategories() {
    const cats = new Set(this.talks.map(talk => talk.category));
    this.categories = Array.from(cats).sort();
  }

  setupEventListeners() {
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');

    if (searchBtn) {
      searchBtn.addEventListener('click', () => this.search());
    }

    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.search();
      });

      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        if (this.searchQuery === '') {
          this.applyFilter(this.currentFilter);
        }
      });
    }
  }

  search() {
    const query = this.searchQuery.toLowerCase();
    if (!query) {
      this.applyFilter(this.currentFilter);
      return;
    }

    this.filteredTalks = this.talks.filter(talk =>
      talk.title.toLowerCase().includes(query) ||
      talk.speaker.toLowerCase().includes(query) ||
      talk.description.toLowerCase().includes(query) ||
      (talk.tags && talk.tags.some(tag => tag.toLowerCase().includes(query)))
    );

    this.render();
  }

  applyFilter(category) {
    this.currentFilter = category;
    this.searchQuery = '';
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';

    if (category === 'All') {
      this.filteredTalks = [...this.talks];
    } else {
      this.filteredTalks = this.talks.filter(talk => talk.category === category);
    }

    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.textContent.trim() === category) {
        btn.classList.add('active');
      }
    });

    this.render();
  }

  render() {
    this.renderFilters();
    this.renderContent();
  }

  renderFilters() {
    const filterContainer = document.querySelector('.filter-container');
    if (!filterContainer) return;

    // Check if filters are already rendered
    if (filterContainer.children.length > 0) return;

    const allBtn = document.createElement('button');
    allBtn.className = 'filter-btn active';
    allBtn.textContent = 'All';
    allBtn.addEventListener('click', () => this.applyFilter('All'));
    filterContainer.appendChild(allBtn);

    this.categories.forEach(category => {
      const btn = document.createElement('button');
      btn.className = 'filter-btn';
      btn.textContent = category;
      btn.addEventListener('click', () => this.applyFilter(category));
      filterContainer.appendChild(btn);
    });
  }

  renderContent() {
    const mainContent = document.querySelector('.main-content');
    if (!mainContent) return;

    mainContent.innerHTML = '';

    if (this.filteredTalks.length === 0) {
      mainContent.innerHTML = `
        <div class="no-results">
          <div class="no-results-icon">🔍</div>
          <h2>No TED Talks found</h2>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      `;
      return;
    }

    // Group by category
    const grouped = this.groupByCategory();

    Object.entries(grouped).forEach(([category, talks]) => {
      const section = document.createElement('div');
      section.className = 'category-section';
      section.innerHTML = `
        <h2 class="category-title">
          ${category}
          <span class="category-count">${talks.length} talks</span>
        </h2>
        <div class="talks-grid" id="grid-${category}"></div>
      `;

      const grid = section.querySelector('.talks-grid');
      talks.forEach(talk => {
        grid.appendChild(this.createTalkCard(talk));
      });

      mainContent.appendChild(section);
    });
  }

  groupByCategory() {
    const grouped = {};
    this.filteredTalks.forEach(talk => {
      if (!grouped[talk.category]) {
        grouped[talk.category] = [];
      }
      grouped[talk.category].push(talk);
    });
    return grouped;
  }

  createTalkCard(talk) {
    const card = document.createElement('div');
    card.className = 'talk-card';
    card.innerHTML = `
      <div style="position: relative;">
        <img src="${talk.image || 'https://via.placeholder.com/400x225'}" alt="${talk.title}" class="talk-image" />
        <div class="talk-image-overlay">
          <div class="play-icon">▶</div>
        </div>
      </div>
      <div class="talk-content">
        <div class="talk-meta">
          <span class="talk-badge">TED</span>
          <span class="talk-badge">${talk.category}</span>
        </div>
        <h3 class="talk-title">${this.truncate(talk.title, 80)}</h3>
        <p class="talk-speaker">${talk.speaker}</p>
        <p class="talk-description">${talk.description}</p>
        <div class="talk-footer">
          <span>⏱️ ${talk.duration}</span>
          <span>📅 ${talk.year}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => this.openModal(talk));
    return card;
  }

  openModal(talk) {
    const modal = document.getElementById('videoModal');
    if (!modal) return;

    document.getElementById('modalImage').src = talk.image || 'https://via.placeholder.com/400x225';
    document.getElementById('modalTitle').textContent = talk.title;
    document.getElementById('modalSpeaker').textContent = talk.speaker;
    document.getElementById('modalDescription').textContent = talk.description;
    document.getElementById('modalCategory').textContent = talk.category;
    document.getElementById('modalYear').textContent = `Year: ${talk.year}`;
    document.getElementById('modalDuration').textContent = `Duration: ${talk.duration}`;

    const youtubeUrl = `https://www.youtube.com/watch?v=${talk.youtubeId}`;
    const modalLink = document.getElementById('modalLink');
    modalLink.href = youtubeUrl;
    modalLink.textContent = 'Watch on YouTube →';

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    const modal = document.getElementById('videoModal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = 'auto';
    }
  }

  truncate(text, length) {
    return text.length > length ? text.substring(0, length) + '...' : text;
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const library = new LearnflixLibrary();

  // Handle modal close
  const modal = document.getElementById('videoModal');
  const closeBtn = document.querySelector('.close');

  if (closeBtn) {
    closeBtn.addEventListener('click', () => library.closeModal());
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        library.closeModal();
      }
    });
  }

  // ESC key to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      library.closeModal();
    }
  });
});
