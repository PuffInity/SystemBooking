type Currency = 'USD'| 'EUR' | 'UAN' | 'CZK'


export type servicesRow = {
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



export type servicesEntity = {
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

export type servicesInsert = {
    name: string,
    description?: string | null,
    durationMin: number,
    price: number,
    currency: Currency,
    isActive?: boolean,
}


export type servicesUpdate = Partial<{
    name: string,
    description: string | null,
    durationMin: number,
    price: number,
    currency: Currency,
    isActive: boolean,
}>