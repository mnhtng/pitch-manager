import { Pitch } from "@/features/pitches/types/type"
import { PitchService } from "@/features/pitches/services/pitch"

export const usePitch = () => {
    const getPitches = (): Pitch[] => {
        return PitchService.getAll()
    }

    const addPitch = (data: Pitch) => {
        try {
            PitchService.create(data)

            return {
                success: true,
                message: 'Pitch added successfully'
            }
        } catch (error) {
            console.error('Error adding pitch:', error)
            return {
                success: false,
                message: 'Failed to add pitch'
            }
        }
    }

    const updatePitch = (data: Pitch) => {
        try {
            PitchService.update(data)

            return {
                success: true,
                message: 'Pitch updated successfully'
            }
        } catch (error) {
            console.error('Error updating pitch:', error)
            return {
                success: false,
                message: 'Failed to update pitch'
            }
        }
    }

    const deletePitch = (id: string) => {
        try {
            PitchService.delete(id)

            return {
                success: true,
                message: 'Pitch deleted successfully'
            }
        } catch (error) {
            console.error('Error deleting pitch:', error)
            return {
                success: false,
                message: 'Failed to delete pitch'
            }
        }
    }

    return {
        getPitches,
        addPitch,
        updatePitch,
        deletePitch,
    }
}