import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FormContext, FormValidationContext } from "react-aria-components";
import type { EngineError } from "@/api/types";
import { ErrorState } from "@/components/ErrorState";
import { type FieldPaths, toUserMessage, toValidationErrors } from "@/lib/errors";
import styles from "./Form.module.css";

interface FormProps {
  children: ReactNode;
  /** Buttons shown below the fields, primary action first. */
  actions: ReactNode;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /**
   * The engine's answer to the last submit. Its field errors show on the fields with the
   * matching `name`; its message and support reference show above the fields, followed by
   * any field error that no field on the form shows.
   */
  error?: EngineError | null;
  /** Heading of the error message, such as "Sign-in failed". */
  errorTitle?: string;
  /** Where the form's field names differ from the command input's (see `toFormField`). */
  fieldPaths?: FieldPaths;
  /** Keep long task-form actions available while scrolling within the form. */
  stickyActions?: boolean;
  "aria-label"?: string;
}

const NO_NAMES: ReadonlySet<string> = new Set();
const NO_ERRORS: Readonly<Record<string, string>> = Object.freeze({});
/** What React Aria's fields read from their form: errors are shown, never blocking. */
const ARIA_VALIDATION = { validationBehavior: "aria" } as const;

/**
 * The error as the box above the fields words it. A field error no field shows, such as one
 * about the instrument behind the form, is the reason itself: it joins the engine's message,
 * or replaces it when no field is highlighted, since "Check the highlighted fields" would
 * then point at nothing.
 */
function withUnshownErrors(error: EngineError, unshown: readonly string[]): EngineError {
  if (unshown.length === 0) return error;
  const highlighted = error.fieldErrors.some((fieldError) => !unshown.includes(fieldError.message));
  const lead = highlighted ? [toUserMessage(error)] : [];
  return { ...error, message: [...lead, ...unshown].join(" ") };
}

/**
 * Vertical form layout. Pair with react-hook-form and the field components. When the engine
 * reports field errors, focus moves to the first invalid field, and a field's error goes away
 * as soon as its value is edited.
 *
 * It provides React Aria's form contexts itself, as React Aria's `Form` does, but with values
 * that change only when the errors do: every field reads them, so a new value on each render
 * of the form (a dialog's text, a pending button) would render every field of a large form.
 */
export function Form({
  children,
  actions,
  error = null,
  errorTitle,
  fieldPaths,
  stickyActions = false,
  ...rest
}: FormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const fieldsRef = useRef<HTMLDivElement>(null);
  // Fields edited since the engine's last answer. React Aria clears an engine error only on the
  // input's change event, which a text box fires on blur, so typing a fix left it showing.
  const [edited, setEdited] = useState({ error, names: NO_NAMES });
  const editedNames = edited.error === error ? edited.names : NO_NAMES;
  const validationErrors = useMemo(() => {
    if (error === null) return NO_ERRORS;
    const errors = toValidationErrors(error, fieldPaths);
    for (const name of editedNames) delete errors[name];
    return errors;
  }, [error, fieldPaths, editedNames]);
  // React's own input event, so this update renders together with the field's `onChange`. A
  // listener outside React rendered first and put back the old value, losing the first key.
  // Only a field that shows an engine error has one to clear.
  function onInput(event: FormEvent<HTMLDivElement>) {
    const { name } = event.target as HTMLInputElement;
    if (!name || validationErrors[name] === undefined) return;
    setEdited((last) => {
      const names = last.error === error ? last.names : NO_NAMES;
      return names.has(name) ? last : { error, names: new Set(names).add(name) };
    });
  }
  // Field errors whose message no field shows. Read from the rendered fields, since only they
  // know which errors they display, before the browser paints the box above them.
  const [unshown, setUnshown] = useState({ error, messages: [] as string[] });
  useLayoutEffect(() => {
    const shown = fieldsRef.current?.textContent ?? "";
    const messages = [...new Set(error?.fieldErrors.map((fieldError) => fieldError.message))];
    setUnshown({ error, messages: messages.filter((message) => !shown.includes(message)) });
  }, [error]);
  const unshownMessages = unshown.error === error ? unshown.messages : [];
  // Moves DOM focus, which lives outside React, once the errors are on the fields.
  useEffect(() => {
    if (!error?.fieldErrors.length) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [error]);
  return (
    <form
      {...rest}
      ref={formRef}
      noValidate
      className={styles.form}
      data-sticky-actions={stickyActions || undefined}
    >
      {error && (
        <ErrorState
          title={errorTitle ?? "The action failed"}
          error={withUnshownErrors(error, unshownMessages)}
        />
      )}
      <FormContext.Provider value={ARIA_VALIDATION}>
        <FormValidationContext.Provider value={validationErrors}>
          {/* Takes the fields' `onInput` without changing the layout. */}
          <div ref={fieldsRef} className={styles.fields} onInput={onInput}>
            {children}
          </div>
        </FormValidationContext.Provider>
      </FormContext.Provider>
      <div className={styles.actions}>{actions}</div>
    </form>
  );
}
