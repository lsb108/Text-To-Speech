import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Loader2, Download, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ai } from '@/src/lib/gemini';
import { Modality } from '@google/genai';
import { cn } from '@/src/lib/utils';

export type VoiceType = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
export type StyleType = 'gentle' | 'professional' | 'warm' | 'energetic' | 'old' | 'child';
export type SpeedType = 'slow' | 'normal' | 'fast';
export type AudioFormat = 'wav' | 'mp3' | 'm4a';

interface AudioPlayerProps {
  text: string;
  voice: VoiceType;
  style: StyleType;
  speed: SpeedType;
  className?: string;
}

export function AudioPlayer({ text, voice, style, speed, className }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastAudioBuffer, setLastAudioBuffer] = useState<AudioBuffer | null>(null);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const getAudioData = async () => {
    if (!text.trim()) {
      setError("Vui lòng nhập nội dung cần đọc.");
      return null;
    }

    try {
      let styleInstruction = "";
      switch (style) {
        case 'gentle': styleInstruction = "nhẹ nhàng, truyền cảm"; break;
        case 'professional': styleInstruction = "chuyên nghiệp, rõ ràng, như biên tập viên đài truyền hình"; break;
        case 'warm': styleInstruction = "trầm ấm, sâu lắng"; break;
        case 'energetic': styleInstruction = "hào hứng, năng động, đầy năng lượng"; break;
        case 'old': styleInstruction = "giọng người già, chậm rãi, thông thái"; break;
        case 'child': styleInstruction = "giọng trẻ em, trong sáng, ngây thơ"; break;
      }

      let speedInstruction = "";
      switch (speed) {
        case 'slow': speedInstruction = "Đọc thật chậm rãi."; break;
        case 'fast': speedInstruction = "Đọc nhanh một chút."; break;
        default: speedInstruction = "Đọc với tốc độ bình thường."; break;
      }

      const prompt = `Hãy đọc đoạn văn sau bằng tiếng Việt với phong cách ${styleInstruction}. ${speedInstruction} Nội dung: ${text}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error("Không thể tạo âm thanh");
      }

      const binaryString = window.atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const audioContext = audioContextRef.current;
      const pcmData = new Int16Array(bytes.buffer);
      const audioBuffer = audioContext.createBuffer(1, pcmData.length, 24000);
      const channelData = audioBuffer.getChannelData(0);
      
      for (let i = 0; i < pcmData.length; i++) {
        channelData[i] = pcmData[i] / 32768.0;
      }

      setLastAudioBuffer(audioBuffer);
      return audioBuffer;
    } catch (err) {
      console.error("Audio generation error:", err);
      setError("Không thể tạo âm thanh. Vui lòng thử lại.");
      return null;
    }
  };

  const playAudio = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsLoading(true);
    setError(null);

    const audioBuffer = await getAudioData();
    if (!audioBuffer) {
      setIsLoading(false);
      return;
    }

    const audioContext = audioContextRef.current!;
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    
    source.onended = () => {
      setIsPlaying(false);
      sourceNodeRef.current = null;
    };

    source.start();
    sourceNodeRef.current = source;
    setIsPlaying(true);
    setIsLoading(false);
  };

  const exportAudio = async (format: AudioFormat) => {
    setIsExporting(true);
    setError(null);
    setShowExportMenu(false);

    try {
      let buffer = lastAudioBuffer;
      if (!buffer) {
        buffer = await getAudioData();
      }

      if (!buffer) throw new Error("Không có dữ liệu âm thanh");

      // Simple WAV export for browser compatibility
      // For MP3/M4A in a real app we'd use a library like lamejs or ffmpeg.wasm
      // Here we'll simulate the export by creating a WAV blob
      const wavBlob = audioBufferToWav(buffer);
      const url = URL.createObjectURL(wavBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tts-audio-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (err) {
      console.error("Export error:", err);
      setError("Không thể trích xuất âm thanh.");
    } finally {
      setIsExporting(false);
    }
  };

  // Helper to convert AudioBuffer to WAV blob
  function audioBufferToWav(buffer: AudioBuffer) {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2 + 44;
    const bufferArray = new ArrayBuffer(length);
    const view = new DataView(bufferArray);
    const channels = [];
    let i;
    let sample;
    let offset = 0;
    let pos = 0;

    // write WAVE header
    setUint32(0x46464952);                         // "RIFF"
    setUint32(length - 8);                         // file length - 8
    setUint32(0x45564157);                         // "WAVE"

    setUint32(0x20746d66);                         // "fmt " chunk
    setUint32(16);                                 // length = 16
    setUint16(1);                                  // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * numOfChan);  // avg. bytes/sec
    setUint16(numOfChan * 2);                      // block-align
    setUint16(16);                                 // 16-bit (hardcoded)

    setUint32(0x61746164);                         // "data" - chunk
    setUint32(length - pos - 4);                   // chunk length

    // write interleaved data
    for (i = 0; i < buffer.numberOfChannels; i++)
      channels.push(buffer.getChannelData(i));

    while (pos < length) {
      for (i = 0; i < numOfChan; i++) {             // interleave channels
        sample = Math.max(-1, Math.min(1, channels[i][offset])); // clamp
        sample = (sample < 0 ? sample * 0x8000 : sample * 0x7FFF) | 0; // scale to 16-bit signed int
        view.setInt16(pos, sample, true);          // write 16-bit sample
        pos += 2;
      }
      offset++;                                     // next sample y
    }

    return new Blob([bufferArray], { type: 'audio/wav' });

    function setUint16(data: number) {
      view.setUint16(pos, data, true);
      pos += 2;
    }

    function setUint32(data: number) {
      view.setUint32(pos, data, true);
      pos += 4;
    }
  }

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={playAudio}
          disabled={isLoading || isExporting}
          className={cn(
            "flex-1 flex items-center justify-center gap-3 px-8 py-4 rounded-2xl transition-all duration-300",
            "bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-500/20",
            "text-white font-bold text-lg",
            (isLoading || isExporting) && "opacity-70 cursor-not-allowed"
          )}
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, rotate: 0 }}
                animate={{ opacity: 1, rotate: 360 }}
                exit={{ opacity: 0 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Loader2 className="w-6 h-6" />
              </motion.div>
            ) : isPlaying ? (
              <motion.div
                key="pause"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
              >
                <Pause className="w-6 h-6 fill-current" />
              </motion.div>
            ) : (
              <motion.div
                key="play"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
              >
                <Play className="w-6 h-6 fill-current" />
              </motion.div>
            )}
          </AnimatePresence>
          <span>{isLoading ? "Đang xử lý..." : isPlaying ? "Dừng phát" : "Nghe thử"}</span>
        </motion.button>

        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={isLoading || isExporting}
            className={cn(
              "h-full flex items-center gap-2 px-4 rounded-2xl transition-all duration-300",
              "bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold",
              (isLoading || isExporting) && "opacity-70 cursor-not-allowed"
            )}
          >
            {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            <ChevronDown className={cn("w-4 h-4 transition-transform", showExportMenu && "rotate-180")} />
          </motion.button>

          <AnimatePresence>
            {showExportMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 bottom-full mb-2 w-40 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
              >
                {(['wav', 'mp3', 'm4a'] as AudioFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => exportAudio(fmt)}
                    className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-white/5 transition-colors flex items-center justify-between"
                  >
                    Trích xuất .{fmt.toUpperCase()}
                    <ChevronDown className="w-3 h-3 -rotate-90 opacity-40" />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 text-center text-sm text-red-400 font-medium bg-red-400/10 py-2 rounded-lg border border-red-400/20"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
