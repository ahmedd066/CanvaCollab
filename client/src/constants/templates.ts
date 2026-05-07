import { CanvasItem } from "../types";

export const TEMPLATES: Record<string, Partial<CanvasItem>[]> = {
    'Presentation': [
        { type: 'shape', shape: 'rect', x: 50, y: 50, width: 800, height: 600, zIndex: 1, style: { backgroundColor: '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' } },
        { type: 'shape', shape: 'rect', x: 50, y: 50, width: 800, height: 100, zIndex: 2, style: { backgroundColor: '#8B3DFF' } },
        { type: 'text', text: 'STRATEGIC PARTNERSHIP', x: 90, y: 75, width: 720, zIndex: 10, style: { fontSize: 24, fontWeight: 800, color: '#ffffff' } },
        { type: 'text', text: 'Q3 GROWTH PLAN | 2026', x: 90, y: 110, width: 720, zIndex: 10, style: { fontSize: 14, fontWeight: 400, color: 'rgba(255,255,255,0.8)' } },
        { type: 'text', text: 'Driving Innovation\nThrough Design', x: 90, y: 200, width: 720, zIndex: 10, style: { fontSize: 56, fontWeight: 900, color: '#1a1a1a', lineHeight: 1.1 } },
        { type: 'text', text: 'In this session, we will explore the core pillars of our design system and how they translate into user satisfaction and long-term business value.', x: 90, y: 380, width: 450, zIndex: 10, style: { fontSize: 18, fontWeight: 400, color: '#555555', lineHeight: 1.6 } },
        { type: 'shape', shape: 'rect', x: 90, y: 520, width: 220, height: 50, zIndex: 5, style: { backgroundColor: '#8B3DFF', borderRadius: '4px' } },
        { type: 'text', text: 'GET STARTED', x: 90, y: 535, width: 220, zIndex: 10, style: { fontSize: 16, fontWeight: 700, color: '#ffffff', textAlign: 'center' } },
        { type: 'shape', shape: 'circle', x: 580, y: 250, width: 220, height: 220, zIndex: 2, style: { backgroundColor: '#f0f0f0' } },
        { type: 'text', text: 'PHOTO', x: 580, y: 350, width: 220, zIndex: 10, style: { fontSize: 16, fontWeight: 700, color: '#aaa', textAlign: 'center' } }
    ],
    'Logo': [
        { type: 'shape', shape: 'rect', x: 50, y: 50, width: 800, height: 800, zIndex: 1, style: { backgroundColor: '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' } },
        { type: 'shape', shape: 'circle', x: 300, y: 150, width: 300, height: 300, zIndex: 2, style: { backgroundColor: '#8B3DFF' } },
        { type: 'shape', shape: 'circle', x: 325, y: 175, width: 250, height: 250, zIndex: 3, style: { backgroundColor: '#ffffff' } },
        { type: 'text', text: 'AC', x: 325, y: 235, width: 250, zIndex: 10, style: { fontSize: 100, fontWeight: 900, color: '#8B3DFF', textAlign: 'center' } },
        { type: 'text', text: 'ALPHA CREATIVE', x: 50, y: 550, width: 800, zIndex: 10, style: { fontSize: 48, fontWeight: 800, color: '#1a1a1a', letterSpacing: '4px', textAlign: 'center' } },
        { type: 'text', text: 'ESTABLISHED 2026', x: 50, y: 640, width: 800, zIndex: 10, style: { fontSize: 18, fontWeight: 600, color: '#8B3DFF', textAlign: 'center', letterSpacing: '2px' } }
    ],
    'Poster': [
        { type: 'shape', shape: 'rect', x: 50, y: 50, width: 800, height: 1100, zIndex: 1, style: { backgroundColor: '#1a1a1a' } },
        { type: 'shape', shape: 'rect', x: 90, y: 90, width: 720, height: 1020, zIndex: 2, style: { border: '4px solid #8B3DFF' } },
        { type: 'text', text: 'SATURDAY NIGHT', x: 130, y: 150, width: 640, zIndex: 10, style: { fontSize: 24, fontWeight: 700, color: '#8B3DFF' } },
        { type: 'text', text: 'TECH\nCON 26', x: 130, y: 210, width: 640, zIndex: 10, style: { fontSize: 120, fontWeight: 900, color: '#ffffff', lineHeight: 0.9 } },
        { type: 'shape', shape: 'rect', x: 130, y: 500, width: 640, height: 320, zIndex: 3, style: { backgroundColor: '#333333', borderRadius: '16px' } },
        { type: 'text', text: 'The biggest networking event of the year. Featuring guest speakers from leading tech companies.', x: 170, y: 570, width: 560, zIndex: 10, style: { fontSize: 28, fontWeight: 400, color: '#cccccc', lineHeight: 1.6 } },
        { type: 'text', text: 'ADMISSION: FREE', x: 170, y: 730, width: 560, zIndex: 10, style: { fontSize: 32, fontWeight: 800, color: '#8B3DFF' } },
        { type: 'text', text: 'MAY 15 | 8:00 PM | DOWNTOWN ARENA', x: 130, y: 1010, width: 640, zIndex: 10, style: { fontSize: 20, fontWeight: 700, color: '#ffffff', textAlign: 'center', letterSpacing: '2px' } }
    ],
    'Business Card': [
        { type: 'shape', shape: 'rect', x: 150, y: 150, width: 600, height: 350, zIndex: 1, style: { backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 12px 40px rgba(0,0,0,0.15)' } },
        { type: 'shape', shape: 'rect', x: 150, y: 150, width: 200, height: 350, zIndex: 2, style: { backgroundColor: '#1a1a1a', borderRadius: '8px 0 0 8px' } },
        { type: 'text', text: 'AC', x: 150, y: 260, width: 200, zIndex: 10, style: { fontSize: 60, fontWeight: 900, color: '#8B3DFF', textAlign: 'center' } },
        { type: 'text', text: 'JORDAN SMITH', x: 390, y: 200, width: 320, zIndex: 10, style: { fontSize: 32, fontWeight: 800, color: '#1a1a1a' } },
        { type: 'text', text: 'Creative Director', x: 390, y: 250, width: 320, zIndex: 10, style: { fontSize: 16, fontWeight: 600, color: '#8B3DFF' } },
        { type: 'shape', shape: 'rect', x: 390, y: 290, width: 40, height: 4, zIndex: 5, style: { backgroundColor: '#8B3DFF' } },
        { type: 'text', text: '📞 +1 (555) 012-3456\n✉️ jordan@agency.com\n🌐 www.agency.com\n📍 123 Studio St, NY', x: 390, y: 330, width: 320, zIndex: 10, style: { fontSize: 14, fontWeight: 400, color: '#666', lineHeight: 2 } }
    ],
    'Social Media': [
        { type: 'shape', shape: 'rect', x: 50, y: 50, width: 800, height: 800, zIndex: 1, style: { backgroundColor: '#8B3DFF', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' } },
        { type: 'text', text: 'FLASH\nSALE', x: 130, y: 130, width: 640, zIndex: 10, style: { fontSize: 110, fontWeight: 900, color: '#ffffff', lineHeight: 0.9 } },
        { type: 'text', text: 'UP TO 70% OFF', x: 130, y: 380, width: 640, zIndex: 10, style: { fontSize: 44, fontWeight: 700, color: '#fb923c' } },
        { type: 'shape', shape: 'rect', x: 130, y: 460, width: 640, height: 280, zIndex: 3, style: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '24px' } },
        { type: 'text', text: 'Limited time offer on all premium subscriptions. Upgrade your workspace today.', x: 170, y: 520, width: 560, zIndex: 10, style: { fontSize: 26, fontWeight: 400, color: '#ffffff', lineHeight: 1.5 } },
        { type: 'shape', shape: 'rect', x: 170, y: 640, width: 280, height: 60, zIndex: 5, style: { backgroundColor: '#ffffff', borderRadius: '30px' } },
        { type: 'text', text: 'REDEEM NOW', x: 170, y: 658, width: 280, zIndex: 10, style: { fontSize: 20, fontWeight: 800, color: '#8B3DFF', textAlign: 'center' } }
    ],
    'Resume': [
        { type: 'shape', shape: 'rect', x: 0, y: 0, width: 800, height: 1100, zIndex: 1, style: { backgroundColor: '#ffffff' } },
        { type: 'shape', shape: 'rect', x: 0, y: 0, width: 240, height: 1100, zIndex: 2, style: { backgroundColor: '#1a1a1a' } },
        
        // Sidebar Content
        { type: 'text', text: 'CONTACT', x: 30, y: 50, width: 180, zIndex: 10, style: { fontSize: 16, fontWeight: 800, color: '#ffffff' } },
        { type: 'text', text: 'rivera@email.com\n+1 234 567 890\nNew York, NY\nportfolio.dev', x: 30, y: 90, width: 180, zIndex: 10, style: { fontSize: 11, fontWeight: 400, color: '#cccccc', lineHeight: 2 } },
        
        { type: 'text', text: 'SKILLS', x: 30, y: 240, width: 180, zIndex: 10, style: { fontSize: 16, fontWeight: 800, color: '#ffffff' } },
        { type: 'text', text: 'React & Next.js\nTypeScript\nNode.js\nAWS Cloud\nPostgreSQL\nSystem Design', x: 30, y: 280, width: 180, zIndex: 10, style: { fontSize: 12, fontWeight: 500, color: '#ffffff', lineHeight: 2.2 } },
        
        { type: 'text', text: 'EDUCATION', x: 30, y: 480, width: 180, zIndex: 10, style: { fontSize: 16, fontWeight: 800, color: '#ffffff' } },
        { type: 'text', text: 'BS Computer Science\nState University\n2018 - 2022', x: 30, y: 520, width: 180, zIndex: 10, style: { fontSize: 11, fontWeight: 400, color: '#cccccc', lineHeight: 1.8 } },

        // Main Content
        { type: 'text', text: 'ALEX RIVERA', x: 280, y: 50, width: 480, zIndex: 10, style: { fontSize: 48, fontWeight: 900, color: '#1a1a1a' } },
        { type: 'text', text: 'SENIOR SOFTWARE ENGINEER', x: 280, y: 110, width: 480, zIndex: 10, style: { fontSize: 18, fontWeight: 700, color: '#8B3DFF' } },
        
        { type: 'text', text: 'SUMMARY', x: 280, y: 180, width: 480, zIndex: 10, style: { fontSize: 20, fontWeight: 800, color: '#1a1a1a' } },
        { type: 'shape', shape: 'rect', x: 280, y: 215, width: 480, height: 2, zIndex: 5, style: { backgroundColor: '#eee' } },
        { type: 'text', text: 'Passionate engineer with 5+ years of experience building scalable web applications. Expert in modern React ecosystems, cloud architecture, and high-performance system design.', x: 280, y: 235, width: 480, zIndex: 10, style: { fontSize: 13, fontWeight: 400, color: '#444', lineHeight: 1.6 } },

        { type: 'text', text: 'EXPERIENCE', x: 280, y: 360, width: 480, zIndex: 10, style: { fontSize: 20, fontWeight: 800, color: '#1a1a1a' } },
        { type: 'shape', shape: 'rect', x: 280, y: 395, width: 480, height: 2, zIndex: 5, style: { backgroundColor: '#eee' } },
        
        { type: 'text', text: 'Senior Developer | Tech Corp', x: 280, y: 420, width: 300, zIndex: 10, style: { fontSize: 15, fontWeight: 700 } },
        { type: 'text', text: '• Architected a real-time collaboration engine using WebSockets.\n• Improved platform performance by 40% through code splitting.\n• Mentored a team of 12 junior and mid-level developers.', x: 280, y: 450, width: 480, zIndex: 10, style: { fontSize: 12, fontWeight: 400, color: '#555', lineHeight: 1.6 } },

        { type: 'text', text: 'Full Stack Engineer | Startup Inc', x: 280, y: 580, width: 300, zIndex: 10, style: { fontSize: 15, fontWeight: 700 } },
        { type: 'text', text: '• Developed the core API using Node.js and GraphQL.\n• Led the migration from monolithic to microservices architecture.\n• Successfully integrated Stripe for global payment processing.', x: 280, y: 610, width: 480, zIndex: 10, style: { fontSize: 12, fontWeight: 400, color: '#555', lineHeight: 1.6 } }
    ]
};
