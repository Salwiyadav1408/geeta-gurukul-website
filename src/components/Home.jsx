
function Home({ setPage }) {
    const learningAreas = [
        {
            number: "01",
            title: "श्रीमद्भगवद्गीता एवं जीवन का ज्ञान",
            description: "गीता की अनमोल शिक्षाओं को समझें और उन्हें अपने दैनिक जीवन, निर्णयों, चुनौतियों और रिश्तों में अपनाना सीखें।"
        },
        {
            number: "02",
            title: "व्यक्तित्व विकास",
            description: "अपने आत्मविश्वास, अनुशासन, सकारात्मक सोच, अच्छी आदतों और जीवन के उद्देश्य को मजबूत बनाएं।"
        },
        {
            number: "03",
            title: "योग एवं ध्यान",
            description: "मन की शांति, एकाग्रता, जागरूकता और संतुलित जीवन के लिए योग एवं ध्यान की व्यावहारिक विधियां सीखें।"
        },
        {
            number: "04",
            title: "संवाद एवं नेतृत्व क्षमता",
            description: "बेहतर संवाद, टीमवर्क, सही निर्णय लेने और नेतृत्व करने के गुण विकसित करें।"
        },
        {
            number: "05",
            title: "व्यवसाय एवं डिजिटल कौशल",
            description: "व्यवसाय की बुनियादी समझ, ऑनलाइन कार्यप्रणाली और जिम्मेदारी के साथ डायरेक्ट सेलिंग के तरीके सीखें।"
        },
        {
            number: "06",
            title: "मार्गदर्शन एवं सामुदायिक सहयोग",
            description: "अनुभवी मार्गदर्शन प्राप्त करें, अन्य प्रतिभागियों से जुड़ें और एक-दूसरे के अनुभवों से आगे बढ़ें।"
        }
    ];

    const steps = [
        ["01", "पंजीकरण करें", "Geeta Gurukul पर अपना विद्यार्थी अकाउंट बनाएं।"],
        ["02", "Zoom सत्रों में भाग लें", "निर्धारित ऑनलाइन शिक्षण सत्रों में शामिल हों।"],
        ["03", "सीखी हुई बातों को अपनाएं", "ज्ञान और कौशल को अपने रोजमर्रा के जीवन में प्रयोग करें।"],
        ["04", "मार्गदर्शन के साथ आगे बढ़ें", "निरंतर सीखते रहें और समुदाय के सहयोग से अपना विकास करें।"]
    ];

    const faqs = [
        {
            question: "क्या सभी शिक्षण सत्र ऑनलाइन होंगे?",
            answer: "हां। सभी शिक्षण सत्र Zoom के माध्यम से आयोजित किए जाएंगे। सत्र की तारीख, समय और जुड़ने की जानकारी पंजीकृत विद्यार्थियों को उनके Student Portal में मिलेगी।"
        },
        {
            question: "क्या पंजीकरण निःशुल्क है?",
            answer: "हां। अकाउंट बनाना और पंजीकरण करना पूरी तरह निःशुल्क है। हालांकि, कुछ Zoom सत्रों के लिए अलग से शुल्क देना होगा। प्रत्येक सत्र का शुल्क बुकिंग से पहले स्पष्ट रूप से दिखाया जाएगा।"
        },
        {
            question: "क्या मुझे शुरुआत में ₹51,000 देने होंगे?",
            answer: "नहीं। ₹51,000 की राशि कोई एडमिशन फीस या पहले से देय कोर्स फीस नहीं है। यह एक सशर्त सफलता शुल्क है, जो केवल तय शर्तों के अनुसार ₹50,000 की मासिक आय का लक्ष्य प्राप्त होने पर देय होगा। इसके लिए लिखित समझौते की शर्तें लागू होंगी।"
        },
        {
            question: "क्या हर महीने ₹50,000 कमाने की गारंटी है?",
            answer: "नहीं। किसी निश्चित आय या परिणाम की गारंटी नहीं दी जाती। आय व्यक्ति के प्रयास, कौशल, बाजार की परिस्थितियों और अन्य कारकों पर निर्भर करती है।"
        },
        {
            question: "Geeta Gurukul से कौन जुड़ सकता है?",
            answer: "विद्यार्थी, गृहिणियां, नौकरीपेशा लोग और व्यवसायी, जो अपने व्यक्तित्व का विकास करना और नए कौशल सीखना चाहते हैं, इस कार्यक्रम से जुड़ सकते हैं।"
        }
    ];

    return (
        <main className="gg-home">

            {/* HERO */}
            <section className="gg-hero">
                <div className="gg-hero-pattern"></div>

                <div className="gg-hero-content">
                    <span className="gg-eyebrow">
                        ज्ञान • व्यक्तित्व विकास • जीवन का उद्देश्य
                    </span>

                    <p className="gg-sanskrit">॥ श्रीमद्भगवद्गीता ॥</p>

                    <h1>
                        प्राचीन ज्ञान।
                        <br />
                        <span>जीवन में नई उड़ान।</span>
                    </h1>

                    <p className="gg-hero-hindi">
                        गीता का ज्ञान, जीवन को दे नई पहचान।
                    </p>

                    <p className="gg-hero-description">
                        श्रीमद्भगवद्गीता के ज्ञान को समझें और अपने जीवन को
                        बेहतर बनाने के लिए सही सोच, आत्मविश्वास और नए कौशल
                        विकसित करें।
                    </p>

                    <div className="gg-hero-actions">
                        <button
                            className="gg-btn gg-btn-gold"
                            onClick={() => setPage("register")}
                        >
                            Begin Your Journey <span>→</span>
                        </button>

                        <a href="#programme" className="gg-btn gg-btn-outline">
                            Explore the Programme
                        </a>
                    </div>

                    <div className="gg-hero-note">
                        ऑनलाइन शिक्षण • व्यक्तिगत मार्गदर्शन • सामुदायिक सहयोग
                    </div>
                </div>

                <div className="gg-hero-art">
                    <div className="gg-art-ring"></div>
                    <div className="gg-art-inner">
                        <span>ॐ</span>
                        <p>योगः कर्मसु कौशलम्</p>
                        <small>ज्ञान को कर्म में उतारें</small>
                    </div>
                    <div className="gg-art-caption">
                        सीखें • समझें • आगे बढ़ें
                    </div>
                </div>

                <div className="gg-hero-bottom">आगे जानने के लिए नीचे जाएं ↓</div>
            </section>

            {/* INTRODUCTION */}
            <section className="gg-intro gg-section">
                <div className="gg-section-label">हमारी विचारधारा</div>
                <h2>
                    जीवन में बदलाव की शुरुआत
                    <span> सही सोच से होती है।</span>
                </h2>

                <p>
                    जीवन केवल अधिक धन कमाने का नाम नहीं है। स्वयं को समझना,
                    सही निर्णय लेना, अच्छे संबंध बनाना और अपनी क्षमताओं को
                    पहचानना भी उतना ही महत्वपूर्ण है।
                </p>

                <p>
                    Geeta Gurukul में श्रीमद्भगवद्गीता के शाश्वत ज्ञान को
                    व्यक्तित्व विकास और व्यावहारिक व्यावसायिक शिक्षा के साथ
                    जोड़कर ऑनलाइन मार्गदर्शन प्रदान किया जाता है।
                </p>
            </section>

            {/* PROGRAMME */}
            <section className="gg-programme gg-section" id="programme">
                <div className="gg-section-label">हमारे शिक्षण का अनुभव</div>
                <h2>यहां आप क्या सीखेंगे?</h2>
                <p className="gg-section-subtitle">
                    एक ऐसी सीखने की यात्रा, जो केवल पेशेवर कौशल ही नहीं,
                    बल्कि आपके संपूर्ण व्यक्तित्व के विकास पर केंद्रित है।
                </p>

                <div className="gg-learning-grid">
                    {learningAreas.map((area) => (
                        <article className="gg-learning-card" key={area.number}>
                            <span className="gg-card-number">{area.number}</span>
                            <h3>{area.title}</h3>
                            <p>{area.description}</p>
                        </article>
                    ))}
                </div>
            </section>

            {/* EDUCATOR */}
            <section className="gg-educator gg-section">
                <div className="gg-educator-mark">गुरु</div>

                <div className="gg-educator-content">
                    <div className="gg-section-label">आपके मार्गदर्शक</div>
                    <h2>सही मार्गदर्शन के साथ सीखें और आगे बढ़ें।</h2>
                    <h3>Rakesh Kumar</h3>
                    <p>
                        Geeta Gurukul का मार्गदर्शन Rakesh Kumar द्वारा किया
                        जाता है। यहां श्रीमद्भगवद्गीता की शिक्षाओं के साथ
                        व्यक्तित्व विकास और व्यावसायिक ज्ञान से जुड़ी
                        व्यावहारिक बातें साझा की जाती हैं।
                    </p>
                    <p>
                        हमारा उद्देश्य प्रतिभागियों में आत्मविश्वास,
                        अनुशासन, स्पष्ट सोच और निरंतर सीखने की भावना
                        विकसित करने में सहयोग करना है।
                    </p>
                    <button
                        className="gg-text-link"
                        onClick={() => setPage("about")}
                    >
                        Geeta Gurukul के बारे में और जानें →
                    </button>
                </div>
            </section>

            {/* VIDEO */}
            <section className="gg-video-section gg-section">
                <div className="gg-section-label">देखें और समझें</div>
                <h2>Geeta Gurukul की शिक्षण पद्धति को जानें।</h2>
                <p className="gg-section-subtitle">
                    हमारी इस परिचयात्मक प्रशिक्षण वीडियो से शुरुआत करें।
                </p>

                <div className="gg-video-frame">
                    <iframe
                        src="https://www.youtube.com/embed/_K9MHyw-f6o"
                        title="Geeta Gurukul परिचयात्मक प्रशिक्षण"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="gg-steps-section gg-section">
                <div className="gg-section-label">आपकी सीखने की यात्रा</div>
                <h2>आसान शुरुआत। निरंतर सीखने का अवसर।</h2>

                <div className="gg-steps-grid">
                    {steps.map((step) => (
                        <article className="gg-step" key={step[0]}>
                            <span>{step[0]}</span>
                            <h3>{step[1]}</h3>
                            <p>{step[2]}</p>
                        </article>
                    ))}
                </div>

                <button
                    className="gg-btn gg-btn-dark"
                    onClick={() => setPage("register")}
                >
                    Create Your Student Account →
                </button>
            </section>

            {/* ZOOM SESSIONS */}
            <section className="gg-sessions-section gg-section" id="sessions">
                <div className="gg-section-label">घर बैठे सीखने का अवसर</div>
                <h2>Zoom के माध्यम से लाइव ऑनलाइन शिक्षण।</h2>
                <p className="gg-section-subtitle">
                    मार्गदर्शन के साथ ऑनलाइन सत्रों में भाग लें, नए विषय
                    सीखें और अपनी सुविधानुसार अपने ज्ञान एवं व्यक्तित्व
                    का विकास करें।
                </p>

                <div className="gg-session-panel">
                    <div className="gg-session-icon">✦</div>
                    <div>
                        <h3>Geeta Gurukul ऑनलाइन सत्र</h3>
                        <p>
                            प्रत्येक सत्र की तारीख, समय, विषय और जुड़ने की
                            जानकारी आपके Student Portal में उपलब्ध होगी।
                            प्रत्येक सशुल्क सत्र का शुल्क अलग होगा।
                        </p>
                    </div>
                    <button
                        className="gg-btn gg-btn-gold"
                        onClick={() => setPage("register")}
                    >
                        Join the Learning Community →
                    </button>
                </div>
            </section>

            {/* TRANSPARENT FEE MODEL */}
            <section className="gg-fee-section gg-section">
                <div className="gg-section-label">शुल्क की स्पष्ट जानकारी</div>
                <h2>जुड़ने से पहले शुल्क की पूरी जानकारी समझें।</h2>

                <div className="gg-fee-grid">
                    <article className="gg-fee-card">
                        <span className="gg-fee-kicker">अकाउंट पंजीकरण</span>
                        <h3>निःशुल्क</h3>
                        <p>
                            अकाउंट बनाने और पंजीकरण करने के लिए
                            किसी प्रकार का शुल्क नहीं देना होगा।
                        </p>
                    </article>

                    <article className="gg-fee-card">
                        <span className="gg-fee-kicker">ZOOM सत्र शुल्क</span>
                        <h3>प्रति सत्र अलग शुल्क</h3>
                        <p>
                            प्रत्येक सशुल्क Zoom सत्र का शुल्क अलग होगा।
                            सत्र बुक करने और भुगतान करने से पहले
                            उसकी राशि स्पष्ट दिखाई जाएगी।
                        </p>
                    </article>

                    <article className="gg-fee-card gg-fee-highlight">
                        <span className="gg-fee-kicker">सशर्त सफलता शुल्क</span>
                        <h3>₹51,000</h3>
                        <p>
                            यह राशि केवल तय शर्तों के अनुसार ₹50,000 की
                            मासिक आय का लक्ष्य प्राप्त होने पर देय होगी।
                            लिखित समझौते की शर्तें लागू होंगी।
                        </p>
                    </article>
                </div>

                <p className="gg-fee-disclaimer">
                    महत्वपूर्ण: किसी निश्चित आय या परिणाम की गारंटी नहीं है।
                    ₹50,000 का मासिक आय लक्ष्य एक निर्धारित उद्देश्य है,
                    कोई सुनिश्चित परिणाम नहीं। सफलता शुल्क से सहमत होने
                    से पहले आय की गणना, सत्यापन और भुगतान से संबंधित
                    सभी लिखित शर्तों को ध्यानपूर्वक समझें।
                </p>
            </section>

            {/* FAQ */}
            <section className="gg-faq-section gg-section">
                <div className="gg-section-label">आपके सवाल, हमारे जवाब</div>
                <h2>अक्सर पूछे जाने वाले प्रश्न</h2>

                <div className="gg-faq-list">
                    {faqs.map((faq, index) => (
                        <details className="gg-faq" key={index}>
                            <summary>{faq.question}</summary>
                            <p>{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="gg-final-cta">
                <div className="gg-section-label">आपकी नई शुरुआत</div>
                <h2>
                    अपने जीवन में सकारात्मक बदलाव की
                    <br />
                    ओर पहला कदम बढ़ाएं।
                </h2>
                <p>
                    सीखें। समझें। स्वयं को विकसित करें। आगे बढ़ें।
                </p>

                <button
                    className="gg-btn gg-btn-gold"
                    onClick={() => setPage("register")}
                >
                    Register with Geeta Gurukul →
                </button>

                <button
                    className="gg-cta-contact"
                    onClick={() => setPage("contact")}
                >
                    कोई सवाल है? हमसे संपर्क करें
                </button>
            </section>

        </main>
    );
}

export default Home;
