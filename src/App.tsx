import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Mic2, 
  Sparkles, 
  Settings2, 
  User, 
  Baby, 
  UserRound, 
  Wind, 
  Zap, 
  Briefcase, 
  Heart,
  History,
  Type,
  Activity
} from 'lucide-react';
import { AudioPlayer, type VoiceType, type StyleType, type SpeedType } from '@/src/components/AudioPlayer';
import { cn } from '@/src/lib/utils';

const DEFAULT_TEXT = "Trong cuộc đời, không phải ai cũng có cùng tốc độ trưởng thành. Có người thành công sớm, có người phải đi đường vòng, nhưng điều đó không quyết định giá trị của một con người. Đạo lý về sự kiên nhẫn giúp ta hiểu rằng mỗi người có một nhịp sống riêng, và việc so sánh chỉ làm ta mất đi sự bình an. Kiên nhẫn không chỉ là chờ đợi cơ hội, mà còn là tin tưởng vào chính mình trong những lúc không ai nhìn thấy. Khi ta giữ được niềm tin ấy, ta sẽ không dễ dàng bỏ cuộc chỉ vì những khó khăn tạm thời. Cuộc sống không phải là cuộc đua ngắn, mà là hành trình dài, nơi người bền bỉ thường là người đi xa nhất. Và đến cuối cùng, điều đáng quý không chỉ là đích đến, mà là con người ta đã trở thành trên suốt chặng đường đó.";

const VOICES: { id: VoiceType; name: string; icon: any; desc: string }[] = [
  { id: 'Kore', name: 'Nữ (Kore)', icon: User, desc: 'Giọng nữ tiêu chuẩn, truyền cảm' },
  { id: 'Charon', name: 'Nam (Charon)', icon: UserRound, desc: 'Giọng nam trầm ấm, mạnh mẽ' },
  { id: 'Puck', name: 'Trẻ em (Puck)', icon: Baby, desc: 'Giọng trẻ em trong sáng, vui tươi' },
  { id: 'Fenrir', name: 'Người già (Fenrir)', icon: UserRound, desc: 'Giọng người già điềm đạm, thông thái' },
  { id: 'Zephyr', name: 'Nhẹ nhàng (Zephyr)', icon: Wind, desc: 'Giọng đọc êm ái, thư giãn' },
];

const STYLES: { id: StyleType; name: string; icon: any }[] = [
  { id: 'gentle', name: 'Nhẹ nhàng', icon: Heart },
  { id: 'professional', name: 'Chuyên nghiệp', icon: Briefcase },
  { id: 'warm', name: 'Trầm ấm', icon: Activity },
  { id: 'energetic', name: 'Hào hứng', icon: Zap },
  { id: 'old', name: 'Người già', icon: UserRound },
  { id: 'child', name: 'Trẻ em', icon: Baby },
];

const SPEEDS: { id: SpeedType; name: string }[] = [
  { id: 'slow', name: 'Chậm' },
  { id: 'normal', name: 'Bình thường' },
  { id: 'fast', name: 'Nhanh' },
];

export default function App() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [voice, setVoice] = useState<VoiceType>('Kore');
  const [style, setStyle] = useState<StyleType>('gentle');
  const [speed, setSpeed] = useState<SpeedType>('normal');

  return (
    <main className="min-h-screen bg-[#0a0502] text-white/90 selection:bg-orange-500/30">
      <div className="atmosphere" />
      
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        
        {/* Left Column: Editor */}
        <div className="lg:col-span-7 space-y-8">
          <header className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3 h-3" />
              <span>AI Studio TTS Pro</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Chuyển đổi văn bản thành <span className="text-orange-500">giọng nói</span>
            </h1>
            <p className="text-white/50 text-lg max-w-xl">
              Công cụ chuyên nghiệp giúp bạn tạo ra những giọng đọc AI tự nhiên, đa dạng phong cách và cảm xúc.
            </p>
          </header>

          <div className="glass-card p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/60">
                <Type className="w-5 h-5" />
                <span className="font-medium">Văn bản đầu vào</span>
              </div>
              <span className="text-xs text-white/30">{text.length} ký tự</span>
            </div>
            
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Nhập nội dung bạn muốn chuyển thành giọng nói tại đây..."
              className={cn(
                "w-full h-64 md:h-80 bg-white/5 border border-white/10 rounded-2xl p-6",
                "text-lg leading-relaxed text-white/90 placeholder:text-white/20",
                "focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50",
                "transition-all duration-300 resize-none text-serif"
              )}
            />

            <AudioPlayer 
              text={text} 
              voice={voice} 
              style={style} 
              speed={speed} 
            />
          </div>

          <div className="flex items-center gap-6 text-white/40 text-sm">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4" />
              <span>Lịch sử gần đây</span>
            </div>
            <div className="flex items-center gap-2">
              <Settings2 className="w-4 h-4" />
              <span>Tùy chỉnh nâng cao</span>
            </div>
          </div>
        </div>

        {/* Right Column: Controls */}
        <div className="lg:col-span-5 space-y-8">
          {/* Voice Selection */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-white/60 px-2">
              <Mic2 className="w-5 h-5" />
              <h2 className="font-bold uppercase tracking-wider text-sm">Chọn giọng đọc</h2>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVoice(v.id)}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 text-left group",
                    voice === v.id 
                      ? "bg-orange-500/20 border-orange-500/50 text-white" 
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    voice === v.id ? "bg-orange-500 text-white" : "bg-white/5 text-white/40 group-hover:text-white/60"
                  )}>
                    <v.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold">{v.name}</div>
                    <div className="text-xs opacity-60">{v.desc}</div>
                  </div>
                  {voice === v.id && (
                    <motion.div layoutId="active-voice" className="w-2 h-2 rounded-full bg-orange-500" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Style & Speed */}
          <section className="glass-card p-6 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-white/60">
                <Sparkles className="w-4 h-4" />
                <h2 className="font-bold uppercase tracking-wider text-xs">Âm điệu & Phong cách</h2>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStyle(s.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all",
                      style === s.id
                        ? "bg-white/10 border-white/30 text-white"
                        : "bg-transparent border-white/5 text-white/40 hover:bg-white/5"
                    )}
                  >
                    <s.icon className="w-4 h-4" />
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-white/60">
                <Settings2 className="w-4 h-4" />
                <h2 className="font-bold uppercase tracking-wider text-xs">Tốc độ đọc</h2>
              </div>
              <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
                {SPEEDS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSpeed(s.id)}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                      speed === s.id
                        ? "bg-white/10 text-white shadow-lg"
                        : "text-white/40 hover:text-white/60"
                    )}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Pro Tips */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-500/20 to-transparent border border-orange-500/20">
            <h3 className="font-bold text-orange-400 mb-2 flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Mẹo nhỏ
            </h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Bạn có thể thêm các chỉ dẫn như "Đọc thật chậm", "Nhấn mạnh vào từ này" trực tiếp vào văn bản để AI hiểu rõ hơn ý đồ của bạn.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-white/20 text-sm">
        <p>© 2026 Nhịp Sống Riêng - Professional AI Voice Studio</p>
        <div className="flex items-center gap-8">
          <a href="#" className="hover:text-white transition-colors">Điều khoản</a>
          <a href="#" className="hover:text-white transition-colors">Bảo mật</a>
          <a href="#" className="hover:text-white transition-colors">Hỗ trợ</a>
        </div>
      </footer>
    </main>
  );
}
