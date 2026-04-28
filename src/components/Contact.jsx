function Contact({ setPage }) {
  return (
    <section className="about-page">

      <h1>📞 Contact Us</h1>

      <p className="about-intro">
        अगर आपके मन में कोई सवाल है या आप गीता गुरुकुल से जुड़ना चाहते हैं,
        तो हमसे संपर्क करें।
      </p>

      <div className="about-section center">
        <h2>📱 संपर्क जानकारी</h2>

        <p>📞 Phone: 9955101373</p>
        <p>💬 WhatsApp: 9955101373</p>

        <a
          href="https://wa.me/919955101373"
          className="btn-orange full"
        >
          👉 WhatsApp पर बात करें
        </a>
      </div>

      <div className="about-section center">
        <h2>⏰ Available Time</h2>
        <p>सुबह 10 बजे से शाम 7 बजे तक</p>
      </div>

      <button
        className="btn-gold full"
        onClick={() => setPage("home")}
      >
        Back To Home
      </button>

    </section>
  );
}

export default Contact;