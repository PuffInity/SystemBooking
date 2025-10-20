import {MasterProfileRow,MasterProfileEntity,MasterProfileUpdate,MasterProfileInsert} from "../../types/db/master-profile.types.js";
import {toDate} from "./helpers.mapper.js";



export const mapRowToEntityMasterProfile = (row: MasterProfileRow):MasterProfileEntity => {
    return{
        id: row.id,
        userId: row.user_id,
        displayName: row.display_name,
        aboutMarkdown: row.about_markdown ?? null,
        publicPageSlug: row.public_page_slug ?? null,
        address:row.address ?? null,
        phonePublic: row.phone_public ?? null,
        minNoticeMinutes: row.min_notice_minutes,
        bookingWindowDays: row.booking_window_days,
        bufferBeforeMin: row.buffer_before_min,
        bufferAfterMin: row.buffer_after_min,
        isActive: row.is_active,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}

export const toInsertRowMasterProfile = (d: MasterProfileInsert) => {
    const out: Partial<MasterProfileRow> = {
        user_id: d.userId,
        display_name: d.displayName,
        about_markdown: d.aboutMarkdown ?? null,
        public_page_slug: d.publicPageSlug ?? null,
        min_notice_minutes: d.minNoticeMinutes,
        booking_window_days: d.bookingWindowDays,
        buffer_before_min: d.bufferBeforeMin,
        buffer_after_min: d.bufferAfterMin,
    };

    if (d.address !== undefined) out.address = d.address ?? null;
    if (d.phonePublic !== undefined) out.phone_public = d.phonePublic ?? null;
    if (d.isActive !== undefined) out.is_active = d.isActive

   return out satisfies Partial<MasterProfileRow>
}

export const toUpdateMasterProfile = (patch: MasterProfileUpdate) => {
        const out: Partial<MasterProfileRow> = {}
        if ('displayName' in patch && patch.displayName !== undefined) out.display_name = patch.displayName;
        if ('aboutMarkdown' in patch) out.about_markdown = patch.aboutMarkdown ?? null;
        if ('publicPageSlug' in patch) out.public_page_slug = patch.publicPageSlug ?? null;
        if ('address' in patch) out.address = patch.address ?? null;
        if ('phonePublic' in patch) out.phone_public = patch.phonePublic ?? null;
        if ('minNoticeMinutes' in patch && patch.minNoticeMinutes !== undefined) out.min_notice_minutes = patch.minNoticeMinutes;
        if ('bookingWindowDays' in patch && patch.bookingWindowDays !== undefined) out.booking_window_days = patch.bookingWindowDays;
        if ('bufferBeforeMin' in patch && patch.bufferBeforeMin !== undefined) out.buffer_before_min = patch.bufferBeforeMin;
        if ('bufferAfterMin' in patch && patch.bufferAfterMin !== undefined) out.buffer_after_min = patch.bufferAfterMin;
        if ('isActive' in patch && patch.isActive !== undefined) out.is_active = patch.isActive;
        return out;
}
