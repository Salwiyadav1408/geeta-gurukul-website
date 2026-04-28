function Home({ setPage }) {
  return (
    <>
      <section className="hero">
        <p className="tagline">Spiritual Growth • Financial Freedom</p>
        <p className="urgency">
  ⚠️ Limited Seats Available – Apply Today
</p>

        <h1>
          गीता का ज्ञान सीखें <br />
          <span>और घर बैठे कमाई शुरू करें</span>
        </h1>

        <p>
          सिर्फ 30 मिनट रोज देकर 6 महीनों में ₹50,000+/महीना कमाने का अवसर
        </p>

        <div className="hero-buttons">
          <a href="#join" className="btn-orange">
            अभी रजिस्टर करें 🚀
          </a>

          <button
            className="btn-outline"
            onClick={() => setPage("about")}
          >
            About Us
          </button>
        </div>
      </section>

      {/* 🎥 VIDEO + EDUCATOR SECTION */}
      <section className="section">

        <h2 className="gold">🎥 Free Training Session</h2>

        <p style={{ color: "#bbb", maxWidth: "700px", margin: "10px auto" }}>
          इस वीडियो में आप समझेंगे कि कैसे गीता का ज्ञान और ऑनलाइन सिस्टम
          मिलकर आपकी income और life दोनों को बदल सकते हैं।
        </p>

        {/* VIDEO */}
        <div className="video-container">
          <iframe
            src="https://www.youtube.com/embed/_K9MHyw-f6o"
            title="Geeta Gurukul Session"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        {/* EDUCATOR */}
        <div className="educator-box">
          <h3>👤 About the Educator</h3>

          <p>
            <strong>Rakesh Kumar</strong> एक अनुभवी मेंटर और आध्यात्मिक गाइड हैं,
            जो लोगों को गीता के ज्ञान के माध्यम से जीवन में clarity और purpose
            पाने में मदद करते हैं।
          </p>

          <p>
            उन्होंने सैकड़ों लोगों को ऑनलाइन सिस्टम के माध्यम से घर बैठे income
            generate करने में guide किया है।
          </p>

          <p>
            उनका उद्देश्य है कि हर व्यक्ति financially independent बने और
            एक balanced और meaningful जीवन जी सके।
          </p>
        </div>

      </section>

      <section className="section">
        <h2>क्या आप इन समस्याओं से परेशान हैं?</h2>

        <div className="grid">
          {[
            "कम इनकम से परेशान हैं?",
            "नौकरी में फंसे हुए महसूस करते हैं?",
            "जीवन में दिशा नहीं मिल रही?",
            "मेहनत के बाद भी पैसा नहीं बढ़ रहा?",
          ].map((item, i) => (
            <div key={i} className="card">{item}</div>
          ))}
        </div>
      </section>

      <section className="section dark">
        <h2 className="gold">आपको क्या मिलेगा</h2>

        <div className="grid">
          {[
            "100% ऑनलाइन सिस्टम",
            "Step-by-step ट्रेनिंग",
            "घर बैठे काम करने का मौका",
            "मेंटॉरशिप और सपोर्ट",
            "30 मिनट रोज काम",
            "कमाई बढ़ाने का मॉडल",
          ].map((item, i) => (
            <div key={i} className="card">{item}</div>
          ))}
        </div>
      </section>

      <section className="cta" id="join">
        <h2>आज ही शुरुआत करें</h2>
        <p>Limited Premium Seats Available</p>

        <a
          href="https://wa.me/919955101373"
          className="btn-gold"
        >
          Apply Now ✨
        </a>
      </section>
    </>
  );
}

export default Home;