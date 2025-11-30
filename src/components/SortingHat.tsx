import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { HOGWARTS_POINTS_ADDRESS, HOGWARTS_POINTS_ABI, HOUSE_COLORS, House } from '@/config/contracts';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';

export const SortingHat = () => {
  const { address, isConnected } = useAccount();
  const [showConfetti, setShowConfetti] = useState(false);
  const [revealedHouse, setRevealedHouse] = useState<House | null>(null);
  
  const { data: currentHouse, refetch: refetchHouse } = useReadContract({
    address: HOGWARTS_POINTS_ADDRESS,
    abi: HOGWARTS_POINTS_ABI,
    functionName: 'getMyHouse',
  });

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  const { isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (isSuccess && hash) {
      // Refetch house after transaction
      setTimeout(() => {
        refetchHouse().then((result) => {
          if (result.data && result.data !== '') {
            const house = result.data as House;
            setRevealedHouse(house);
            setShowConfetti(true);
            toast.success(`🎉 You've been sorted into ${house}!`, {
              description: 'Welcome to your new house!',
              duration: 5000,
            });
            
            // Stop confetti after 5 seconds
            setTimeout(() => setShowConfetti(false), 5000);
          }
        });
      }, 2000);
    }
  }, [isSuccess, hash, refetchHouse]);

  useEffect(() => {
    if (error) {
      console.error('Sorting error:', error);
      toast.error('Failed to sort', {
        description: error.message || 'Transaction failed',
      });
    }
  }, [error]);

  const handleSorting = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (currentHouse && currentHouse !== '') {
      toast.info('You have already been sorted!');
      return;
    }

    try {
      writeContract({
        address: HOGWARTS_POINTS_ADDRESS,
        abi: HOGWARTS_POINTS_ABI,
        functionName: 'sortingHat',
      } as any);
      
      toast.success('Sorting ceremony initiated!', {
        description: 'The Sorting Hat is deciding...',
      });
    } catch (err: any) {
      console.error('Sorting error:', err);
      toast.error('Failed to sort', {
        description: err.message || 'Transaction failed',
      });
    }
  };

  const alreadySorted = currentHouse && currentHouse !== '';
  const displayHouse = (revealedHouse || currentHouse) as House | null;

  return (
    <>
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="parchment p-8 rounded-xl border-2 border-primary/30 text-center"
      >
        <div className="flex justify-center mb-4">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          >
            <Sparkles className="w-12 h-12 text-primary" />
          </motion.div>
        </div>
        
        <h2 className="text-3xl font-bold mb-4">The Sorting Hat Ceremony</h2>
        
        <AnimatePresence mode="wait">
          {displayHouse ? (
            <motion.div
              key="sorted"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="space-y-4"
            >
              <div className={`p-6 rounded-xl ${HOUSE_COLORS[displayHouse].gradient} text-white`}>
                <h3 className="text-4xl font-bold mb-2">{displayHouse}</h3>
                <p className="text-sm opacity-90">Your Hogwarts House</p>
              </div>
              <p className="text-muted-foreground">
                You are already sorted! Award points to contribute to the House Cup.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="not-sorted"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <p className="text-lg text-muted-foreground mb-6">
                Place the Sorting Hat upon your head to discover your true house
              </p>
              <Button
                onClick={handleSorting}
                disabled={!isConnected || isPending || alreadySorted}
                size="lg"
                className="gap-2 text-lg px-8 py-6"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sorting...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Begin Sorting Ceremony
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
};
