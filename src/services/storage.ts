import { createMMKV } from 'react-native-mmkv'

export const storage = createMMKV()

export const StorageService = {
    getData: (key: string) => {
        const data = storage.getString(key)
        return data ? JSON.parse(data) : []
    },
    saveData: (key: string, data: any[]) => {
        storage.set(key, JSON.stringify(data))
    },
}
