import { useState, useEffect } from 'react';

const useSpeechRecognition = () => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  // Simpan instance recognition di luar state biar stabil
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recog = new SpeechRecognition();
      
      recog.continuous = false; // Stop otomatis kalau diam
      recog.lang = 'id-ID'; 
      recog.interimResults = true; // 👈 PENTING: Biar teks muncul realtime (huruf per huruf)

      recog.onresult = (event) => {
        // Ambil hasil suara terakhir
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        
        console.log("Mendengar:", transcript); // Cek di Console
        setText(transcript);
      };

      recog.onerror = (event) => {
        console.error("Speech error:", event.error); // 👈 Cek Error disini
        setIsListening(false);
      };

      recog.onend = () => {
        setIsListening(false);
      };

      setRecognition(recog);
    } else {
      setIsSupported(false);
    }
  }, []);

  const startListening = () => {
    if (recognition && !isListening) {
      setText('');
      try {
        recognition.start();
        setIsListening(true);
      } catch (e) {
        console.error("Gagal start:", e);
      }
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  };

  return { text, isListening, startListening, stopListening, isSupported };
};

export default useSpeechRecognition;