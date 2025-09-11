import React from 'react';
import { View, Text, Image } from 'react-native';

const achievements = [
  { level: 1, reports: 1, image: require('../assets/images/badges/level1.png') },
  { level: 2, reports: 5, image: require('../assets/images/badges/level2.png') },
  { level: 3, reports: 10, image: require('../assets/images/badges/level3.png') },
  { level: 4, reports: 20, image: require('../assets/images/badges/level4.png') },
  { level: 5, reports: 50, image: require('../assets/images/badges/level5.png') },
];

const AchievementSystem = ({ resolvedReports }) => {
  const currentAchievement = achievements.slice().reverse().find(a => resolvedReports >= a.reports);
  const nextAchievement = achievements.find(a => resolvedReports < a.reports);

  return (
    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
      <Text className="text-lg font-semibold text-slate-900 mb-4">Your Achievements</Text>
      {currentAchievement ? (
        <View className="items-center mb-4">
          <Image source={currentAchievement.image} className="w-24 h-24 mb-2" />
          <Text className="text-xl font-bold text-teal-600">Level {currentAchievement.level}</Text>
          <Text className="text-base text-slate-500">{resolvedReports} Resolved Reports</Text>
        </View>
      ) : (
        <Text className="text-base text-slate-500 text-center mb-4">No achievements yet. Keep reporting!</Text>
      )}
      {nextAchievement && (
        <View className="items-center">
          <Text className="text-base font-semibold text-slate-900 mb-2">
            Next Goal: Level {nextAchievement.level} at {nextAchievement.reports} reports
          </Text>
          <View className="w-full bg-slate-200 rounded-full h-4">
            <View
              className="bg-teal-500 h-4 rounded-full"
              style={{ width: `${(resolvedReports / nextAchievement.reports) * 100}%` }}
            />
          </View>
          <Text className="text-sm text-slate-500 mt-1">
            {resolvedReports} / {nextAchievement.reports}
          </Text>
        </View>
      )}
    </View>
  );
};

export default AchievementSystem;