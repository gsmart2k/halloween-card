import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Ghost, Loader2, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface HauntedCard {
  id: string;
  url: string;
  timestamp: number;
  username?: string;
}

export default function Gallery() {
  const [cards, setCards] = useState<HauntedCard[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHauntedCards();
  }, []);

  const fetchHauntedCards = async () => {
    setLoading(true);
    try {
      // Query Irys GraphQL endpoint for uploaded cards
      const query = `
        query {
          transactions(
            tags: [
              { name: "App-Name", values: ["HauntMyPFP"] }
              { name: "Content-Type", values: ["image/png"] }
            ]
            first: 50
            order: DESC
          ) {
            edges {
              node {
                id
                tags {
                  name
                  value
                }
              }
            }
          }
        }
      `;

      const response = await axios.post('https://arweave-search.goldsky.com/graphql', {
        query,
      });

      const transactions = response.data?.data?.transactions?.edges || [];
      
      const fetchedCards: HauntedCard[] = transactions.map((edge: any) => {
        const tags = edge.node.tags;
        const usernameTags = tags.find((t: any) => t.name === 'Username');
        const timestampTag = tags.find((t: any) => t.name === 'Timestamp');
        
        return {
          id: edge.node.id,
          url: `https://gateway.irys.xyz/${edge.node.id}`,
          timestamp: timestampTag ? parseInt(timestampTag.value) : Date.now(),
          username: usernameTags?.value,
        };
      });
      
      setCards(fetchedCards);
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--midnight-black))] relative overflow-hidden">
      {/* Fog Layers */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="fog-layer absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-transparent" />
        <div className="fog-layer absolute inset-0 bg-gradient-to-t from-transparent via-orange-900/10 to-transparent" style={{ animationDelay: '5s' }} />
      </div>

      {/* Spider Webs */}
      <div className="absolute top-0 left-0 text-6xl opacity-20">🕸️</div>
      <div className="absolute top-0 right-0 text-6xl opacity-20 transform scale-x-[-1]">🕸️</div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            className="mb-8 border-2 border-[hsl(var(--pumpkin-orange))] text-[hsl(var(--pumpkin-orange))] hover:bg-[hsl(var(--pumpkin-orange))] hover:text-black"
          >
            <ArrowLeft className="mr-2" size={20} />
            Back to Summoning
          </Button>

          <motion.h1
            className="font-creepster text-5xl md:text-7xl text-[hsl(var(--pumpkin-orange))] mb-4 text-flicker"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            HAUNTED GALLERY
          </motion.h1>

          <motion.p
            className="text-[hsl(var(--ghost-white))] text-xl font-glitch flex items-center justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Ghost size={24} />
            Souls Forever Trapped on Irys
            <Ghost size={24} />
          </motion.p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="text-[hsl(var(--pumpkin-orange))] animate-spin mb-4" size={48} />
            <p className="text-[hsl(var(--ghost-white))] text-lg">
              Summoning spirits from the void...
            </p>
          </div>
        ) : (
          <>
            {/* Cards Grid */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {cards.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="relative bg-gradient-to-br from-[hsl(var(--witch-purple))] to-[hsl(var(--midnight-black))] p-6 rounded-2xl border-2 border-[hsl(var(--pumpkin-orange))]/50 hover:border-[hsl(var(--pumpkin-orange))] transition-all duration-300 cursed-aura">
                    {/* Card Image */}
                    <div className="relative mb-4">
                      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--pumpkin-orange))] to-[hsl(var(--witch-purple))] rounded-full blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
                      <img
                        src={card.url}
                        alt={`Haunted ${card.username}`}
                        className="relative w-32 h-32 mx-auto rounded-full border-4 border-[hsl(var(--candle-yellow))] object-cover"
                        crossOrigin="anonymous"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23FF7518" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="80" fill="%23000"%3E👻%3C/text%3E%3C/svg%3E';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent rounded-full pointer-events-none" />
                    </div>

                    {/* Username */}
                    {card.username && (
                      <h3 className="font-creepster text-2xl text-[hsl(var(--pumpkin-orange))] text-center mb-2">
                        @{card.username}
                      </h3>
                    )}

                    {/* Timestamp */}
                    <p className="text-[hsl(var(--ghost-white))]/60 text-sm text-center mb-4">
                      Haunted {formatTimeAgo(card.timestamp)}
                    </p>

                    {/* View on Irys Button */}
                    <Button
                      onClick={() => window.open(`https://gateway.irys.xyz/${card.id}`, '_blank')}
                      className="w-full bg-[hsl(var(--midnight-black))] hover:bg-[hsl(var(--pumpkin-orange))] text-[hsl(var(--ghost-white))] hover:text-black border-2 border-[hsl(var(--candle-yellow))] transition-all"
                      size="sm"
                    >
                      <ExternalLink className="mr-2" size={16} />
                      View on Irys
                    </Button>

                    {/* Decorative Spider */}
                    <div className="absolute top-2 right-2 text-xl opacity-40 group-hover:opacity-70 transition-opacity">
                      🕷️
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Empty State */}
            {cards.length === 0 && (
              <div className="text-center py-20">
                <Ghost className="mx-auto text-[hsl(var(--ghost-white))]/40 mb-4" size={64} />
                <p className="text-[hsl(var(--ghost-white))]/60 text-xl">
                  No haunted souls found yet...
                </p>
                <p className="text-[hsl(var(--ghost-white))]/40 text-sm mt-2">
                  Be the first to summon a spirit!
                </p>
              </div>
            )}


          </>
        )}

        {/* Floating Pumpkins */}
        <div className="absolute bottom-10 left-10 text-5xl float-animation pointer-events-none">🎃</div>
        <div className="absolute bottom-20 right-10 text-4xl float-animation pointer-events-none" style={{ animationDelay: '1s' }}>🎃</div>
      </div>
    </div>
  );
}
