document.addEventListener('DOMContentLoaded', () => {

    // Set Current Year in Footer
    document.getElementById('year').textContent = new Date().getFullYear();

    // Mobile Navigation Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Close nav on link click
    document.querySelectorAll('.nav-links li a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });

    // ----------------------------------------
    // Process Data from data.js
    // ----------------------------------------
    if (typeof siteData !== 'undefined') {

        // Language state
        const langs = ['ur', 'en', 'ru'];
        let currentLangIndex = 0; // Starts at Urdu

        const langToggleBtn = document.getElementById('lang-toggle');

        function renderContent() {
            const lang = langs[currentLangIndex];

            // 1. Update static translations
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (siteData.translations[lang] && siteData.translations[lang][key]) {
                    el.textContent = siteData.translations[lang][key];
                }
            });

            // Update button text to show NEXT language option
            const nextLang = langs[(currentLangIndex + 1) % langs.length];
            let btnText = "English";
            if (nextLang === 'ur') btnText = "اردو";
            if (nextLang === 'ru') btnText = "Roman Urdu";
            langToggleBtn.textContent = btnText;

            // 2. Process News Slider
            const newsContent = document.getElementById('news-content');
            const today = new Date().toISOString().split('T')[0];

            const activeNews = siteData.news.filter(item => {
                if (!item.endDate) return true;
                return item.endDate >= today;
            });

            if (activeNews.length > 0) {
                let newsHtml = '';
                const displayNews = [...activeNews, ...activeNews, ...activeNews];

                displayNews.forEach(item => {
                    const text = item[`text_${lang}`] || item.text_ur;
                    newsHtml += `<span class="news-item">🔸 ${text} 🔸</span>`;
                });
                newsContent.innerHTML = newsHtml;
            } else {
                newsContent.innerHTML = `<span class="news-item">Stay tuned for more updates!</span>`;
            }

            // 3. Process Parent Comments
            const commentsTrack = document.getElementById('testimonial-track');
            commentsTrack.innerHTML = ''; // clear existing

            if (siteData.parentComments && siteData.parentComments.length > 0) {
                siteData.parentComments.forEach(comment => {
                    const name = comment[`name_${lang}`] || comment.name_ur;
                    const text = comment[`text_${lang}`] || comment.text_ur;

                    const div = document.createElement('div');
                    div.className = 'testimonial-card';
                    div.innerHTML = `
                        <div class="quote-icon">"</div>
                        <p class="testimonial-text">${text}</p>
                        <p class="testimonial-author">- ${name}</p>
                    `;
                    commentsTrack.appendChild(div);
                });
            } else {
                commentsTrack.innerHTML = `<div class="testimonial-card"><p>No comments added yet.</p></div>`;
            }
        }

        // Initialize content translations
        renderContent();

        // Initialize testimonial slider once
        initTestimonialSlider();

        // Language toggle click event
        langToggleBtn.addEventListener('click', () => {
            currentLangIndex = (currentLangIndex + 1) % langs.length;

            const track = document.getElementById('testimonial-track');
            track.style.transition = 'none';
            track.style.transform = `translateX(0)`; // reset slider pos visually on lang change

            renderContent();
        });

        // 4. Process Picture Gallery (Static over languages)
        const picGallery = document.getElementById('picture-gallery');
        if (siteData.galleryImages && siteData.galleryImages.length > 0) {
            siteData.galleryImages.forEach(imgSrc => {
                const div = document.createElement('div');
                div.className = 'gallery-item';
                div.innerHTML = `<img src="${imgSrc}" alt="Gallery Image" loading="lazy" onclick="openModal('${imgSrc}')">`;
                picGallery.appendChild(div);
            });
        } else {
            picGallery.innerHTML = `<div class="no-media">No pictures added yet. Add them in data.js</div>`;
        }

        // Process Video Gallery
        const vidGallery = document.getElementById('video-gallery');
        if (siteData.galleryVideos && siteData.galleryVideos.length > 0) {
            siteData.galleryVideos.forEach(vidSrc => {
                const div = document.createElement('div');
                div.className = 'gallery-item';
                div.innerHTML = `
                    <video controls preload="metadata">
                        <source src="${vidSrc}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>`;
                vidGallery.appendChild(div);
            });
        } else {
            vidGallery.innerHTML = `<div class="no-media">No videos added yet. Add them in data.js</div>`;
        }

    } else {
        console.error('siteData is not defined. Make sure data.js is loaded correctly.');
    }
});

// ----------------------------------------
// Functions for Gallery Tabs and Modal
// ----------------------------------------

function switchGallery(type) {
    const picGallery = document.getElementById('picture-gallery');
    const vidGallery = document.getElementById('video-gallery');
    const tabs = document.querySelectorAll('.tab-btn');

    tabs.forEach(tab => tab.classList.remove('active'));

    if (type === 'pictures') {
        picGallery.classList.remove('hidden-gallery');
        vidGallery.classList.add('hidden-gallery');
        tabs[0].classList.add('active');
    } else {
        vidGallery.classList.remove('hidden-gallery');
        picGallery.classList.add('hidden-gallery');
        tabs[1].classList.add('active');
    }
}

function openModal(imgSrc) {
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    modal.style.display = "block";
    modalImg.src = imgSrc;
}

function closeModal() {
    document.getElementById('image-modal').style.display = "none";
}

// Close modal when clicking outside the image
document.getElementById('image-modal').addEventListener('click', function (e) {
    if (e.target === this) {
        closeModal();
    }
});

// ----------------------------------------
// Testimonial Auto Slider Logic
// ----------------------------------------
function initTestimonialSlider() {
    const track = document.getElementById('testimonial-track');
    const cards = document.querySelectorAll('.testimonial-card');

    if (cards.length <= 1) return; // No need to slide if 1 or 0 comments

    let currentIndex = 0;
    setInterval(() => {
        currentIndex++;
        if (currentIndex >= cards.length) {
            currentIndex = 0;
            track.style.transition = 'none'; // quick reset
            track.style.transform = `translateX(0)`;
            // force reflow
            void track.offsetWidth;
            track.style.transition = 'transform 0.5s ease-in-out';
        }
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }, 4000); // Change comment every 4 seconds
}
