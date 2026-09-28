import { supabase } from './supabase';

export async function findUsers(query, currentId) {
  if (!supabase) return [];
  const { data, error } = await supabase.from('profiles').select('id,username,display_name,avatar_url,bio').ilike('username', `%${query}%`).neq('id', currentId).limit(20);
  if (error) throw error;
  return data || [];
}

export async function getOrCreateConversation(me, other) {
  const { data: memberships, error } = await supabase.from('conversation_members').select('conversation_id,user_id').in('user_id',[me,other]);
  if (error) throw error;
  const grouped = {};
  for (const m of memberships || []) (grouped[m.conversation_id] ||= []).push(m.user_id);
  const existing = Object.entries(grouped).find(([, users]) => users.includes(me) && users.includes(other));
  if (existing) return existing[0];
  const { data: conversation, error: ce } = await supabase.from('conversations').insert({}).select().single();
  if (ce) throw ce;
  const { error: meErr } = await supabase.from('conversation_members').insert([{ conversation_id: conversation.id, user_id: me }, { conversation_id: conversation.id, user_id: other }]);
  if (meErr) throw meErr;
  return conversation.id;
}

export async function loadMessages(conversationId) {
  const { data, error } = await supabase.from('messages').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: true }).limit(200);
  if (error) throw error;
  return data || [];
}
export async function sendMessage({ conversationId, senderId, kind='text', body='', attachmentUrl=null, fileName=null }) {
  const { data, error } = await supabase.from('messages').insert({ conversation_id: conversationId, sender_id: senderId, kind, body, attachment_url: attachmentUrl, file_name: fileName }).select().single();
  if (error) throw error;
  return data;
}
