# ASAMAY AI Agent — Supabase Setup (Hindi)

यह सेटअप एक बार करना है। किसी भी Secret/API key को ChatGPT या GitHub code file में paste न करें।

## 1. Supabase project
1. https://supabase.com/dashboard खोलें और अपने account में login करें।
2. अपना project चुनें (या नया project बनाएं)।
3. Project Settings → API खोलें।
4. Project URL और publishable/anon key पहचानें। **service_role/secret key कभी browser या frontend में न डालें।**

## 2. Database table बनाएं
1. बाएं मेनू में SQL Editor खोलें।
2. इस repository की `supabase/schema.sql` फाइल खोलें।
3. पूरा SQL copy करके SQL Editor में paste करें।
4. Run दबाएं। सफल होने पर `public.agent_tasks` table बन जाएगी।
5. Table Editor में `agent_tasks` दिखाई देनी चाहिए।

इस table पर Row Level Security (RLS) enabled है। Policy हर authenticated user को केवल अपने user_id वाले records पढ़ने/लिखने देती है।

## 3. Email login setting
Authentication → Providers → Email में Email provider enabled रखें।
यदि Confirm email enabled है तो Signup के बाद email verification पूरा करना होगा।

## 4. Runtime environment variables
Codespaces/hosting के secure Secrets/Environment Variables में ये values रखें:
- `SUPABASE_URL` = Project URL
- `SUPABASE_ANON_KEY` = publishable/anon key (service_role नहीं)
- `OPENROUTER_API_KEY` = OpenRouter API key
- `AGENT_PORT` = `3001`

Codespaces में: Repository → Settings → Secrets and variables → Codespaces → New repository secret. फिर Codespace restart करें ताकि नए secrets process में आएं।

## 5. Local run
Terminal:
```bash
npm install
npx playwright install chromium
npm run agent
```
फिर Ports tab में port 3001 को Private रखें और forwarded URL में `/agent.html` खोलें।

## 6. Test checklist
- Signup email दें और verification पूरा करें (यदि enabled हो)।
- Login करें।
- एक सामान्य public webpage पर केवल read/extract task test करें।
- Task पूरा होने के बाद History Refresh दबाएं।
- दूसरे account से login करके पुष्टि करें कि पहले account की history नहीं दिखती।

## Important safety limits
- यह अभी development MVP है, public production deployment नहीं।
- Payments, OTP, password filling और final submit इस prototype में अनुमत नहीं हैं।
- किसी वास्तविक सरकारी/नौकरी आवेदन का final submit user खुद review करके ही करे।
- Browser automation में केवल भरोसेमंद public websites का उपयोग करें।
- API key, passwords, OTP, Aadhaar/PAN जैसे sensitive documents task prompt में न डालें।
- Production से पहले SSRF/DNS rebinding protection, rate limiting, secure session isolation, audit logs, CSRF/CORS policy, retention/deletion controls और abuse monitoring जोड़ना जरूरी है।
