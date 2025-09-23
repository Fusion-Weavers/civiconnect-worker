import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Text, View } from 'react-native';

const achievements = [
  { level: 1, tasks: 1, image: require('../assets/images/badges/level1.png') },
  { level: 2, tasks: 5, image: require('../assets/images/badges/level2.png') },
  { level: 3, tasks: 10, image: require('../assets/images/badges/level3.png') },
  { level: 4, tasks: 20, image: require('../assets/images/badges/level4.png') },
  { level: 5, tasks: 50, image: require('../assets/images/badges/level5.png') },
];

const AchievementSystem = ({ completedTasks }: { completedTasks: number }) => {
  const { t } = useTranslation();

  const currentAchievement = achievements.slice().reverse().find(a => completedTasks >= a.tasks);
  const nextAchievement = achievements.find(a => completedTasks < a.tasks);

  return (
    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
      <Text className="text-lg font-semibold text-slate-900 mb-4">{t('achievements_title')}</Text>
      {currentAchievement ? (
        <View className="items-center mb-4">
          <Image source={currentAchievement.image} className="w-24 h-24 mb-2" />
          <Text className="text-xl font-bold text-teal-600">
            {t('achievements_level', { level: currentAchievement.level })}
          </Text>
          <Text className="text-base text-slate-500">
            {t('achievements_resolvedReports', { count: completedTasks })}
          </Text>
        </View>
      ) : (
        <Text className="text-base text-slate-500 text-center mb-4">{t('achievements_none')}</Text>
      )}
      {nextAchievement && (
        <View className="items-center">
          <Text className="text-base font-semibold text-slate-900 mb-2">
            {t('achievements_nextGoal', { level: nextAchievement.level, count: nextAchievement.tasks })}
          </Text>
          <View className="w-full bg-slate-200 rounded-full h-4">
            <View
              className="bg-teal-500 h-4 rounded-full"
              style={{ width: `${(completedTasks / nextAchievement.tasks) * 100}%` }}
            />
          </View>
          <Text className="text-sm text-slate-500 mt-1">
            {completedTasks} / {nextAchievement.tasks}
          </Text>
        </View>
      )}
    </View>
  );
};

export default AchievementSystem;