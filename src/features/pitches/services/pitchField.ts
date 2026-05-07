import { StorageService } from "@/services/storage"
import { PITCH_IMAGES } from "@/constants/pitch"

export const PitchField = {
    generateID: () => {
        const lastId = StorageService.getData('pitch_id_counter') || 0
        const newId = lastId + 1
        StorageService.saveData('pitch_id_counter', newId)
        return newId.toString()
    },
    getRandomImage: () => {
        const randomIndex = Math.floor(Math.random() * PITCH_IMAGES.length)
        return PITCH_IMAGES[randomIndex]
    },
}
