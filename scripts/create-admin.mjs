// Creates (or updates) an admin account in Supabase.
//
// Requires the SERVICE ROLE key (never expose this in the browser / Vite env).
// Usage:
//   SUPABASE_SERVICE_ROLE_KEY=xxxx npm run create-admin
//
// Optional overrides (all have defaults):
//   ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_USERNAME, ADMIN_ROLE
//
// The Supabase URL is read from SUPABASE_URL or the VITE_SUPABASE_URL in .env.local.
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

function loadEnvFile(file) {
  try {
    const text = readFileSync(file, 'utf8')
    for (const line of text.split('\n')) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/)
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^["']|["']$/g, '').trim()
      }
    }
  } catch {
    // No .env.local present; rely on real environment variables.
  }
}

loadEnvFile('.env.local')

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const email = process.env.ADMIN_EMAIL || 'admin001@gleekids.com'
const password = process.env.ADMIN_PASSWORD || 'P@55W0rd'
const username = process.env.ADMIN_USERNAME || 'admin001'
const role = process.env.ADMIN_ROLE || 'superadmin'

if (!url || !serviceKey) {
  console.error('Missing config. Set SUPABASE_SERVICE_ROLE_KEY (and SUPABASE_URL or VITE_SUPABASE_URL).')
  console.error('See SUPABASE_SETUP.md for where to find the service role key.')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function findUserByEmail(targetEmail) {
  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (error) throw error
  return data.users.find((u) => u.email?.toLowerCase() === targetEmail.toLowerCase())
}

async function run() {
  let userId
  const existing = await findUserByEmail(email)

  if (existing) {
    userId = existing.id
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password,
      email_confirm: true,
      user_metadata: { username, first_name: 'Admin', last_name: '001', role },
    })
    if (error) throw error
    console.log(`Updated existing account: ${email}`)
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, first_name: 'Admin', last_name: '001', role },
    })
    if (error) throw error
    userId = data.user.id
    console.log(`Created account: ${email}`)
  }

  // The new-user trigger creates the profile from metadata; enforce role here too.
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({ id: userId, role, first_name: 'Admin', last_name: '001', email })
  if (profileError) throw profileError

  console.log('Admin account ready:')
  console.log(`  login email: ${email}`)
  console.log(`  username:    ${username}`)
  console.log(`  role:        ${role}`)
  console.log('Sign in at /admin')
}

run().catch((err) => {
  console.error('Failed:', err.message || err)
  process.exit(1)
})
