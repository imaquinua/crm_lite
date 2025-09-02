// Configuration
const CONFIG = {
    whatsappNumber: '34900123456', // Replace with actual WhatsApp number
    formEndpoint: 'https://your-form-endpoint.com/submit', // Replace with actual form endpoint
    ga4PropertyId: 'G-XXXXXXXXXX' // Replace with actual GA4 ID if needed
};

// Utility functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Smooth scroll to form
function scrollToForm() {
    const form = $('#contact-form');
    if (form) {
        form.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // Focus on first input after scroll
        setTimeout(() => {
            const firstInput = form.querySelector('input[name="name"]');
            if (firstInput) {
                firstInput.focus();
            }
        }, 800);
    }
}

// WhatsApp integration
function generateWhatsAppURL(message = '') {
    const baseMessage = message || `Hola! Me interesa CRM Lite para mi establecimiento. ¿Podrían darme más información sobre cómo puede ayudarme a fidelizar clientes?`;
    const encodedMessage = encodeURIComponent(baseMessage);
    return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodedMessage}`;
}

function setupWhatsAppButtons() {
    const whatsappButtons = $$('.btn-whatsapp, .whatsapp-option, #whatsapp-btn, #whatsapp-main');
    
    whatsappButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get form data if available to personalize WhatsApp message
            let personalizedMessage = '';
            const form = $('#contact-form-element');
            
            if (form) {
                const formData = new FormData(form);
                const name = formData.get('name');
                const businessName = formData.get('businessName');
                const businessType = formData.get('businessType');
                
                if (name || businessName) {
                    personalizedMessage = `Hola! Soy ${name || 'un interesado'}`;
                    if (businessName) {
                        personalizedMessage += ` de ${businessName}`;
                    }
                    if (businessType) {
                        personalizedMessage += ` (${businessType})`;
                    }
                    personalizedMessage += `. Me interesa CRM Lite para mi establecimiento. ¿Podrían darme más información sobre cómo puede ayudarme a fidelizar clientes?`;
                }
            }
            
            const whatsappURL = generateWhatsAppURL(personalizedMessage);
            window.open(whatsappURL, '_blank');
            
            // Track WhatsApp click
            trackEvent('whatsapp_click', {
                button_location: this.id || 'unknown',
                personalized: personalizedMessage ? 'yes' : 'no'
            });
        });
    });
}

// Form handling
function setupContactForm() {
    const form = $('#contact-form-element');
    if (!form) return;
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitButton = form.querySelector('.form-submit');
        const buttonText = submitButton.querySelector('.btn-text');
        const buttonLoading = submitButton.querySelector('.btn-loading');
        
        // Validation
        if (!validateForm(form)) {
            showFormMessage('Por favor, completa todos los campos requeridos.', 'error');
            return;
        }
        
        // Show loading state
        submitButton.classList.add('loading');
        submitButton.disabled = true;
        
        try {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Track form submission attempt
            trackEvent('form_submit_attempt', {
                business_type: data.businessType,
                revenue_range: data.monthlyRevenue
            });
            
            // Submit form
            const success = await submitForm(data);
            
            if (success) {
                showFormMessage('¡Perfecto! Recibirás tu análisis personalizado en las próximas 24 horas. También puedes contactarnos por WhatsApp para una respuesta inmediata.', 'success');
                form.reset();
                
                // Track successful submission
                trackEvent('form_submit_success', {
                    business_type: data.businessType,
                    revenue_range: data.monthlyRevenue
                });
                
                // Offer WhatsApp follow-up
                setTimeout(() => {
                    if (confirm('¿Te gustaría recibir una respuesta inmediata por WhatsApp?')) {
                        const personalizedMessage = `Hola! Acabo de enviar el formulario de CRM Lite. Soy ${data.name} de ${data.businessName || 'mi establecimiento'} (${data.businessType || 'hostelería'}). Me gustaría recibir más información inmediatamente.`;
                        window.open(generateWhatsAppURL(personalizedMessage), '_blank');
                    }
                }, 2000);
                
            } else {
                throw new Error('Error al enviar el formulario');
            }
            
        } catch (error) {
            console.error('Form submission error:', error);
            showFormMessage('Hubo un problema al enviar el formulario. Por favor, inténtalo de nuevo o contáctanos por WhatsApp.', 'error');
            
            // Track form error
            trackEvent('form_submit_error', {
                error_message: error.message
            });
            
        } finally {
            // Reset loading state
            submitButton.classList.remove('loading');
            submitButton.disabled = false;
        }
    });
}

// Form validation
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#e74c3c';
            isValid = false;
        } else {
            field.style.borderColor = '#e9ecef';
        }
    });
    
    // Email validation
    const emailField = form.querySelector('input[type="email"]');
    if (emailField && emailField.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value)) {
            emailField.style.borderColor = '#e74c3c';
            isValid = false;
        }
    }
    
    // Phone validation (basic)
    const phoneField = form.querySelector('input[type="tel"]');
    if (phoneField && phoneField.value) {
        const phoneRegex = /^[+]?[\d\s\-\(\)]{9,}$/;
        if (!phoneRegex.test(phoneField.value)) {
            phoneField.style.borderColor = '#e74c3c';
            isValid = false;
        }
    }
    
    return isValid;
}

// Submit form to backend
async function submitForm(data) {
    try {
        // For demo purposes, we'll simulate a successful submission
        // In production, replace this with actual API call
        
        if (CONFIG.formEndpoint && CONFIG.formEndpoint !== 'https://your-form-endpoint.com/submit') {
            const response = await fetch(CONFIG.formEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...data,
                    timestamp: new Date().toISOString(),
                    source: 'crm_lite_landing',
                    utm_source: getUrlParameter('utm_source'),
                    utm_medium: getUrlParameter('utm_medium'),
                    utm_campaign: getUrlParameter('utm_campaign')
                })
            });
            
            return response.ok;
        } else {
            // Simulate API call for demo
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Log form data for demo purposes
            console.log('Form submission (demo mode):', {
                ...data,
                timestamp: new Date().toISOString(),
                source: 'crm_lite_landing'
            });
            
            return true;
        }
        
    } catch (error) {
        console.error('Submit error:', error);
        return false;
    }
}

// Show form messages
function showFormMessage(message, type) {
    // Remove existing messages
    const existingMessages = $$('.form-success, .form-error');
    existingMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'form-success' : 'form-error';
    messageDiv.textContent = message;
    messageDiv.style.display = 'block';
    
    const form = $('#contact-form-element');
    form.appendChild(messageDiv);
    
    // Scroll to message
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Auto-hide error messages after 5 seconds
    if (type === 'error') {
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }
}

// Analytics and tracking
function trackEvent(eventName, parameters = {}) {
    try {
        // Google Analytics 4
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, parameters);
        }
        
        // Facebook Pixel
        if (typeof fbq !== 'undefined') {
            fbq('track', eventName, parameters);
        }
        
        // Console log for debugging
        console.log('Event tracked:', eventName, parameters);
        
    } catch (error) {
        console.error('Tracking error:', error);
    }
}

// URL parameter helper
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Intersection Observer for animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animatedElements = $$('.problem-card, .methodology-step, .feature-card, .testimonial-card, .metric-card');
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Dashboard preview interaction
function setupDashboardPreview() {
    const preview = $('.dashboard-preview');
    if (!preview) return;
    
    // Add hover effect data
    const metrics = preview.querySelectorAll('.metric-value');
    const originalValues = Array.from(metrics).map(metric => metric.textContent);
    
    preview.addEventListener('mouseenter', () => {
        metrics.forEach((metric, index) => {
            setTimeout(() => {
                if (metric.textContent.includes('€')) {
                    const currentValue = parseInt(metric.textContent.replace(/[€,]/g, ''));
                    const newValue = Math.floor(currentValue * (1 + Math.random() * 0.1));
                    metric.textContent = `€${newValue.toLocaleString()}`;
                } else if (metric.textContent.includes('%')) {
                    const currentValue = parseInt(metric.textContent.replace('%', ''));
                    const newValue = Math.min(99, currentValue + Math.floor(Math.random() * 5));
                    metric.textContent = `${newValue}%`;
                }
            }, index * 200);
        });
    });
    
    preview.addEventListener('mouseleave', () => {
        setTimeout(() => {
            metrics.forEach((metric, index) => {
                metric.textContent = originalValues[index];
            });
        }, 500);
    });
}

// Real-time form enhancements
function setupFormEnhancements() {
    const form = $('#contact-form-element');
    if (!form) return;
    
    // Business type specific messaging
    const businessTypeSelect = form.querySelector('select[name="businessType"]');
    const challengeTextarea = form.querySelector('textarea[name="challenge"]');
    
    if (businessTypeSelect && challengeTextarea) {
        businessTypeSelect.addEventListener('change', function() {
            const placeholders = {
                'restaurante': '¿Dificultades para que los clientes regresen? ¿Problemas para identificar tus mejores clientes?',
                'bar': '¿Cómo hacer que los clientes de una noche se conviertan en habituales?',
                'hotel': '¿Cómo mejorar la experiencia del huésped y generar reservas recurrentes?',
                'cafeteria': '¿Cómo crear una base de clientes leales que vengan todos los días?',
                'otro': '¿Cuál es tu mayor desafío para fidelizar clientes?'
            };
            
            challengeTextarea.placeholder = placeholders[this.value] || placeholders['otro'];
        });
    }
    
    // Revenue range insights
    const revenueSelect = form.querySelector('select[name="monthlyRevenue"]');
    if (revenueSelect) {
        revenueSelect.addEventListener('change', function() {
            const insights = {
                '0-5000': 'Perfecto para comenzar con CRM básico',
                '5000-15000': 'Ideal para implementación completa',
                '15000-30000': 'Gran potencial para automatización',
                '30000-50000': 'Candidato para funciones premium',
                '50000+': 'Máximo ROI con suite completa'
            };
            
            // Could show insight message here
            console.log('Revenue insight:', insights[this.value]);
        });
    }
    
    // Real-time field validation feedback
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.style.borderColor = '#e74c3c';
            } else {
                this.style.borderColor = '#27ae60';
                setTimeout(() => {
                    this.style.borderColor = '#e9ecef';
                }, 1000);
            }
        });
    });
}

// Urgency and social proof elements
function setupUrgencyElements() {
    // Simulated recent sign-ups notification
    function showRecentActivity() {
        const activities = [
            { name: 'María González', business: 'Restaurante Los Olivos', location: 'Valencia', action: 'se registró' },
            { name: 'Carlos Ruiz', business: 'Bar Central', location: 'Madrid', action: 'solicitó demo' },
            { name: 'Ana Martín', business: 'Hotel Boutique', location: 'Barcelona', action: 'implementó CRM Lite' },
            { name: 'Roberto Silva', business: 'Cafetería Porto', location: 'Sevilla', action: 'aumentó retención 67%' }
        ];
        
        const activity = activities[Math.floor(Math.random() * activities.length)];
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: white;
            border: 1px solid #e9ecef;
            border-radius: 10px;
            padding: 1rem;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            z-index: 1000;
            max-width: 300px;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
        `;
        
        notification.innerHTML = `
            <div style="display: flex; align-items: start; gap: 0.75rem;">
                <div style="width: 8px; height: 8px; background: #27ae60; border-radius: 50%; margin-top: 0.5rem;"></div>
                <div>
                    <strong>${activity.name}</strong> de ${activity.business} (${activity.location}) ${activity.action}
                    <div style="font-size: 0.8rem; color: #666; margin-top: 0.25rem;">Hace ${Math.floor(Math.random() * 30) + 1} minutos</div>
                </div>
                <button onclick="this.parentNode.parentNode.remove()" style="border: none; background: none; cursor: pointer; font-size: 1.2rem; color: #999;">×</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Auto remove after 8 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(-100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 8000);
    }
    
    // Show notifications periodically
    setTimeout(showRecentActivity, 3000);
    setInterval(showRecentActivity, 45000);
}

// Performance monitoring
function setupPerformanceMonitoring() {
    // Track page load performance
    window.addEventListener('load', () => {
        if ('performance' in window) {
            const perfData = performance.getEntriesByType('navigation')[0];
            const loadTime = perfData.loadEventEnd - perfData.fetchStart;
            
            trackEvent('page_performance', {
                load_time: Math.round(loadTime),
                dom_interactive: Math.round(perfData.domInteractive - perfData.fetchStart),
                first_paint: Math.round(performance.getEntriesByType('paint')[0]?.startTime || 0)
            });
        }
    });
    
    // Track scroll depth
    let maxScrollDepth = 0;
    window.addEventListener('scroll', () => {
        const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
        if (scrollPercent > maxScrollDepth) {
            maxScrollDepth = scrollPercent;
            
            // Track milestone scroll depths
            if ([25, 50, 75, 90, 100].includes(scrollPercent)) {
                trackEvent('scroll_depth', { depth: scrollPercent });
            }
        }
    });
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Core functionality
    setupWhatsAppButtons();
    setupContactForm();
    setupFormEnhancements();
    
    // Enhancements
    setupScrollAnimations();
    setupDashboardPreview();
    setupUrgencyElements();
    setupPerformanceMonitoring();
    
    // Global click tracking
    document.addEventListener('click', function(e) {
        const target = e.target.closest('a, button');
        if (target) {
            const trackingData = {
                element_type: target.tagName.toLowerCase(),
                element_class: target.className,
                element_id: target.id,
                element_text: target.textContent.trim().substring(0, 50)
            };
            
            trackEvent('click', trackingData);
        }
    });
    
    // Track initial page view
    trackEvent('page_view', {
        page_title: document.title,
        page_url: window.location.href,
        referrer: document.referrer,
        user_agent: navigator.userAgent.substring(0, 100)
    });
    
    console.log('CRM Lite Landing Page initialized successfully');
});

// Make scrollToForm available globally
window.scrollToForm = scrollToForm;

// Error handling
window.addEventListener('error', function(e) {
    console.error('Landing page error:', e.error);
    trackEvent('javascript_error', {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno
    });
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    trackEvent('promise_rejection', {
        reason: e.reason?.toString() || 'Unknown'
    });
});