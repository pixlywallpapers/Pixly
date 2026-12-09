
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = 'https://xdiwfrgflikqysictdeh.supabase.co';
const supabasePublishableKey = 'sb_publishable_WYhCoEtGQ7y8JTYh0Yyjuw_OECN8xSp';

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
