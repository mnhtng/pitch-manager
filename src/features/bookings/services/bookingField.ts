import { StorageService } from "@/services/storage"

export const BookingField = {
    generateID: () => {
        const lastId = StorageService.getData('booking_id_counter') || 0
        const newId = lastId + 1
        StorageService.saveData('booking_id_counter', newId)
        return newId.toString()
    },
}
