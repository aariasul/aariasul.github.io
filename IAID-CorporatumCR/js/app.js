/* ======================
   TRANSLATED ACTION LINKS MODULE
====================== */
(function () {
    const WHATSAPP_PHONE = "50684079393";
    const EMAIL_ADDRESS = "administracion@corporatumcr.com";

    const messages = {
        es: {
            whatsappMain: "Hola Corporatum CR, deseo información sobre:\nMi nombre completo es:\nMi correo es:\nMi celular es:",
            whatsappLegal: "Hola Corporatum CR, deseo más información acerca de Asesoría Legal y Servicios Jurídicos Empresariales.\nMi nombre es: ",
            whatsappFinancial: "Hola Corporatum CR, deseo más información acerca de Gestión Financiera, Contabilidad y Asesoría Tributaria.\nMi nombre es: ",
            emailSubject: "Corporatum CR, por favor contácteme.",
            emailBody: "Mi nombre es:\nMi teléfono es:\nAsunto:"
        },
        en: {
            whatsappMain: "Hello Corporatum CR, I would like information about:\nMy full name is:\nMy email is:\nMy phone number is:",
            whatsappLegal: "Hello Corporatum CR, I would like more information about Legal Consulting and Corporate Legal Services.",
            whatsappFinancial: "Hello Corporatum CR, I would like more information about financial management, accounting, and tax advisory services.",
            emailSubject: "Corporatum CR, please contact me.",
            emailBody: "My name is:\nMy phone number is:\nSubject:"
        }
    };

    function getCurrentLanguage() {
        return localStorage.getItem("iaid_corporatum_lang") === "en" ? "en" : "es";
    }

    function buildWhatsappUrl(phone, message) {
        return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
    }

    function buildMailtoUrl(email, subject, body) {
        return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    }

    function updateTranslatedActionLinks() {
        const language = getCurrentLanguage();
        const copy = messages[language];

        const mainWhatsappButton = document.getElementById("mainWhatsappButton");
        const connectWhatsappButton = document.getElementById("connectWhatsappButton");
        const connectWhatsappLegal = document.getElementById("connectWhatsappLegal");
        const connectWhatsappFinancial = document.getElementById("connectWhatsappFinancial");
        const mainEmailButton = document.getElementById("mainEmailButton");

        const whatsappMainUrl = buildWhatsappUrl(WHATSAPP_PHONE, copy.whatsappMain);
        const whatsappLegalUrl = buildWhatsappUrl(WHATSAPP_PHONE, copy.whatsappLegal);
        const whatsappFinancialUrl = buildWhatsappUrl(WHATSAPP_PHONE, copy.whatsappFinancial);
        const emailUrl = buildMailtoUrl(EMAIL_ADDRESS, copy.emailSubject, copy.emailBody);

        if (mainWhatsappButton) {
            mainWhatsappButton.href = whatsappMainUrl;
        }

        if (connectWhatsappButton) {
            connectWhatsappButton.href = whatsappMainUrl;
        }

        if (connectWhatsappLegal) {
            connectWhatsappLegal.href = whatsappLegalUrl;
        }

        if (connectWhatsappFinancial) {
            connectWhatsappFinancial.href = whatsappFinancialUrl;
        }

        if (mainEmailButton) {
            mainEmailButton.href = emailUrl;
        }
    }

    document.addEventListener("DOMContentLoaded", updateTranslatedActionLinks);
    window.addEventListener("app:language-changed", updateTranslatedActionLinks);
})();

/* ======================
   ADD TO HOME SCREEN MODULE
====================== */
let deferredPrompt = null;

window.goBack = function goBack() {
    window.history.back();
};

function isIOS() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isStandaloneIOS() {
    return window.navigator.standalone === true;
}

function openIosA2HS() {
    const backdrop = document.getElementById("ios-a2hs-backdrop");
    const modal = document.getElementById("ios-a2hs-modal");

    if (!backdrop || !modal) {
        return;
    }

    backdrop.classList.add("is-visible");
    backdrop.setAttribute("aria-hidden", "false");

    document.addEventListener("keydown", onEscClose);

    const closeButton = modal.querySelector(".ios-a2hs-close");
    if (closeButton) {
        closeButton.focus();
    }
}

function onEscClose(event) {
    if (event.key === "Escape") {
        closeIosA2HS();
    }
}

window.closeIosA2HS = function closeIosA2HS() {
    const backdrop = document.getElementById("ios-a2hs-backdrop");

    if (!backdrop) {
        return;
    }

    backdrop.classList.remove("is-visible");
    backdrop.setAttribute("aria-hidden", "true");

    document.removeEventListener("keydown", onEscClose);
};

window.handleAddToHomeScreen = function handleAddToHomeScreen() {
    if (isIOS() && !isStandaloneIOS()) {
        openIosA2HS();
        return;
    }

    if (deferredPrompt) {
        deferredPrompt.prompt();

        deferredPrompt.userChoice.finally(function () {
            deferredPrompt = null;
        });

        return;
    }

    if (isIOS()) {
        openIosA2HS();
        return;
    }

    alert(
        document.documentElement.lang === "en"
            ? "If your browser supports installation, use the browser menu and select Add to Home Screen."
            : "Si su navegador permite instalación, use el menú del navegador y seleccione Agregar a pantalla de inicio."
    );
};

window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("./service-worker.js").catch(function (error) {
            console.log("Service Worker registration failed:", error);
        });
    });
}

/* ======================
   LANGUAGE MODULE
====================== */
(function () {
    function applyLanguage(language) {
        const selectedLanguage = language === "en" ? "en" : "es";
        const htmlLanguage = selectedLanguage === "en" ? "en" : "es-419";

        document.documentElement.lang = htmlLanguage;
        localStorage.setItem("iaid_corporatum_lang", selectedLanguage);

        const spanishButton = document.getElementById("btn-es");
        const englishButton = document.getElementById("btn-en");

        if (spanishButton) {
            spanishButton.classList.toggle("selected-lang", selectedLanguage === "es");
        }

        if (englishButton) {
            englishButton.classList.toggle("selected-lang", selectedLanguage === "en");
        }

        window.dispatchEvent(new CustomEvent("app:language-changed", {
            detail: {
                language: selectedLanguage
            }
        }));
    }

    window.setLanguage = applyLanguage;

    document.addEventListener("DOMContentLoaded", function () {
        const savedLanguage = localStorage.getItem("iaid_corporatum_lang") === "en" ? "en" : "es";
        applyLanguage(savedLanguage);
    });
})();