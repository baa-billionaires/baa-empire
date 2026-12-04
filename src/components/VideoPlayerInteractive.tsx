import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useEcosystem } from '../../src/context/EcosystemContext';
import { useMediaRegistry } from '../../src/context/MediaRegistryContext';
import { UniversalVideoPlayer } from './media/UniversalVideoPlayer';
import {
  HelpCircle,
  FileText,
  Send,
  Check,
  Bot
} from 'lucide-react';

interface VideoPlayerInteractiveProps {
  videoUrl?: string;
  courseId: string;
  courseTitle: string;
  moduleIndex?: number;
  onMilestonePassed?: () => void;
}

export const VideoPlayerInteractive: React.FC<VideoPlayerInteractiveProps> = ({
  videoUrl,
  courseId,
  courseTitle,
  onMilestonePassed
}) => {
  const { recordInteraction } = useEcosystem();
  const { resolveMediaByIdOrSlug } = useMediaRegistry();

  const effectiveUrl = useMemo(() => {
    if (!videoUrl || videoUrl.includes('BigBuckBunny.mp4')) {
      return '/api/media/stream/vid-academy-university';
    }
    return videoUrl;
  }, [videoUrl]);

  const matchedMedia = useMemo(
    () => resolveMediaByIdOrSlug(courseId) || resolveMediaByIdOrSlug('vid-academy-university') || null,
    [resolveMediaByIdOrSlug, courseId]
  );

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(matchedMedia?.durationSeconds || 12);

  // Overlay Quiz Checkpoint state
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScoreEarned, setQuizScoreEarned] = useState(false);

  // Notes state
  const [studentNotes, setStudentNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  // Docked AI Tutor State
  const [dockedQuery, setDockedQuery] = useState('');
  const [dockedChat, setDockedChat] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: `Welcome to "${courseTitle}" interactive lecture. Watch the lecture, complete the checkpoint quiz, and save your research notes.`
    }
  ]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const lastMineTickRef = useRef<number>(0);

  const checkpointTime = useMemo(
    () => Math.max(4, Math.min(25, Math.floor((duration || 12) * 0.5))),
    [duration]
  );

  const quiz = {
    checkpointTime,
    question: 'How does the BaaCoin 10x Networth system protect your education capital?',
    options: [
      'By charging additional hidden fees',
      'By depositing 10x course price as locked BaaCoin collateral, unlocking 20% on graduation',
      'By converting tuition into paper certificates only',
      'By deferring all access until 2030'
    ],
    correctIndex: 1,
    reward: 5
  };

  const handleTimeUpdate = (sec: number, dur: number) => {
    setCurrentTime(sec);
    if (dur > 0) setDuration(dur);

    // Periodic Learn-to-Mine tick every 10s of active playback
    if (sec - lastMineTickRef.current >= 10) {
      lastMineTickRef.current = sec;
      recordInteraction({
        courseId,
        type: 'video_watch',
        promptData: `Watched lecture segment @ ${Math.floor(sec)}s on "${courseTitle}"`
      });
    }

    if (!quizAnswered && !showQuiz && sec >= quiz.checkpointTime && sec <= quiz.checkpointTime + 2.5) {
      setShowQuiz(true);
    }
  };

  // Fallback cleanup safety
  useEffect(() => {
    lastMineTickRef.current = 0;
  }, [courseId]);

  const handleQuizAnswer = (index: number) => {
    setSelectedOption(index);
    if (index === quiz.correctIndex) {
      setQuizScoreEarned(true);
      setQuizAnswered(true);
      recordInteraction({
        courseId,
        type: 'assignment_complete',
        promptData: `Answered video quiz: ${quiz.question}`,
        customReward: { xp: 15, baacoin: quiz.reward }
      });
      setTimeout(() => {
        setShowQuiz(false);
        if (onMilestonePassed) onMilestonePassed();
      }, 1200);
    }
  };

  const handleSaveNotes = () => {
    if (!studentNotes.trim()) return;
    recordInteraction({
      courseId,
      type: 'research_submit',
      promptData: `STUDENT VIDEO NOTES [${courseTitle}]:\n${studentNotes}`
    });
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const handleSendDockedChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dockedQuery.trim() || isAiThinking) return;

    const userQ = dockedQuery;
    setDockedChat((prev) => [...prev, { sender: 'user', text: userQ }]);
    setDockedQuery('');
    setIsAiThinking(true);

    setTimeout(() => {
      setDockedChat((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `[AI TUTOR]: Analyzing frame @ ${Math.floor(currentTime)}s in "${courseTitle}". For "${userQ}", pair the deterministic workflow demonstrated on screen with verified research deliverables.`
        }
      ]);
      setIsAiThinking(false);
      recordInteraction({
        courseId,
        type: 'ai_tutor_query',
        promptData: `Q: ${userQ} during video @ ${Math.floor(currentTime)}s`
      });
    }, 500);
  };

  return (
    <div className="bg-zinc-950 rounded-3xl border border-zinc-800 overflow-hidden shadow-2xl flex flex-col lg:flex-row">
      {/* Left: Universal Video Player + Quiz Checkpoint + Notes */}
      <div className="flex-1 flex flex-col bg-black relative">
        <div className="relative">
          <UniversalVideoPlayer
            media={matchedMedia}
            src={effectiveUrl}
            title={courseTitle}
            onTimeUpdate={handleTimeUpdate}
          />

          {/* Overlay Quiz at Checkpoint */}
          {showQuiz && (
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md p-6 flex flex-col items-center justify-center z-30">
              <div className="w-full max-w-lg bg-zinc-900 border border-[#FFD700] p-6 rounded-2xl shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#FFD700] font-bold">
                    <HelpCircle className="w-4 h-4" />
                    <span>INTERACTIVE VIDEO QUIZ CHECKPOINT</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                    +{quiz.reward} BAACOIN
                  </span>
                </div>

                <h4 className="text-sm font-heading font-bold text-white">{quiz.question}</h4>

                <div className="space-y-2">
                  {quiz.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuizAnswer(i)}
                      className={`w-full p-3 rounded-xl text-left text-xs transition border flex items-center justify-between ${
                        selectedOption === i
                          ? i === quiz.correctIndex
                            ? 'bg-emerald-950 border-emerald-500 text-emerald-300 font-bold'
                            : 'bg-red-950 border-red-500 text-red-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-[#FFD700]'
                      }`}
                    >
                      <span>{opt}</span>
                      {selectedOption === i && i === quiz.correctIndex && (
                        <Check className="w-4 h-4 text-emerald-400" />
                      )}
                    </button>
                  ))}
                </div>

                {quizScoreEarned && (
                  <div className="text-center text-xs font-mono text-emerald-400 font-bold animate-pulse">
                    ✓ Correct! +{quiz.reward} BaaCoin credited. Returning to lecture...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Checkpoint Badge & Note-Taking Section */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-900 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#00D4FF]" />
              <span>Student Research Notes · Checkpoint @ {quiz.checkpointTime}s</span>
            </span>
            <button
              onClick={handleSaveNotes}
              className="px-3 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono text-[#FFD700] rounded-lg transition"
            >
              {notesSaved ? 'Notes Saved!' : 'Save Notes'}
            </button>
          </div>
          <textarea
            value={studentNotes}
            onChange={(e) => setStudentNotes(e.target.value)}
            rows={2}
            placeholder="Type code snippets, insights or prompts here..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-xs text-white font-mono outline-none focus:border-[#FFD700]"
          />
        </div>
      </div>

      {/* Right: Docked AI Mentor Sidebar */}
      <div className="w-full lg:w-80 bg-zinc-950 border-t lg:border-t-0 lg:border-l border-zinc-800 flex flex-col h-[520px]">
        <div className="p-3 bg-zinc-900/80 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#00D4FF]" />
            <span className="text-xs font-mono font-bold text-white">Docked AI Mentor</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 tabular-nums">
            @{Math.floor(currentTime)}s
          </span>
        </div>

        <div className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs">
          {dockedChat.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`p-2.5 rounded-xl max-w-[90%] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#00D4FF] text-black font-medium'
                    : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isAiThinking && (
            <div className="text-[10px] font-mono text-zinc-500 animate-pulse">
              AI Tutor analyzing video timestamp...
            </div>
          )}
        </div>

        <form onSubmit={handleSendDockedChat} className="p-2.5 border-t border-zinc-800 bg-zinc-900/60 flex gap-2">
          <input
            type="text"
            value={dockedQuery}
            onChange={(e) => setDockedQuery(e.target.value)}
            placeholder="Ask mentor while watching..."
            className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-[#00D4FF]"
          />
          <button
            type="submit"
            disabled={!dockedQuery.trim() || isAiThinking}
            className="p-2 bg-[#00D4FF] text-black rounded-xl hover:brightness-110 active:scale-95 transition"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
export default VideoPlayerInteractive;
