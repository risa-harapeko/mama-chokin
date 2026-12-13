"use client";

import { useState, type FormEvent } from "react";
import CategoryBadge from "@/components/CategoryBadge";
import StorageNotice from "@/components/StorageNotice";
import {
  ADD_BUTTON_ERROR_MESSAGES,
  addButton,
  createId,
  MAX_NAME_LENGTH,
  removeButton,
  sortByCategory,
  type AddButtonError,
} from "@/lib/buttons";
import { CATEGORIES, type Button, type Category } from "@/lib/types";
import { updateAppData, useAppData } from "@/lib/useAppData";

const FIELD =
  "mt-1 block min-h-12 w-full rounded-xl border border-field bg-white px-3 text-base";

export default function ButtonManager() {
  const state = useAppData();

  // 読み込み中や、使えない状態では、一覧も入力欄も出さない
  if (state.status !== "ok") return <StorageNotice state={state} />;

  return (
    <>
      <StorageNotice state={state} />
      <ButtonList buttons={state.data.buttons} />
      <AddForm />
      <p className="mt-4 text-xs text-sub">削除しても、貯めた記録は残ります</p>
    </>
  );
}

function ButtonList({ buttons }: { buttons: Button[] }) {
  if (buttons.length === 0) return null;

  const remove = ({ id, name }: Button) => {
    if (!window.confirm(`「${name}」を削除しますか？`)) return;
    updateAppData((data) => ({
      ...data,
      buttons: removeButton(data.buttons, id),
    }));
  };

  return (
    <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
      {sortByCategory(buttons).map((button) => (
        <li key={button.id} className="flex items-center gap-3 py-2 pr-1 pl-3">
          <CategoryBadge category={button.category} />
          <span className="min-w-0 flex-1">{button.name}</span>
          <button
            type="button"
            onClick={() => remove(button)}
            aria-label={`${button.name}を削除`}
            className="min-h-11 min-w-11 shrink-0 text-sm text-sub underline"
          >
            削除
          </button>
        </li>
      ))}
    </ul>
  );
}

function AddForm() {
  const [category, setCategory] = useState<Category>("study");
  const [name, setName] = useState("");
  const [error, setError] = useState<AddButtonError | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    let failure: AddButtonError | null = null;

    // 別のタブで増えた分も含めて調べるため、保存されている最新の一覧で確かめる
    const saved = updateAppData((data) => {
      const result = addButton(data.buttons, category, name, createId());
      if (result.ok) return { ...data, buttons: result.buttons };
      failure = result.error;
      return data;
    });

    setError(failure);
    if (saved.status === "ok" && !failure) setName("");
  };

  return (
    <form
      onSubmit={submit}
      className="mt-4 rounded-2xl border border-line bg-white p-4"
    >
      <h2 className="font-bold">新しく追加する</h2>

      <label className="mt-3 block text-sm">
        分類
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value as Category);
            setError(null);
          }}
          className={FIELD}
        >
          {CATEGORIES.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-3 block text-sm">
        名前（{MAX_NAME_LENGTH}文字まで）
        {/* maxLength は絵文字を2文字と数えるため、使わない */}
        <input
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="例：本を10分読んだ"
          aria-invalid={error !== null}
          aria-describedby={error ? "name-error" : undefined}
          className={FIELD}
        />
      </label>
      {error && (
        <p id="name-error" role="alert" className="mt-1 text-sm font-bold text-side">
          {ADD_BUTTON_ERROR_MESSAGES[error]}
        </p>
      )}

      <button
        type="submit"
        className="mt-4 min-h-12 w-full rounded-full bg-main font-bold text-white"
      >
        追加する
      </button>
    </form>
  );
}
