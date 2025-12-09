
const i18n = {
    translations: {},
    currentLang: 'en',

    async loadTranslations(lang) {
        try {
            const response = await fetch(`lang/${lang}.json`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.translations = await response.json();
            this.currentLang = lang;
            this.applyTranslations();
        } catch (error) {
            console.error("Could not load translations:", error);
        }
    },

    applyTranslations() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (this.translations[key]) {
                element.textContent = this.translations[key];
            }
        });
        // Update placeholder texts
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            if (this.translations[key]) {
                element.placeholder = this.translations[key];
            }
        });
        // Update aria-label texts
        document.querySelectorAll('[data-i18n-arialabel]').forEach(element => {
            const key = element.getAttribute('data-i18n-arialabel');
            if (this.translations[key]) {
                element.setAttribute('aria-label', this.translations[key]);
            }
        });
    },

    init() {
        const langSelect = document.getElementById('languageSelect');
        if (langSelect) {
            // Set initial language based on browser or stored preference
            const storedLang = localStorage.getItem('lang') || navigator.language.split('-')[0] || 'en';
            langSelect.value = storedLang;
            this.loadTranslations(storedLang);

            langSelect.addEventListener('change', (event) => {
                const newLang = event.target.value;
                localStorage.setItem('lang', newLang);
                this.loadTranslations(newLang);
            });
        } else {
            // If no language selector, just load default English
            this.loadTranslations('en');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    i18n.init();
});
