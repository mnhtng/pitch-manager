import { Booking } from "@/features/bookings/types/type";
import { StorageService } from "@/services/storage";

export const BookingService = {
    create: (booking: Booking) => {
        const bookings = StorageService.getData('bookings')
        bookings.push(booking)
        StorageService.saveData('bookings', bookings)
    },
    getAll: (): Booking[] => {
        return StorageService.getData('bookings')
    },
    getById: (id: string): Booking | undefined => {
        const bookings = StorageService.getData('bookings')
        return bookings.find((booking: Booking) => booking.id === id)
    },
    getByDate: (date: Date): Booking[] => {
        const bookings = StorageService.getData('bookings')
        return bookings.filter((booking: Booking) => {
            const bookingDate = new Date(booking.date)
            return bookingDate.toDateString() === date.toDateString()
        }).sort((left: Booking, right: Booking) => {
            if (left.startTime === right.startTime) {
                return left.endTime.localeCompare(right.endTime)
            }

            return left.startTime.localeCompare(right.startTime)
        })
    },
    update: (updateBooking: Booking) => {
        const bookings = StorageService.getData('bookings')
        const index = bookings.findIndex((booking: Booking) => booking.id === updateBooking.id)
        if (index !== -1) {
            bookings[index] = updateBooking
            StorageService.saveData('bookings', bookings)
        }
    },
    delete: (id: string) => {
        let bookings = StorageService.getData('bookings')
        bookings = bookings.filter((booking: Booking) => booking.id !== id)
        StorageService.saveData('bookings', bookings)
    },
}
