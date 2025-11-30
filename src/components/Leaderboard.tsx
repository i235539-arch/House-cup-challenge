import { useReadContract } from 'wagmi';
import { HOGWARTS_POINTS_ADDRESS, HOGWARTS_POINTS_ABI, HOUSE_COLORS, House } from '@/config/contracts';
import { motion } from 'framer-motion';
import { Trophy, Crown } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export const Leaderboard = () => {
  const { data: leaderboardData, isLoading, refetch } = useReadContract({
    address: HOGWARTS_POINTS_ADDRESS,
    abi: HOGWARTS_POINTS_ABI,
    functionName: 'getLeaderboard',
  });

  // Poll for updates every 5 seconds
  setInterval(() => {
    refetch();
  }, 5000);

  if (isLoading) {
    return (
      <div className="parchment p-8 rounded-xl border-2 border-primary/30">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!leaderboardData) {
    return null;
  }

  const [houses, points] = leaderboardData;
  const maxPoints = Math.max(...points.map(p => Number(p)), 1);

  // Combine houses with points and sort
  const sortedHouses = houses
    .map((house, index) => ({
      name: house as House,
      points: Number(points[index]),
    }))
    .sort((a, b) => b.points - a.points);

  const winner = sortedHouses[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="parchment p-8 rounded-xl border-2 border-primary/30"
    >
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-8 h-8 text-primary animate-glow" />
        <h2 className="text-3xl font-bold">House Cup Leaderboard</h2>
      </div>

      <div className="space-y-4">
        {sortedHouses.map((house, index) => {
          const percentage = maxPoints > 0 ? (house.points / maxPoints) * 100 : 0;
          const isLeader = index === 0 && house.points > 0;

          return (
            <motion.div
              key={house.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isLeader && <Crown className="w-5 h-5 text-primary animate-glow" />}
                  <span className="text-lg font-semibold">{house.name}</span>
                </div>
                <span className="text-2xl font-bold" style={{ color: HOUSE_COLORS[house.name].secondary }}>
                  {house.points}
                </span>
              </div>
              <div className="relative">
                <div className="h-12 rounded-lg overflow-hidden border-2 border-border">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={`h-full ${HOUSE_COLORS[house.name].gradient} flex items-center justify-end pr-4`}
                  >
                    {house.points > 0 && (
                      <span className="text-white font-bold text-sm">
                        {Math.round(percentage)}%
                      </span>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {winner.points > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center p-4 rounded-lg border-2 border-primary/50 bg-primary/10"
        >
          <p className="text-lg">
            <span className="font-bold" style={{ color: HOUSE_COLORS[winner.name].secondary }}>
              {winner.name}
            </span>
            {' '}is currently leading the House Cup!
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};
