import { NextResponse } from "next/server";
import * as webpush from "web-push";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env" }, { status: 500 });
  const supabase = createClient(url, serviceKey);
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:you@example.com", process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .lte("due_date", new Date().toISOString())
    .neq("status", "done")
    .is("notified_at", null);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!tasks?.length) return NextResponse.json({ sent: 0, tasks: 0 });

  const { data: subs, error: subError } = await supabase.from("push_subscriptions").select("*");
  if (subError) return NextResponse.json({ error: subError.message }, { status: 500 });

  let sent = 0;
  for (const t of tasks) {
    const targets = (subs || []).filter((s: any) => !t.user_id || s.user_id === t.user_id);
    for (const s of targets) {
      try {
        await webpush.sendNotification(s.subscription, JSON.stringify({
          title: "Task time reached",
          body: `${t.title} was due at ${new Date(t.due_date).toLocaleString("en-ZA")}`,
          url: "/",
        }));
        sent++;
      } catch (e: any) {
        if (e.statusCode === 404 || e.statusCode === 410)
          await supabase.from("push_subscriptions").delete().eq("id", s.id);
      }
    }
    await supabase.from("tasks").update({ notified_at: new Date().toISOString() }).eq("id", t.id);
  }
  return NextResponse.json({ sent, tasks: tasks.length });
}