import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, ViewStyle, TextStyle, ImageStyle, Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { AuthContext } from '../../context/authContext';
import { useHabits } from '../../context/HabitContext';
import { useNutrition } from '../../context/NutritionContext';
import { useJournal } from '../../context/JournalContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState, useContext } from 'react';
import { GlassCard } from  '../../components/GlassCard';


export default function Index() {
  const theme = useTheme();
  const { user } = useContext(AuthContext) || {};
  const { state: habitState } = useHabits();
  const { state: nutritionState } = useNutrition();
  const { state: journalState } = useJournal();

  const today = new Date().toISOString().split('T')[0];

  const todayHabits = habitState.habits.filter(h => h.isActive);
  const completedHabitsToday = habitState.completions.filter(
    c => c.date === today && c.completed
  ).length;

  const todaysMeals = nutritionState.meals.filter(meal => {
    const mealDate = new Date(meal.dateTime).toISOString().split('T')[0];
    return mealDate === today;
  });

  const recentJournalEntries = journalState.entries.slice(0, 3);

  const longestStreak = habitState.streaks.reduce((max, streak) => 
    Math.max(max, streak.currentStreak), 0
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === now.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundWrapper}>
        <LinearGradient 
          colors={['#1a1a1a', '#2d2d2d'] as any}
          style={styles.backgroundGradient}
        />
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.header}>
          <Text style={[styles.welcomeText, { color: theme.colors.text, fontFamily: theme.typography.fontFamily.bold }]}>
            Welcome {user?.name || "Guest"}!
          </Text>
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => {}}
          >
            <View style={styles.notificationBadge}>
              <Ionicons name="notifications" size={24} color={theme.colors.secondary} />
            </View>
          </TouchableOpacity>
        </View>
        {/* Today's Overview Stats */}
        <View style={styles.statsContainer}>
          <TouchableOpacity 
            style={styles.statCard}
            onPress={() => router.push('/(tabs)/habits')}
          >
            <LinearGradient
              colors={theme.colors.gradients.card as any}
              style={styles.statCardGradient}
            />
            <Ionicons name="checkmark-circle" size={32} color={theme.colors.secondary} />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {completedHabitsToday}/{todayHabits.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Habits Today
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.statCard}
            onPress={() => router.push('/(tabs)/nutrition')}
          >
            <LinearGradient
              colors={theme.colors.gradients.card as any}
              style={styles.statCardGradient}
            />
            <Ionicons name="restaurant" size={32} color={theme.colors.secondary} />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {todaysMeals.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Meals Logged
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.statCard}
            onPress={() => router.push('/(tabs)/journal')}
          >
            <LinearGradient
              colors={theme.colors.gradients.card as any}
              style={styles.statCardGradient}
            />
            <Ionicons name="book" size={32} color={theme.colors.secondary} />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {journalState.entries.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Journal Entries
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 16 }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/habits')}
            >
              <LinearGradient
                colors={['#FF6B6B', '#FF8E8E']}
                style={styles.quickActionGradient}
              >
                <Ionicons name="checkmark-circle-outline" size={24} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Track Habit</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/nutrition')}
            >
              <LinearGradient
                colors={['#4ECDC4', '#6FD9D1']}
                style={styles.quickActionGradient}
              >
                <Ionicons name="restaurant-outline" size={24} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Log Meal</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => router.push('/(tabs)/journal')}
            >
              <LinearGradient
                colors={['#96CEB4', '#AAD9C4']}
                style={styles.quickActionGradient}
              >
                <Ionicons name="create-outline" size={24} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Write Entry</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Streaks & Achievements */}
        {longestStreak > 0 && (
          <View style={styles.cardWrapper}>
            <View style={[styles.card, styles.glassCard]}>
              <LinearGradient
                colors={theme.colors.gradients.card as any}
                style={styles.cardGradient}
              />
              <View style={styles.cardContent}>
                <View style={styles.streakHeader}>
                  <Ionicons name="flame" size={32} color="#FF6B6B" />
                  <View style={styles.streakInfo}>
                    <Text style={[styles.streakValue, { color: theme.colors.text }]}>
                      {longestStreak} Day Streak!
                    </Text>
                    <Text style={[styles.streakLabel, { color: theme.colors.textSecondary }]}>
                      Keep up the great work!
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Recent Journal Entries */}
        {recentJournalEntries.length > 0 && (
          <View style={styles.cardWrapper}>
            <View style={[styles.card, styles.glassCard]}>
              <LinearGradient
                colors={theme.colors.gradients.card as any}
                style={styles.cardGradient}
              />
              <View style={styles.cardContent}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                    Recent Journal Entries
                  </Text>
                  <TouchableOpacity onPress={() => router.push('/(tabs)/journal')}>
                    <Text style={[styles.viewAllText, { color: theme.colors.secondary }]}>View All</Text>
                  </TouchableOpacity>
                </View>
                {recentJournalEntries.map((entry) => (
                  <TouchableOpacity 
                    key={entry.id}
                    style={styles.journalPreview}
                    onPress={() => router.push('/(tabs)/journal')}
                  >
                    <View style={styles.journalPreviewHeader}>
                      <Text style={[styles.journalPreviewDate, { color: theme.colors.textSecondary }]}>
                        {formatDate(entry.date)}
                      </Text>
                      {entry.mood && (
                        <Text style={styles.journalPreviewMood}>
                          {entry.mood === 'excellent' ? '😄' : entry.mood === 'good' ? '😊' : entry.mood === 'okay' ? '😐' : entry.mood === 'bad' ? '😕' : '😢'}
                        </Text>
                      )}
                    </View>
                    {entry.title && (
                      <Text style={[styles.journalPreviewTitle, { color: theme.colors.text }]}>
                        {entry.title}
                      </Text>
                    )}
                    <Text 
                      style={[styles.journalPreviewContent, { color: theme.colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {entry.content}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type Style = ViewStyle | TextStyle | ImageStyle;

const styles = StyleSheet.create<Record<string, ViewStyle | TextStyle | ImageStyle>>({
  container: {
    flex: 1,
    backgroundColor: '#121212'
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1
  } as ViewStyle,
  backgroundGradient: {
    flex: 1,
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '100%'
  } as ViewStyle,
  scrollView: {
    flex: 1,
    paddingHorizontal: 16
  } as ViewStyle,
  scrollViewContent: {
    paddingBottom: 20
  } as ViewStyle,
  header: {
    padding: 20,
    
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  } as ViewStyle,
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10
  } as TextStyle,
  notificationButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)'
  } as ViewStyle,
  notificationBadge: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)'
  } as ViewStyle,
  dailyFlexContainer: {
    marginTop: 20,
    marginBottom: 20,
  } as ViewStyle,
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  } as ViewStyle,
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  } as TextStyle,
  dailyFlexCard: {
    padding: 16,
    width: '100%',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  } as ViewStyle,
  tasksScrollView: {
    flex: 1,
  },
  tasksScrollContent: {
    paddingVertical: 16,
  },
  taskCardWrapper: {
    marginBottom: 12,
  } as ViewStyle,
  taskCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  } as ViewStyle,
  taskCheckbox: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 1,
  } as ViewStyle,
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  checkboxChecked: {
    backgroundColor: '#4CAF50',
  } as ViewStyle,
  taskIconContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  } as ViewStyle,
  taskContent: {
    marginLeft: 40,
  } as ViewStyle,
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4
  } as TextStyle,
  taskDescription: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 12
  } as TextStyle,
  taskMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as ViewStyle,
  reminderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  reminderText: {
    fontSize: 12,
    marginLeft: 4,
    opacity: 0.7,
  } as TextStyle,
  completedBadge: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  } as ViewStyle,
  completedText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  } as TextStyle,
  cardWrapper: {
    marginBottom: 20,
  } as ViewStyle,
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  } as ViewStyle,
  glassCard: {
    backgroundColor: 'rgba(30,30,30,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  } as ViewStyle,
  cardGradient: {
    flex: 1,
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '100%',
  } as ViewStyle,
  cardContent: {
    position: 'relative',
    zIndex: 1,
  } as ViewStyle,
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  } as TextStyle,
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  } as ViewStyle,
  progressOuter: {
    flex: 1,
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  } as ViewStyle,
  progressBar: {
    height: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  } as ViewStyle,
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  } as TextStyle,
  workoutCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  } as ViewStyle,
  workoutInfo: {
    flex: 1,
  } as ViewStyle,
  workoutTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4
  } as TextStyle,
  workoutMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as ViewStyle,
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  metaText: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginLeft: 4,
  } as TextStyle,
  startButtonWrapper: {
    marginTop: 16,
  } as ViewStyle,
  startButton: {
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  } as ViewStyle,
  startButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  } as TextStyle,
  sessionCard: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
  } as ViewStyle,
  sessionCardBg: {
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.7,
  } as TextStyle,
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  } as ViewStyle,
  viewAllText: {
    fontSize: 14,
  } as TextStyle,
  sessionCard: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  } as ViewStyle,
  sessionCardBg: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    backgroundColor: 'rgba(30,30,30,0.5)',
  } as ViewStyle,
  sessionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  } as ViewStyle,
  sessionInfo: {
    flex: 1,
  } as ViewStyle,
  sessionTitle: {
    fontSize: 16,
    marginBottom: 4,
  } as TextStyle,
  sessionDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  } as ViewStyle,
  sessionIcon: {
    marginRight: 4,
  } as ViewStyle,
  sessionText: {
    fontSize: 12,
  } as TextStyle,
  sessionType: {
    alignItems: 'flex-end',
  } as ViewStyle,
  flexCardBg: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    backgroundColor: 'rgba(30,30,30,)',
  } as ViewStyle,
  badge: {
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  } as ViewStyle,
  badgeGradient: {
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginBottom: 4,
  } as ViewStyle,
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  } as TextStyle,

  // Challenges carousel styles
  challengesCarousel: {
    marginTop: 4,
    marginBottom: 8,
  } as ViewStyle,
  challengesCarouselContent: {
    paddingRight: 16,
  } as ViewStyle,
  challengeCard: {
    width: 220,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(30,30,30,0.8)',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  } as ViewStyle,
  challengeImageContainer: {
    height: 120,
    width: '100%',
    position: 'relative',
  } as ViewStyle,
  challengeImage: {
    width: '100%',
    height: '100%',
  } as ImageStyle,
  challengeImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  } as ViewStyle,
  challengeLevel: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  } as ViewStyle,
  challengeLevelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  } as TextStyle,
  challengeContent: {
    padding: 12,
  } as ViewStyle,
  challengeTitle: {
    fontSize: 16,
    marginBottom: 8,
  } as TextStyle,
  challengeDetails: {
    flexDirection: 'row',
    marginBottom: 12,
  } as ViewStyle,
  challengeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  } as ViewStyle,
  challengeDetailText: {
    fontSize: 12,
    marginLeft: 4,
  } as TextStyle,
  joinChallengeButton: {
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  joinChallengeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  } as ViewStyle,
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    overflow: 'hidden',
  } as ViewStyle,
  statCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  } as ViewStyle,
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
  } as TextStyle,
  quickActionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  } as ViewStyle,
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  } as ViewStyle,
  quickActionButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  } as ViewStyle,
  quickActionGradient: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  } as ViewStyle,
  streakInfo: {
    flex: 1,
  } as ViewStyle,
  streakValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  } as TextStyle,
  streakLabel: {
    fontSize: 14,
  } as TextStyle,
  journalPreview: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 12,
  } as ViewStyle,
  journalPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  } as ViewStyle,
  journalPreviewDate: {
    fontSize: 12,
    fontWeight: '500',
  } as TextStyle,
  journalPreviewMood: {
    fontSize: 20,
  } as TextStyle,
  journalPreviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  } as TextStyle,
  journalPreviewContent: {
    fontSize: 14,
    lineHeight: 20,
  } as TextStyle,
});