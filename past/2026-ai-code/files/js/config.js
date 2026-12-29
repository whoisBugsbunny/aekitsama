// Connection to One For All (OFA). Everything here is public by design: it only says which
// project this is. What a person may do is decided by OFA after they sign in.
// Never put a Supabase secret or service-role key in this file.
export const config = {
	supabaseUrl: "https://yzeshpeactqnevcrzbfp.supabase.co",
	supabaseKey: "sb_publishable_t8mQGpROO5ZYKul3XlU3ew_LeOLsjcN",
	apiUrl: "https://one-for-all-663h.onrender.com",
	projectCode: "", // 32 characters, from the OFA control room. Uploads stay off while this is empty.
};
