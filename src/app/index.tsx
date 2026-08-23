import { Pressable, Text, View } from 'react-native';

import { toast } from '@/lib/toast';

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-white dark:bg-black">
      <Text className="text-2xl font-semibold text-black dark:text-white">Expo Starter</Text>
      <Pressable
        className="rounded-full bg-black px-6 py-3 dark:bg-white"
        onPress={() => toast.success('Toaster is wired up')}>
        <Text className="font-medium text-white dark:text-black">Test toast</Text>
      </Pressable>
    </View>
  );
}
