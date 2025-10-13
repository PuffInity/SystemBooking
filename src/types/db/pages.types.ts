

export type PageRow = {
    id: number,
    slug: string,
    title: string,
    content_markdown: string,
    is_public: boolean,
    updated_at: Date,
}


export type PageEntity = {
    id: number,
    slug: string,
    title: string,
    contentMarkdown: string,
    isPublic: boolean,
    updatedAt: Date,
}


export type PageInsert = {
    slug: string,
    title: string,
    contentMarkdown: string,
    isPublic?: boolean,
}


export type PageUpdate = Partial<{
    slug: string,
    title: string,
    contentMarkdown: string,
    isPublic: boolean
}>