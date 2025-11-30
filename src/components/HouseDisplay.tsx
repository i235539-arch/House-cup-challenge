import { useReadContract } from 'wagmi';
import { HOGWARTS_POINTS_ADDRESS, HOGWARTS_POINTS_ABI, HOUSE_COLORS, House } from '@/config/contracts';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

export const HouseDisplay = () => {
  const { data: currentHouse } = useReadContract({
    address: HOGWARTS_POINTS_ADDRESS,
    abi: HOGWARTS_POINTS_ABI,
    functionName: 'getMyHouse',
  });

  if (!currentHouse || currentHouse === '') {
    return null;
  }

  const house = currentHouse as House;
  const colors = HOUSE_COLORS[house];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`${colors.gradient} p-6 rounded-xl border-2 border-white/20 text-white text-center shadow-2xl`}
    >
      <motion.div
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="flex justify-center mb-3"
      >
        <Shield className="w-16 h-16" />
      </motion.div>
      <h3 className="text-3xl font-bold mb-1">{house}</h3>
      <p className="text-sm opacity-90">Your House</p>
    </motion.div>
  );
};
