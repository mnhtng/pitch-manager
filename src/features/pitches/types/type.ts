export interface Pitch {
    id: string
    name: string
    address: string
    type: 'Artificial' | 'Natural'
    price: number
    image?: string | null
}
