"use server";

import { joinExam } from "@/lib/exam";
import { redirect } from "next/navigation";

export type JoinState = { error?: string; values?: { code: string; name: string } };

export async function joinAction(_prev: JoinState, form: FormData): Promise<JoinState> {
  const values = {
    code: String(form.get("code") ?? "").trim(),
    name: String(form.get("name") ?? "").trim().replace(/\s+/g, " "),
  };
  if (!values.code || !values.name) {
    return { error: "Шалгалтын код, овог нэрээ бөглөнө үү.", values };
  }
  if (values.name.length > 80) return { error: "Нэр хэт урт байна.", values };
  const result = await joinExam(values.code, values.name);
  if (!result.ok) return { error: result.error, values };
  redirect("/exam");
}
