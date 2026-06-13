import { useState, useEffect, useRef } from 'react';
import './index.css';
import Dashboard from './Dashboard';
import VideoLibrary from './VideoLibrary';
import Calendar from './Calendar';
import Quiz from './Quiz';
import Evaluation from './Evaluation';
import HonorBoard from './HonorBoard';
import { loginAnonymously, saveUserData, fetchUserData } from './firebase';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(0);
  const [userData, setUserData] = useState({ name: '', preference: '', level: 1, xp: 0 });
  const [currentView, setCurrentView] = useState('onboarding'); // 'onboarding', 'dashboard', 'library', 'calendar', 'quiz'
  const [activeLesson, setActiveLesson] = useState(null);
  const [userUid, setUserUid] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const hasGreetedRef = useRef(false);
  
  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [theme, setTheme] = useState('teal'); // 'teal', 'dark', 'pink'
  const [font, setFont] = useState('pixel'); // 'pixel', 'modern'
  
  // Voice Recognition
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const messagesEndRef = useRef(null);

  // Apply Theme & Font dynamically
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'teal') {
      root.style.setProperty('--bg-color', '#bdf2f5');
      root.style.setProperty('--primary-color', '#f78022');
      root.style.setProperty('--primary-hover', '#e36a10');
      root.style.setProperty('--text-main', '#000000');
    } else if (theme === 'dark') {
      root.style.setProperty('--bg-color', '#1a1a2e');
      root.style.setProperty('--primary-color', '#e94560');
      root.style.setProperty('--primary-hover', '#d83a50');
      root.style.setProperty('--text-main', '#ffffff');
    } else if (theme === 'pink') {
      root.style.setProperty('--bg-color', '#fce4ec');
      root.style.setProperty('--primary-color', '#e91e63');
      root.style.setProperty('--primary-hover', '#c2185b');
      root.style.setProperty('--text-main', '#000000');
    }

    if (font === 'pixel') {
      root.style.setProperty('--pixel-font', "'Press Start 2P', cursive");
    } else {
      root.style.setProperty('--pixel-font', "'Outfit', sans-serif");
    }
  }, [theme, font]);

  // Text-to-Speech Helper
  const speakText = (text) => {
    if (!voiceEnabled) return;
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to find a clear American English voice
    const voices = window.speechSynthesis.getVoices();
    const americanVoice = voices.find(v => v.lang === 'en-US' && (v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Alex')));
    if (americanVoice) {
      utterance.voice = americanVoice;
    }
    
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  // Ensure voices are loaded (Chrome bug workaround)
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const addTeachoMessage = (text) => {
    setMessages((prev) => [...prev, { id: Date.now(), sender: 'teacho', text }]);
    speakText(text); // Auto-speak Teacho's messages
  };

  const addUserMessage = (text) => {
    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text }]);
  };

  // Initial Firebase Login & Greeting
  useEffect(() => {
    const initApp = async () => {
      let isReturning = false;
      try {
        const user = await loginAnonymously();
        if (user) {
          setUserUid(user.uid);
          const data = await fetchUserData(user.uid);
          if (data && data.name) {
            setUserData(data);
            setCurrentView('dashboard');
            isReturning = true;
          }
        }
      } catch (err) {
        console.warn("Firebase failed to initialize or login. Proceeding with local state.", err);
      }

      // If they are not returning, start the greeting (even if Firebase failed)
      if (!isReturning && currentView === 'onboarding' && !hasGreetedRef.current) {
        hasGreetedRef.current = true;
        setTimeout(() => {
          addTeachoMessage("Hey! I'm Teacho. I'm here to make sure you crush 1st Secondary without burning out. What's your name?");
        }, 1000);
      }
    };
    initApp();
  }, []);

  // Setup Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    }
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  useEffect(() => {
    if (currentView === 'onboarding') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, currentView]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isProcessing) return;

    addUserMessage(inputValue);
    const input = inputValue.trim();
    setInputValue('');
    setIsProcessing(true);

    // Handle conversational logic based on step
    setTimeout(async () => {
      if (step === 0) {
        setUserData((prev) => ({ ...prev, name: input }));
        addTeachoMessage(`Awesome to meet you, ${input}! To build your ultimate "Full Life Schedule", tell me about your weekly activities. (e.g., Football on Tuesdays at 6pm, Guitar on Fridays)`);
        setStep(1);
      } else if (step === 1) {
        setUserData((prev) => ({ ...prev, activities: input }));
        addTeachoMessage(`Got it! Next, would you like me to include Islamic Prayer Times in your daily schedule and send you notifications for them? (Yes/No)`);
        setStep(2);
      } else if (step === 2) {
        const wantsPrayers = input.toLowerCase().includes('yes') || input.toLowerCase().includes('y');
        setUserData((prev) => ({ ...prev, includePrayers: wantsPrayers }));
        
        // Request Notification Permission if they want notifications
        if (wantsPrayers && 'Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
           Notification.requestPermission().catch(console.error);
        }

        addTeachoMessage(`Understood. Now, regarding your energy levels: Are you a night owl or an early bird?`);
        setStep(3);
      } else if (step === 3) {
        setUserData((prev) => ({ ...prev, preference: input }));
        addTeachoMessage(`Perfect. Final question: How many hours a day do you want to dedicate to studying? (e.g., 2, 3, 4)`);
        setStep(4);
      } else if (step === 4) {
        const finalData = { ...userData, studyHours: input, level: 1, xp: 0 };
        setUserData(finalData);
        addTeachoMessage(`All set! I am processing your activities, prayer times, and study goals to generate your Command Center...`);
        setStep(5);
        
        // Save to Firebase without blocking
        if (userUid) {
          saveUserData(userUid, finalData).catch(console.error);
        }

        // Transition to dashboard
        setTimeout(() => {
           setCurrentView('dashboard');
           setIsProcessing(false);
        }, 4000); // Wait a bit longer so Teacho can finish speaking
        return; // Don't unset isProcessing here
      }
      setIsProcessing(false);
    }, 800);
  };

  return (
    <div className="app-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '100vh', width: '100%' }}>
      
      {/* Settings Button */}
      <button 
        onClick={() => setIsSettingsOpen(true)}
        className="pixel-btn" 
        style={{ position: 'absolute', top: '10px', right: '10px', padding: '0.5rem', zIndex: 100 }}
      >
        ⚙️
      </button>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="pixel-box" style={{ width: '90%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ color: 'var(--primary-color)', margin: 0, textShadow: '2px 2px 0 black' }}>Settings</h2>
            
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontFamily: 'var(--pixel-font)', fontSize: '0.8rem' }}>
                <input type="checkbox" checked={voiceEnabled} onChange={(e) => setVoiceEnabled(e.target.checked)} style={{ transform: 'scale(1.5)' }} />
                Enable Auto-Speak 🔊
              </label>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem' }}>Theme Color:</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => setTheme('teal')} style={{ flex: 1, padding: '0.5rem', backgroundColor: '#bdf2f5', border: theme === 'teal' ? '4px solid black' : '2px solid gray' }}></button>
                <button onClick={() => setTheme('dark')} style={{ flex: 1, padding: '0.5rem', backgroundColor: '#1a1a2e', border: theme === 'dark' ? '4px solid black' : '2px solid gray' }}></button>
                <button onClick={() => setTheme('pink')} style={{ flex: 1, padding: '0.5rem', backgroundColor: '#fce4ec', border: theme === 'pink' ? '4px solid black' : '2px solid gray' }}></button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem' }}>Header Font:</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => setFont('pixel')} className="pixel-btn" style={{ flex: 1, fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', border: font === 'pixel' ? '4px solid black' : '2px solid gray', backgroundColor: 'white', color: 'black' }}>Pixel</button>
                <button onClick={() => setFont('modern')} className="pixel-btn" style={{ flex: 1, fontFamily: "'Outfit', sans-serif", fontSize: '0.8rem', border: font === 'modern' ? '4px solid black' : '2px solid gray', backgroundColor: 'white', color: 'black' }}>Modern</button>
              </div>
            </div>

            <button onClick={() => setIsSettingsOpen(false)} className="pixel-btn" style={{ marginTop: '1rem' }}>Close</button>
          </div>
        </div>
      )}

      {currentView === 'library' ? (
        <VideoLibrary navigateTo={setCurrentView} />
      ) : currentView === 'quiz' ? (
        <Quiz curriculumData={activeLesson} navigateTo={setCurrentView} setUserData={setUserData} userUid={userUid} />
      ) : currentView === 'evaluation' ? (
        <Evaluation userData={userData} navigateTo={setCurrentView} />
      ) : currentView === 'honorboard' ? (
        <HonorBoard userData={userData} navigateTo={setCurrentView} />
      ) : currentView === 'calendar' ? (
        <Calendar userData={userData} navigateTo={setCurrentView} />
      ) : currentView === 'dashboard' ? (
        <Dashboard userData={userData} navigateTo={setCurrentView} setActiveLesson={setActiveLesson} />
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          
          {/* Header / Logo */}
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 0' }}>
            <h1 style={{ color: 'var(--primary-color)', textShadow: '4px 4px 0px black', fontSize: '3rem', margin: 0, letterSpacing: '4px' }}>TEACHO</h1>
          </header>

          {/* Main Content Area (Landscape Style) */}
          <div style={{ display: 'flex', flex: 1, gap: '2rem', marginTop: '2rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
            
            {/* Teacho Character Side */}
            <div className="animate-bounce-slow" style={{ flexShrink: 0, width: '250px', display: 'flex', justifyContent: 'center' }}>
              <img src="/teacho.png" alt="Teacho Assistant" style={{ maxWidth: '100%', height: 'auto', filter: 'drop-shadow(4px 4px 0px rgba(0,0,0,0.3))' }} onError={(e) => {
                e.target.onerror = null; 
                e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect x="50" y="20" width="100" height="250" rx="40" fill="%23f78022" stroke="black" stroke-width="8"/><circle cx="80" cy="80" r="8" fill="black"/><path d="M 120 75 Q 130 75 130 85" fill="none" stroke="black" stroke-width="6"/><path d="M 85 110 Q 100 120 115 110" fill="none" stroke="black" stroke-width="6"/></svg>';
              }} />
            </div>

            {/* Chat Side */}
            <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div className="chat-container pixel-chat-bubble" style={{ minHeight: '150px', maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.map((msg) => (
                  <div key={msg.id} className="animate-slide-up" style={{
                    alignSelf: msg.sender === 'teacho' ? 'flex-start' : 'flex-end',
                    color: msg.sender === 'teacho' ? 'var(--text-main)' : 'var(--primary-color)',
                    fontWeight: msg.sender === 'teacho' ? '600' : '700',
                    textAlign: msg.sender === 'teacho' ? 'left' : 'right'
                  }}>
                    {msg.sender === 'user' ? `> ${msg.text}` : msg.text}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSend} style={{ display: 'flex', marginTop: '1rem', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={isListening ? "Listening..." : "Ask Teacho..."} 
                  disabled={step >= 5 || isProcessing}
                  className="pixel-input"
                  style={{ flex: 1, backgroundColor: isListening ? '#f0fff0' : 'white' }}
                />
                <button 
                  type="button" 
                  onClick={toggleListen}
                  className="pixel-btn" 
                  style={{ padding: '0.75rem', backgroundColor: isListening ? '#ef4444' : 'var(--text-muted)' }}
                  disabled={step >= 5 || isProcessing || !recognitionRef.current}
                  title="Use Microphone"
                >
                  🎙️
                </button>
                <button type="submit" className="pixel-btn" disabled={step >= 5 || isProcessing}>
                  SEND
                </button>
              </form>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
