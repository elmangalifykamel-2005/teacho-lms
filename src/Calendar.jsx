import React, { useState } from 'react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function Calendar({ userData = {}, navigateTo }) {
  const [currentDayIndex, setCurrentDayIndex] = useState(new Date().getDay()); // Default to today
  
  const currentDayName = DAYS[currentDayIndex];

  const handlePrevDay = () => {
    setCurrentDayIndex((prev) => (prev === 0 ? 6 : prev - 1));
  };

  const handleNextDay = () => {
    setCurrentDayIndex((prev) => (prev === 6 ? 0 : prev + 1));
  };

  // Generate fake timeline based on user preferences
  const generateEvents = () => {
    const events = [];
    
    // Add School
    events.push({ time: '08:00 AM', title: 'School', color: '#e2e8f0', icon: '🏫' });
    events.push({ time: '12:00 PM', title: 'Lunch Break', color: '#e2e8f0', icon: '🥪' });
    events.push({ time: '03:00 PM', title: 'School Ends', color: '#e2e8f0', icon: '🚌' });

    // Prayer Times (Mock times, these would ideally be calculated based on geolocation)
    if (userData.includePrayers) {
      events.push({ time: '05:00 AM', title: 'Fajr', color: 'var(--primary-color)', icon: '🕌' });
      events.push({ time: '01:00 PM', title: 'Dhuhr', color: 'var(--primary-color)', icon: '🕌' });
      events.push({ time: '04:30 PM', title: 'Asr', color: 'var(--primary-color)', icon: '🕌' });
      events.push({ time: '07:30 PM', title: 'Maghrib', color: 'var(--primary-color)', icon: '🕌' });
      events.push({ time: '09:00 PM', title: 'Isha', color: 'var(--primary-color)', icon: '🕌' });
    }

    // Extracurriculars
    if (userData.activities) {
       // Just blindly place it at 5 PM for the demo
       events.push({ time: '05:00 PM', title: String(userData.activities).substring(0, 20), color: 'var(--secondary-color)', icon: '🏃‍♂️' });
    }

    // Study Blocks
    const targetHours = parseInt(userData.studyHours) || 2;
    const isNightOwl = userData.preference && String(userData.preference).toLowerCase().includes('night');
    
    let studyStartTime = isNightOwl ? 20 : 16; // 8 PM or 4 PM

    for (let i = 0; i < targetHours; i++) {
       const timeString = studyStartTime > 12 ? `${studyStartTime - 12}:00 PM` : `${studyStartTime}:00 AM`;
       events.push({ time: timeString, title: 'Deep Work (1hr)', color: '#10b981', icon: '📚' });
       studyStartTime++;
    }

    // Sort events by time string (hacky sort for 12hr format for visual flow)
    const parseTime = (timeStr) => {
      const [time, modifier] = timeStr.split(' ');
      let [hours, minutes] = time.split(':');
      if (hours === '12') {
        hours = '00';
      }
      if (modifier === 'PM') {
        hours = parseInt(hours, 10) + 12;
      }
      return parseInt(hours) * 60 + parseInt(minutes);
    };

    return events.sort((a, b) => parseTime(a.time) - parseTime(b.time));
  };

  const todaysEvents = generateEvents();

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--primary-color)', margin: 0, textShadow: '2px 2px 0px black' }}>📅 Schedule</h2>
        <button onClick={() => navigateTo('dashboard')} className="pixel-btn">⬅ Back</button>
      </div>

      {/* Day Navigator */}
      <div className="pixel-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1rem', backgroundColor: 'white' }}>
        <button onClick={handlePrevDay} className="pixel-btn" style={{ padding: '0.5rem 1rem' }}>◀</button>
        <h3 style={{ margin: 0, fontFamily: 'var(--pixel-font)' }}>{currentDayName}</h3>
        <button onClick={handleNextDay} className="pixel-btn" style={{ padding: '0.5rem 1rem' }}>▶</button>
      </div>

      {/* Timeline View */}
      <div className="pixel-box" style={{ flex: 1, backgroundColor: 'white', padding: '1rem', overflowY: 'auto' }}>
        
        {todaysEvents.map((event, index) => (
          <div key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', position: 'relative' }}>
            
            {/* Timeline Line (connector) */}
            {index < todaysEvents.length - 1 && (
              <div style={{ position: 'absolute', left: '35px', top: '40px', bottom: '-20px', width: '4px', backgroundColor: 'black', zIndex: 1 }}></div>
            )}

            {/* Time */}
            <div style={{ minWidth: '80px', fontFamily: 'var(--pixel-font)', fontSize: '0.8rem', textAlign: 'right', paddingTop: '0.5rem', color: 'var(--text-muted)' }}>
              {event.time}
            </div>

            {/* Event Block */}
            <div style={{ 
              flex: 1, 
              border: '4px solid black', 
              backgroundColor: event.color, 
              padding: '1rem', 
              boxShadow: '4px 4px 0px black',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              zIndex: 2
            }}>
              <div style={{ fontSize: '1.5rem' }}>{event.icon}</div>
              <div style={{ fontFamily: 'var(--main-font)', fontWeight: '600', fontSize: '1.2rem', color: 'black' }}>
                {event.title}
              </div>
            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Calendar;
