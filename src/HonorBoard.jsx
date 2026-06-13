import React, { useState, useEffect } from 'react';
import './index.css';
import { fetchAllUsers } from './firebase';

function HonorBoard({ userData = {}, navigateTo }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLeaderboard = async () => {
      // 1. Fetch real users from Firebase
      const liveUsers = await fetchAllUsers();
      
      // 2. Fallback / Padding mock students (so it always looks full)
      const mockStudents = [
        { name: "Ahmed Y.", xp: 1450, level: 5, isMock: true },
        { name: "Sara M.", xp: 1320, level: 4, isMock: true },
        { name: "Omar K.", xp: 1210, level: 4, isMock: true },
        { name: "Layla F.", xp: 980, level: 3, isMock: true },
        { name: "Youssef N.", xp: 850, level: 3, isMock: true },
      ];

      // Format real users
      const formattedLiveUsers = liveUsers.map(u => ({
        name: u.name || "Anonymous",
        xp: u.xp || 0,
        level: u.level || 1,
        isCurrentUser: u.name === userData.name, // Basic matching, ideally use UID
      }));

      // Combine and filter out duplicates by name (simple deduplication for aesthetics)
      const allStudents = [...formattedLiveUsers, ...mockStudents];
      const uniqueStudents = Array.from(new Map(allStudents.map(item => [item.name, item])).values());

      // Make sure the current user is always included even if they didn't sync yet
      if (!uniqueStudents.find(s => s.name === userData.name)) {
        uniqueStudents.push({
          name: userData.name || "You",
          xp: userData.xp || 0,
          level: userData.level || 1,
          isCurrentUser: true
        });
      }

      // Sort by XP descending
      uniqueStudents.sort((a, b) => b.xp - a.xp);
      
      setLeaderboard(uniqueStudents);
      setLoading(false);
    };

    loadLeaderboard();
  }, [userData]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--primary-color)', margin: 0, textShadow: '2px 2px 0px black' }}>
          🏆 Honor Board
        </h2>
        <button onClick={() => navigateTo('dashboard')} className="pixel-btn">⬅ Back</button>
      </div>

      {/* Main Leaderboard Box */}
      <div className="pixel-box" style={{ backgroundColor: 'white', padding: '1rem' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid black', paddingBottom: '0.5rem', marginBottom: '1rem', fontFamily: 'var(--pixel-font)' }}>
          <span style={{ flex: 0.5, textAlign: 'center' }}>RANK</span>
          <span style={{ flex: 2 }}>STUDENT</span>
          <span style={{ flex: 1, textAlign: 'center' }}>LVL</span>
          <span style={{ flex: 1, textAlign: 'right' }}>XP</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {leaderboard.map((student, index) => {
            const rank = index + 1;
            let medal = '';
            if (rank === 1) medal = '🥇';
            else if (rank === 2) medal = '🥈';
            else if (rank === 3) medal = '🥉';

            return (
              <div 
                key={index} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '0.75rem', 
                  backgroundColor: student.isCurrentUser ? 'var(--primary-color)' : (index % 2 === 0 ? '#f8f9fa' : 'white'),
                  color: student.isCurrentUser ? 'white' : 'black',
                  border: student.isCurrentUser ? '4px solid black' : 'none',
                  transform: student.isCurrentUser ? 'scale(1.02)' : 'none',
                  transition: 'transform 0.2s ease',
                  boxShadow: student.isCurrentUser ? '4px 4px 0px rgba(0,0,0,0.2)' : 'none',
                  fontWeight: student.isCurrentUser ? 'bold' : 'normal'
                }}
              >
                <div style={{ flex: 0.5, textAlign: 'center', fontFamily: 'var(--pixel-font)', fontSize: '1.2rem' }}>
                  {medal ? medal : `#${rank}`}
                </div>
                <div style={{ flex: 2, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {student.isCurrentUser && <span style={{ fontSize: '1.2rem' }}>⭐</span>}
                  <span style={{ fontFamily: 'var(--main-font)', fontSize: '1.1rem' }}>{student.name}</span>
                </div>
                <div style={{ flex: 1, textAlign: 'center', fontFamily: 'var(--pixel-font)' }}>
                  {student.level}
                </div>
                <div style={{ flex: 1, textAlign: 'right', fontFamily: 'var(--pixel-font)', color: student.isCurrentUser ? 'white' : 'var(--primary-color)' }}>
                  {student.xp}
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Motivational Footer */}
      <div style={{ textAlign: 'center', marginTop: '2rem', fontFamily: 'var(--pixel-font)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Complete daily quests and quizzes to climb the ranks!
      </div>

    </div>
  );
}

export default HonorBoard;
