
  import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export default function GeetaLanding() {
  return (
    <div className="min-h-screen bg-black text-white font-sans relative overflow-hidden scroll-smooth">
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/40 border-b border-zinc-800 px-4 md:px-6 py-4 flex justify-between items-center">
        <div className="font-bold text-yellow-400 text-xl">
          Geeta Gurukul™
        </div>

        <div className="hidden md:flex gap-6 text-sm text-zinc-300">
          <a href="#benefits">Benefits</a>
          <a href="#how">How It Works</a>
          <a href="#join">Join</a>
        </div>

        <a
          href="https://wa.me/910000000000"
          className="bg-yellow-400 text-black px-4 py-2 rounded-xl font-semibold"
        >
          Enroll
        </a>
      </nav>

      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.12),transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.12),transparent_25%)] pointer-events-none"></div>

      <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-400/10 blur-3xl rounded-full animate-pulse"></div>

      <div className="absolute bottom-20 right-10 w-72 h-72 bg-orange-500/10 blur-3xl rounded-full animate-pulse"></div>

      {/* Hero Section */}
      <section className="px-6 pt-36 pb-28 text-center bg-gradient-to-b from-zinc-900/80 to-black relative overflow-hidden">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-7xl font-bold leading-tight tracking-tight"
        >
          गीता का ज्ञान सीखें <br />
          <span className="text-yellow-400">
            और घर बैठे कमाई शुरू करें
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mt-6 text-zinc-300 max-w-2xl mx-auto text-lg"
        >
          सिर्फ 30 मिनट रोज देकर 6 महीनों में ₹50,000+/महीना
          कमाने का अवसर
        </motion.p>

        <motion.a
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.96 }}
          href="https://wa.me/910000000000"
          className="inline-block mt-8 bg-gradient-to-r from-orange-500 to-yellow-400 text-black px-10 py-4 rounded-2xl text-lg font-bold shadow-2xl"
        >
          अभी रजिस्टर करें ✨
        </motion.a>
      </section>

      {/* Problem Cards */}
      <section className="grid md:grid-cols-2 gap-6 px-6 py-16 max-w-6xl mx-auto">
        {[
          "कम इनकम से परेशान हैं?",
          "नौकरी में फंसे हुए महसूस करते हैं?",
          "जीवन में दिशा नहीं मिल रही?",
          "मेहनत के बाद भी पैसा नहीं बढ़ रहा?"
        ].map((item, i) => (
          <div
            key={i}
            className="bg-zinc-900/70 backdrop-blur-md border border-zinc-700 shadow-2xl p-6 rounded-2xl"
          >
            {item}
          </div>
        ))}
      </section>

      {/* Benefits */}
      <section id="benefits" className="px-6 py-16 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center text-yellow-400">
          आपको क्या मिलेगा
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            "100% ऑनलाइन सिस्टम",
            "Step-by-step ट्रेनिंग",
            "घर बैठे काम करने का मौका",
            "मेंटरशिप और सपोर्ट",
            "30 मिनट रोज काम",
            "कमाई बढ़ाने का मॉडल"
          ].map((item, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-zinc-700 shadow-2xl"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="px-6 py-16 bg-zinc-950">
        <h2 className="text-3xl font-bold text-center mb-10">
          कैसे काम करता है
        </h2>

        <div className="grid md:grid-cols-4 gap-4 max-w-6xl mx-auto">
          {[
            "1. Register करें",
            "2. Training प्राप्त करें",
            "3. System को Follow करें",
            "4. लोगों को जोड़ें और इनकम बनाएं"
          ].map((item, i) => (
            <div
              key={i}
              className="bg-black p-6 rounded-2xl border border-zinc-800"
            >
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="join" className="px-6 py-24 text-center relative">
        <h2 className="text-3xl font-bold">
          अभी शुरुआत करें
        </h2>

        <p className="mt-4 text-zinc-400">
          Limited Premium Seats • Apply Today
        </p>

        <a
          href="https://wa.me/910000000000"
          className="inline-block mt-8 bg-yellow-400 text-black px-8 py-4 rounded-2xl font-bold"
        >
          Apply Now 🚀
        </a>
      </section>

      {/* FAQ */}
      <section className="px-6 py-16 max-w-4xl mx-auto">
        <h3 className="text-3xl font-bold text-center mb-8">
          Frequently Asked Questions
        </h3>

        <div className="space-y-4 text-left">
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            क्या यह ऑनलाइन है? हाँ, पूरा सिस्टम ऑनलाइन है।
          </div>

          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            कितना समय देना होगा? सिर्फ 30 मिनट प्रतिदिन।
          </div>

          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            क्या सपोर्ट मिलेगा? हाँ, पूरी मेंटरशिप मिलेगी।
          </div>
        </div>
      </section>

      {/* Floating WhatsApp */}
      <motion.a
        whileHover={{ scale: 1.1 }}
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        href="https://wa.me/910000000000"
        className="fixed bottom-6 right-6 bg-green-500 p-4 rounded-full shadow-2xl z-50"
      >
        <MessageCircle />
      </motion.a>
    </div>
  );
}