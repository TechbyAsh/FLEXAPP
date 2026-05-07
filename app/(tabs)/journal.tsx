import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Modal, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useJournal } from '../../context/JournalContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { JournalEntry } from '../../types/journal';

export default function JournalScreen() {
  const theme = useTheme();
  const { state, dispatch } = useJournal();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [newEntry, setNewEntry] = useState({
    title: '',
    content: '',
    mood: undefined as 'excellent' | 'good' | 'okay' | 'bad' | 'terrible' | undefined,
    energy: undefined as 1 | 2 | 3 | 4 | 5 | undefined,
    photos: [] as string[],
    workoutType: '',
    workoutDuration: '',
    workoutIntensity: '',
    weight: '',
  });

  const moods = [
    { value: 'excellent', emoji: '😄', label: 'Excellent' },
    { value: 'good', emoji: '😊', label: 'Good' },
    { value: 'okay', emoji: '😐', label: 'Okay' },
    { value: 'bad', emoji: '😕', label: 'Bad' },
    { value: 'terrible', emoji: '😢', label: 'Terrible' },
  ];

  const energyLevels = [1, 2, 3, 4, 5];

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const newPhotos = result.assets.map(asset => asset.uri);
      setNewEntry({ ...newEntry, photos: [...newEntry.photos, ...newPhotos] });
    }
  };

  const handleTakePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewEntry({ ...newEntry, photos: [...newEntry.photos, result.assets[0].uri] });
    }
  };

  const handleRemovePhoto = (index: number) => {
    const updatedPhotos = newEntry.photos.filter((_, i) => i !== index);
    setNewEntry({ ...newEntry, photos: updatedPhotos });
  };

  const handleSaveEntry = () => {
    if (!newEntry.content.trim()) return;

    const entry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      title: newEntry.title || undefined,
      content: newEntry.content,
      mood: newEntry.mood,
      energy: newEntry.energy,
      photos: newEntry.photos.length > 0 ? newEntry.photos : undefined,
      workoutNotes: newEntry.workoutType ? {
        type: newEntry.workoutType,
        duration: parseInt(newEntry.workoutDuration) || 0,
        intensity: parseInt(newEntry.workoutIntensity) || 5,
      } : undefined,
      bodyMetrics: newEntry.weight ? {
        weight: parseFloat(newEntry.weight),
      } : undefined,
      tags: [],
      isPrivate: false,
    };

    dispatch({ type: 'ADD_ENTRY', payload: entry });
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setNewEntry({
      title: '',
      content: '',
      mood: undefined,
      energy: undefined,
      photos: [],
      workoutType: '',
      workoutDuration: '',
      workoutIntensity: '',
      weight: '',
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const getMoodEmoji = (mood?: string) => {
    return moods.find(m => m.value === mood)?.emoji || '😐';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundWrapper}>
        <LinearGradient 
          colors={theme.colors.gradients.dark}
          style={styles.backgroundGradient}
        />
      </View>

      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Fitness Journal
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

      <ScrollView style={styles.scrollView}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="book" size={24} color={theme.colors.secondary} />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {state.entries.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Total Entries
            </Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="calendar" size={24} color={theme.colors.secondary} />
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {state.entries.filter(e => {
                const entryDate = new Date(e.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return entryDate >= weekAgo;
              }).length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              This Week
            </Text>
          </View>
        </View>

        <View style={styles.entriesContainer}>
          {state.entries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="book-outline" size={64} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No journal entries yet. Start documenting your fitness journey!
              </Text>
            </View>
          ) : (
            state.entries.map((entry) => (
              <TouchableOpacity
                key={entry.id}
                style={styles.entryCard}
                onPress={() => setSelectedEntry(entry)}
              >
                <LinearGradient
                  colors={theme.colors.gradients.card}
                  style={styles.entryCardGradient}
                />
                <View style={styles.entryCardContent}>
                  <View style={styles.entryHeader}>
                    <View style={styles.entryHeaderLeft}>
                      <Text style={[styles.entryDate, { color: theme.colors.textSecondary }]}>
                        {formatDate(entry.date)}
                      </Text>
                      {entry.mood && (
                        <Text style={styles.moodEmoji}>
                          {getMoodEmoji(entry.mood)}
                        </Text>
                      )}
                    </View>
                    {entry.energy && (
                      <View style={styles.energyIndicator}>
                        {[...Array(5)].map((_, i) => (
                          <Ionicons
                            key={i}
                            name={i < entry.energy! ? 'battery-full' : 'battery-dead'}
                            size={12}
                            color={i < entry.energy! ? theme.colors.secondary : theme.colors.textSecondary}
                          />
                        ))}
                      </View>
                    )}
                  </View>

                  {entry.title && (
                    <Text style={[styles.entryTitle, { color: theme.colors.text }]}>
                      {entry.title}
                    </Text>
                  )}

                  <Text 
                    style={[styles.entryContent, { color: theme.colors.textSecondary }]}
                    numberOfLines={3}
                  >
                    {entry.content}
                  </Text>

                  {entry.photos && entry.photos.length > 0 && (
                    <View style={styles.photoPreview}>
                      {entry.photos.slice(0, 3).map((photo, index) => (
                        <Image
                          key={index}
                          source={{ uri: photo }}
                          style={styles.photoThumbnail}
                        />
                      ))}
                      {entry.photos.length > 3 && (
                        <View style={styles.morePhotos}>
                          <Text style={[styles.morePhotosText, { color: theme.colors.text }]}>
                            +{entry.photos.length - 3}
                          </Text>
                        </View>
                      )}
                    </View>
                  )}

                  {entry.workoutNotes && (
                    <View style={styles.workoutBadge}>
                      <Ionicons name="barbell" size={14} color={theme.colors.secondary} />
                      <Text style={[styles.workoutBadgeText, { color: theme.colors.text }]}>
                        {entry.workoutNotes.type} • {entry.workoutNotes.duration} min
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))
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
                New Journal Entry
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Title (Optional)</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Entry title..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newEntry.title}
                  onChangeText={(text) => setNewEntry({ ...newEntry, title: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>How are you feeling?</Text>
                <View style={styles.moodSelector}>
                  {moods.map((mood) => (
                    <TouchableOpacity
                      key={mood.value}
                      style={[
                        styles.moodOption,
                        newEntry.mood === mood.value && styles.moodOptionActive,
                        { borderColor: theme.colors.border }
                      ]}
                      onPress={() => setNewEntry({ ...newEntry, mood: mood.value as any })}
                    >
                      <Text style={styles.moodOptionEmoji}>{mood.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Energy Level</Text>
                <View style={styles.energySelector}>
                  {energyLevels.map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.energyOption,
                        newEntry.energy === level && styles.energyOptionActive,
                        { borderColor: theme.colors.border }
                      ]}
                      onPress={() => setNewEntry({ ...newEntry, energy: level as any })}
                    >
                      <Text style={[
                        styles.energyOptionText,
                        { color: newEntry.energy === level ? theme.colors.secondary : theme.colors.textSecondary }
                      ]}>
                        {level}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Journal Entry</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Write about your day, workout, or how you're feeling..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newEntry.content}
                  onChangeText={(text) => setNewEntry({ ...newEntry, content: text })}
                  multiline
                  numberOfLines={6}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Photos</Text>
                <View style={styles.photoActions}>
                  <TouchableOpacity
                    style={[styles.photoActionButton, { borderColor: theme.colors.border }]}
                    onPress={handlePickImage}
                  >
                    <Ionicons name="images" size={20} color={theme.colors.secondary} />
                    <Text style={[styles.photoActionText, { color: theme.colors.text }]}>
                      Gallery
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.photoActionButton, { borderColor: theme.colors.border }]}
                    onPress={handleTakePhoto}
                  >
                    <Ionicons name="camera" size={20} color={theme.colors.secondary} />
                    <Text style={[styles.photoActionText, { color: theme.colors.text }]}>
                      Camera
                    </Text>
                  </TouchableOpacity>
                </View>
                {newEntry.photos.length > 0 && (
                  <View style={styles.selectedPhotos}>
                    {newEntry.photos.map((photo, index) => (
                      <View key={index} style={styles.selectedPhoto}>
                        <Image source={{ uri: photo }} style={styles.selectedPhotoImage} />
                        <TouchableOpacity
                          style={styles.removePhotoButton}
                          onPress={() => handleRemovePhoto(index)}
                        >
                          <Ionicons name="close-circle" size={24} color="#FF6B6B" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Workout Details (Optional)</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Workout type (e.g., Cardio, Strength)"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newEntry.workoutType}
                  onChangeText={(text) => setNewEntry({ ...newEntry, workoutType: text })}
                />
                <View style={styles.workoutInputs}>
                  <TextInput
                    style={[styles.input, styles.halfInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
                    placeholder="Duration (min)"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={newEntry.workoutDuration}
                    onChangeText={(text) => setNewEntry({ ...newEntry, workoutDuration: text })}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.input, styles.halfInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
                    placeholder="Intensity (1-10)"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={newEntry.workoutIntensity}
                    onChangeText={(text) => setNewEntry({ ...newEntry, workoutIntensity: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.colors.text }]}>Body Metrics (Optional)</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Weight (kg/lbs)"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newEntry.weight}
                  onChangeText={(text) => setNewEntry({ ...newEntry, weight: text })}
                  keyboardType="decimal-pad"
                />
              </View>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveEntry}
              >
                <LinearGradient
                  colors={theme.colors.gradients.secondary}
                  style={styles.saveButtonGradient}
                >
                  <Text style={[styles.saveButtonText, { color: theme.colors.primary }]}>
                    Save Entry
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={selectedEntry !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedEntry(null)}
      >
        {selectedEntry && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <LinearGradient
                colors={theme.colors.gradients.card}
                style={styles.modalGradient}
              />
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                  {formatDate(selectedEntry.date)}
                </Text>
                <TouchableOpacity onPress={() => setSelectedEntry(null)}>
                  <Ionicons name="close" size={24} color={theme.colors.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
                {selectedEntry.title && (
                  <Text style={[styles.detailTitle, { color: theme.colors.text }]}>
                    {selectedEntry.title}
                  </Text>
                )}

                <View style={styles.detailMeta}>
                  {selectedEntry.mood && (
                    <View style={styles.detailMetaItem}>
                      <Text style={styles.detailMoodEmoji}>{getMoodEmoji(selectedEntry.mood)}</Text>
                      <Text style={[styles.detailMetaText, { color: theme.colors.textSecondary }]}>
                        {moods.find(m => m.value === selectedEntry.mood)?.label}
                      </Text>
                    </View>
                  )}
                  {selectedEntry.energy && (
                    <View style={styles.detailMetaItem}>
                      <Ionicons name="flash" size={16} color={theme.colors.secondary} />
                      <Text style={[styles.detailMetaText, { color: theme.colors.textSecondary }]}>
                        Energy: {selectedEntry.energy}/5
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={[styles.detailContent, { color: theme.colors.text }]}>
                  {selectedEntry.content}
                </Text>

                {selectedEntry.photos && selectedEntry.photos.length > 0 && (
                  <View style={styles.detailPhotos}>
                    {selectedEntry.photos.map((photo, index) => (
                      <Image
                        key={index}
                        source={{ uri: photo }}
                        style={styles.detailPhoto}
                      />
                    ))}
                  </View>
                )}

                {selectedEntry.workoutNotes && (
                  <View style={styles.detailSection}>
                    <Text style={[styles.detailSectionTitle, { color: theme.colors.text }]}>
                      Workout Details
                    </Text>
                    <Text style={[styles.detailSectionText, { color: theme.colors.textSecondary }]}>
                      Type: {selectedEntry.workoutNotes.type}
                    </Text>
                    <Text style={[styles.detailSectionText, { color: theme.colors.textSecondary }]}>
                      Duration: {selectedEntry.workoutNotes.duration} minutes
                    </Text>
                    <Text style={[styles.detailSectionText, { color: theme.colors.textSecondary }]}>
                      Intensity: {selectedEntry.workoutNotes.intensity}/10
                    </Text>
                  </View>
                )}

                {selectedEntry.bodyMetrics?.weight && (
                  <View style={styles.detailSection}>
                    <Text style={[styles.detailSectionTitle, { color: theme.colors.text }]}>
                      Body Metrics
                    </Text>
                    <Text style={[styles.detailSectionText, { color: theme.colors.textSecondary }]}>
                      Weight: {selectedEntry.bodyMetrics.weight} kg
                    </Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        )}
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
  scrollView: {
    flex: 1,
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
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  entriesContainer: {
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
  entryCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  entryCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  entryCardContent: {
    padding: 16,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entryDate: {
    fontSize: 13,
    fontWeight: '500',
  },
  moodEmoji: {
    fontSize: 18,
  },
  energyIndicator: {
    flexDirection: 'row',
    gap: 2,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  entryContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  photoPreview: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  photoThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  morePhotos: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  morePhotosText: {
    fontSize: 14,
    fontWeight: '600',
  },
  workoutBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  workoutBadgeText: {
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
    height: 120,
    textAlignVertical: 'top',
  },
  moodSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  moodOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodOptionActive: {
    borderColor: '#4ADE80',
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
  },
  moodOptionEmoji: {
    fontSize: 24,
  },
  energySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  energyOption: {
    width: 50,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  energyOptionActive: {
    borderColor: '#4ADE80',
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
  },
  energyOptionText: {
    fontSize: 18,
    fontWeight: '600',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  photoActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  photoActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  selectedPhotos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  selectedPhoto: {
    position: 'relative',
  },
  selectedPhotoImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  workoutInputs: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  halfInput: {
    flex: 1,
  },
  saveButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 20,
  },
  saveButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  detailMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  detailMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailMoodEmoji: {
    fontSize: 20,
  },
  detailMetaText: {
    fontSize: 14,
  },
  detailContent: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  detailPhotos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  detailPhoto: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  detailSectionText: {
    fontSize: 14,
    marginBottom: 4,
  },
});
