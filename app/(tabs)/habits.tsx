import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Modal, TextInput, ViewStyle, TextStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useHabits } from '../../context/HabitContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Habit } from '../../types/habits';

export default function HabitsScreen() {
  const theme = useTheme();
  const { state, dispatch } = useHabits();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'fitness' | 'nutrition' | 'wellness' | 'custom'>('all');
  const [newHabit, setNewHabit] = useState({
    name: '',
    description: '',
    category: 'fitness' as 'fitness' | 'nutrition' | 'wellness' | 'custom',
    frequency: 'daily' as 'daily' | 'weekly' | 'custom',
    icon: 'checkmark-circle',
    color: '#4ADE80',
  });

  const today = new Date().toISOString().split('T')[0];

  const filteredHabits = selectedCategory === 'all' 
    ? state.habits.filter(h => h.isActive)
    : state.habits.filter(h => h.isActive && h.category === selectedCategory);

  const getHabitCompletion = (habitId: string) => {
    return state.completions.find(c => c.habitId === habitId && c.date === today);
  };

  const getHabitStreak = (habitId: string) => {
    return state.streaks.find(s => s.habitId === habitId);
  };

  const handleToggleHabit = (habitId: string) => {
    dispatch({
      type: 'TOGGLE_COMPLETION',
      payload: { habitId, date: today }
    });

    const habit = state.habits.find(h => h.id === habitId);
    if (!habit) return;

    const completion = getHabitCompletion(habitId);
    const isCompleting = !completion?.completed;

    if (isCompleting) {
      const streak = getHabitStreak(habitId);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      const yesterdayCompletion = state.completions.find(
        c => c.habitId === habitId && c.date === yesterdayStr && c.completed
      );

      const newStreak = yesterdayCompletion ? (streak?.currentStreak || 0) + 1 : 1;
      const longestStreak = Math.max(newStreak, streak?.longestStreak || 0);

      const updatedStreaks = state.streaks.filter(s => s.habitId !== habitId);
      updatedStreaks.push({
        habitId,
        currentStreak: newStreak,
        longestStreak,
        lastCompletedDate: today,
      });

      dispatch({ type: 'UPDATE_STREAKS', payload: updatedStreaks });
    }
  };

  const handleAddHabit = () => {
    if (!newHabit.name.trim()) return;

    const habit: Habit = {
      id: Date.now().toString(),
      name: newHabit.name,
      description: newHabit.description,
      icon: newHabit.icon,
      color: newHabit.color,
      frequency: newHabit.frequency,
      category: newHabit.category,
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    dispatch({ type: 'ADD_HABIT', payload: habit });
    setShowAddModal(false);
    setNewHabit({
      name: '',
      description: '',
      category: 'fitness',
      frequency: 'daily',
      icon: 'checkmark-circle',
      color: '#4ADE80',
    });
  };

  const categories = [
    { id: 'all', label: 'All', icon: 'apps' },
    { id: 'fitness', label: 'Fitness', icon: 'barbell' },
    { id: 'nutrition', label: 'Nutrition', icon: 'nutrition' },
    { id: 'wellness', label: 'Wellness', icon: 'heart' },
    { id: 'custom', label: 'Custom', icon: 'star' },
  ];

  const categoryColors = {
    fitness: '#FF6B6B',
    nutrition: '#4ECDC4',
    wellness: '#96CEB4',
    custom: '#FFD93D',
  };

  const todayCompletions = state.completions.filter(c => c.date === today && c.completed).length;
  const totalActiveHabits = state.habits.filter(h => h.isActive).length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundWrapper}>
        <LinearGradient 
          colors={theme.colors.gradients.dark}
          style={styles.backgroundGradient}
        />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Habits
          </Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <LinearGradient
              colors={theme.colors.gradients.secondary}
              style={styles.addButtonGradient}
            >
              <Ionicons name="add" size={24} color={theme.colors.primary} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: theme.colors.secondary }]}>
              {todayCompletions}/{totalActiveHabits}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Completed Today
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: theme.colors.secondary }]}>
              {Math.round((todayCompletions / Math.max(totalActiveHabits, 1)) * 100)}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Completion Rate
            </Text>
          </View>
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                selectedCategory === cat.id && styles.categoryChipActive,
                { borderColor: theme.colors.border }
              ]}
              onPress={() => setSelectedCategory(cat.id as any)}
            >
              <Ionicons 
                name={cat.icon as any} 
                size={18} 
                color={selectedCategory === cat.id ? theme.colors.secondary : theme.colors.textSecondary} 
              />
              <Text style={[
                styles.categoryChipText,
                { color: selectedCategory === cat.id ? theme.colors.secondary : theme.colors.textSecondary }
              ]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.habitsContainer}>
          {filteredHabits.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle-outline" size={64} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No habits yet. Add your first habit to get started!
              </Text>
            </View>
          ) : (
            filteredHabits.map((habit) => {
              const completion = getHabitCompletion(habit.id);
              const streak = getHabitStreak(habit.id);
              const isCompleted = completion?.completed || false;

              return (
                <View key={habit.id} style={styles.habitCard}>
                  <LinearGradient
                    colors={theme.colors.gradients.card}
                    style={styles.habitCardGradient}
                  />
                  <View style={styles.habitCardContent}>
                    <TouchableOpacity
                      style={styles.habitCheckbox}
                      onPress={() => handleToggleHabit(habit.id)}
                    >
                      <View style={[
                        styles.checkbox,
                        isCompleted && { backgroundColor: habit.color }
                      ]}>
                        {isCompleted && (
                          <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                        )}
                      </View>
                    </TouchableOpacity>

                    <View style={[styles.habitIconContainer, { backgroundColor: habit.color + '20' }]}>
                      <Ionicons name={habit.icon as any} size={24} color={habit.color} />
                    </View>

                    <View style={styles.habitInfo}>
                      <Text style={[styles.habitName, { color: theme.colors.text }]}>
                        {habit.name}
                      </Text>
                      {habit.description && (
                        <Text style={[styles.habitDescription, { color: theme.colors.textSecondary }]}>
                          {habit.description}
                        </Text>
                      )}
                      <View style={styles.habitMeta}>
                        <View style={styles.categoryBadge}>
                          <Text style={[styles.categoryBadgeText, { color: habit.color }]}>
                            {habit.category}
                          </Text>
                        </View>
                        {streak && streak.currentStreak > 0 && (
                          <View style={styles.streakBadge}>
                            <Ionicons name="flame" size={14} color="#FF6B6B" />
                            <Text style={[styles.streakText, { color: theme.colors.text }]}>
                              {streak.currentStreak} day streak
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient
              colors={theme.colors.gradients.card}
              style={styles.modalGradient}
            />
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Add New Habit
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Habit Name</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="e.g., Morning Workout"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newHabit.name}
                  onChangeText={(text) => setNewHabit({ ...newHabit, name: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Add details about your habit..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newHabit.description}
                  onChangeText={(text) => setNewHabit({ ...newHabit, description: text })}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Category</Text>
                <View style={styles.categoryOptions}>
                  {['fitness', 'nutrition', 'wellness', 'custom'].map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryOption,
                        newHabit.category === cat && styles.categoryOptionActive,
                        { borderColor: theme.colors.border }
                      ]}
                      onPress={() => setNewHabit({ ...newHabit, category: cat as any })}
                    >
                      <Text style={[
                        styles.categoryOptionText,
                        { color: newHabit.category === cat ? theme.colors.secondary : theme.colors.textSecondary }
                      ]}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Frequency</Text>
                <View style={styles.categoryOptions}>
                  {['daily', 'weekly'].map((freq) => (
                    <TouchableOpacity
                      key={freq}
                      style={[
                        styles.categoryOption,
                        newHabit.frequency === freq && styles.categoryOptionActive,
                        { borderColor: theme.colors.border }
                      ]}
                      onPress={() => setNewHabit({ ...newHabit, frequency: freq as any })}
                    >
                      <Text style={[
                        styles.categoryOptionText,
                        { color: newHabit.frequency === freq ? theme.colors.secondary : theme.colors.textSecondary }
                      ]}>
                        {freq.charAt(0).toUpperCase() + freq.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddHabit}
              >
                <LinearGradient
                  colors={theme.colors.gradients.secondary}
                  style={styles.saveButtonGradient}
                >
                  <Text style={[styles.saveButtonText, { color: theme.colors.primary }]}>
                    Add Habit
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundGradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  addButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  addButtonGradient: {
    padding: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  habitsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 40,
  },
  habitCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  habitCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  habitCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  habitCheckbox: {
    padding: 4,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  habitDescription: {
    fontSize: 13,
    marginBottom: 8,
  },
  habitMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    maxHeight: '90%',
  },
  modalGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  categoryOptionActive: {
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
  },
  categoryOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  saveButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
  },
  saveButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
