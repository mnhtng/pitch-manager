import { Pitch } from "@/features/pitches/types/type";

export interface Team {
    id: string;
    name: string;
    members?: number;
}

export interface Booking {
    id: string
    pitch: Pitch
    teamBooking: Team;
    date: Date;
    startTime: string;
    endTime: string;
}
