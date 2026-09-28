import * as Crypto from 'expo-crypto';
import { supabase } from './supabase';

export async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}
export async function localRegister({ email, username, displayName, password }) {
  const salt = Crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);
  return { id: Crypto.randomUUID(), email: email.trim().toLowerCase(), username: username.trim().toLowerCase(), displayName: displayName.trim() || username.trim(), salt, passwordHash };
}
export async function supabaseRegister({ email, username, displayName, password }) {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { username: username.trim().toLowerCase(), display_name: displayName.trim() || username.trim() } } });
  if (error) throw error;
  return data;
}
export async function supabaseLogin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
  return data;
}
export async function supabaseLogout() { if (supabase) await supabase.auth.signOut(); }
