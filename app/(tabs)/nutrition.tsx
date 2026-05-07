
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Modal, TextInput, ViewStyle, TextStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

interface PlannedMeal {
  id: string;
  day: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  description?: string;
  prepTime?: number;
  ingredients?: string[];
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = [
  { type: 'breakfast', icon: 'sunny-outline', color: '#FFD93D', label: 'Breakfast' },
  { type: 'lunch', icon: 'restaurant-outline', color: '#4ECDC4', label: 'Lunch' },
  { type: 'dinner', icon: 'moon-outline', color: '#FF6B6B', label: 'Dinner' },
  { type: 'snack', icon: 'nutrition-outline', color: '#96CEB4', label: 'Snack' },
];

export default function NutritionScreen() {
  const theme = useTheme();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [showAddMealModal, setShowAddMealModal] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [mealName, setMealName] = useState('');
  const [mealDescription, setMealDescription] = useState('');
  const [plannedMeals, setPlannedMeals] = useState<PlannedMeal[]>([]);

  const handleAddMeal = () => {
    if (!mealName.trim()) return;

    const newMeal: PlannedMeal = {
      id: Date.now().toString(),
      day: selectedDay,
      mealType: selectedMealType,
      name: mealName,
      description: mealDescription,
    };

    setPlannedMeals([...plannedMeals, newMeal]);
    setMealName('');
    setMealDescription('');
    setShowAddMealModal(false);
  };

  const handleDeleteMeal = (mealId: string) => {
    setPlannedMeals(plannedMeals.filter(meal => meal.id !== mealId));
  };

  const getMealsForDay = (day: string) => {
    return plannedMeals.filter(meal => meal.day === day);
  };

  const getMealsByType = (day: string, type: string) => {
    return plannedMeals.filter(meal => meal.day === day && meal.mealType === type);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundWrapper}>
        <LinearGradient 
          colors={['#1a1a1a', '#2d2d2d'] as any}
          style={styles.backgroundGradient}
        />
      </View>
      
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Weekly Meal Planner
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
            Plan your meals for the week ahead
          </Text>
        </View>

        {/* Days of Week Selector */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.daysScrollView}
          contentContainerStyle={styles.daysContainer}
        >
          {DAYS_OF_WEEK.map((day) => (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayButton,
                selectedDay === day && styles.dayButtonActive,
              ]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[
                styles.dayButtonText,
                { color: selectedDay === day ? '#FFFFFF' : theme.colors.textSecondary }
              ]}>
                {day.substring(0, 3)}
              </Text>
              {getMealsForDay(day).length > 0 && (
                <View style={styles.mealCountBadge}>
                  <Text style={styles.mealCountText}>{getMealsForDay(day).length}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Selected Day Title */}
        <View style={styles.selectedDayHeader}>
          <Text style={[styles.selectedDayTitle, { color: theme.colors.text }]}>
            {selectedDay}
          </Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowAddMealModal(true)}
          >
            <Ionicons name="add-circle" size={28} color={theme.colors.secondary} />
          </TouchableOpacity>
        </View>

        {/* Meal Types for Selected Day */}
        <View style={styles.mealTypesContainer}>
          {MEAL_TYPES.map((mealType) => {
            const mealsForType = getMealsByType(selectedDay, mealType.type);
            return (
              <View key={mealType.type} style={styles.mealTypeSection}>
                <View style={styles.mealTypeHeader}>
                  <View style={styles.mealTypeIconWrapper}>
                    <Ionicons name={mealType.icon as any} size={20} color={mealType.color} />
                    <Text style={[styles.mealTypeLabel, { color: theme.colors.text }]}>
                      {mealType.label}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedMealType(mealType.type as any);
                      setShowAddMealModal(true);
                    }}
                  >
                    <Ionicons name="add" size={20} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                {mealsForType.length === 0 ? (
                  <TouchableOpacity 
                    style={styles.emptyMealSlot}
                    onPress={() => {
                      setSelectedMealType(mealType.type as any);
                      setShowAddMealModal(true);
                    }}
                  >
                    <Ionicons name="add-outline" size={24} color={theme.colors.textSecondary} />
                    <Text style={[styles.emptyMealText, { color: theme.colors.textSecondary }]}>
                      Add {mealType.label.toLowerCase()}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  mealsForType.map((meal) => (
                    <View key={meal.id} style={styles.mealCard}>
                      <View style={styles.mealCardContent}>
                        <Text style={[styles.mealName, { color: theme.colors.text }]}>
                          {meal.name}
                        </Text>
                        {meal.description && (
                          <Text style={[styles.mealDescription, { color: theme.colors.textSecondary }]}>
                            {meal.description}
                          </Text>
                        )}
                      </View>
                      <TouchableOpacity
                        onPress={() => handleDeleteMeal(meal.id)}
                        style={styles.deleteMealButton}
                      >
                        <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal
        visible={showAddMealModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddMealModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Add {MEAL_TYPES.find(m => m.type === selectedMealType)?.label}
              </Text>
              <TouchableOpacity onPress={() => setShowAddMealModal(false)}>
                <Ionicons name="close" size={28} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Meal Name</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.textSecondary }]}
                  placeholder="e.g., Grilled Chicken Salad"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={mealName}
                  onChangeText={setMealName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Description (Optional)</Text>
                <TextInput
                  style={[styles.textArea, { color: theme.colors.text, borderColor: theme.colors.textSecondary }]}
                  placeholder="Add notes, ingredients, or recipe details..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={mealDescription}
                  onChangeText={setMealDescription}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <TouchableOpacity 
                style={[styles.saveMealButton, { backgroundColor: theme.colors.secondary }]}
                onPress={handleAddMeal}
              >
                <Text style={styles.saveMealButtonText}>Add Meal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  } as ViewStyle,
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  backgroundGradient: {
    flex: 1,
  } as ViewStyle,
  scrollView: {
    flex: 1,
  } as ViewStyle,
  header: {
    padding: 20,
    paddingTop: 10,
  } as ViewStyle,
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  } as TextStyle,
  headerSubtitle: {
    fontSize: 14,
    opacity: 0.7,
  } as TextStyle,
  daysScrollView: {
    marginBottom: 20,
  } as ViewStyle,
  daysContainer: {
    paddingHorizontal: 20,
    gap: 12,
  } as ViewStyle,
  dayButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minWidth: 80,
    alignItems: 'center',
    position: 'relative',
  } as ViewStyle,
  dayButtonActive: {
    backgroundColor: '#4ADE80',
    borderColor: '#4ADE80',
  } as ViewStyle,
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
  } as TextStyle,
  mealCountBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  mealCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  } as TextStyle,
  selectedDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  } as ViewStyle,
  selectedDayTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  } as TextStyle,
  addButton: {
    padding: 4,
  } as ViewStyle,
  mealTypesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  } as ViewStyle,
  mealTypeSection: {
    marginBottom: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  } as ViewStyle,
  mealTypeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  } as ViewStyle,
  mealTypeIconWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  mealTypeLabel: {
    fontSize: 18,
    fontWeight: '600',
  } as TextStyle,
  emptyMealSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 8,
  } as ViewStyle,
  emptyMealText: {
    fontSize: 14,
  } as TextStyle,
  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  } as ViewStyle,
  mealCardContent: {
    flex: 1,
  } as ViewStyle,
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  } as TextStyle,
  mealDescription: {
    fontSize: 14,
    opacity: 0.7,
  } as TextStyle,
  deleteMealButton: {
    padding: 8,
  } as ViewStyle,
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  } as ViewStyle,
  modalContent: {
    backgroundColor: '#1E1E1E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
  } as ViewStyle,
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  } as ViewStyle,
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  } as TextStyle,
  modalBody: {
    padding: 20,
  } as ViewStyle,
  inputGroup: {
    marginBottom: 20,
  } as ViewStyle,
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  } as TextStyle,
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  } as ViewStyle,
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    minHeight: 100,
    textAlignVertical: 'top',
  } as ViewStyle,
  saveMealButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  } as ViewStyle,
  saveMealButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  } as TextStyle,
});
