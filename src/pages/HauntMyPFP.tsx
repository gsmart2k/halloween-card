import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ghost, Skull, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import html2canvas from 'html2canvas';


const spookyCaptions = [
  "They said it's decentralized. They didn't say it's haunted.\nEvery upload echoes through the Irys network… forever 🕯️",
  "On Halloween night, the data awakens.\nEvery byte you stored on Irys whispers back from the void 👁️‍🗨️",
  "Your memories may fade… but not here.\nNot on Irys — where every fragment lives eternally in the dark corners of the chain 🕸️",
  "Some call it storage. Others call it a digital afterlife.\nWelcome to Irys — where data transcends the grave ⚰️",
  "They tried to delete it… but Irys remembered.\nNothing truly dies on the chain 🪦",
];

const halloweenPersonalities = ['Ghost', 'Vampire', 'Witch', 'Zombie', 'Demon', 'Werewolf'];

export default function HauntMyPFP() {
  const [username, setUsername] = useState('');
  const [pfpUrl, setPfpUrl] = useState('');
  const [showCard, setShowCard] = useState(false);
  const [spookyCaption, setSpookyCaption] = useState('');
  const [personality, setPersonality] = useState('');

  const cardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Ambient sound effect (optional - would need actual audio file)
    // audioRef.current = new Audio('/ambient-spooky.mp3');
    // audioRef.current.loop = true;
    // audioRef.current.volume = 0.2;
    // audioRef.current.play().catch(() => {});
  }, []);

  const getPersonality = (username: string) => {
    const hash = username.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return halloweenPersonalities[hash % halloweenPersonalities.length];
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    // Read file as data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPfpUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSummon = () => {
    if (!username.trim() || !pfpUrl) {
      alert('Please enter a username and upload an image');
      return;
    }

    const cleanUsername = username.replace('@', '');
    setSpookyCaption(spookyCaptions[Math.floor(Math.random() * spookyCaptions.length)]);
    setPersonality(getPersonality(cleanUsername));
    setShowCard(true);
  };

const handleDownload = async () => {
  if (!cardRef.current) return;

  try {
    const cardElement = cardRef.current;
    const rect = cardElement.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) throw new Error('Could not get canvas context');
    
    // Set canvas size (2x for better quality)
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    // Load background image from local /public folder
    const bgImage = new Image();
    const bgUrl = '/images/haunt-bg.png'; // <-- make sure file is here: /public/images/haunt-bg.png

    await new Promise<void>((resolve) => {
      bgImage.onload = () => resolve();
      bgImage.onerror = () => {
        console.warn('Background failed to load, using fallback color');
        resolve(); // Continue even if background fails
      };
      bgImage.src = bgUrl;
    });

    // Draw background or fallback
    if (bgImage.complete && bgImage.naturalWidth > 0) {
      ctx.drawImage(bgImage, 0, 0, rect.width, rect.height);
    } else {
      ctx.fillStyle = '#1a0a0a';
      ctx.fillRect(0, 0, rect.width, rect.height);
    }

    // Load and draw PFP
    const pfpImage = new Image();
    pfpImage.src = pfpUrl;

    await new Promise<void>((resolve) => {
      pfpImage.onload = () => resolve();
      pfpImage.onerror = () => resolve(); // Continue even if it fails
    });

    // PFP positions and styles
    const pfpSize = 160;
    const pfpX = (rect.width - pfpSize) / 2;
    const pfpY = 96;

    // Draw PFP (circular)
    ctx.save();
    ctx.beginPath();
    ctx.arc(pfpX + pfpSize / 2, pfpY + pfpSize / 2, pfpSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(pfpImage, pfpX, pfpY, pfpSize, pfpSize);
    ctx.restore();

    // PFP border
    ctx.strokeStyle = '#FF7518';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pfpX + pfpSize / 2, pfpY + pfpSize / 2, pfpSize / 2, 0, Math.PI * 2);
    ctx.stroke();

    // Username
    ctx.font = 'bold 36px Creepster, cursive';
    ctx.fillStyle = '#8B4513';
    ctx.textAlign = 'center';
    ctx.fillText(`@${username.replace('@', '')}`, rect.width / 2, pfpY + pfpSize + 50);

    // Personality badge
    const badgeY = pfpY + pfpSize + 80;
    const badgeText = `${personality} Spirit`;
    ctx.font = 'bold 18px sans-serif';
    const badgeWidth = ctx.measureText(badgeText).width + 48;
    const badgeX = (rect.width - badgeWidth) / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY - 20, badgeWidth, 40, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FF7518';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, rect.width / 2, badgeY);

    // Caption with line breaks
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#2C1810';
    ctx.textAlign = 'center';
    const captionY = badgeY + 50;

    const lines = spookyCaption.split('\n');
    lines.forEach((line, index) => {
      ctx.fillText(line, rect.width / 2, captionY + (index * 28));
    });

    // Download image
    const link = document.createElement('a');
    link.download = `haunted-${username.replace('@', '')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

  } catch (error) {
    console.error('Error generating image:', error);
    alert('Failed to download image. Please try again.');
  }
};





  return (
    <div className="min-h-screen bg-[hsl(var(--midnight-black))] relative overflow-hidden">
      {/* Fog Layers */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="fog-layer absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-transparent" />
        <div className="fog-layer absolute inset-0 bg-gradient-to-t from-transparent via-orange-900/10 to-transparent" style={{ animationDelay: '5s' }} />
      </div>

      {/* Lightning Flash */}
      <div className="lightning-flash absolute inset-0 bg-white/10 pointer-events-none" />

      {/* Flying Bats */}
      <div className="absolute top-20 bat-flying text-4xl opacity-60">🦇</div>
      <div className="absolute top-40 bat-flying text-3xl opacity-50" style={{ animationDelay: '5s', animationDuration: '20s' }}>🦇</div>
      <div className="absolute top-60 bat-flying text-2xl opacity-40" style={{ animationDelay: '10s', animationDuration: '18s' }}>🦇</div>

      {/* Spider Webs */}
      <div className="absolute top-0 left-0 text-6xl opacity-20">🕸️</div>
      <div className="absolute top-0 right-0 text-6xl opacity-20 transform scale-x-[-1]">🕸️</div>

      {/* Floating Pumpkins */}
      <div className="absolute bottom-10 left-10 text-5xl float-animation">🎃</div>
      <div className="absolute bottom-20 right-10 text-4xl float-animation" style={{ animationDelay: '1s' }}>🎃</div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-screen">
        <AnimatePresence mode="wait">
          {!showCard ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center max-w-2xl w-full"
            >
              {/* Title */}
              <motion.h1
                className="font-creepster text-4xl sm:text-6xl md:text-8xl text-[hsl(var(--pumpkin-orange))] mb-4 text-flicker dripping-text px-4"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                HAUNT MY IRYS PFP
              </motion.h1>

              <motion.div
                className="flex items-center justify-center gap-2 mb-8 px-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Ghost className="text-[hsl(var(--ghost-white))] hidden sm:block" size={32} />
                <p className="text-[hsl(var(--ghost-white))] text-lg sm:text-xl font-glitch">
                  Summon your spooky alter ego
                </p>
                <Skull className="text-[hsl(var(--ghost-white))] hidden sm:block" size={32} />
              </motion.div>

              {/* Input Form */}
              <motion.div
                className="space-y-6 px-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Enter your username... (@username)"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && pfpUrl && handleSummon()}
                    className="bg-[hsl(var(--midnight-black))] border-2 border-[hsl(var(--pumpkin-orange))] text-[hsl(var(--ghost-white))] placeholder:text-gray-500 h-14 text-lg px-6 glow-pulse focus:outline-none focus:ring-2 focus:ring-[hsl(var(--pumpkin-orange))]"
                  />
                </div>

                {/* File Upload */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="w-full h-14 text-lg font-bold border-2 border-[hsl(var(--pumpkin-orange))] text-[hsl(var(--pumpkin-orange))] hover:bg-[hsl(var(--pumpkin-orange))] hover:text-black glow-pulse"
                  >
                    <Upload className="mr-2" size={20} />
                    {pfpUrl ? 'Change Profile Picture' : 'Upload Profile Picture'}
                  </Button>
                  {pfpUrl && (
                    <p className="text-[hsl(var(--ghost-white))] text-sm mt-2 text-center">✓ Image uploaded</p>
                  )}
                </div>

                <Button
                  onClick={handleSummon}
                  disabled={!username.trim() || !pfpUrl}
                  className="w-full h-14 text-xl font-bold bg-[hsl(var(--pumpkin-orange))] hover:bg-[hsl(var(--pumpkin-orange))]/90 text-black glow-pulse disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Ghost className="mr-2" size={24} />
                  Summon the Spirits
                </Button>
              </motion.div>

              {/* Decorative Elements */}
              <div className="mt-12 flex justify-center gap-8 text-4xl opacity-60">
                <span className="float-animation">👻</span>
                <span className="float-animation" style={{ animationDelay: '0.5s' }}>💀</span>
                <span className="float-animation" style={{ animationDelay: '1s' }}>🕷️</span>
                <span className="float-animation" style={{ animationDelay: '1.5s' }}>🧙</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="card"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-center max-w-2xl w-full"
            >
              {/* Haunted Card */}
              <div
                ref={cardRef}
                className="relative w-full max-w-[600px] mx-auto mb-8 rounded-3xl overflow-hidden"
                style={{
                  aspectRatio: '716/1024',
                  backgroundImage: 'url(https://assets-gen.codenut.dev/lib/b71fce25-176e-49bb-929b-c4db27767877/Screenshot%202025-10-29%20at%2015.32.20.png)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }}
              >
                {/* Content overlay - positioned in the parchment area */}
                <div className="relative flex flex-col items-center justify-start px-6 sm:px-12 pt-16 sm:pt-24 w-full h-full">
                  {/* PFP with effects - positioned in center of parchment */}
                  <div className="relative inline-block mb-3 sm:mb-4">
                    <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--pumpkin-orange))] to-[hsl(var(--witch-purple))] rounded-full blur-2xl opacity-60 animate-pulse" />
                    <img
                      src={pfpUrl}
                      alt="Haunted PFP"
                      className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-[hsl(var(--pumpkin-orange))] object-cover shadow-2xl"
                    />
                    {/* Ghost mist overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent rounded-full pointer-events-none" />
                  </div>

                  {/* Username */}
                  <h2 className="font-creepster text-2xl sm:text-4xl text-[#8B4513] mb-2 sm:mb-3 dripping-text drop-shadow-lg">
                    @{username.replace('@', '')}
                  </h2>

                  {/* Personality Badge */}
                  <div className="inline-block bg-black/60 px-4 sm:px-6 py-1.5 sm:py-2 rounded-full border-2 border-[#8B4513] mb-3 sm:mb-4 backdrop-blur-sm">
                    <p className="text-[hsl(var(--pumpkin-orange))] font-bold text-sm sm:text-lg">
                      {personality} Spirit
                    </p>
                  </div>

                  {/* Spooky Caption */}
                  <p className="text-[#2C1810] text-sm sm:text-xl font-bold text-center max-w-md drop-shadow-md px-4">
                    {spookyCaption}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <div className="mb-6">
                <Button
                  onClick={handleDownload}
                  className="w-full h-14 text-lg font-bold bg-[hsl(var(--pumpkin-orange))] hover:bg-[hsl(var(--pumpkin-orange))]/90 text-black glow-pulse border-2 border-[hsl(var(--candle-yellow))]"
                >
                  <Download className="mr-2" size={20} />
                  Download My Haunted Card
                </Button>
              </div>

              {/* Create Another Button */}
              <Button
                onClick={() => {
                  setShowCard(false);
                  setUsername('');
                  setPfpUrl('');
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                variant="outline"
                className="border-2 border-[hsl(var(--ghost-white))] text-[hsl(var(--ghost-white))] hover:bg-[hsl(var(--ghost-white))] hover:text-black"
              >
                <Ghost className="mr-2" size={20} />
                Summon Another Spirit
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          className="absolute bottom-8 text-center text-[hsl(var(--ghost-white))]/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="flex items-center justify-center gap-2">
            Made with <span className="text-[hsl(var(--candle-yellow))]">🕯️</span> by Gbolahan
          </p>
        </motion.footer>
      </div>
    </div>
  );
}
