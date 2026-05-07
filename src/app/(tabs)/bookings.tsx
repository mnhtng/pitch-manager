import BottomSheetForm from '@/components/ui/bottomSheet'
import { CalendarStrip } from '@/components/ui/calendarStrip'
import BookingForm from '@/features/bookings/components/bookingForm'
import BookingList from '@/features/bookings/components/bookingList'
import { useBooking } from '@/features/bookings/hooks/useBooking'
import { Booking } from '@/features/bookings/types/type'
import { globalStyles, theme } from '@/theme/theme'
import { Ionicons } from '@expo/vector-icons'
import BottomSheet from '@gorhom/bottom-sheet'
import { useFocusEffect } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useRef, useState } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

export default function BookingsScreen() {
    const { getBookingsByDate, addBooking, updateBooking, deleteBooking } = useBooking()

    const sheetRef = useRef<BottomSheet | null>(null)
    const [bookings, setBookings] = useState<Booking[]>([])
    const [selectedDate, setSelectedDate] = useState<Date>(() => {
        const d = new Date()
        d.setHours(0, 0, 0, 0)
        return d
    })
    const [sheetMode, setSheetMode] = useState<'add' | 'edit'>('add')
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null)

    const loadBookings = useCallback((date: Date) => {
        const storedBookings = getBookingsByDate(date)
        setBookings(storedBookings)
    }, [getBookingsByDate])

    useFocusEffect(
        useCallback(() => {
            loadBookings(selectedDate)
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [selectedDate])
    )

    const handleDateSelected = useCallback((date: Date) => {
        setSelectedDate(date)
    }, [])

    const openAddSheet = () => {
        setSheetMode('add')
        setEditingBooking(null)
        sheetRef.current?.expand()
    }

    const openEditSheet = (booking: Booking) => {
        setSheetMode('edit')
        setEditingBooking(booking)
        sheetRef.current?.expand()
    }

    const onSubmit = (data: Booking) => {
        const result = sheetMode === 'add' ? addBooking(data) : updateBooking(data)
        loadBookings(selectedDate)
        alert(result.message)
        sheetRef.current?.close()
    }

    const onDelete = (id: string) => {
        const result = deleteBooking(id)
        loadBookings(selectedDate)
        alert(result.message)
    }

    return (
        <View style={globalStyles.container}>
            <StatusBar style="auto" animated />

            <CalendarStrip
                initialDate={selectedDate}
                onDateSelected={handleDateSelected}
            />

            <BookingList
                data={bookings}
                onEdit={openEditSheet}
                onDelete={onDelete}
            />

            <TouchableOpacity
                onPress={openAddSheet}
                style={styles.addButton}
            >
                <Ionicons name="add" size={32} color={theme.colors.background} />
            </TouchableOpacity>

            <BottomSheetForm ref={sheetRef}>
                <BookingForm onSubmit={onSubmit} initialData={editingBooking} mode={sheetMode} bookings={bookings} />
            </BottomSheetForm>
        </View>
    )
}

const styles = StyleSheet.create({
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
})
