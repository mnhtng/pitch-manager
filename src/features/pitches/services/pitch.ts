import { Pitch } from "@/features/pitches/types/type";
import { StorageService } from "@/services/storage";

export const PitchService = {
    create: (pitch: Pitch) => {
        const pitches = StorageService.getData('pitches')
        pitches.push(pitch)
        StorageService.saveData('pitches', pitches)
    },
    getAll: (): Pitch[] => {
        return StorageService.getData('pitches')
    },
    getById: (id: string): Pitch | undefined => {
        const pitches = StorageService.getData('pitches')
        return pitches.find((pitch: Pitch) => pitch.id === id)
    },
    update: (updatePitch: Pitch) => {
        const pitches = StorageService.getData('pitches')
        const index = pitches.findIndex((pitch: Pitch) => pitch.id === updatePitch.id)
        if (index !== -1) {
            pitches[index] = updatePitch
            StorageService.saveData('pitches', pitches)
        }
    },
    delete: (id: string) => {
        let pitches = StorageService.getData('pitches')
        pitches = pitches.filter((pitch: Pitch) => pitch.id !== id)
        StorageService.saveData('pitches', pitches)
    },
}