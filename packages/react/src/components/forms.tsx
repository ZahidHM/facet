import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { Button, type ButtonProps } from "./button";
import { Field } from "./form";

type Msg = string | false | null | undefined | void;
export type FormErrors<T> = { [K in keyof T]?: string };
/** Validador de un campo: devuelve el mensaje de error o nada si es válido. Puede ser asíncrono (p. ej. «¿ya existe ese correo?»). */
export type Validator<V, T> = (value: V, values: T) => Msg | Promise<Msg>;
/** Cualquier objeto con `safeParse` (zod, valibot…) sirve como esquema, sin importar la librería. */
export type SchemaLike = { safeParse(v: any): any; safeParseAsync?(v: any): Promise<any> };
export type FormValidate<T> = { [K in keyof T]?: Validator<T[K], T> | Validator<T[K], T>[] } | ((values: T) => FormErrors<T> | Promise<FormErrors<T>>) | SchemaLike;

const schemaErrors = async (s: SchemaLike, values: unknown) => {
  const r = await (s.safeParseAsync ? s.safeParseAsync(values) : s.safeParse(values)), out: Record<string, string> = {};
  if (!r.success) for (const i of r.error?.issues ?? r.error?.errors ?? []) { const k = String(i.path?.[0] ?? ""); if (k && !out[k]) out[k] = i.message; }
  return out;
};
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/**
 * Estado de formulario sin dependencias: valores, errores, touched, dirty, envío con estado «enviando» y validación
 * síncrona o asíncrona por campo (`validate={{ email: [required, esEmail] }}`), con una función `(values) => errores`
 * o con un esquema `safeParse` (zod). `validateOn`: cuándo validar por primera vez ("blur" por defecto; luego revalida al teclear).
 * Si `onSubmit` devuelve `{ campo: mensaje }` (errores del servidor) se muestran en sus campos.
 */
export function useForm<T extends Record<string, any>>({ initialValues, validate, validateOn = "blur", onSubmit }: {
  initialValues: T; validate?: FormValidate<T>; validateOn?: "blur" | "change" | "submit";
  onSubmit?: (values: T) => void | FormErrors<T> | Promise<void | FormErrors<T>>;
}) {
  const init = useRef(initialValues), ref = useRef<HTMLFormElement>(null), labels = useRef<Record<string, string>>({});
  const [values, setVals] = useState<T>(initialValues), vr = useRef(values), tr = useRef<Record<string, boolean>>({}), sc = useRef(0), busy = useRef(false), tok = useRef<Record<string, number>>({});
  const [errors, setErrors] = useState<FormErrors<T>>({}), [touched, setTouched] = useState<{ [K in keyof T]?: boolean }>({}), [validating, setValidating] = useState<{ [K in keyof T]?: boolean }>({});
  const [submitting, setSubmitting] = useState(false), [submitCount, setCount] = useState(0);
  const vd = useRef(validate); vd.current = validate; const sub = useRef(onSubmit); sub.current = onSubmit;

  const runField = async (name: string, v: T): Promise<string | undefined> => {
    const val = vd.current; if (!val) return;
    if (typeof val === "function") return (await val(v))[name as keyof T];
    if ("safeParse" in val) return (await schemaErrors(val as SchemaLike, v))[name];
    for (const fn of [(val as any)[name]].flat().filter(Boolean)) { const r = await fn(v[name], v); if (r) return String(r); }
  };
  const runAll = async (v: T): Promise<FormErrors<T>> => {
    const val = vd.current; if (!val) return {};
    if (typeof val === "function") return (await val(v)) ?? {};
    if ("safeParse" in val) return schemaErrors(val as SchemaLike, v) as FormErrors<T>;
    const out: Record<string, string> = {};
    await Promise.all(Object.keys(val).map(async (k) => { const m = await runField(k, v); if (m) out[k] = m; }));
    return out as FormErrors<T>;
  };
  const validateField = async (name: keyof T & string) => {
    const n = (tok.current[name] = (tok.current[name] ?? 0) + 1);
    setValidating((p) => ({ ...p, [name]: true }));
    let msg: string | undefined;
    try { msg = await runField(name, vr.current); } catch (e) { msg = e instanceof Error ? e.message : "No se pudo validar"; }
    if (tok.current[name] !== n) return msg; // llegó tarde: ya hay una validación más nueva de este campo
    setValidating((p) => ({ ...p, [name]: false }));
    setErrors((p) => { const c = { ...p }; if (msg) c[name] = msg; else delete c[name]; return c; });
    return msg;
  };
  const focusFirst = (errs: FormErrors<T>) => setTimeout(() => {
    const els = [...(ref.current?.querySelectorAll<HTMLElement>("[data-name]") ?? [])];
    (els.find((e) => errs[e.dataset.name as keyof T]) ?? els[0])?.focus();
  }, 0);

  const setValue = <K extends keyof T & string>(name: K, v: T[K]) => {
    vr.current = { ...vr.current, [name]: v }; setVals(vr.current);
    if (validateOn === "change" || tr.current[name] || sc.current > 0) void validateField(name);
  };
  const setFieldTouched = (name: keyof T & string, t = true) => {
    tr.current[name] = t; setTouched((p) => ({ ...p, [name]: t }));
    if (t && validateOn !== "submit") void validateField(name);
  };
  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault(); if (busy.current) return;
    busy.current = true; sc.current++; setCount(sc.current);
    const all = Object.fromEntries(Object.keys(vr.current).map((k) => [k, true])); tr.current = all; setTouched(all as { [K in keyof T]?: boolean });
    try {
      let errs = await runAll(vr.current); setErrors(errs);
      if (!Object.keys(errs).length) {
        setSubmitting(true);
        try { const r = await sub.current?.(vr.current); if (r && typeof r === "object") { errs = r; setErrors(r); } } finally { setSubmitting(false); }
      }
      if (Object.keys(errs).length) focusFirst(errs);
    } finally { busy.current = false; }
  };
  const reset = (next: T = init.current) => {
    init.current = next; vr.current = next; tr.current = {}; sc.current = 0; tok.current = {};
    setVals(next); setErrors({}); setTouched({}); setCount(0); setValidating({});
  };
  const dirty = Object.fromEntries(Object.keys(values).map((k) => [k, !same(values[k], init.current[k])])) as { [K in keyof T]?: boolean };
  return {
    values, errors, touched, dirty, validating, submitting, submitCount, isDirty: Object.values(dirty).some(Boolean), isValid: !Object.keys(errors).length,
    setValue, setValues: (p: Partial<T>) => { Object.entries(p).forEach(([k, v]) => setValue(k, v as any)); }, setFieldTouched,
    setErrors: (e: FormErrors<T>) => setErrors(e), setError: (name: keyof T & string, m?: string) => setErrors((p) => { const c = { ...p }; if (m) c[name] = m; else delete c[name]; return c; }),
    validateField, validateForm: async () => { const e = await runAll(vr.current); setErrors(e); return e; }, handleSubmit, reset, ref, labels,
  };
}
export type FormApi<T extends Record<string, any> = any> = ReturnType<typeof useForm<T>>;
/** Lo que devuelve `useForm`, sin ligarlo al tipo de los valores (así acepta cualquier formulario). */
export type AnyForm = any;
const Ctx = createContext<FormApi | null>(null);
export const useFormContext = <T extends Record<string, any> = any>() => { const f = useContext(Ctx); if (!f) throw new Error("useFormContext: usa <Form form={…}> o pasa form a FormField."); return f as FormApi<T>; };

/** Resumen accesible de errores tras un envío fallido: cada línea lleva al campo con foco. `<Form>` lo pinta solo (`summary={false}` para quitarlo). */
export function FormErrorSummary({ form, title }: { form?: FormApi; title?: string }) {
  const f = form ?? useFormContext(), keys = Object.keys(f.errors);
  if (f.submitCount === 0 || !keys.length) return null;
  const go = (k: string) => f.ref.current?.querySelector<HTMLElement>(`[data-name="${k}"]`)?.focus();
  return (
    <div className="fx-form__sum" role="alert">
      <b>{title ?? (keys.length === 1 ? "Hay 1 campo por corregir" : `Hay ${keys.length} campos por corregir`)}</b>
      <ul>{keys.map((k) => <li key={k}><button type="button" onClick={() => go(k)}>{f.labels.current[k] ?? k}</button>: {(f.errors as any)[k]}</li>)}</ul>
    </div>
  );
}
/** `<form noValidate>` conectado a `useForm`: envía con Intro, marca todo como tocado, enfoca el primer error y muestra el resumen. */
export function Form({ form, summary = true, className, children, ...rest }: Omit<ComponentProps<"form">, "onSubmit"> & { form: AnyForm; summary?: boolean }) {
  return (
    <Ctx.Provider value={form}>
      <form {...rest} ref={form.ref} noValidate className={cx("fx-form", className)} aria-busy={form.submitting || undefined} onSubmit={form.handleSubmit}>
        {summary && <FormErrorSummary form={form} />}
        {children}
      </form>
    </Ctx.Provider>
  );
}
export type FieldBind = { id: string; name: string; "data-name": string; value: any; onChange: (e: any) => void; onBlur: () => void; "aria-invalid"?: true; "aria-describedby"?: string };
/**
 * Un campo del formulario: etiqueta, ayuda y error integrados con `Field` (el mensaje tiene su línea reservada, no empuja el layout).
 * El error aparece al tocar el campo o tras enviar. El hijo recibe lo que hay que pasar al control; `onChange` acepta
 * eventos (Input, Select) o el valor directo (DatePicker, Dropzone…).
 *   <FormField name="email" label="Correo">{(p) => <Input type="email" {...p} />}</FormField>
 */
export function FormField({ name, label, hint, form, compact, children }: { name: string; label: string; hint?: string; form?: AnyForm; compact?: boolean; children: (p: FieldBind) => ReactNode }) {
  const f = form ?? useFormContext();
  useEffect(() => { f.labels.current[name] = label; }, [f, name, label]);
  const shown = f.touched[name] || f.submitCount > 0, err = shown ? (f.errors as any)[name] as string | undefined : undefined;
  return (
    <Field label={label} hint={f.validating[name] ? "Comprobando…" : hint} error={err} compact={compact}>
      {(id) => children({
        id, name, "data-name": name, value: f.values[name] ?? "",
        onChange: (e) => f.setValue(name, e && typeof e === "object" && "target" in e ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e),
        onBlur: () => f.setFieldTouched(name),
        ...(err ? { "aria-invalid": true as const } : {}),
      })}
    </Field>
  );
}
/** Botón de envío con estado: muestra el spinner y se desactiva mientras `onSubmit` se resuelve. */
export function SubmitButton({ children, pending, ...rest }: Omit<ButtonProps, "type" | "loading"> & { pending?: ReactNode }) {
  const f = useFormContext();
  return <Button {...rest} type="submit" loading={f.submitting}>{f.submitting && pending ? pending : children}</Button>;
}
