import React from 'react';
import './index.css';

import curriculumData from './data/curriculum.json';

function Dashboard({ userData = {}, navigateTo, setActiveLesson }) {
  // Use a hardcoded "Day 1" for demonstration
  const currentDayIndex = 1; 

  // Dynamic Schedule Generation based on Curriculum
  const generateQuests = () => {
    let generatedQuests = [];
    let idCounter = 1;

    // 1. Inject Prayer Times
    if (userData.includePrayers) {
      generatedQuests.push({ id: idCounter++, type: 'prayer', title: 'Fajr Prayer', icon: '🕌', xp: 20, completed: false });
      generatedQuests.push({ id: idCounter++, type: 'prayer', title: 'Dhuhr Prayer', icon: '🕌', xp: 20, completed: false });
      generatedQuests.push({ id: idCounter++, type: 'prayer', title: 'Asr Prayer', icon: '🕌', xp: 20, completed: false });
      generatedQuests.push({ id: idCounter++, type: 'prayer', title: 'Maghrib Prayer', icon: '🕌', xp: 20, completed: false });
      generatedQuests.push({ id: idCounter++, type: 'prayer', title: 'Isha Prayer', icon: '🕌', xp: 20, completed: false });
    }

    // 2. Inject Activities
    if (userData.activities) {
       const activityStr = String(userData.activities);
       const titleStr = activityStr.length > 20 ? activityStr.substring(0, 20) + '...' : activityStr;
       generatedQuests.push({ id: idCounter++, type: 'activity', title: 'Activity: ' + titleStr, icon: '🏃‍♂️', xp: 50, completed: false });
    }

    // 3. Inject Curriculum Study Blocks for the current day
    const dayCurriculum = curriculumData.curriculum.find(d => d.dayIndex === currentDayIndex);
    if (dayCurriculum) {
      dayCurriculum.subjects.forEach(subject => {
        generatedQuests.push({ 
          id: idCounter++, 
          type: 'study',
          title: `${subject.name}: ${subject.topic}`, 
          subtitle: `Read Pages: ${subject.textbookPages} | Watch: ${subject.videoTitle}`,
          icon: '📚', 
          xp: 100, 
          completed: false,
          curriculumData: subject
        });
      });
    }

    // Sort quests if Night Owl vs Early Bird (mock logic)
    if (userData.preference && String(userData.preference).toLowerCase().includes('early')) {
       // Reverse so study blocks are at the top
       generatedQuests = generatedQuests.sort((a, b) => (a.icon === '📚' ? -1 : 1));
    }

    return generatedQuests;
  };

  const quests = generateQuests();

  const totalXP = quests.reduce((acc, q) => acc + q.xp, 0) || 1;
  const earnedXP = quests.filter(q => q.completed).reduce((acc, q) => acc + q.xp, 0);
  const xpPercentage = Math.round((earnedXP / totalXP) * 100);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      
      {/* Header / Stats Bar */}
      <header className="pixel-box" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ color: 'var(--primary-color)', margin: 0 }}>LVL {userData.level || 1}</h2>
            <p style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem', margin: '0.5rem 0 0 0' }}>{userData.name || 'Student'}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
             <img src="/teacho.png" alt="Teacho Avatar" style={{ height: '50px', filter: 'drop-shadow(2px 2px 0px rgba(0,0,0,0.3))' }} onError={(e) => { e.target.style.display = 'none'; }} />
          </div>
        </div>

        {/* XP Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--pixel-font)', fontSize: '0.7rem', marginBottom: '0.5rem' }}>
            <span>XP</span>
            <span>{earnedXP}/{totalXP}</span>
          </div>
          <div style={{ width: '100%', height: '24px', border: '4px solid black', backgroundColor: 'white' }}>
            <div style={{ width: `${xpPercentage}%`, height: '100%', backgroundColor: 'var(--secondary-color)', transition: 'width 0.5s ease-in-out' }}></div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flex: 1, gap: '2rem', flexWrap: 'wrap' }}>
        
        {/* Today's Quests */}
        <div style={{ flex: 2, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ textShadow: '2px 2px 0px white' }}>Today's Quests</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {quests.map(quest => (
              <div key={quest.id} className="pixel-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', opacity: quest.completed ? 0.6 : 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ fontSize: '1.5rem' }}>{quest.icon}</div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontFamily: 'var(--main-font)', fontSize: '1.2rem', fontWeight: '600', textDecoration: quest.completed ? 'line-through' : 'none' }}>{quest.title}</span>
                    {quest.subtitle && (
                      <span style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{quest.subtitle}</span>
                    )}
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem', color: 'var(--primary-color)' }}>
                    +{quest.xp} XP
                  </div>
                  {quest.type === 'study' && !quest.completed && (
                    <button 
                      onClick={() => {
                        if (setActiveLesson) setActiveLesson(quest.curriculumData);
                        navigateTo('quiz');
                      }} 
                      className="pixel-btn" 
                      style={{ padding: '0.5rem', fontSize: '0.7rem' }}
                    >
                      START 📖
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side Menu / Quick Actions */}
        <div style={{ flex: 1, minWidth: '200px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
           <button onClick={() => navigateTo('calendar')} className="pixel-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>📅 Full Schedule</button>
           <button onClick={() => navigateTo('evaluation')} className="pixel-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>📊 15-Day Eval</button>
           <button onClick={() => navigateTo('honorboard')} className="pixel-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🏆 Honor Board</button>
           <button onClick={() => navigateTo('library')} className="pixel-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>📺 Video Library</button>
           <button onClick={() => navigateTo('onboarding')} className="pixel-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>💬 Ask Teacho</button>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
