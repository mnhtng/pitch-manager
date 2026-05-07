import { Booking } from "@/features/bookings/types/type";
import { BookingService } from "@/features/bookings/services/booking";

export const useBooking = () => {
    const getBookings = (): Booking[] => {
        return BookingService.getAll()
    }

    const getBookingsByDate = (date: Date): Booking[] => {
        return BookingService.getByDate(date)
    }

    const addBooking = (data: Booking) => {
        try {
            BookingService.create(data)

            return {
                success: true,
                message: 'Booking added successfully'
            }
        } catch (error) {
            console.error('Error adding booking:', error)
            return {
                success: false,
                message: 'Failed to add booking'
            }
        }
    }

    const updateBooking = (data: Booking) => {
        try {
            BookingService.update(data)

            return {
                success: true,
                message: 'Booking updated successfully'
            }
        } catch (error) {
            console.error('Error updating booking:', error)
            return {
                success: false,
                message: 'Failed to update booking'
            }
        }
    }

    const deleteBooking = (id: string) => {
        try {
            BookingService.delete(id)

            return {
                success: true,
                message: 'Booking deleted successfully'
            }
        } catch (error) {
            console.error('Error deleting booking:', error)
            return {
                success: false,
                message: 'Failed to delete booking'
            }
        }
    }

    return {
        getBookings,
        getBookingsByDate,
        addBooking,
        updateBooking,
        deleteBooking,
    }
}
