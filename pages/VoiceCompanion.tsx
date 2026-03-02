
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, Infinity as InfinityIcon, Zap } from 'lucide-react';

// --- Base64 Helpers ---
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const VoiceCompanion: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  const [transcription, setTranscription] = useState('');

  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionPromiseRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isStoppingRef = useRef(false);

  // --- Visualizer Animation ---
  useEffect(() => {
    let animationFrame: number;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    const draw = () => {
      if (!ctx || !canvas) return;
      
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      if (isActive && analyserRef.current) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);

        const barWidth = (width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = dataArray[i] / 2;

          const gradient = ctx.createLinearGradient(0, height, 0, 0);
          gradient.addColorStop(0, 'rgba(79, 70, 229, 0.2)');
          gradient.addColorStop(0.5, 'rgba(99, 102, 241, 0.6)');
          gradient.addColorStop(1, 'rgba(168, 85, 247, 0.8)');

          ctx.fillStyle = gradient;
          ctx.fillRect(x, height - barHeight, barWidth, barHeight);

          x += barWidth + 1;
        }
      } else {
        // Subtle idle line
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.3)';
        ctx.stroke();
      }

      animationFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationFrame);
  }, [isActive]);

  const stopSession = () => {
    if (isStoppingRef.current) return;
    isStoppingRef.current = true;

    setIsActive(false);
    setStatus('idle');
    setTranscription('');
    
    // Stop and clear stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Close AudioContexts only if they are not already closed
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      try {
        inputAudioContextRef.current.close();
      } catch (e) {
        console.warn('Failed to close input audio context:', e);
      }
    }
    inputAudioContextRef.current = null;

    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      try {
        outputAudioContextRef.current.close();
      } catch (e) {
        console.warn('Failed to close output audio context:', e);
      }
    }
    outputAudioContextRef.current = null;

    // Stop active sources
    activeSourcesRef.current.forEach(s => {
      try {
        s.stop();
      } catch (e) {
        // Source might have already stopped
      }
    });
    activeSourcesRef.current.clear();
    
    // Close live session
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then((session: any) => {
        try {
          session.close();
        } catch (e) {
          console.warn('Failed to close session:', e);
        }
      });
      sessionPromiseRef.current = null;
    }

    isStoppingRef.current = false;
  };

  const startSession = async () => {
    try {
      if (isActive) return;
      isStoppingRef.current = false;
      setStatus('connecting');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      outputNodeRef.current = outputAudioContextRef.current.createGain();
      outputNodeRef.current.connect(outputAudioContextRef.current.destination);
      
      analyserRef.current = inputAudioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;

      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            console.log('Voice session opened');
            setStatus('listening');
            setIsActive(true);

            // Stream from mic
            if (inputAudioContextRef.current && streamRef.current && analyserRef.current) {
              const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
              source.connect(analyserRef.current);

              const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
              scriptProcessor.onaudioprocess = (e) => {
                if (isMuted || isStoppingRef.current) return;
                const inputData = e.inputBuffer.getChannelData(0);
                
                // Convert to PCM
                const l = inputData.length;
                const int16 = new Int16Array(l);
                for (let i = 0; i < l; i++) {
                  int16[i] = inputData[i] * 32767;
                }
                const pcmBlob: Blob = {
                  data: encode(new Uint8Array(int16.buffer)),
                  mimeType: 'audio/pcm;rate=16000',
                };

                sessionPromiseRef.current?.then((session: any) => {
                  if (!isStoppingRef.current) {
                    session.sendRealtimeInput({ media: pcmBlob });
                  }
                });
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(inputAudioContextRef.current.destination);
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            if (isStoppingRef.current) return;

            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => prev + message.serverContent?.outputTranscription?.text);
            }

            const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioBase64 && outputAudioContextRef.current && outputNodeRef.current) {
              setStatus('speaking');
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
              
              const audioBuffer = await decodeAudioData(
                decode(audioBase64),
                outputAudioContextRef.current,
                24000,
                1
              );

              const source = outputAudioContextRef.current.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNodeRef.current);
              source.onended = () => {
                activeSourcesRef.current.delete(source);
                if (activeSourcesRef.current.size === 0 && !isStoppingRef.current) setStatus('listening');
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              activeSourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              activeSourcesRef.current.forEach(s => {
                try { s.stop(); } catch (e) {}
              });
              activeSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.turnComplete) {
              setTranscription('');
            }
          },
          onerror: (e) => {
            console.error('Session error:', e);
            if (!isStoppingRef.current) stopSession();
          },
          onclose: () => {
            console.log('Session closed');
            if (!isStoppingRef.current) stopSession();
          }
        },
        config: {
          responseModalalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: 'You are Kore, a brilliant and intuitive AI creative companion. Your voice is sharp but supportive. You help content creators strategize, ideate, and find clarity. Keep responses conversational and concise.',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        }
      });

      sessionPromiseRef.current = sessionPromise;
    } catch (err) {
      console.error('Failed to start session:', err);
      setStatus('idle');
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="min-h-screen -m-8 p-8 flex flex-col items-center justify-center relative overflow-hidden bg-gray-950">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-indigo-500/10 rounded-full animate-[ping_10s_linear_infinite]"></div>
      </div>

      {/* Main Core UI */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        {/* Core representation of Kore */}
        <div className="mb-12 relative group cursor-pointer" onClick={() => isActive ? stopSession() : startSession()}>
          <div className={`absolute -inset-4 rounded-full blur-2xl transition-all duration-1000 ${
            status === 'speaking' ? 'bg-indigo-500/40 animate-pulse' : 
            status === 'listening' ? 'bg-cyan-500/20' : 
            status === 'connecting' ? 'bg-amber-500/20' : 'bg-slate-500/5'
          }`}></div>
          
          <div className={`w-40 h-40 rounded-full glass border border-white/10 flex items-center justify-center relative z-10 transition-all duration-500 ${
            isActive ? 'scale-110 border-indigo-500/30' : 'hover:scale-105'
          }`}>
            <InfinityIcon className={`w-20 h-20 transition-all duration-700 ${
              status === 'speaking' ? 'text-indigo-400 scale-110 rotate-180' : 
              status === 'listening' ? 'text-cyan-400 scale-100' : 
              status === 'connecting' ? 'text-amber-400 animate-spin' : 'text-slate-500'
            }`} />
            
            {status === 'speaking' && (
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 animate-ping"></div>
            )}
          </div>

          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className={`text-xs font-black uppercase tracking-[0.3em] transition-colors duration-500 ${
              isActive ? 'text-indigo-400' : 'text-slate-600'
            }`}>
              {status === 'idle' ? 'Core Offline' : 
               status === 'connecting' ? 'Syncing...' : 
               status === 'listening' ? 'Listening' : 'Kore Speaking'}
            </span>
          </div>
        </div>

        {/* Audio Visualizer */}
        <div className="w-full h-32 glass rounded-3xl border border-white/5 p-4 mb-8 overflow-hidden">
          <canvas ref={canvasRef} width={600} height={120} className="w-full h-full" />
        </div>

        {/* Transcription Display */}
        <div className="w-full min-h-[80px] text-center px-8 mb-12">
          {transcription ? (
            <p className="text-lg text-slate-300 font-medium leading-relaxed animate-in fade-in duration-300">
              "{transcription}"
            </p>
          ) : (
            <p className="text-sm text-slate-500 italic">
              {isActive ? 'Awaiting your voice input...' : 'Initialize Kore to begin conversation.'}
            </p>
          )}
        </div>

        {/* Control Bar */}
        <div className="flex items-center gap-6">
          <button 
            onClick={toggleMute}
            disabled={!isActive}
            className={`p-4 rounded-2xl border transition-all ${
              isMuted ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            } disabled:opacity-20`}
          >
            {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
          </button>

          <button 
            onClick={() => isActive ? stopSession() : startSession()}
            className={`px-12 py-4 rounded-3xl font-bold text-white transition-all shadow-xl flex items-center gap-3 ${
              isActive ? 'bg-rose-600 shadow-rose-600/20' : 'bg-indigo-600 shadow-indigo-600/20'
            }`}
          >
            {isActive ? (
              <>
                <Zap className="fill-white" size={20} />
                SHUTDOWN
              </>
            ) : (
              <>
                <Sparkles size={20} />
                INITIALIZE KORE
              </>
            )}
          </button>

          <button 
            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-20"
            disabled={!isActive}
          >
            {isActive ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
        </div>

        {/* System Status Info */}
        <div className="mt-12 flex gap-8">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`}></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Neural Link</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Low Latency PCM</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-cyan-500' : 'bg-slate-700'}`}></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Modality: Audio</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceCompanion;
