
function Contact({ setPage }) {
    return (
        <section className="about-page">

            <h1>📞 संपर्क करें</h1>

            <p className="about-intro">
                यदि आपके मन में Geeta Gurukul से संबंधित कोई सवाल है
                या आप हमारी शिक्षण गतिविधियों से जुड़ना चाहते हैं,
                तो बेझिझक हमसे संपर्क करें।
                हमें आपकी सहायता करके खुशी होगी।
            </p>

            {/* CONTACT INFORMATION */}
            <div className="about-section center">
                <h2>📱 संपर्क जानकारी</h2>

                <p>📞 मोबाइल नंबर: 9955101373</p>
                <p>💬 WhatsApp नंबर: 9955101373</p>

                <a
                    href="https://wa.me/919955101373"
                    className="btn-orange full"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    👉 WhatsApp पर हमसे बात करें
                </a>
            </div>

            {/* AVAILABLE TIME */}
            <div className="about-section center">
                <h2>⏰ संपर्क करने का समय</h2>
                <p>प्रतिदिन सुबह 08:00 बजे से रात 11:00 बजे तक</p>
            </div>

            {/* BACK TO HOME */}
            <button
                className="btn-gold full"
                onClick={() => setPage("home")}
            >
                मुख्य पृष्ठ पर वापस जाएं
            </button>

        </section>
    );
}

export default Contact;
