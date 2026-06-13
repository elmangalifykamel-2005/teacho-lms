import React, { useState } from 'react';

function VideoLibrary({ navigateTo }) {
  const [activeCategory, setActiveCategory] = useState('Physics');

  const categories = ['Physics', 'Biology', 'Chemistry', 'Math'];

  // Dummy YouTube video data
  const videos = {
    Physics: [
      { id: '1', title: 'Newton\'s Laws Explained', url: 'https://www.youtube.com/embed/kKKM8Y-u7ds', xp: 50 },
      { id: '2', title: 'Understanding Gravity', url: 'https://www.youtube.com/embed/suOEAqI0nZ0', xp: 40 },
    ],
    Biology: [
      { id: '3', title: 'The Cell Cycle', url: 'https://www.youtube.com/embed/QVCjdNxJreE', xp: 60 },
      { id: '4', title: 'DNA Replication', url: 'https://www.youtube.com/embed/TNKWgcFPHqw', xp: 50 },
    ],
    Chemistry: [
      { id: '5', title: 'Periodic Table Basics', url: 'https://www.youtube.com/embed/0RRVV4Diomg', xp: 45 },
    ],
    Math: [
      { id: '6', title: 'Algebra Fundamentals', url: 'https://www.youtube.com/embed/NybHckSEQBI', xp: 100 },
    ]
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--primary-color)', margin: 0, textShadow: '2px 2px 0px black' }}>📺 Video Library</h2>
        <button onClick={() => navigateTo('dashboard')} className="pixel-btn">⬅ Back</button>
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {categories.map(cat => (
          <button 
            key={cat} 
            onClick={() => setActiveCategory(cat)}
            className="pixel-btn"
            style={{ 
              backgroundColor: activeCategory === cat ? 'var(--primary-color)' : 'white',
              color: activeCategory === cat ? 'white' : 'black',
              border: activeCategory === cat ? '4px solid black' : '4px solid var(--text-muted)'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Video Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
        {videos[activeCategory].map(video => (
          <div key={video.id} className="pixel-box" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', border: '4px solid black' }}>
              <iframe 
                src={video.url} 
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} 
                title={video.title}
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, fontFamily: 'var(--main-font)', fontSize: '1.1rem' }}>{video.title}</h4>
              <span style={{ fontFamily: 'var(--pixel-font)', fontSize: '0.8rem', color: 'var(--primary-hover)' }}>+{video.xp} XP</span>
            </div>
            
            <button className="pixel-btn" style={{ width: '100%' }}>Mark as Watched</button>
          </div>
        ))}
        
        {videos[activeCategory].length === 0 && (
          <p style={{ fontFamily: 'var(--pixel-font)' }}>No videos uploaded yet!</p>
        )}
      </div>

    </div>
  );
}

export default VideoLibrary;
