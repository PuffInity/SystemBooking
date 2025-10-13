export type Currency = 'USD'| 'EUR' | 'UAN' | 'CZK'


export type ServicesRow = {
    id: number,
    name: string,
    description: string | null,
    duration_min: number,
    price: number,
    currency: Currency,
    is_active: boolean,
    created_at: Date,
    updated_at: Date,
}



export type ServicesEntity = {
    id: number,
    name: string,
    description: string | null,
    durationMin: number,
    price: number,
    currency: Currency,
    isActive: boolean,
    createdAt: Date,
    updatedAt: Date,
}

export type ServicesInsert = {
    name: string,
    description?: string | null,
    durationMin: number,
    price: number,
    currency: Currency,
    isActive?: boolean,
}


export type ServicesUpdate = Partial<{
    name: string,
    description: string | null,
    durationMin: number,
    price: number,
    currency: Currency,
    isActive: boolean,
}>