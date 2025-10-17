
export type MasterProfileRow = {
    id: number,
    user_id: number,
    display_name: string,
    about_markdown: string | null,
    public_page_slug: string | null,
    address: string | null,
    phone_public: string | null,
    min_notice_minutes: number,
    booking_window_days: number,
    buffer_before_min: number,
    buffer_after_min: number,
    is_active: boolean,
    created_at: Date,
    updated_at: Date,
};

export type MasterProfileEntity = {
    id: number,
    userId: number,
    displayName: string,
    aboutMarkdown: string | null,
    publicPageSlug: string | null,
    address: string | null,
    phonePublic: string | null,
    minNoticeMinutes: number,
    bookingWindowDays: number,
    bufferBeforeMin: number,
    bufferAfterMin: number,
    isActive: boolean,
    createdAt: Date,
    updatedAt: Date,
};



export type MasterProfileInsert = {
    userId: number,
    displayName: string,
    aboutMarkdown: string,
    publicPageSlug: string,
    address?: string | null,
    phonePublic?: string | null,
    minNoticeMinutes: number,
    bookingWindowDays: number,
    bufferBeforeMin: number,
    bufferAfterMin:number,
    isActive?: boolean,
}


export type MasterProfileUpdate = Partial<{
    displayName: string,
    aboutMarkdown: string | null,
    publicPageSlug: string | null,
    address: string | null,
    phonePublic: string | null,
    minNoticeMinutes: number,
    bookingWindowDays: number,
    bufferBeforeMin: number,
    bufferAfterMin:number,
    isActive: boolean,
}>