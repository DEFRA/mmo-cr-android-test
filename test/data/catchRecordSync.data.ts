export interface CatchRecordData {
    vessel: string;
    tripToday: boolean;
    ports: {
        departure: string;
        return: string;
    };
    gear: {
        name: string;
        meshSize: number;
        shots: number;
    };
    species: {
        name: string;
        fallbackNames?: string[];
        retainedWeight: number;
        belowMinimumWeight: number;
        discardedWeight: number;
    };
    delayedLanding: boolean;
    catchArea?: string;
}

export const completedCatchRecordData: CatchRecordData = {
    vessel: 'ACHILLES',
    tripToday: true,
    ports: {
        departure: 'Hastings',
        return: 'Dover',
    },
    gear: {
        name: 'Seine nets',
        meshSize: 10,
        shots: 10,
    },
    species: {
        name: 'Brill',
        retainedWeight: 5,
        belowMinimumWeight: 1,
        discardedWeight: 1,
    },
    delayedLanding: false,
    catchArea: undefined,
};

// Offline runs before initial reference-data sync fall back to the app's bundled species list.
export const offlineCatchRecordData: CatchRecordData = {
    ...completedCatchRecordData,
    species: {
        ...completedCatchRecordData.species,
        fallbackNames: ['Atlantic cod (COD)', 'Brown crab (TBC)', 'Plaice (TBC)'],
    },
};
