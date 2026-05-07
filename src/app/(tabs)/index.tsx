import EmptyState from "@/components/common/emptyState";
import BottomSheetForm from "@/components/ui/bottomSheet";
import Chip from "@/components/ui/chip";
import PitchCard from "@/features/pitches/components/pitchCard";
import PitchForm from "@/features/pitches/components/pitchForm";
import { usePitch } from "@/features/pitches/hooks/usePitch";
import { Pitch } from "@/features/pitches/types/type";
import { globalStyles, theme } from "@/theme/theme";
import { Ionicons } from '@expo/vector-icons';
import BottomSheet from '@gorhom/bottom-sheet';
import { useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useRef, useState } from "react";
import { FlatList, StyleSheet, TouchableOpacity, View } from "react-native";

export default function Pitches() {
  const { getPitches, addPitch, updatePitch, deletePitch } = usePitch()

  const sheetRef = useRef<BottomSheet | null>(null)
  const [pitches, setPitches] = useState<Pitch[]>([])
  const [sheetMode, setSheetMode] = useState<'add' | 'edit'>('add')
  const [editingPitch, setEditingPitch] = useState<Pitch | null>(null)
  const [filters, setFilters] = useState({
    type: null as 'Artificial' | 'Natural' | null,
    price: false
  })

  const filterPitches = (filterObj: typeof filters) => {
    const allPitches = getPitches()

    const filtered = allPitches.filter(pitch => {
      if (filterObj.type && pitch.type !== filterObj.type) {
        return false
      }

      if (filterObj.price && pitch.price >= 800000) {
        return false
      }

      return true
    })

    setPitches(filtered)
  }

  const resetFilters = () => {
    const defaultFilters = {
      type: null,
      price: false
    }

    setFilters(defaultFilters)
    filterPitches(defaultFilters)
  }

  useFocusEffect(
    useCallback(() => {
      resetFilters()
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  )

  const toggleType = (value: 'Artificial' | 'Natural') => {
    const newFilters = {
      ...filters,
      type: filters.type === value ? null : value
    }
    setFilters(newFilters)
    filterPitches(newFilters)
  }

  const togglePrice = () => {
    const newFilters = {
      ...filters,
      price: !filters.price
    }
    setFilters(newFilters)
    filterPitches(newFilters)
  }

  const openAddSheet = () => {
    setSheetMode('add')
    setEditingPitch(null)
    sheetRef.current?.expand()
  }

  const openEditSheet = (pitch: Pitch) => {
    setSheetMode('edit')
    setEditingPitch(pitch)
    sheetRef.current?.expand()
  }

  const onSubmit = (data: Pitch) => {
    const result = sheetMode === 'edit' ? updatePitch(data) : addPitch(data)
    resetFilters()
    alert(result.message)
    sheetRef.current?.close()
  }

  const onDelete = (id: string) => {
    const result = deletePitch(id)
    resetFilters()
    alert(result.message)
  }

  return (
    <View style={globalStyles.container}>
      <StatusBar style="auto" animated />

      {/* Filters */}
      <View style={{ flexDirection: 'row' }}>
        <Chip
          label="Artificial"
          selected={filters.type === 'Artificial'}
          onPress={() => toggleType('Artificial')}
        />
        <Chip
          label="Natural"
          selected={filters.type === 'Natural'}
          onPress={() => toggleType('Natural')}
        />
        <View style={styles.spacer}></View>
        <Chip
          label="Price < 800k"
          selected={filters.price}
          onPress={togglePrice}
        />
      </View>

      {/* Pitches List */}
      <FlatList
        data={pitches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PitchCard {...item} onEdit={openEditSheet} onDelete={onDelete} />
        )}
        // UX giống app thật
        showsVerticalScrollIndicator={false}
        // spacing giữa card
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        // fallback
        ListEmptyComponent={() => <EmptyState />}
        // performance
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={10}
        contentContainerStyle={{ paddingBottom: 60 }}
        style={styles.list}
      />

      {/* Add Pitch Button */}
      <TouchableOpacity
        onPress={openAddSheet}
        style={styles.addButton}
      >
        <Ionicons name="add" size={32} color={theme.colors.background} />
      </TouchableOpacity>

      {/* Form Sheet */}
      <BottomSheetForm ref={sheetRef}>
        <PitchForm onSubmit={onSubmit} initialData={editingPitch} mode={sheetMode} />
      </BottomSheetForm>
    </View>
  );
}

const styles = StyleSheet.create({
  spacer: {
    width: 1,
    backgroundColor: theme.colors.textMuted,
    opacity: 0.5,
    marginRight: 8,
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5
  },
  list: {
    marginTop: 30,
  }
});
