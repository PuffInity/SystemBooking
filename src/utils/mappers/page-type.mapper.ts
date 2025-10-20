import {PageRow,PageEntity,PageInsert,PageUpdate} from "../../types/db/pages.types.js";
import {toDate} from "./helpers.mapper.js";


export const mapRowToEntityPage = (row: PageRow):PageEntity => {
    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        contentMarkdown: row.content_markdown,
        isPublic: row.is_public,
        updatedAt: toDate(row.updated_at),
    };
}

export const toInsertRowPage = (d: PageInsert) => {
    const out: Partial<PageRow> = {
        slug: d.slug,
        title: d.title,
        content_markdown: d.contentMarkdown,
    };
    if (d.isPublic !== undefined) out.is_public = d.isPublic
    return out satisfies Partial<PageRow>
}

export const toUpdatePage = (patch: PageUpdate) => {
    const out: Partial<PageRow> = {};
    if ('slug' in patch && patch.slug !== undefined) out.slug = patch.slug;
    if ('title' in patch && patch.title !== undefined) out.title = patch.title;
    if ('contentMarkdown' in patch && patch.contentMarkdown !== undefined) out.content_markdown = patch.contentMarkdown;
    if ('isPublic' in patch && patch.isPublic !== undefined) out.is_public = patch.isPublic;
    return out satisfies Partial<PageRow>
}