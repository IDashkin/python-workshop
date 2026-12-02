import {sqliteTable,text,integer,index,uniqueIndex} from 'drizzle-orm/sqlite-core';
export const levels=sqliteTable('custom_levels',{
 id:text('id').primaryKey(),createKey:text('create_key').notNull(),name:text('name').notNull(),nameKey:text('name_key').notNull(),description:text('description').notNull(),nickname:text('nickname').notNull(),language:text('language').notNull(),searchText:text('search_text').notNull(),definition:text('definition_json').notNull(),createdAt:integer('created_at').notNull(),playCount:integer('play_count').notNull().default(0)
},t=>[uniqueIndex('levels_create_key').on(t.createKey),index('levels_newest').on(t.createdAt),index('levels_popular').on(t.playCount),index('levels_name').on(t.nameKey)]);
export const plays=sqliteTable('level_plays',{
 id:integer('id').primaryKey({autoIncrement:true}),levelId:text('level_id').notNull().references(()=>levels.id,{onDelete:'cascade'}),sessionToken:text('session_token').notNull(),createdAt:integer('created_at').notNull()
},t=>[uniqueIndex('plays_once_per_session').on(t.levelId,t.sessionToken)]);
