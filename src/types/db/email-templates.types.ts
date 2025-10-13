
export type Code = '24-hours' | '2-hours' | 'complete' | 'register' | 'book' | 'cancel'


export type EmailTemplateRow  = {
    id: number,
    code: Code,
    subject: string,
    body_markdown: string,
    is_active: boolean,
    updated_at: Date,
}


export type EmailTemplateEntity = {
    id: number,
    code: Code,
    subject: string,
    bodyMarkdown: string,
    isActive: boolean,
    updatedAt: Date,
}

export type EmailTemplateInsert = {
    code: Code,
    subject: string,
    bodyMarkdown: string,
    isActive?: boolean,
}


export type EmailTemplateUpdated = Partial<{
    subject: string,
    bodyMarkdown: string,
    isActive: boolean,
}>