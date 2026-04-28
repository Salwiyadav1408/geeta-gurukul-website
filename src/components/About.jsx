function About({ setPage }) {
  return (
    <section className="about-page">

      {/* Heading */}
      <h1>गीता गुरुकुल</h1>

      <p className="about-intro">
        गीता गुरुकुल एक ऐसा प्लेटफॉर्म है जहाँ आध्यात्मिक ज्ञान और
        ऑनलाइन कमाई का प्रैक्टिकल सिस्टम एक साथ सिखाया जाता है।
        हमारा उद्देश्य केवल पैसा कमाना नहीं, बल्कि जीवन को सही दिशा देना
        और लोगों को आत्मनिर्भर बनाना है।
      </p>

      {/* Mission */}
      <div className="about-section">
        <h2>🌟 हमारा उद्देश्य (Mission)</h2>
        <p>
          हम लोगों को गीता के ज्ञान के माध्यम से जीवन में clarity,
          confidence और purpose देना चाहते हैं, साथ ही एक ऐसा सिस्टम
          प्रदान करते हैं जिससे वे घर बैठे income generate कर सकें।
        </p>
      </div>

      {/* Vision */}
      <div className="about-section">
        <h2>💡 हमारी सोच (Vision)</h2>
        <p>
          आज के समय में बहुत से लोग मेहनत करने के बावजूद आर्थिक रूप से
          struggle कर रहे हैं। हमारा vision है कि हर व्यक्ति financially
          independent बने और जीवन में संतुलन बनाए।
        </p>
      </div>

      {/* Pain Points */}
      <div className="about-section">
        <h2>🟡 समस्या (Pain Point)</h2>
        <ul>
          <li>कम इनकम से परेशान हैं?</li>
          <li>नौकरी में फंसे हुए महसूस करते हैं?</li>
          <li>जीवन में दिशा और उद्देश्य नहीं मिल रहा?</li>
          <li>मेहनत के बाद भी पैसा नहीं बढ़ रहा?</li>
        </ul>
        <p>👉 अगर हाँ, तो आप अकेले नहीं हैं...</p>
      </div>

      {/* Solution */}
      <div className="about-section">
        <h2>🟢 समाधान (Solution)</h2>
        <ul>
          <li>✅ गीता का गहरा ज्ञान (जीवन को सही दिशा देने के लिए)</li>
          <li>✅ ऑनलाइन कमाई का प्रैक्टिकल सिस्टम</li>
          <li>✅ मेंटरशिप और लगातार सपोर्ट</li>
          <li>✅ घर बैठे काम करने का मौका</li>
        </ul>
      </div>

      {/* Benefits */}
      <div className="about-section">
        <h2>🔵 क्या मिलेगा आपको (Benefits)</h2>
        <ul>
          <li>✨ रोज सिर्फ 30 मिनट काम</li>
          <li>✨ 100% ऑनलाइन सिस्टम</li>
          <li>✨ बिना ज्यादा पढ़ाई के भी कर सकते हैं</li>
          <li>✨ Step-by-step ट्रेनिंग</li>
          <li>✨ 6 महीने में ₹50,000+/महीना कमाने की संभावना</li>
          <li>✨ खुद के साथ-साथ दूसरों की मदद करने का अवसर</li>
        </ul>
      </div>

      {/* How it works */}
      <div className="about-section">
        <h2>🟣 कैसे काम करता है (How It Works)</h2>
        <ol>
          <li>रजिस्टर करें</li>
          <li>ट्रेनिंग प्राप्त करें</li>
          <li>सिस्टम को फॉलो करें</li>
          <li>लोगों को जोड़ें और इनकम बनाएं</li>
        </ol>
      </div>

      {/* Trust */}
      <div className="about-section">
        <h2>🔴 विश्वास (Trust Building)</h2>
        <ul>
          <li>👉 सैकड़ों लोग पहले से इस सिस्टम से जुड़ चुके हैं</li>
          <li>👉 यह एक आसान और proven मॉडल है</li>
          <li>👉 स्टूडेंट, हाउसवाइफ, जॉब करने वाला – कोई भी कर सकता है</li>
        </ul>
      </div>

      {/* 🎥 VIDEO SECTION (ADDED HERE) */}
      <div className="about-section center">
        <h2>🎥 Live Sessions / Training Videos</h2>
        <p style={{ color: "#bbb", marginBottom: "15px" }}>
          हमारे कुछ सेशंस देखें और समझें कैसे यह सिस्टम काम करता है
        </p>

        <div className="video-grid">

          <iframe
            src="https://www.youtube.com/embed/_K9MHyw-f6o"
            title="Video 1"
            frameBorder="0"
            allowFullScreen
          ></iframe>

          <iframe
            src="https://www.youtube.com/embed/doUR1PuuRG0?si=w_dOwXZ9JmbLGFYJ"
            title="Video 2"
            frameBorder="0"
            allowFullScreen
          ></iframe>

          <iframe
            src="https://www.youtube.com/embed/9w0ud4P8BLM?si=EWn2ivikfcczD2PS"
            title="Video 3"
            frameBorder="0"
            allowFullScreen
          ></iframe>

          <iframe
            src="https://www.youtube.com/embed/M5Z_XdCrjYk?si=Z4wZvr1jzn0zoqG0"
            title="Video 3"
            frameBorder="0"
            allowFullScreen
          ></iframe>


        </div>
      </div>

      {/* CTA */}
      <div className="about-section center">
        <h2>🟠 Call To Action</h2>
        <p>🔥 अभी जॉइन करें और अपनी जिंदगी बदलें</p>

        <a
          href="https://wa.me/919955101373"
          className="btn-orange full"
        >
          👉 अभी रजिस्टर करें
        </a>
      </div>

      {/* Urgency */}
      <div className="about-section">
        <h2>⚫ Urgency (जल्दी करें)</h2>
        <p>⚠️ Limited Seats Available</p>
        <p>⚠️ मौका कभी भी खत्म हो सकता है</p>
      </div>

      {/* Contact */}
      <div className="about-section">
        <h2>🟤 संपर्क</h2>
        <p>📞 9955101373</p>
        <p>📩 wa.me/919955101373</p>
      </div>

      {/* Bonus */}
      <div className="about-section">
        <h2>🔥 बोनस</h2>
        <ul>
          <li>1–2 मिनट का वीडियो गाइड</li>
          <li>Live mentorship support</li>
          <li>Growth mindset training</li>
        </ul>
      </div>

      {/* Back */}
      <button
        className="btn-gold full"
        onClick={() => setPage("home")}
      >
        Back To Home
      </button>

    </section>
  );
}

export default About;