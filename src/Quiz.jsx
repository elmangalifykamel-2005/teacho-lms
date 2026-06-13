import React, { useState } from 'react';
import { saveUserData } from './firebase';

function Quiz({ curriculumData, navigateTo, setUserData, userUid }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [isVideoWatched, setIsVideoWatched] = useState(false);

  // Mock Quiz Questions (in reality, NotebookLM would generate these per topic)
  const questions = [
    {
      question: `What is the main concept discussed in: ${curriculumData?.topic}?`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      answer: 'Option B'
    },
    {
      question: `According to pages ${curriculumData?.textbookPages}, which formula is correct?`,
      options: ['x + y = z', 'E = mc^2', 'a^2 + b^2 = c^2', 'F = ma'],
      answer: 'x + y = z' // Dummy
    },
    {
      question: `In the video "${curriculumData?.videoTitle}", what was the key takeaway?`,
      options: ['Always double check your work', 'Energy is conserved', 'Cells divide via mitosis', 'Reading is fundamental'],
      answer: 'Always double check your work' // Dummy
    }
  ];

  const handleAnswerClick = (option) => {
    if (option === questions[currentQuestion].answer) {
      setScore(score + 1);
    }

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleFinish = () => {
    // Calculate XP (10 XP per correct answer)
    const xpGained = score * 10;
    
    setUserData(prev => {
      const newXp = (prev.xp || 0) + xpGained;
      const newLevel = Math.floor(newXp / 100) + 1; // Level up every 100 XP
      const updatedData = { ...prev, xp: newXp, level: newLevel };
      
      if (userUid) {
        saveUserData(userUid, updatedData).catch(console.error);
      }
      return updatedData;
    });

    alert(`XP Gained: +${xpGained} XP!`);
    navigateTo('dashboard');
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--primary-color)', margin: 0, textShadow: '2px 2px 0px black' }}>
          {curriculumData?.name} Lesson
        </h2>
        <button onClick={() => navigateTo('dashboard')} className="pixel-btn">⬅ Back</button>
      </div>

      {!isVideoWatched ? (
        // Lesson View (Video + Instructions)
        <div className="pixel-box" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Step 1: The Lesson</h3>
          <p style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem', lineHeight: '1.5' }}>
            Please read pages <strong>{curriculumData?.textbookPages}</strong> in your textbook, then watch the lecture below.
          </p>

          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', border: '4px solid black' }}>
            <iframe 
              src={curriculumData?.videoUrl} 
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} 
              title={curriculumData?.videoTitle}
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>

          <button onClick={() => setIsVideoWatched(true)} className="pixel-btn" style={{ marginTop: '1rem', padding: '1rem', fontSize: '1.2rem' }}>
            I've Finished the Lesson!
          </button>
        </div>
      ) : showResults ? (
        // Quiz Results View
        <div className="pixel-box animate-slide-up" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2 style={{ color: score === questions.length ? '#10b981' : 'var(--primary-color)' }}>
            Quiz Complete!
          </h2>
          <p style={{ fontFamily: 'var(--pixel-font)', fontSize: '1.5rem', margin: '2rem 0' }}>
            Score: {score} / {questions.length}
          </p>
          <button onClick={handleFinish} className="pixel-btn" style={{ padding: '1rem 2rem' }}>
            Claim XP & Return
          </button>
        </div>
      ) : (
        // Active Quiz View
        <div className="pixel-box animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Step 2: Knowledge Check</h3>
            <span style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem' }}>Q {currentQuestion + 1}/{questions.length}</span>
          </div>

          <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
            {questions[currentQuestion].question}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {questions[currentQuestion].options.map((option, index) => (
              <button 
                key={index}
                onClick={() => handleAnswerClick(option)}
                className="pixel-btn"
                style={{ textAlign: 'left', backgroundColor: 'white', color: 'black', padding: '1rem' }}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default Quiz;
