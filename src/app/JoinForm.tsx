"use client";

import { classes } from "@/lib/classes";
import { useActionState } from "react";
import { joinAction, type JoinState } from "./actions";

export function JoinForm() {
  const [state, action, pending] = useActionState<JoinState, FormData>(joinAction, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="font-semibold">Шалгалтын код</span>
        <input
          name="code"
          required
          defaultValue={state.values?.code}
          className="field font-mono text-2xl tracking-[0.3em] uppercase"
          maxLength={6}
          autoComplete="off"
          spellCheck={false}
          placeholder="K7Q2MX"
        />
        <span className="text-sm text-muted">Багшийн самбар дээр бичсэн 6 тэмдэгт</span>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-semibold">Анги, бүлэг</span>
        <select
          name="className"
          required
          defaultValue={state.values?.className ?? ""}
          key={state.values?.className}
          className="field"
        >
          <option value="" disabled>
            Сонгоно уу
          </option>
          {Object.entries(classes).map(([grade, list]) => (
            <optgroup key={grade} label={`${grade}-р анги`}>
              {list.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-semibold">Овог, нэр</span>
        <input name="name" required defaultValue={state.values?.name} className="field" placeholder="Бат Сараа" autoComplete="name" />
        <span className="text-sm text-muted">Овог, нэрээ бүтэн бичнэ. Нэг нэрээр нэг л удаа өгнө.</span>
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg bg-bad-tint px-3 py-2 text-bad">
          {state.error}
        </p>
      )}
      <button className="btn btn-primary py-3 text-lg" disabled={pending}>
        {pending ? "Шалгаж байна…" : "Шалгалт эхлүүлэх"}
      </button>
    </form>
  );
}
