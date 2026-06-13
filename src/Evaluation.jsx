import React from 'react';

function Evaluation({ userData, navigateTo }) {
  // Mock Data for the 15-Day Evaluation
  const mockReport = {
    period: "Days 1 - 15",
    overallScore: "82%",
    subjects: [
      { name: "Math", score: "90%", status: "Excellent" },
      { name: "Physics", score: "65%", status: "Needs Review" },
      { name: "Biology", score: "88%", status: "Great" },
      { name: "Chemistry", score: "85%", status: "Great" }
    ],
    analysis: {
      strengths: "Incredible retention in Math and Biology. You consistently nail the quizzes on the first try.",
      weaknesses: "Struggling slightly with Physics, specifically regarding Newton's Laws and force vectors.",
      potential: "If you focus on Physics fundamentals, your overall average will easily cross 90% next period!"
    },
    recoveryPlan: [
      "Review textbook pages 20-30 for Physics.",
      "Re-watch 'Newton's Laws Explained' video.",
      "A 'Physics Revision Spot' has been automatically added to your schedule for this Thursday at 5:00 PM."
    ]
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--primary-color)', margin: 0, textShadow: '2px 2px 0px black' }}>
          📊 15-Day Evaluation
        </h2>
        <button onClick={() => navigateTo('dashboard')} className="pixel-btn">⬅ Back</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Report Card */}
        <div className="pixel-box" style={{ backgroundColor: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Report Card ({mockReport.period})</h3>
            <span style={{ fontFamily: 'var(--pixel-font)', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
              Overall: {mockReport.overallScore}
            </span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {mockReport.subjects.map((subj, index) => (
              <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', borderBottom: '2px dashed #ccc' }}>
                <strong style={{ fontFamily: 'var(--main-font)', fontSize: '1.2rem' }}>{subj.name}</strong>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span style={{ color: subj.score < '70%' ? '#e94560' : '#10b981', fontWeight: 'bold' }}>{subj.status}</span>
                  <span style={{ fontFamily: 'var(--pixel-font)' }}>{subj.score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Analysis */}
        <div className="pixel-box" style={{ backgroundColor: '#1a1a2e', color: 'white', borderColor: 'var(--primary-color)' }}>
          <h3 style={{ color: 'var(--primary-color)', marginTop: 0 }}>🤖 Teacho's AI Analysis</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <strong style={{ color: '#10b981' }}>🟢 Strengths:</strong>
              <p style={{ margin: '0.2rem 0', lineHeight: '1.5' }}>{mockReport.analysis.strengths}</p>
            </div>
            <div>
              <strong style={{ color: '#e94560' }}>🔴 Weaknesses:</strong>
              <p style={{ margin: '0.2rem 0', lineHeight: '1.5' }}>{mockReport.analysis.weaknesses}</p>
            </div>
            <div>
              <strong style={{ color: '#bdf2f5' }}>⭐ Potential:</strong>
              <p style={{ margin: '0.2rem 0', lineHeight: '1.5' }}>{mockReport.analysis.potential}</p>
            </div>
          </div>
        </div>

        {/* Recovery Plan */}
        <div className="pixel-box" style={{ backgroundColor: '#fce4ec', borderColor: '#e91e63' }}>
          <h3 style={{ color: '#e91e63', marginTop: 0 }}>🚑 Recovery Plan</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
            Based on your quiz performance, I have generated a custom recovery plan to fix fallbacks:
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {mockReport.recoveryPlan.map((step, index) => (
              <li key={index} style={{ fontFamily: 'var(--main-font)', fontWeight: '600' }}>{step}</li>
            ))}
          </ul>
          <button className="pixel-btn" style={{ marginTop: '1.5rem', width: '100%', backgroundColor: '#e91e63', color: 'white' }}>
            Accept & Update Schedule
          </button>
        </div>

      </div>

    </div>
  );
}

export default Evaluation;
