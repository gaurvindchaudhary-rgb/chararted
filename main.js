/**
 * ==========================================================================
 * MAIN INTERACTION & DYNAMICS ENGINE - CA KRISHNA CHATURVEDI WEBSITE
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Initialize Scroll Animations
    initScrollReveal();
    
    // Sticky Navbar & Active Section Highlights
    initNavigation();
    
    // Testimonial Carousel
    initTestimonials();
    
    // FAQ Accordion
    initFAQs();
});

/* ==========================================================================
   NAVIGATION & STICKY NAVBAR LOGIC
   ========================================================================== */

function initNavigation() {
    const header = document.querySelector('.navbar-header');
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    
    // Scroll event to trigger glassmorphic navy header transition
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Synchronize active nav indicators on scroll
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });
    
    // Toggle Mobile Navigation Overlay
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('open');
        navMenu.classList.toggle('open');
        
        // Animate the hamburger bars into an X shape
        const bars = mobileToggle.querySelectorAll('.bar');
        if (mobileToggle.classList.contains('open')) {
            bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(-45deg) translate(6px, -7px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });
    
    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('open');
            navMenu.classList.remove('open');
            const bars = mobileToggle.querySelectorAll('.bar');
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        });
    });
}

/* ==========================================================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================================================== */

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const observerOptions = {
        root: null,
        threshold: 0.1, // Trigger when 10% of element is in viewport
        rootMargin: '0px 0px -50px 0px'
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve after showing to retain state
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    revealElements.forEach(el => {
        revealObserver.observe(el);
    });
}

/* ==========================================================================
   TESTIMONIALS SLIDER
   ========================================================================== */

function initTestimonials() {
    const cards = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('prevTestimonial');
    const nextBtn = document.getElementById('nextTestimonial');
    const track = document.getElementById('testimonialTrack');
    
    if (!track || cards.length === 0) return;
    
    let currentIndex = 0;
    
    function updateSlider(index) {
        // Enforce boundary parameters
        if (index < 0) index = cards.length - 1;
        if (index >= cards.length) index = 0;
        
        currentIndex = index;
        
        // Horizontal translation scroll
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        
        // Map active cards class states
        cards.forEach((card, i) => {
            if (i === currentIndex) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
        
        // Map indicator dot states
        dots.forEach((dot, i) => {
            if (i === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    // Next/Prev Buttons listeners
    prevBtn.addEventListener('click', () => {
        updateSlider(currentIndex - 1);
    });
    
    nextBtn.addEventListener('click', () => {
        updateSlider(currentIndex + 1);
    });
    
    // Dot click listeners
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            updateSlider(index);
        });
    });
    
    // Auto rotation every 8 seconds
    let autoRotate = setInterval(() => {
        updateSlider(currentIndex + 1);
    }, 8000);
    
    // Clear auto-rotate on manual action
    const container = document.querySelector('.testimonial-slider-container');
    container.addEventListener('mouseenter', () => clearInterval(autoRotate));
    container.addEventListener('mouseleave', () => {
        autoRotate = setInterval(() => {
            updateSlider(currentIndex + 1);
        }, 8000);
    });
}

/* ==========================================================================
   FAQ ACCORDION
   ========================================================================== */

function initFAQs() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const questionButton = item.querySelector('.faq-question');
        const answerDiv = item.querySelector('.faq-answer');
        
        questionButton.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');
            
            // Close other open accordions
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.maxHeight = '0px';
                }
            });
            
            // Toggle active status
            if (isOpen) {
                item.classList.remove('active');
                answerDiv.style.maxHeight = '0px';
            } else {
                item.classList.add('active');
                // Calculate actual content scrollHeight for smooth physical animation
                answerDiv.style.maxHeight = `${answerDiv.scrollHeight + 20}px`;
            }
        });
    });
}

/* ==========================================================================
   FORM MANAGEMENT & DYNAMIC MODALS ENGINE
   ========================================================================== */

// Indian Mobile Number Validator: Matches 10-digit number starting with 6,7,8,9 (with or without +91 country prefix)
function validateIndianPhone(phone) {
    const cleanPhone = phone.replace(/[\s\-]/g, '');
    const phoneRegex = /^(?:\+91|0)?[6-9]\d{9}$/;
    return phoneRegex.test(cleanPhone);
}

// Standard Email RFC Validator
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Handle Main Contacts Section Form Submission
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = document.getElementById('contactForm');
    const banner = document.getElementById('formStatus');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const service = document.getElementById('contactService').value;
    const message = document.getElementById('contactMessage').value.trim();
    
    // Strict validations
    if (name.length < 3) {
        showBanner(banner, "Please enter a valid name (at least 3 characters).", "error");
        return;
    }
    
    if (!validateIndianPhone(phone)) {
        showBanner(banner, "Please enter a valid 10-digit Indian mobile number (e.g. +91 98765 43210).", "error");
        return;
    }
    
    if (!validateEmail(email)) {
        showBanner(banner, "Please enter a valid email address.", "error");
        return;
    }
    
    // Simulate API Network call
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Sending Security Verification... <i class="fa-solid fa-circle-notch fa-spin"></i>';
    
    setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit Inquiry <i class="fa-solid fa-paper-plane"></i>';
        
        showBanner(banner, `Thank you, ${name}! Your inquiry regarding ${service.replace('-', ' ')} has been encrypted and submitted. CA Krishna Chaturvedi's office will reach out within 12 business hours.`, "success");
        form.reset();
    }, 1500);
}

/**
 * Handle Consultation Modal Form Submission
 */
function handleModalSubmit(e) {
    e.preventDefault();
    
    const form = document.getElementById('modalForm');
    const banner = document.getElementById('modalStatus');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    const name = document.getElementById('modalName').value.trim();
    const phone = document.getElementById('modalPhone').value.trim();
    const email = document.getElementById('modalEmail').value.trim();
    const type = document.getElementById('modalType').value;
    const details = document.getElementById('modalDetails').value.trim();
    const ndaChecked = document.getElementById('modalNDA').checked;
    
    if (name.length < 3) {
        showBanner(banner, "Please enter a valid name.", "error");
        return;
    }
    
    if (!validateIndianPhone(phone)) {
        showBanner(banner, "Please enter a valid 10-digit mobile number.", "error");
        return;
    }
    
    if (!validateEmail(email)) {
        showBanner(banner, "Please enter a valid email.", "error");
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Securing Appointment... <i class="fa-solid fa-circle-notch fa-spin"></i>';
    
    setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Confirm Request Booking <i class="fa-solid fa-calendar-check"></i>';
        
        const ndaMsg = ndaChecked ? "Standard NDA will be issued prior to briefing." : "";
        showBanner(banner, `Consultation slot reserved for ${name}. An executive will contact you to verify documentation. ${ndaMsg}`, "success");
        
        setTimeout(() => {
            closeModal();
            form.reset();
            banner.style.display = 'none';
        }, 3000);
    }, 1500);
}

// Display alert messages smoothly in forms
function showBanner(banner, msg, statusType) {
    banner.innerText = msg;
    banner.className = 'form-status-banner ' + statusType;
    banner.style.display = 'block';
    
    // Auto-scroll inside modal if needed
    if (banner.id === 'modalStatus') {
        const modalBox = document.querySelector('#leadModal .modal-box');
        modalBox.scrollTop = modalBox.scrollHeight;
    }
}

/* ==========================================================================
   MODAL CONTROLLER GATEWAYS
   ========================================================================== */

const leadModal = document.getElementById('leadModal');
const contentModal = document.getElementById('contentModal');

function openModal(mode, param = '') {
    const title = document.getElementById('modalTitle');
    const subtitle = document.getElementById('modalSubtitle');
    const typeInput = document.getElementById('modalType');
    const dynamicField = document.getElementById('modalDynamicField');
    
    // Clear dynamic fields
    dynamicField.style.display = 'none';
    dynamicField.innerHTML = '';
    
    if (mode === 'consultation') {
        title.innerText = 'Request Premium Strategic Consultation';
        subtitle.innerText = 'Engage with our fellow corporate compliance experts. High-priority response guaranteed.';
        typeInput.value = 'consultation';
        
    } else if (mode === 'service') {
        title.innerText = `Inquire: ${param}`;
        subtitle.innerText = `Specify your timeline and scale of corporate operations to receive a direct quote.`;
        typeInput.value = 'service';
        
        // Inject a custom dynamic service scope selector
        dynamicField.style.display = 'block';
        dynamicField.innerHTML = `
            <label for="modalServiceScope">Scale of Business / Operation</label>
            <select id="modalServiceScope" class="form-select">
                <option value="individual">Individual / Salaried Professional</option>
                <option value="startup">Early-stage Startup / Partnership</option>
                <option value="msme">MSME / Mid-sized Private Enterprise</option>
                <option value="large-corp">Large Public Corporate / Conglomerate</option>
            </select>
        `;
        
    } else if (mode === 'calculator-lead') {
        title.innerText = 'Email Me This Financial Estimate';
        subtitle.innerText = 'Receive a comprehensive formatted PDF ledger analysis and direct schedules.';
        typeInput.value = 'calculator-estimate';
        
    } else if (mode === 'legal') {
        openLegalModal(param);
        return;
    }
    
    leadModal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Stop background scrolling
}

function openLegalModal(legalType) {
    const cTitle = document.getElementById('contentModalTitle');
    const cBody = document.getElementById('contentModalBody');
    
    if (legalType === 'Disclaimer') {
        cTitle.innerText = 'ICAI Regulatory Disclaimer';
        cBody.innerHTML = `
            <p><strong>ATTENTION - ICAI GUIDELINES:</strong></p>
            <p>The rules of the Institute of Chartered Accountants of India (ICAI) strictly prohibit Chartered Accountant firms from advertising, soliciting, or promoting their practices. This website is built purely as a resource for informational and digital utility purposes.</p>
            <h4>Scope of Site Content:</h4>
            <ul>
                <li>This portal is intended solely to provide the user with generic tools (e.g. GST calculator, standard tax slab guides) and directory listings of services rendered by Krishna Chaturvedi & Co.</li>
                <li>The contents of this site do not constitute certified legal, financial, or tax-audit advisory services. Visitors must consult practicing counsel before implementing major transactions.</li>
                <li>No formal client-counsel relationship is established by submitting details to contact portals or scheduling consultation brief calls.</li>
            </ul>
            <p>By browsing this web resource, the user acknowledges that they are acting on their own free volition to seek information regarding the practice, and that no solicitation or enticement has taken place.</p>
        `;
    } else if (legalType === 'Privacy Policy') {
        cTitle.innerText = 'Information Systems Security Policy';
        cBody.innerHTML = `
            <p>At Krishna Chaturvedi & Co., protecting direct client ledgers and digital identity is a core mandate of our systems administration.</p>
            <h4>Information We Collect & Process:</h4>
            <p>We collect essential operational details (Name, Contact numbers, email address, transaction amounts) solely to process advisory quotes or calculate provisional tax liabilities. We store absolutely no ledger logins or bank credentials directly in public databases.</p>
            <h4>Security Provisions:</h4>
            <ul>
                <li><strong>Encryption at Rest:</strong> All PAN details, corporate credentials, and contact logs are written to encrypted local server sectors.</li>
                <li><strong>Data Access Control:</strong> Only DISA-certified auditors and assigned project fellows hold tokens to inspect client folders.</li>
                <li><strong>Third-party Shielding:</strong> We sell, rent, or lease zero client identities to advertising or data-mining brokers. All government e-filings occur through encrypted portal APIs.</li>
            </ul>
            <p>For custom security assessments or specific NDA setups, please contact our Information Security Officer at secure@cakrishnachaturvedi.in.</p>
        `;
    } else if (legalType === 'Terms') {
        cTitle.innerText = 'Standard Engagement Terms';
        cBody.innerHTML = `
            <p>These Standard Terms govern all provisional engagements and consultation briefings conducted via this web interface.</p>
            <h4>Briefing Declarations:</h4>
            <ul>
                <li>All schedules, GST extractions, and tax calculations provided by our interactive tools are provisional estimations based on user inputs. They carry zero statutory liability.</li>
                <li>Clients are requested to upload only accurate, reconciled books of accounts. Filing delays arising due to late submission or unreconciled tax databases are the sole responsibility of the client.</li>
                <li>Professional fees are calculated based on ICAI recommended guidelines and the technical complexity of the assignment. Standard retainership mandates a 50% deposit before commencement.</li>
            </ul>
            <p>Detailed master engagement contracts will be executed separately prior to formal audits or representation before regulatory tribunals.</p>
        `;
    }
    
    contentModal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    leadModal.classList.remove('open');
    contentModal.classList.remove('open');
    document.body.style.overflow = 'auto'; // Re-enable background scrolling
}

// Click outside modal overlay to close it
window.addEventListener('click', (e) => {
    if (e.target === leadModal || e.target === contentModal) {
        closeModal();
    }
});
